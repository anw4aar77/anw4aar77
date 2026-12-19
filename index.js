require('dotenv').config();
const {
    Client,
    GatewayIntentBits,
    ChannelType,
    SlashCommandBuilder,
    PermissionFlagsBits,
    REST,
    Routes,
    MessageFlags
} = require('discord.js');

const { HIDDEN, denyIfNotAllowed } = require('./permissions');
const { createAdsModule } = require('./ads');
const { createWelcomeModule } = require('./welcome');
const { createVerifyModule } = require('./verify');
const { createFeedbackModule } = require('./feedback');
const { createDoneModule } = require('./done');
const { createSellerXpModule } = require('./sellerxp');
const { createRulesModule } = require('./rules');
const { createMapModule } = require('./map');
const { createWarnModule } = require('./warn');
const { createVcModule } = require('./vc');

const taxRaw = require('./tax');
const createTaxModule =
    typeof taxRaw === 'function'
        ? taxRaw
        : taxRaw?.createTaxModule ||
          taxRaw?.createTax ||
          taxRaw?.default ||
          null;

const { createScammersModule } = require('./scammers');
const { createNewSellerStaffModule } = require('./newseller-staff');
const { createModModule } = require('./mod');
const { createAntiLinkModule } = require('./antilink');
const { createWordFilterWebhookModule } = require('./wordfilter-webhook');
const { createPrivaStoreModule } = require('./privastore');
const { createTicketModule } = require('./ticket');
const { createTicketSupportModule } = require('./ticket-support');
const { createTicketApplyModule } = require('./ticket-apply');
const { createFormulaireModule } = require('./formulaire');
const { createTeamModule } = require('./team');
const { createMediatorModule } = require('./mediator');
const { createGdnModule } = require('./gdn');
const { createTranscriptModule } = require('./transcript');
const { createInvitesModule } = require('./invites');
const { createCoinsModule } = require('./coins');
const { createWebModule } = require('./web');

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildVoiceStates
    ]
});

