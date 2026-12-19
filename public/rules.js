const fs = require('node:fs');
const path = require('node:path');
const {
    ContainerBuilder,
    TextDisplayBuilder,
    MediaGalleryBuilder,
    MediaGalleryItemBuilder,
    SeparatorBuilder,
    SeparatorSpacingSize,
    ActionRowBuilder,
    StringSelectMenuBuilder,
    ButtonBuilder,
    ButtonStyle,
    AttachmentBuilder,
    PermissionFlagsBits,
    MessageFlags,
    SlashCommandBuilder,
    REST,
    Routes
} = require('discord.js');

const COMMAND_NAME = 'rulespanel';
const SELECT_MENU_ID = 'rules:select_category';
const LANG_BTN_PREFIX = 'rules:lang:';
const ACCENT_GOLD = 0xf59f00;
const RULES_BANNER_PATH = path.join(process.cwd(), 'rules-banner.png');

const RULES_DATA = {
    general: {
        label: 'General Rules',
        description: 'Basic rules for all members',
        colorHex: 0x3b82f6,
        en: {
            title: 'General Rules',
            subtitle: 'Basic rules for all members.',
            body:
                '**Rules**\n' +
                '1. Respect everyone\n' +
                '2. No politics or religion\n' +
                '3. Use channels correctly\n' +
                '4. No links or invites without permission\n' +
                '5. Do not ask for promotions or roles\n' +
                '6. Staff may act as needed',
            footer: 'Golden S',
            toggleLabel: 'Arabic'
        },
        ar: {
            title: 'القوانين العامة',
            subtitle: 'قواعد أساسية لجميع الأعضاء.',
            body:
                '**القوانين**\n' +
                '1. احترام الجميع\n' +
                '2. لا سياسة ولا دين\n' +
                '3. استخدم القنوات بشكل صحيح\n' +
                '4. لا روابط أو دعوات بدون إذن\n' +
                '5. لا تطلب ترقيات أو رتب\n' +
                '6. الإدارة لها الحق في اتخاذ أي قرار',
            footer: 'Golden S',
            toggleLabel: 'English'
        }
    },
    server: {
        label: 'Server Rules',
        description: 'Keep the server safe and organized',
        colorHex: 0x22c55e,
        en: {
            title: 'Server Rules',
            subtitle: 'Keep the server safe and organized.',
            body:
                '**Rules**\n' +
                '1. No insults or harassment\n' +
                '2. Do not ask for credits, nitro, or roles\n' +
                '3. No politics or religion\n' +
                '4. No spam\n' +
                '5. Open tickets only for real reasons\n' +
                '6. No illegal or prohibited content\n' +
                '7. Follow Discord Guidelines: https://discord.com/guidelines',
            footer: 'Golden S',
            toggleLabel: 'Arabic'
        },
        ar: {
            title: 'قوانين السيرفر',
            subtitle: 'حافظ على أمان وتنظيم السيرفر.',
            body:
                '**القوانين**\n' +
                '1. ممنوع السب أو المضايقة\n' +
                '2. لا تطلب كريديت أو نيترو أو رتب\n' +
                '3. لا سياسة ولا دين\n' +
                '4. ممنوع السبام\n' +
                '5. افتح التذاكر لأسباب حقيقية فقط\n' +
                '6. ممنوع المحتوى غير القانوني أو المحظور\n' +
                '7. التزم بإرشادات ديسكورد: https://discord.com/guidelines',
            footer: 'Golden S',
            toggleLabel: 'English'
        }
    },
    seller: {
        label: 'Seller Rules',
        description: 'Required for all sellers',
        colorHex: 0xf59f00,
        en: {
            title: 'Seller Rules',
            subtitle: 'Required for all sellers.',
            body:
                '**Store rules**\n' +
                '1. Respect all sellers\n' +
                '2. Do not enter another seller ticket without permission\n' +
                '3. Do not interfere with another seller customer\n' +
                '4. Reports: <#1581408813007900752>\n' +
                '5. Each violation = warning role, max warnings = role removal\n' +
                '6. Warranty: first week only, no warnings\n' +
                '7. Deals above 10M require a mediator\n' +
                '8. Use /claim on your tickets\n\n' +
                '**Role removal**\n' +
                '+18 content | role removal\n' +
                'Refusing middleman | role removal\n' +
                'Posting credit methods | role removal\n' +
                'Unauthorized @everyone | role removal\n' +
                'Buying or selling credits | role removal\n' +
                'Promoting another server | role removal\n' +
                'Products requiring joining another server | role removal\n' +
                'Tools or hacking | role removal\n' +
                'Absence without reason | role removal\n' +
                'Refusing mediator | server ban\n\n' +
                '**Warning**\n' +
                'Word obfuscation (SH0P, V1SA...) | 2 warnings\n' +
                'Selling in rooms that are not yours | 2 warnings\n' +
                'Copying another seller ad | 2 warnings\n' +
                'Wrong channel | warning\n' +
                'Spam or begging | warning\n' +
                'Copying another seller post | warning\n' +
                'Using # in posts | warning\n' +
                'Incorrect spoiler formatting | warning\n' +
                'Discord account screenshots | warning',
            footer: 'Golden S',
            toggleLabel: 'Arabic'
        },
        ar: {
            title: 'قوانين البائعين',
            subtitle: 'إلزامية لجميع البائعين.',
            body:
                '**قوانين المتجر**\n' +
                '1. احترام جميع البائعين\n' +
                '2. ممنوع دخول تذكرة بائع آخر بدون إذن\n' +
                '3. ممنوع التدخل مع زبون بائع آخر\n' +
                '4. البلاغات: <#1581408813007900752>*\n' +
                '5. كل مخالفة = رتبة تحذير، والحد الأقصى للتحذيرات = إزالة الرتبة\n' +
                '6. الضمان: الأسبوع الأول فقط، بدون تحذيرات\n' +
                '7. الصفقات فوق 10M تتطلب وسيطاً\n' +
                '8. استخدم /claim في تذاكرك\n\n' +
                '**إزالة الرتبة**\n' +
                'محتوى +18 | إزالة الرتبة\n' +
                'رفض الوسيط | إزالة الرتبة\n' +
                'نشر طرق الكريديت | إزالة الرتبة\n' +
                'منشن @everyone بدون إذن | إزالة الرتبة\n' +
                'شراء أو بيع الكريديت | إزالة الرتبة\n' +
                'الترويج لسيرفر آخر | إزالة الرتبة\n' +
                'منتجات تتطلب دخول سيرفر آخر | إزالة الرتبة\n' +
                'أدوات أو اختراق | إزالة الرتبة\n' +
                'الغياب بدون سبب | إزالة الرتبة\n' +
                'رفض الوسيط | باند من السيرفر\n\n' +
                '**التحذيرات**\n' +
                'تمويه الكلمات (SH0P, V1SA...) | تحذيران\n' +
                'البيع في غرف ليست لك | تحذيران\n' +
                'نسخ إعلان بائع آخر | تحذيران\n' +
                'قناة خاطئة | تحذير\n' +
                'سبام أو تسول | تحذير\n' +
                'نسخ منشور بائع آخر | تحذير\n' +
                'استخدام # في المنشورات | تحذير\n' +
                'تنسيق سبويلر خاطئ | تحذير\n' +
                'لقطات شاشة لحساب ديسكورد | تحذير',
            footer: 'Golden S',
            toggleLabel: 'English'
        }
    },
    private_room: {
        label: 'Private Room Rules',
        description: 'Seller role required. 10 warnings = room deleted',
        colorHex: 0xec4899,
        en: {
            title: 'Private Room Rules',
            subtitle: 'Seller role required. 10 warnings = room deleted.',
            body:
                '**Access and mentions**\n' +
                'Seller role required\n' +
                '@everyone allowed for sellers with this role\n' +
                '@everyone — every 6 hours\n' +
                '@here — every 3 hours\n' +
                '<@&1581408567448043701> — every 2.5 hours\n\n' +
                '**Role removal**\n' +
                '+18 content | role removal\n' +
                'Refusing middleman | role removal\n' +
                'Posting credit methods | role removal\n' +
                'Unauthorized @everyone | role removal\n' +
                'Buying or selling credits | role removal\n' +
                'Promoting another server | role removal\n' +
                'Products requiring joining another server | role removal\n' +
                'Tools or hacking | role removal',
            footer: 'Golden S',
            toggleLabel: 'Arabic'
        },
        ar: {
            title: 'قوانين الغرف الخاصة',
            subtitle: 'يتطلب رتبة بائع. 10 تحذيرات = حذف الغرفة.',
            body:
                '**الصلاحيات والمنشن**\n' +
                'رتبة البائع مطلوبة\n' +
                'منشن @everyone مسموح للبائعين بهذه الرتبة\n' +
                '@everyone — كل 6 ساعات\n' +
                '@here — كل 3 ساعات\n' +
                '<@&1581408567448043701> — كل ساعتين ونصف\n\n' +
                '**إزالة الرتبة**\n' +
                'محتوى +18 | إزالة الرتبة\n' +
                'رفض الوسيط | إزالة الرتبة\n' +
                'نشر طرق الكريديت | إزالة الرتبة\n' +
                'منشن @everyone بدون إذن | إزالة الرتبة\n' +
                'شراء أو بيع الكريديت | إزالة الرتبة\n' +
                'الترويج لسيرفر آخر | إزالة الرتبة\n' +
                'منتجات تتطلب دخول سيرفر آخر | إزالة الرتبة\n' +
                'أدوات أو اختراق | إزالة الرتبة',
            footer: 'Golden S',
            toggleLabel: 'English'
        }
    },
    report: {
        label: 'Report Rules',
        description: 'How to submit a valid report',
        colorHex: 0xef4444,
        en: {
            title: 'Report Rules',
            subtitle: 'How to submit a valid report.',
            body:
                '**Rules**\n' +
                '1. Include evidence\n' +
                '2. False reports = punishment\n' +
                '3. Do not spam reports\n' +
                '4. Reports reviewed by priority',
            footer: 'Golden S',
            toggleLabel: 'Arabic'
        },
        ar: {
            title: 'قوانين البلاغات',
            subtitle: 'كيفية تقديم بلاغ صحيح.',
            body:
                '**القوانين**\n' +
                '1. أرفق دليلاً واضحاً\n' +
                '2. البلاغات الكاذبة = عقوبة\n' +
                '3. لا ترسل بلاغات متكررة (سبام)\n' +
                '4. تُراجع البلاغات حسب الأولوية',
            footer: 'Golden S',
            toggleLabel: 'English'
        }
    }
};

