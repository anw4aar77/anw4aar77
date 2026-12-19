const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const express = require('express');
const { REWARD_TIERS } = require('./invites');

let RULES_DATA = {};
try { RULES_DATA = require('./rules').RULES_DATA || {}; } catch { /* rules page stays empty */ }

// Prices shown on the Store page. Keep them in sync with ads.js / privastore.js.
const PRICING = {
    ads: [
        { name: 'Option 1', desc: 'Mention @here', price: 10_000_000 },
        { name: 'Option 2', desc: 'Mention @everyone', price: 20_000_000 },
        { name: 'Option 3', desc: 'New Channel + Mention @here', price: 35_000_000 },
        { name: 'Option 4', desc: 'New Channel + Giveaway + Mention @everyone', price: 50_000_000 },
        { name: 'Option 5', desc: 'Channel + Mention @everyone (No giveaway)', price: 65_000_000 },
        { name: 'Option 6', desc: 'Channel + Giveaway + Mention @everyone', price: 90_000_000 }
    ],
    privateStore: [
        { name: '1 Week Store', desc: '7 days private store channel', price: 20_000_000 },
        { name: '1 Month Store', desc: '30 days private store channel', price: 45_000_000 }
    ]
};

function createWebModule(client, CONFIG = {}) {
    const PORT = Number(process.env.WEB_PORT) || 3000;
    const BASE_URL = (process.env.WEB_BASE_URL || `http://localhost:${PORT}`).replace(/\/$/, '');
    const SECURE = BASE_URL.startsWith('https://');
    const CLIENT_SECRET = process.env.CLIENT_SECRET || '';
    const SESSION_SECRET = process.env.WEB_SESSION_SECRET || crypto.randomBytes(32).toString('hex');
    const INVITE_URL = process.env.WEB_INVITE_URL || '';
    const COIN_EMOJI_ID = ((CONFIG.gdnEmoji || '<:gdn_coin_emoji_pro:1583919298475331614>').match(/:(\d+)>/) || [])[1];

    // ==================================================
    // DATA HELPERS
    // ==================================================
    const fileCache = new Map();
    function readJson(file, fallback) {
        const p = path.join(__dirname, file);
        try {
            const st = fs.statSync(p);
            const hit = fileCache.get(p);
            if (hit && hit.m === st.mtimeMs) return hit.v;
            const v = JSON.parse(fs.readFileSync(p, 'utf8'));
            fileCache.set(p, { m: st.mtimeMs, v });
            return v;
        } catch {
            return fileCache.get(p)?.v ?? fallback;
        }
    }

    function getGuild() {
        if (process.env.WEB_GUILD_ID) return client.guilds.cache.get(process.env.WEB_GUILD_ID) || null;
        return client.guilds.cache.find((g) => g.roles.cache.has(CONFIG.sellerRoleId)) || client.guilds.cache.first() || null;
    }

    function xpRequiredForLevel(level) {
        return 100 + (Math.max(1, level) - 1) * 45;
    }
    function levelFromXp(totalXp) {
        let xp = Math.max(0, Math.floor(Number(totalXp) || 0));
        let level = 1;
        while (level < 999 && xp >= xpRequiredForLevel(level)) { xp -= xpRequiredForLevel(level); level++; }
        const needed = xpRequiredForLevel(level);
        return { level, current: xp, needed, ratio: needed ? xp / needed : 0 };
    }

    const userCache = new Map();
    async function resolveUser(id) {
        const hit = userCache.get(id);
        if (hit && Date.now() - hit.t < 30 * 60 * 1000) return hit.v;
        let v = null;
        const guild = getGuild();
        const member = guild?.members.cache.get(id);
        if (member) {
            v = { id, name: member.displayName, avatar: member.displayAvatarURL({ size: 128, extension: 'png', forceStatic: true }) };
        } else {
            const user = await client.users.fetch(id).catch(() => null);
            if (user) v = { id, name: user.username, avatar: user.displayAvatarURL({ size: 128, extension: 'png', forceStatic: true }) };
        }
        v = v || { id, name: 'Unknown user', avatar: 'https://cdn.discordapp.com/embed/avatars/0.png' };
        userCache.set(id, { t: Date.now(), v });
        return v;
    }
    async function resolveMany(ids) {
        const unique = [...new Set(ids)];
        const out = new Map();
        for (let i = 0; i < unique.length; i += 10) {
            const chunk = await Promise.all(unique.slice(i, i + 10).map(resolveUser));
            chunk.forEach((u) => out.set(u.id, u));
        }
        return out;
    }

    let teamCache = { t: 0, v: null };
    async function getTeam() {
        if (teamCache.v && Date.now() - teamCache.t < 10 * 60 * 1000) return teamCache.v;
        const guild = getGuild();
        if (!guild) return { staff: [], sellers: [], mediators: [] };
        await guild.members.fetch().catch(() => {});
        const xp = readJson('seller-xp-data.json', { users: {} }).users || {};
        const build = (roleIds, withXp) => guild.members.cache
            .filter((m) => !m.user.bot && roleIds.some((r) => m.roles.cache.has(r)))
            .map((m) => {
                const rec = xp[`${guild.id}:${m.id}`];
                return {
                    id: m.id,
                    name: m.displayName,
                    avatar: m.displayAvatarURL({ size: 128, extension: 'png', forceStatic: true }),
                    level: withXp ? levelFromXp(rec?.xp || 0).level : undefined,
                    xp: withXp ? (rec?.xp || 0) : undefined,
                    dones: withXp ? (rec?.dones || 0) : undefined
                };
            });
        const v = {
            staff: build(CONFIG.staffRoleIds || [], false).sort((a, b) => a.name.localeCompare(b.name)),
            mediators: build(CONFIG.mediatorRoleIds || [], false).sort((a, b) => a.name.localeCompare(b.name)),
            sellers: build(CONFIG.sellerRoleIds || [], true).sort((a, b) => b.xp - a.xp).slice(0, 300)
        };
        teamCache = { t: Date.now(), v };
        return v;
    }

    // ==================================================
    // API BUILDERS
    // ==================================================
    async function apiOverview() {
        const guild = getGuild();
        const team = await getTeam();
        const coins = readJson('coins_db.json', { users: {} }).users || {};
        const deals = readJson('done-data.json', { deals: [] }).deals || [];
        const feedback = readJson('feedback-data.json', { records: [] }).records || [];
        const scammers = Object.keys(readJson('scammers-db.json', { scammers: {} }).scammers || {});
        const stores = Object.values(readJson('privastore-data.json', { stores: {} }).stores || {});
        const apply = readJson('apply-status.json', {});
        const mediator = readJson('mediator-counter.json', { lastNumber: 0 });
        const weekAgo = Date.now() - 7 * 86400000;
        return {
            name: guild?.name || 'Golden Store',
            icon: guild?.iconURL({ size: 256, extension: 'png' }) || null,
            inviteUrl: INVITE_URL,
            coinEmojiId: COIN_EMOJI_ID || null,
            stats: {
                members: guild?.memberCount || 0,
                sellers: team.sellers.length,
                staff: team.staff.length,
                mediators: team.mediators.length,
                deals: deals.length,
                dealsThisWeek: deals.filter((d) => d.createdAt > weekAgo).length,
                feedbacks: feedback.length,
                scammers: scammers.length,
                activeStores: stores.filter((s) => s.expiresAt > Date.now()).length,
                gdnSupply: Object.values(coins).reduce((a, b) => a + (Number(b) || 0), 0),
                mediatorDeals: mediator.lastNumber || 0
            },
            applications: { seller: Boolean(apply.sellerOn), staff: Boolean(apply.staffOn) }
        };
    }

    async function apiLeaderboards() {
        const guild = getGuild();
        const coins = Object.entries(readJson('coins_db.json', { users: {} }).users || {})
            .map(([id, v]) => ({ id, value: Math.floor(Number(v) || 0) }))
            .filter((e) => e.value > 0).sort((a, b) => b.value - a.value).slice(0, 10);

        const xp = Object.values(readJson('seller-xp-data.json', { users: {} }).users || {})
            .filter((r) => !guild || r.guildId === guild.id)
            .map((r) => ({ id: r.userId, value: r.xp || 0, level: levelFromXp(r.xp).level, dones: r.dones || 0 }))
            .filter((e) => e.value > 0).sort((a, b) => b.value - a.value).slice(0, 10);

        const invites = Object.entries(readJson('invites_db.json', { users: {} }).users || {})
            .map(([id, v]) => ({ id, value: Number(v.totalValid) || 0 }))
            .filter((e) => e.value > 0).sort((a, b) => b.value - a.value).slice(0, 10);

        const users = await resolveMany([...coins, ...xp, ...invites].map((e) => e.id));
        const attach = (list) => list.map((e) => ({ ...e, name: users.get(e.id).name, avatar: users.get(e.id).avatar }));
        return { coins: attach(coins), xp: attach(xp), invites: attach(invites) };
    }

    async function apiScammers() {
        const entries = Object.values(readJson('scammers-db.json', { scammers: {} }).scammers || {})
            .sort((a, b) => (b.addedAt || 0) - (a.addedAt || 0));
        const users = await resolveMany(entries.map((e) => e.scammerId));
        return entries.map((e) => ({
            id: e.scammerId,
            name: users.get(e.scammerId).name,
            avatar: users.get(e.scammerId).avatar,
            reason: String(e.reason || '').slice(0, 500),
            proof: /^https?:\/\//i.test(String(e.proof || '')) ? e.proof : String(e.proof || '').slice(0, 300),
            addedAt: e.addedAt || 0
        }));
    }

    async function apiActivity() {
        const deals = (readJson('done-data.json', { deals: [] }).deals || []).slice(-20).reverse();
        const feedback = (readJson('feedback-data.json', { records: [] }).records || []).slice(-20).reverse();
        const users = await resolveMany([
            ...deals.map((d) => d.sellerId),
            ...feedback.map((f) => f.authorId),
            ...feedback.flatMap((f) => (f.mentionedUserIds || []).slice(0, 1))
        ]);
        return {
            deals: deals.map((d) => ({
                seller: users.get(d.sellerId),
                product: String(d.product || '').slice(0, 120),
                price: String(d.price || '').slice(0, 40),
                createdAt: d.createdAt
            })),
            feedback: feedback.map((f) => ({
                author: users.get(f.authorId),
                seller: f.mentionedUserIds?.[0] ? users.get(f.mentionedUserIds[0]) : null,
                content: String(f.content || '').slice(0, 300),
                url: f.url,
                createdAt: f.createdAt
            }))
        };
    }

    async function apiMe(session) {
        const guild = getGuild();
        const id = session.id;
        const coinsUsers = readJson('coins_db.json', { users: {} }).users || {};
        const board = Object.entries(coinsUsers).map(([uid, v]) => ({ uid, v: Number(v) || 0 })).filter((e) => e.v > 0).sort((a, b) => b.v - a.v);
        const rankIdx = board.findIndex((e) => e.uid === id);

        const xpRec = guild ? (readJson('seller-xp-data.json', { users: {} }).users || {})[`${guild.id}:${id}`] : null;
        const inv = readJson('invites_db.json', { users: {} }).users?.[id] || {};
        const totalValid = Number(inv.totalValid) || 0;
        const nextTier = REWARD_TIERS.find((t) => t.invites > totalValid) || null;
        const member = guild ? await guild.members.fetch(id).catch(() => null) : null;
        const has = (ids) => Boolean(member && (ids || []).some((r) => member.roles.cache.has(r)));
        const stores = Object.values(readJson('privastore-data.json', { stores: {} }).stores || {})
            .filter((s) => s.ownerId === id && (!guild || s.guildId === guild.id))
            .map((s) => ({ name: s.rawName || s.channelName, plan: s.plan, expiresAt: s.expiresAt }));

        return {
            user: { id, name: session.name, avatar: session.avatar },
            inServer: Boolean(member),
            roles: { seller: has(CONFIG.sellerRoleIds), staff: has(CONFIG.staffRoleIds), mediator: has(CONFIG.mediatorRoleIds) },
            coins: { balance: Math.floor(Number(coinsUsers[id]) || 0), rank: rankIdx >= 0 ? rankIdx + 1 : null, holders: board.length },
            xp: xpRec ? { ...levelFromXp(xpRec.xp), xp: xpRec.xp, dones: xpRec.dones || 0, feedbacks: xpRec.feedbacks || 0 } : null,
            invites: {
                totalValid,
                pointsAvailable: Number(inv.pointsAvailable) || 0,
                pendingClaims: Number(inv.pendingClaims) || 0,
                redeemed: Number(inv.redeemed) || 0,
                nextTier: nextTier ? { invites: nextTier.invites, reward: nextTier.reward, remaining: nextTier.invites - totalValid } : null
            },
            stores
        };
    }

    // ==================================================
    // SESSIONS (signed cookie, no extra dependency)
    // ==================================================
    const sign = (payload) => {
        const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
        return `${body}.${crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url')}`;
    };
    function verify(token) {
        if (!token || !token.includes('.')) return null;
        const [body, sig] = token.split('.');
        const expected = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url');
        const a = Buffer.from(sig);
        const b = Buffer.from(expected);
        if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
        try {
            const data = JSON.parse(Buffer.from(body, 'base64url').toString());
            return data.exp > Date.now() ? data : null;
        } catch { return null; }
    }
    function cookies(req) {
        const out = {};
        for (const part of String(req.headers.cookie || '').split(';')) {
            const i = part.indexOf('=');
            if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
        }
        return out;
    }
    const getSession = (req) => verify(cookies(req).gdn_session);
    const cookieOpts = (maxAge) => ({ httpOnly: true, sameSite: 'lax', secure: SECURE, maxAge, path: '/' });

    // ==================================================
    // SERVER
    // ==================================================
    function buildApp() {
        const app = express();
        app.disable('x-powered-by');
        if (process.env.WEB_TRUST_PROXY) app.set('trust proxy', 1);

        const hits = new Map();
        setInterval(() => hits.clear(), 60 * 1000).unref();
        app.use((req, res, next) => {
            const n = (hits.get(req.ip) || 0) + 1;
            hits.set(req.ip, n);
            if (n > 240) return res.status(429).json({ error: 'Too many requests' });
            res.set({
                'Content-Security-Policy': "default-src 'self'; img-src 'self' https://cdn.discordapp.com data:; style-src 'self'; script-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
                'X-Content-Type-Options': 'nosniff',
                'Referrer-Policy': 'same-origin'
            });
            next();
        });

        const wrap = (fn) => async (req, res) => {
            try {
                res.set('Cache-Control', 'no-store');
                res.json(await fn(req, res));
            } catch (err) {
                console.error('❌ [web]', req.path, err);
                res.status(500).json({ error: 'Server error' });
            }
        };

        app.get('/api/overview', wrap(apiOverview));
        app.get('/api/leaderboards', wrap(apiLeaderboards));
        app.get('/api/scammers', wrap(apiScammers));
        app.get('/api/activity', wrap(apiActivity));
        app.get('/api/team', wrap(getTeam));
        app.get('/api/pricing', wrap(() => ({ ...PRICING, inviteRewards: REWARD_TIERS })));
        app.get('/api/rules', wrap(() => Object.entries(RULES_DATA).map(([key, r]) => ({
            key, label: r.label, description: r.description, en: r.en, ar: r.ar
        }))));
        app.get('/api/session', wrap((req) => {
            const s = getSession(req);
            return { loginEnabled: Boolean(CLIENT_SECRET), user: s ? { id: s.id, name: s.name, avatar: s.avatar } : null };
        }));
        app.get('/api/me', async (req, res) => {
            const s = getSession(req);
            if (!s) return res.status(401).json({ error: 'Login required' });
            try { res.set('Cache-Control', 'no-store'); res.json(await apiMe(s)); }
            catch (err) { console.error('❌ [web] /api/me', err); res.status(500).json({ error: 'Server error' }); }
        });

        // ----- Discord OAuth2 (identify only) -----
        const redirectUri = `${BASE_URL}/auth/callback`;
        app.get('/auth/login', (req, res) => {
            if (!CLIENT_SECRET) return res.status(503).send('Login is not configured (CLIENT_SECRET missing).');
            const state = crypto.randomBytes(16).toString('hex');
            res.cookie('gdn_state', state, cookieOpts(10 * 60 * 1000));
            const q = new URLSearchParams({
                client_id: client.user.id, response_type: 'code', redirect_uri: redirectUri, scope: 'identify', state, prompt: 'none'
            });
            res.redirect(`https://discord.com/oauth2/authorize?${q}`);
        });
        app.get('/auth/callback', async (req, res) => {
            try {
                const { code, state } = req.query;
                if (!code || !state || state !== cookies(req).gdn_state) return res.status(400).send('Invalid login state. Try again.');
                const tokenRes = await fetch('https://discord.com/api/oauth2/token', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                    body: new URLSearchParams({
                        client_id: client.user.id, client_secret: CLIENT_SECRET, grant_type: 'authorization_code',
                        code: String(code), redirect_uri: redirectUri
                    })
                });
                if (!tokenRes.ok) return res.status(400).send('Discord login failed.');
                const { access_token } = await tokenRes.json();
                const meRes = await fetch('https://discord.com/api/users/@me', { headers: { Authorization: `Bearer ${access_token}` } });
                if (!meRes.ok) return res.status(400).send('Discord login failed.');
                const me = await meRes.json();
                const avatar = me.avatar
                    ? `https://cdn.discordapp.com/avatars/${me.id}/${me.avatar}.png?size=128`
                    : 'https://cdn.discordapp.com/embed/avatars/0.png';
                const maxAge = 7 * 86400000;
                res.clearCookie('gdn_state', { path: '/' });
                res.cookie('gdn_session', sign({ id: me.id, name: me.global_name || me.username, avatar, exp: Date.now() + maxAge }), cookieOpts(maxAge));
                res.redirect('/#/me');
            } catch (err) {
                console.error('❌ [web] auth callback', err);
                res.status(500).send('Login error.');
            }
        });
        app.get('/auth/logout', (req, res) => {
            res.clearCookie('gdn_session', { path: '/' });
            res.redirect('/');
        });

        app.use(express.static(path.join(__dirname, 'public'), { maxAge: '5m' }));
        app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));
        return app;
    }

    function onReady() {
        const server = buildApp().listen(PORT, () => console.log(`🌐 Website running on ${BASE_URL} (port ${PORT})`));
        server.on('error', (err) => console.error(`❌ Website could not start on port ${PORT}:`, err.message));
        return server;
    }

    return { onReady };
}

module.exports = { createWebModule };