const CONFIG = {
    prefix: '+',
    token: process.env.TOKEN,
    selfbotToken: process.env.SELFBOT_TOKEN,
    balanceCheckChannelId: process.env.BALANCE_CHECK_CHANNEL_ID || '1581408804954701956',
    bankId: process.env.BANK_ID || '1164231458517417986',
    ticketCategory: process.env.TICKET_CATEGORY || '1546009567312486531',
    ticketCategoryId: process.env.TICKET_CATEGORY_ID || '1581408699766014024',
    supportTicketCategoryId: process.env.SUPPORT_TICKET_CATEGORY_ID || '1581408701061931010',
    applyTicketCategoryId: process.env.APPLY_TICKET_CATEGORY_ID || '1581408702639116318',
    applyBannerPath: process.env.APPLY_BANNER_PATH || './apply-banner.png',
    adsCategory: process.env.ADS_CATEGORY || '1581408696188018889',
    specialAdsCategory: process.env.SPECIAL_ADS_CATEGORY || '1581408690786017410',
    adsFormChannel: process.env.ADS_FORM_CHANNEL || '1581408811577507910',
    adsLogChannel: process.env.ADS_LOG_CHANNEL || '1581408990276096052',
    feedbackChannelId: process.env.FEEDBACK_CHANNEL_ID || '1581408925121511605',
    doneLogChannelId: process.env.DONE_LOG_CHANNEL_ID || '1581408926866472990',
    xpCategoryId: process.env.XP_CATEGORY_ID || '1581408718078087208',
    formulaireCategoryId: process.env.FORMULAIRE_CATEGORY_ID || process.env.XP_CATEGORY_ID || '1581408718078087208',
    sellerRoleId: process.env.SELLER_ROLE_ID || '1581408604790063267',
    privaStoreCategoryId: process.env.PRIVASTORE_CATEGORY_ID || '1581408711392624772',
    newSellerChannelId: process.env.NEW_SELLER_CHANNEL_ID || '1581408873732898837',
    staffRoleId: process.env.STAFF_ROLE_ID || '1581408628651331695',
    newStaffChannelId: process.env.NEW_STAFF_CHANNEL_ID || '1581408897556680734',
    welcomeChannel: process.env.WELCOME_CHANNEL || '1581408794146250792',
    ticketGeneralChannel: process.env.TICKET_GENERAL_CHANNEL || '1581408813007900752',
    ticketGeneralChannelId: process.env.TICKET_GENERAL_CHANNEL_ID || process.env.TICKET_GENERAL_CHANNEL || '1581408813007900752',
    welcomeEmoji: process.env.WELCOME_EMOJI || '<a:emoji_12:1581422500573880433>',
    unverifiedRoleId: process.env.UNVERIFIED_ROLE_ID || '1581408539509923840',
    verifiedRoleId: process.env.VERIFIED_ROLE_ID || '1581408567448043701',
    formulaireRoleId: process.env.FORMULAIRE_ROLE_ID || '1581408567448043701',
    verifyBannerUrl:
        process.env.VERIFY_BANNER_URL ||
        'https://cdn.discordapp.com/attachments/1579199248854155454/1579199887453593671/Gemini_Generated_Image_vxzx59vxzx59vxzx.jpg?ex=6b16f801&is=6b15a681&hm=be4351c336e260ccfd220db8e51423f5ff2873f5fde368d07c87603b50769cc9&',
    probotId: process.env.PROBOT_ID || '282859044593598464',
    adsBannerPath: process.env.ADS_BANNER_PATH || './ads-panel.png',
    stayVcId: process.env.STAY_VC_ID || '1581408745915678720',
    taxChannelId: process.env.TAX_CHANNEL_ID || '1581408914002411571',
    scammerRoleId: process.env.SCAMMER_ROLE_ID || '1581408574884548618',
    scammerAdderRoleId: process.env.SCAMMER_ADDER_ROLE_ID || '1581408670275731577',
    scammerLogChannelId: process.env.SCAMMER_LOG_CHANNEL_ID || '1581409006650523769',
    scammerBannerPath: process.env.SCAMMER_BANNER_PATH || './scammer-banner.png',
    banKickLogChannelId: process.env.BAN_KICK_LOG_CHANNEL_ID || '1581408937431801956',
    timeoutLogChannelId: process.env.TIMEOUT_LOG_CHANNEL_ID || '1581408941999657030',
    antiLinkLogChannelId: process.env.ANTILINK_LOG_CHANNEL_ID || '1581408996839923742',
    newTeamAllowedRoleId: process.env.NEWTEAM_ALLOWED_ROLE_ID || '1581408655863980112',
    newTeamLogChannelId: process.env.NEWTEAM_LOG_CHANNEL_ID || '1581408978171072622',
    sellerRoleIds: ['1581408604790063267', '1581408583797706813'],
    staffRoleIds: ['1581408628651331695', '1581408607394594957'],
    upgradeAllowedRoleIds: [
        '1581408672678936648',
        '1581408675229081731',
        '1581408677896786132'
    ],
    sellerUpgradeChannelId: process.env.SELLER_UPGRADE_CHANNEL_ID || '1581408861477142671',
    staffUpgradeChannelId: process.env.STAFF_UPGRADE_CHANNEL_ID || '1581408881693958224',
    upgradeLogChannelId: process.env.UPGRADE_LOG_CHANNEL_ID || '1581408988266758207',
    mediatorOpenCategoryId: process.env.MEDIATOR_OPEN_CATEGORY_ID || '1581408703964381377',
    mediatorCloseCategoryId: process.env.MEDIATOR_CLOSE_CATEGORY_ID || '1581408735425728593',
    mediatorRoleIds: ['1581408667411030108', '1581408664529412348'],
    mediatorBannerPath: process.env.MEDIATOR_BANNER_PATH || './mediator-banner.png',
    maxWarns: 3,
    timeoutMs: 10 * 60 * 1000,
    cleanupIntervalMs: 15 * 1000,
    giveawayDurationMs: 1 * 60 * 1000
};

const adsModule = createAdsModule(client, CONFIG);
const welcomeModule = createWelcomeModule(client, CONFIG);
const verifyModule = createVerifyModule(client, CONFIG);
const feedbackModule = createFeedbackModule(client, CONFIG);
const doneModule = createDoneModule(client, CONFIG);
const sellerXpModule = createSellerXpModule(client, CONFIG);
const rulesModule = createRulesModule(client, CONFIG);
const mapModule = createMapModule(client, CONFIG);
const warnModule = createWarnModule(client, CONFIG);
const vcModule = createVcModule(client, CONFIG);
const taxModule = typeof createTaxModule === 'function' ? createTaxModule(client, CONFIG) : (taxRaw || {});
const scammersModule = createScammersModule(client, CONFIG);
const newSellerStaffModule = createNewSellerStaffModule(client, CONFIG);
const modModule = createModModule(client, CONFIG);
const antiLinkModule = createAntiLinkModule(client, CONFIG);
const wordFilterWebhookModule = createWordFilterWebhookModule(client, CONFIG);
const privaStoreModule = createPrivaStoreModule(client, CONFIG);
const ticketModule = createTicketModule(client, CONFIG);
const ticketSupportModule = createTicketSupportModule(client, CONFIG);
const ticketApplyModule = createTicketApplyModule(client, CONFIG);
const formulaireModule = createFormulaireModule(client, CONFIG);
const teamModule = createTeamModule(client, CONFIG);
const mediatorModule = createMediatorModule(client, CONFIG);
const gdnModule = createGdnModule(client, CONFIG);
const transcriptModule = createTranscriptModule(client, CONFIG);
const invitesModule = createInvitesModule(client, CONFIG);
const coinsModule = createCoinsModule(client, CONFIG);
const webModule = createWebModule(client, CONFIG);