function buildRulesPanelPayload(guildName = 'Golden S') {
    const headerText =
        `## ${guildName} Rules\n` +
        `By being in this server, you agree to follow the rules below.\n` +
        `Select a category from the menu to read the full list.`;

    const menu = new StringSelectMenuBuilder()
        .setCustomId(SELECT_MENU_ID)
        .setPlaceholder('Choose a category')
        .addOptions(
            Object.entries(RULES_DATA).map(([key, item]) => ({
                label: item.label,
                description: item.description,
                value: key
            }))
        );

    const files = [];
    const hasBanner = fs.existsSync(RULES_BANNER_PATH);

    if (hasBanner) {
        files.push(new AttachmentBuilder(RULES_BANNER_PATH, { name: 'rules-banner.png' }));
    } else {
        console.warn(`⚠️ [Rules] Banner file not found at: ${RULES_BANNER_PATH}`);
    }

    const container = new ContainerBuilder()
        .setAccentColor(ACCENT_GOLD)
        .addTextDisplayComponents(new TextDisplayBuilder().setContent(headerText))
        .addTextDisplayComponents(new TextDisplayBuilder().setContent(`-# ${guildName}`));

    if (hasBanner) {
        container.addMediaGalleryComponents(
            new MediaGalleryBuilder().addItems(
                new MediaGalleryItemBuilder().setURL('attachment://rules-banner.png')
            )
        );
    }

    container
        .addSeparatorComponents(
            new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true)
        )
        .addActionRowComponents(new ActionRowBuilder().addComponents(menu));

    return {
        components: [container],
        files,
        flags: MessageFlags.IsComponentsV2
    };
}