function sanitizeEmojiName(name) {
    const cleaned = String(name || '')
        .replace(/[^a-zA-Z0-9_]/g, '_')
        .replace(/_+/g, '_')
        .replace(/^_+|_+$/g, '');

    if (cleaned.length >= 2) return cleaned.slice(0, 32);
    return `emoji_${Date.now()}`.slice(0, 32);
}

function buildAllSlashCommands() {
    const profileCmd = new SlashCommandBuilder()
        .setName('profile')
        .setDescription('View a seller profile card with level, XP, and role')
        .addUserOption((opt) =>
            opt
                .setName('user')
                .setDescription('Optional seller to inspect')
                .setRequired(false)
        );

    const pointCmd = new SlashCommandBuilder()
        .setName('point')
        .setDescription('Seller XP leaderboard and admin XP controls')
        .addSubcommand((sub) =>
            sub
                .setName('top')
                .setDescription('Show the Top 10 Sellers XP leaderboard card')
        )
        .addSubcommand((sub) =>
            sub
                .setName('set')
                .setDescription('Admin: add, remove, or set XP for a seller')
                .addUserOption((opt) =>
                    opt
                        .setName('user')
                        .setDescription('Target seller')
                        .setRequired(true)
                )
                .addStringOption((opt) =>
                    opt
                        .setName('action')
                        .setDescription('Choose add, remove, or set')
                        .setRequired(true)
                        .addChoices(
                            { name: 'Add XP', value: 'add' },
                            { name: 'Remove XP', value: 'remove' },
                            { name: 'Set Exact XP', value: 'set' }
                        )
                )
                .addIntegerOption((opt) =>
                    opt
                        .setName('amount')
                        .setDescription('XP amount (0 or greater)')
                        .setRequired(true)
                        .setMinValue(0)
                )
        );

    const warnCmd = new SlashCommandBuilder()
        .setName('warn')
        .setDescription('Issue a warning to a seller or staff member')
        .addUserOption((opt) =>
            opt
                .setName('user')
                .setDescription('Select the member to warn')
                .setRequired(true)
        )
        .addStringOption((opt) =>
            opt
                .setName('type')
                .setDescription('Choose Seller or Staff warning')
                .setRequired(true)
                .addChoices(
                    { name: 'Seller', value: 'seller' },
                    { name: 'Staff', value: 'staff' }
                )
        )
        .addStringOption((opt) =>
            opt
                .setName('warn')
                .setDescription('Choose warning level: 1, 2, or 3')
                .setRequired(true)
                .addChoices(
                    { name: 'Warn 1', value: '1' },
                    { name: 'Warn 2', value: '2' },
                    { name: 'Warn 3', value: '3' }
                )
        )
        .addStringOption((opt) =>
            opt
                .setName('reason')
                .setDescription('Reason for this warning')
                .setRequired(true)
        );

    const taxCmd = new SlashCommandBuilder()
        .setName('tax')
        .setDescription('Calculate ProBot / ATX tax for an amount (1, 100, 1k, 100k, 1m, 1b, 1t)')
        .addStringOption((opt) =>
            opt
                .setName('amount')
                .setDescription('Amount (e.g. 1, 100, 1k, 100k, 1m, 1b, 1t)')
                .setRequired(true)
        );

    const buildAddScammerCmd = (name) =>
        new SlashCommandBuilder()
            .setName(name)
            .setDescription('Add a user to the scammer list and assign the scammer role')
            .addStringOption((opt) =>
                opt
                    .setName('scammer_id')
                    .setDescription('Discord User ID of the scammer')
                    .setRequired(true)
            )
            .addStringOption((opt) =>
                opt
                    .setName('victim_id')
                    .setDescription('Discord User ID of the victim')
                    .setRequired(true)
            )
            .addStringOption((opt) =>
                opt
                    .setName('reason')
                    .setDescription('Reason for flagging this scammer')
                    .setRequired(true)
            )
            .addStringOption((opt) =>
                opt
                    .setName('proof')
                    .setDescription('Optional proof link or notes')
                    .setRequired(false)
            );

    const removeScammerCmd = new SlashCommandBuilder()
        .setName('removescammer')
        .setDescription('Remove a user from the scammer list and remove the scammer role')
        .addStringOption((opt) =>
            opt
                .setName('scammer_id')
                .setDescription('Discord User ID to remove from scammer list')
                .setRequired(true)
        );

    const checkScammerCmd = new SlashCommandBuilder()
        .setName('check')
        .setDescription('Check if a Discord ID is listed as a scammer')
        .addStringOption((opt) =>
            opt
                .setName('user_id')
                .setDescription('Discord User ID to check')
                .setRequired(true)
        );

    const banCmd = new SlashCommandBuilder()
        .setName('ban')
        .setDescription('Ban a member from the server')
        .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
        .addUserOption((opt) =>
            opt
                .setName('user')
                .setDescription('Member to ban')
                .setRequired(true)
        )
        .addStringOption((opt) =>
            opt
                .setName('reason')
                .setDescription('Reason for the ban')
                .setRequired(false)
        );

    const unbannedCmd = new SlashCommandBuilder()
        .setName('unbanned')
        .setDescription('Unban a user by Discord User ID')
        .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
        .addStringOption((opt) =>
            opt
                .setName('user_id')
                .setDescription('Discord User ID to unban')
                .setRequired(true)
        )
        .addStringOption((opt) =>
            opt
                .setName('reason')
                .setDescription('Reason for the unban')
                .setRequired(false)
        );

    const kickCmd = new SlashCommandBuilder()
        .setName('kick')
        .setDescription('Kick a member from the server')
        .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers)
        .addUserOption((opt) =>
            opt
                .setName('user')
                .setDescription('Member to kick')
                .setRequired(true)
        )
        .addStringOption((opt) =>
            opt
                .setName('reason')
                .setDescription('Reason for the kick')
                .setRequired(false)
        );

    const timeoutCmd = new SlashCommandBuilder()
        .setName('timeout')
        .setDescription('Timeout a member (e.g. 10m, 1h, 2d, 1w)')
        .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
        .addUserOption((opt) =>
            opt
                .setName('user')
                .setDescription('Member to timeout')
                .setRequired(true)
        )
        .addStringOption((opt) =>
            opt
                .setName('duration')
                .setDescription('Duration (e.g. 10m, 1h, 2d, 1w, max 28d)')
                .setRequired(true)
        )
        .addStringOption((opt) =>
            opt
                .setName('reason')
                .setDescription('Reason for the timeout')
                .setRequired(false)
        );

    const untimeoutCmd = new SlashCommandBuilder()
        .setName('untimeout')
        .setDescription('Remove active timeout from a member')
        .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
        .addUserOption((opt) =>
            opt
                .setName('user')
                .setDescription('Member to remove timeout from')
                .setRequired(true)
        )
        .addStringOption((opt) =>
            opt
                .setName('reason')
                .setDescription('Reason for removing timeout')
                .setRequired(false)
        );

    const privaStorePanelCmd = new SlashCommandBuilder()
        .setName('privastorepanel')
        .setDescription('Post the Private Store Purchase panel in this channel')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator);

    const claimCmd = new SlashCommandBuilder()
        .setName('claim')
        .setDescription('Claim this ticket and hide it from the seller role');

    const unclaimCmd = new SlashCommandBuilder()
        .setName('unclaim')
        .setDescription('Unclaim this ticket and show it again to the seller role');

    const shareFormulairePrdCmd = new SlashCommandBuilder()
        .setName('shareformualireprd')
        .setDescription('Share the product formulaire in all channels of the target category')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages);

    const resetFormulairePrdCmd = new SlashCommandBuilder()
        .setName('resetformulaireprd')
        .setDescription('Delete all messages in the target category and resend the formulaire')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages);

    const applySellerCmd = new SlashCommandBuilder()
        .setName('apply-seller')
        .setDescription('Set Seller & Staff On/Off status and post the apply banner panel')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addStringOption((opt) =>
            opt
                .setName('seller')
                .setDescription('Set Apply Seller On or Off')
                .setRequired(false)
                .addChoices(
                    { name: 'On', value: 'on' },
                    { name: 'Off', value: 'off' }
                )
        )
        .addStringOption((opt) =>
            opt
                .setName('staff')
                .setDescription('Set Apply Staff On or Off')
                .setRequired(false)
                .addChoices(
                    { name: 'On', value: 'on' },
                    { name: 'Off', value: 'off' }
                )
        );

    const teamCommands = typeof teamModule.getCommandBuilders === 'function'
        ? teamModule.getCommandBuilders()
        : [];

    const mediatorCommands = typeof mediatorModule.getCommandBuilders === 'function'
        ? mediatorModule.getCommandBuilders()
        : [];

    const gdnCommands = typeof gdnModule.getCommandBuilders === 'function'
        ? gdnModule.getCommandBuilders()
        : [];

    const invitesCommands = invitesModule.getCommandBuilders();
    const coinsCommands = coinsModule.getCommandBuilders();

    const rawCommands = [
        new SlashCommandBuilder()
            .setName('copy')
            .setDescription('Copy a custom emoji or image/GIF URL into this server')
            .addStringOption((option) =>
                option
                    .setName('emoji')
                    .setDescription('Custom Discord emoji (<:name:id> / <a:name:id>) or image/GIF URL')
                    .setRequired(true)
            )
            .addStringOption((option) =>
                option
                    .setName('name')
                    .setDescription('Optional custom emoji name')
                    .setRequired(false)
            )
            .toJSON(),
        new SlashCommandBuilder()
            .setName('feedbackpanel')
            .setDescription('Post the Feedback System panel in this channel')
            .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
            .toJSON(),
        new SlashCommandBuilder()
            .setName('donepanel')
            .setDescription('Post the Seller Done System panel in this channel')
            .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
            .toJSON(),
        new SlashCommandBuilder()
            .setName('rulespanel')
            .setDescription('Post the server rules panel in this channel')
            .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
            .toJSON(),
        new SlashCommandBuilder()
            .setName('mappanel')
            .setDescription('Post the server navigation map panel in this channel')
            .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
            .toJSON(),
        new SlashCommandBuilder()
            .setName('verify-setup')
            .setDescription('Setup the verification panel in this channel')
            .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
            .toJSON(),
        new SlashCommandBuilder()
            .setName('scammerpanel')
            .setDescription('Post the Scammer Protection panel in this channel')
            .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
            .toJSON(),
        privaStorePanelCmd.toJSON(),
        claimCmd.toJSON(),
        unclaimCmd.toJSON(),
        shareFormulairePrdCmd.toJSON(),
        resetFormulairePrdCmd.toJSON(),
        applySellerCmd.toJSON(),
        ...teamCommands,
        ...mediatorCommands,
        ...gdnCommands,
        ...invitesCommands,
        ...coinsCommands,
        profileCmd.toJSON(),
        pointCmd.toJSON(),
        warnCmd.toJSON(),
        taxCmd.toJSON(),
        buildAddScammerCmd('addscammer').toJSON(),
        removeScammerCmd.toJSON(),
        checkScammerCmd.toJSON(),
        banCmd.toJSON(),
        unbannedCmd.toJSON(),
        kickCmd.toJSON(),
        timeoutCmd.toJSON(),
        untimeoutCmd.toJSON()
    ];

    const seenNames = new Set();
    return rawCommands.filter((cmd) => {
        if (!cmd?.name || seenNames.has(cmd.name)) return false;
        seenNames.add(cmd.name);
        if (HIDDEN.includes(cmd.name)) cmd.default_member_permissions = '0';
        return true;
    });
}