function buildCategoryRulePayload(categoryKey, lang = 'en') {
    const cat = RULES_DATA[categoryKey] || RULES_DATA.general;
    const safeLang = lang === 'ar' ? 'ar' : 'en';
    const nextLang = safeLang === 'en' ? 'ar' : 'en';
    const contentObj = cat[safeLang];

    const mainText =
        `## ${contentObj.title}\n` +
        `${contentObj.subtitle}\n\n` +
        `${contentObj.body}`;

    const langBtn = new ButtonBuilder()
        .setCustomId(`${LANG_BTN_PREFIX}${categoryKey}:${nextLang}`)
        .setLabel(contentObj.toggleLabel)
        .setStyle(ButtonStyle.Secondary);

    const container = new ContainerBuilder()
        .setAccentColor(cat.colorHex)
        .addTextDisplayComponents(new TextDisplayBuilder().setContent(mainText))
        .addTextDisplayComponents(new TextDisplayBuilder().setContent(`-# ${contentObj.footer}`))
        .addActionRowComponents(new ActionRowBuilder().addComponents(langBtn));

    return {
        components: [container],
        flags: MessageFlags.Ephemeral | MessageFlags.IsComponentsV2
    };
}

function createRulesModule(client, config = {}) {
    async function registerSlashCommand(botClient) {
        const token = config.token || process.env.TOKEN;
        if (!token || !botClient.user) return;

        const existing = await new REST({ version: '10' })
            .setToken(token)
            .get(Routes.applicationCommands(botClient.user.id))
            .catch(() => []);

        const rulesCmd = new SlashCommandBuilder()
            .setName(COMMAND_NAME)
            .setDescription('Post the server rules panel in this channel')
            .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
            .toJSON();

        const merged = new Map();
        for (const cmd of Array.isArray(existing) ? existing : []) {
            merged.set(cmd.name, cmd);
        }
        merged.set(rulesCmd.name, rulesCmd);

        await new REST({ version: '10' })
            .setToken(token)
            .put(Routes.applicationCommands(botClient.user.id), {
                body: Array.from(merged.values())
            });
    }

    async function onReady() {
        await registerSlashCommand(client).catch((err) => {
            console.error('❌ [Rules] Slash register error:', err.message);
        });
    }

    async function onMessageCreate(message) {
        if (!message.guild || message.author.bot) return false;
        const prefix = config.prefix || '+';
        if (message.content.trim() !== `${prefix}${COMMAND_NAME}`) return false;

        const isAdmin = message.member?.permissions?.has(PermissionFlagsBits.Administrator);
        if (!isAdmin) {
            const deny = await message.channel.send(
                `❌ ${message.author}, only **Administrators** can use \`${prefix}${COMMAND_NAME}\`.`
            ).catch(() => null);
            if (deny) setTimeout(() => deny.delete().catch(() => {}), 5000);
            return true;
        }

        await message.delete().catch(() => {});
        const payload = buildRulesPanelPayload(message.guild.name || 'Golden S');
        await message.channel.send(payload);
        return true;
    }

    async function onInteractionCreate(interaction) {
        if (!interaction.inGuild()) return false;

        if (interaction.isChatInputCommand() && interaction.commandName === COMMAND_NAME) {
            if (!interaction.memberPermissions?.has(PermissionFlagsBits.Administrator)) {
                await interaction.reply({
                    content: '❌ Only **Administrators** can use `/rulespanel`.',
                    flags: MessageFlags.Ephemeral
                });
                return true;
            }

            await interaction.deferReply({ flags: MessageFlags.Ephemeral });
            const payload = buildRulesPanelPayload(interaction.guild.name || 'Golden S');
            await interaction.channel.send(payload);
            await interaction.editReply('✅ Rules panel posted.');
            return true;
        }

        if (interaction.isStringSelectMenu() && interaction.customId === SELECT_MENU_ID) {
            const chosenKey = interaction.values[0];
            const payload = buildCategoryRulePayload(chosenKey, 'en');
            await interaction.reply(payload);
            return true;
        }

        if (interaction.isButton() && interaction.customId.startsWith(LANG_BTN_PREFIX)) {
            const raw = interaction.customId.slice(LANG_BTN_PREFIX.length);
            const parts = raw.split(':');
            const categoryKey = parts[0];
            const targetLang = parts[1] === 'ar' ? 'ar' : 'en';

            const payload = buildCategoryRulePayload(categoryKey, targetLang);
            await interaction.update({
                components: payload.components,
                flags: MessageFlags.Ephemeral | MessageFlags.IsComponentsV2
            });
            return true;
        }

        return false;
    }

    return {
        onReady,
        onMessageCreate,
        onInteractionCreate
    };
}

module.exports = { createRulesModule, RULES_DATA };