async function registerSlashCommands(botClient) {
    if (!process.env.TOKEN || !botClient.user) return;

    try {
        const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);
        const commands = buildAllSlashCommands();

        const guilds = botClient.guilds.cache.size > 0
            ? botClient.guilds.cache
            : await botClient.guilds.fetch().catch(() => new Map());

        for (const [guildId] of guilds) {
            await rest.put(
                Routes.applicationGuildCommands(botClient.user.id, guildId),
                { body: commands }
            ).catch((err) => {
                console.error(`❌ Guild slash error (${guildId}):`, err.message);
            });
        }

        await rest.put(
            Routes.applicationCommands(botClient.user.id),
            { body: [] }
        ).catch(() => null);

        console.log(`✅ Registered ${commands.length} slash commands (Guild)`);
    } catch (err) {
        console.error('❌ registerSlashCommands failed:', err.message);
    }
}

function runWithTimeout(fn, label, timeoutMs = 20000) {
    return Promise.race([
        Promise.resolve().then(fn),
        new Promise((_, reject) =>
            setTimeout(() => reject(new Error(`${label} timed out after ${timeoutMs}ms`)), timeoutMs)
        )
    ]).catch((err) => {
        console.error(`⚠️ [Ready] ${label}:`, err.message);
    });
}

client.once('clientReady', async () => {
    console.log(`✅ Logged in as ${client.user.tag}`);

    registerSlashCommands(client).catch((err) => {
        console.error('❌ registerSlashCommands failed:', err.message);
    });

    await runWithTimeout(() => invitesModule.onReady(), 'invitesModule.onReady', 20000);
    webModule.onReady();
    await runWithTimeout(() => adsModule.onReady(), 'adsModule.onReady', 20000);
    if (typeof feedbackModule.onReady === 'function') {
        await runWithTimeout(() => feedbackModule.onReady(), 'feedbackModule.onReady', 15000);
    }
    if (typeof doneModule.onReady === 'function') {
        await runWithTimeout(() => doneModule.onReady(), 'doneModule.onReady', 15000);
    }
    if (typeof sellerXpModule.onReady === 'function') {
        await runWithTimeout(() => sellerXpModule.onReady(), 'sellerXpModule.onReady', 15000);
    }
    if (typeof vcModule.onReady === 'function') {
        await runWithTimeout(() => vcModule.onReady(), 'vcModule.onReady', 15000);
    }
    if (typeof scammersModule.onReady === 'function') {
        await runWithTimeout(() => scammersModule.onReady(), 'scammersModule.onReady', 15000);
    }
    if (typeof modModule.onReady === 'function') {
        await runWithTimeout(() => modModule.onReady(), 'modModule.onReady', 15000);
    }
    if (typeof privaStoreModule.onReady === 'function') {
        await runWithTimeout(() => privaStoreModule.onReady(), 'privaStoreModule.onReady', 15000);
    }
    if (typeof ticketModule.onReady === 'function') {
        await runWithTimeout(() => ticketModule.onReady(), 'ticketModule.onReady', 15000);
    }
    if (typeof ticketApplyModule.onReady === 'function') {
        await runWithTimeout(() => ticketApplyModule.onReady(), 'ticketApplyModule.onReady', 15000);
    }
    if (typeof formulaireModule.onReady === 'function') {
        await runWithTimeout(() => formulaireModule.onReady(), 'formulaireModule.onReady', 15000);
    }
});

client.on('channelCreate', async (channel) => {
    try {
        if (typeof transcriptModule.onChannelCreate === 'function') {
            await transcriptModule.onChannelCreate(channel);
        }
        if (typeof ticketModule.onChannelCreate === 'function') {
            await ticketModule.onChannelCreate(channel);
        }
        if (typeof ticketSupportModule.onChannelCreate === 'function') {
            await ticketSupportModule.onChannelCreate(channel);
        }
        if (typeof ticketApplyModule.onChannelCreate === 'function') {
            await ticketApplyModule.onChannelCreate(channel);
        }
    } catch (err) {
        console.error('❌ Error in channelCreate:', err);
    }
});

client.on('channelUpdate', async (oldChannel, newChannel) => {
    try {
        if (typeof transcriptModule.onChannelUpdate === 'function') {
            await transcriptModule.onChannelUpdate(oldChannel, newChannel);
        }
    } catch (err) {
        console.error('❌ Error in channelUpdate:', err);
    }
});

client.on('channelDelete', async (channel) => {
    try {
        if (typeof transcriptModule.onChannelDelete === 'function') {
            await transcriptModule.onChannelDelete(channel);
        }
    } catch (err) {
        console.error('❌ Error in channelDelete:', err);
    }
});

client.on('guildMemberAdd', async (member) => {
    await invitesModule.onGuildMemberAdd(member);

    try {
        await welcomeModule.onGuildMemberAdd(member);
        await verifyModule.onGuildMemberAdd(member);
        if (typeof scammersModule.onGuildMemberAdd === 'function') {
            await scammersModule.onGuildMemberAdd(member);
        }
    } catch (err) {
        console.error('❌ Error in guildMemberAdd:', err);
    }
});

client.on('guildMemberRemove', async (member) => {
    try {
        await invitesModule.onGuildMemberRemove(member);
    } catch (err) {
        console.error('❌ Error in guildMemberRemove:', err);
    }
});

client.on('guildMemberUpdate', async (oldMember, newMember) => {
    try {
        if (typeof newSellerStaffModule.onGuildMemberUpdate === 'function') {
            await newSellerStaffModule.onGuildMemberUpdate(oldMember, newMember);
        }
    } catch (err) {
        console.error('❌ Error in guildMemberUpdate:', err);
    }
});

client.on('voiceStateUpdate', async (oldState, newState) => {
    try {
        if (typeof vcModule.onVoiceStateUpdate === 'function') {
            await vcModule.onVoiceStateUpdate(oldState, newState);
        }
    } catch (err) {
        console.error('❌ Error in voiceStateUpdate:', err);
    }
});

client.on('messageDelete', async (message) => {
    try {
        if (typeof transcriptModule.onMessageDelete === 'function') {
            await transcriptModule.onMessageDelete(message);
        }
    } catch (err) {
        console.error('❌ Error in messageDelete:', err);
    }
});

client.on('messageCreate', async (message) => {
    try {
        if (!message?.guild || message.author?.bot || message.author?.id === client.user?.id) return;

        if (typeof transcriptModule.onMessageCreate === 'function') {
            await transcriptModule.onMessageCreate(message);
        }

        if (typeof gdnModule.onMessageCreate === 'function') {
            const handledByGdn = await gdnModule.onMessageCreate(message);
            if (handledByGdn) return;
        }

        if (typeof mediatorModule.onMessageCreate === 'function') {
            const handledByMediator = await mediatorModule.onMessageCreate(message);
            if (handledByMediator) return;
        }

        if (typeof antiLinkModule.onMessageCreate === 'function') {
            const handledByAntiLink = await antiLinkModule.onMessageCreate(message);
            if (handledByAntiLink) return;
        }

        if (typeof wordFilterWebhookModule.onMessageCreate === 'function') {
            const handledByWordFilter = await wordFilterWebhookModule.onMessageCreate(message);
            if (handledByWordFilter) return;
        }

        if (typeof ticketModule.onMessageCreate === 'function') {
            const handledByTicket = await ticketModule.onMessageCreate(message);
            if (handledByTicket) return;
        }

        if (typeof privaStoreModule.onMessageCreate === 'function') {
            const handledByPrivaStore = await privaStoreModule.onMessageCreate(message);
            if (handledByPrivaStore) return;
        }

        if (typeof taxModule.onMessageCreate === 'function') {
            const handledByTax = await taxModule.onMessageCreate(message);
            if (handledByTax) return;
        }

        if (typeof modModule.onMessageCreate === 'function') {
            const handledByMod = await modModule.onMessageCreate(message);
            if (handledByMod) return;
        }

        if (typeof scammersModule.onMessageCreate === 'function') {
            const handledByScammers = await scammersModule.onMessageCreate(message);
            if (handledByScammers) return;
        }

        if (typeof sellerXpModule.onMessageCreate === 'function') {
            await sellerXpModule.onMessageCreate(message);
        }

        const handledByAds = await adsModule.onMessageCreate(message);
        if (handledByAds) return;

        const handledByVerify = await verifyModule.onMessageCreate(message);
        if (handledByVerify) return;

        const handledByFeedback = await feedbackModule.onMessageCreate(message);
        if (handledByFeedback) return;

        const handledByDone = await doneModule.onMessageCreate(message);
        if (handledByDone) return;

        const handledByRules = typeof rulesModule.onMessageCreate === 'function'
            ? await rulesModule.onMessageCreate(message)
            : false;
        if (handledByRules) return;

        if (typeof mapModule.onMessageCreate === 'function') {
            await mapModule.onMessageCreate(message);
        }
    } catch (err) {
        console.error('❌ Error in messageCreate:', err);
    }
});

client.on('interactionCreate', async (interaction) => {
    try {
        if (await denyIfNotAllowed(interaction)) return;

        const handledByInvites = await invitesModule.onInteractionCreate(interaction);
        if (handledByInvites) return;

        const handledByCoins = await coinsModule.onInteractionCreate(interaction);
        if (handledByCoins) return;

        if (typeof gdnModule.onInteractionCreate === 'function') {
            const handledByGdn = await gdnModule.onInteractionCreate(interaction);
            if (handledByGdn) return;
        }

        if (typeof mediatorModule.onInteractionCreate === 'function') {
            const handledByMediator = await mediatorModule.onInteractionCreate(interaction);
            if (handledByMediator) return;
        }

        if (typeof formulaireModule.onInteractionCreate === 'function') {
            const handledByFormulaire = await formulaireModule.onInteractionCreate(interaction);
            if (handledByFormulaire) return;
        }

        if (typeof teamModule.onInteractionCreate === 'function') {
            const handledByTeam = await teamModule.onInteractionCreate(interaction);
            if (handledByTeam) return;
        }

        if (typeof ticketApplyModule.onInteractionCreate === 'function') {
            const handledByTicketApply = await ticketApplyModule.onInteractionCreate(interaction);
            if (handledByTicketApply) return;
        }

        if (typeof ticketSupportModule.onInteractionCreate === 'function') {
            const handledByTicketSupport = await ticketSupportModule.onInteractionCreate(interaction);
            if (handledByTicketSupport) return;
        }

        if (typeof ticketModule.onInteractionCreate === 'function') {
            const handledByTicket = await ticketModule.onInteractionCreate(interaction);
            if (handledByTicket) return;
        }

        if (typeof privaStoreModule.onInteractionCreate === 'function') {
            const handledByPrivaStore = await privaStoreModule.onInteractionCreate(interaction);
            if (handledByPrivaStore) return;
        }

        if (typeof taxModule.onInteractionCreate === 'function') {
            const handledByTax = await taxModule.onInteractionCreate(interaction);
            if (handledByTax) return;
        }

        if (typeof modModule.onInteractionCreate === 'function') {
            const handledByMod = await modModule.onInteractionCreate(interaction);
            if (handledByMod) return;
        }

        if (typeof scammersModule.onInteractionCreate === 'function') {
            const handledByScammers = await scammersModule.onInteractionCreate(interaction);
            if (handledByScammers) return;
        }

        if (interaction.isChatInputCommand() && interaction.commandName === 'copy') {
            await interaction.deferReply({
                flags: MessageFlags.Ephemeral
            });

            const guild = interaction.guild;
            if (!guild) {
                return interaction.editReply('❌ This command can only be used in a server.');
            }

            const rawEmoji = interaction.options.getString('emoji', true).trim();
            const customName = interaction.options.getString('name');

            let emojiUrl = null;
            let emojiName = customName;

            const customEmojiRegex = /^<(a)?:(\w+):(\d+)>$/;
            const match = rawEmoji.match(customEmojiRegex);

            if (match) {
                const isAnimated = Boolean(match[1]);
                emojiName = emojiName || match[2];
                const emojiId = match[3];
                const extension = isAnimated ? 'gif' : 'png';
                emojiUrl = `https://cdn.discordapp.com/emojis/${emojiId}.${extension}`;
            } else if (rawEmoji.startsWith('http://') || rawEmoji.startsWith('https://')) {
                emojiUrl = rawEmoji;
                emojiName = emojiName || `emoji_${Date.now()}`;
            }

            if (!emojiUrl) {
                return interaction.editReply(
                    '❌ **Error:** That is not a valid custom emoji! Provide a custom Discord emoji or an image/GIF URL.'
                );
            }

            emojiName = sanitizeEmojiName(emojiName);

            try {
                const createdEmoji = await guild.emojis.create({
                    attachment: emojiUrl,
                    name: emojiName
                });

                const emojiMarkup = createdEmoji.toString();

                if (interaction.channel && interaction.channel.type === ChannelType.GuildText) {
                    await interaction.channel.send(
                        `✅ ${createdEmoji} **Emoji added successfully!**\n\`\`\`\n${emojiMarkup}\n\`\`\``
                    );
                }

                return interaction.editReply(
                    `✅ **Emoji added successfully:** ${createdEmoji} (\`:${createdEmoji.name}:\`)`
                );
            } catch (error) {
                console.error('❌ Error in copy command:', error);
                return interaction.editReply(
                    '❌ **Failed to add emoji!** Make sure the bot has the **Manage Emojis and Stickers** permission.'
                );
            }
        }

        const handledBySellerXp = await sellerXpModule.onInteractionCreate(interaction);
        if (handledBySellerXp) return;

        const handledByAds = await adsModule.onInteractionCreate(interaction);
        if (handledByAds) return;

        const handledByFeedback = await feedbackModule.onInteractionCreate(interaction);
        if (handledByFeedback) return;

        const handledByDone = await doneModule.onInteractionCreate(interaction);
        if (handledByDone) return;

        const handledByRules = typeof rulesModule.onInteractionCreate === 'function'
            ? await rulesModule.onInteractionCreate(interaction)
            : false;
        if (handledByRules) return;

        const handledByMap = typeof mapModule.onInteractionCreate === 'function'
            ? await mapModule.onInteractionCreate(interaction)
            : false;
        if (handledByMap) return;

        const handledByWarn = typeof warnModule.onInteractionCreate === 'function'
            ? await warnModule.onInteractionCreate(interaction)
            : false;
        if (handledByWarn) return;

        await verifyModule.onInteractionCreate(interaction);
    } catch (err) {
        console.error('❌ Error in interactionCreate:', err);
    }
});

function shutdownBot() {
    if (typeof adsModule.destroy === 'function') adsModule.destroy();
    if (typeof vcModule.destroy === 'function') vcModule.destroy();
    if (typeof wordFilterWebhookModule.destroy === 'function') wordFilterWebhookModule.destroy();
    if (typeof privaStoreModule.destroy === 'function') privaStoreModule.destroy();
    process.exit(0);
}

process.on('SIGINT', shutdownBot);
process.on('SIGTERM', shutdownBot);

client.login(process.env.TOKEN);
