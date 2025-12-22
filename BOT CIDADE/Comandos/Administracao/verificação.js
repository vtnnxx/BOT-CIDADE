const Discord = require("discord.js");
const {
    ContainerBuilder,
    TextDisplayBuilder,
    SeparatorBuilder,
    SeparatorSpacingSize,
    MessageFlags,
    ActionRowBuilder,
    SelectMenuBuilder,
    ButtonBuilder,
    ButtonStyle
} = require("discord.js");

const VerificationLog = require("../../models/verificacaoLog");

const CAPTCHA_IMAGES = [
    { url: 'https://i.imgur.com/E0exeOB.png', correctOption: 'A' },
    { url: 'https://i.imgur.com/bjYl2Qo.png', correctOption: 'B' },
    { url: 'https://i.imgur.com/cnb0FfA.png', correctOption: 'C' },
];

module.exports = {
    name: "verificação",
    description: "Enviar ou atualizar a mensagem de verificação.",
    type: Discord.ApplicationCommandType.ChatInput,
    options: [
        {
            name: "canal",
            description: "Escolha o canal para enviar a verificação.",
            type: Discord.ApplicationCommandOptionType.Channel,
            required: true,
        },
        {
            name: "cargo",
            description: "Escolha o cargo após verificação.",
            type: Discord.ApplicationCommandOptionType.Role,
            required: true,
        }
    ],

    run: async (client, interaction) => {

        if (!interaction.member.permissions.has(Discord.PermissionFlagsBits.Administrator)) {
            return interaction.reply({
                content: `Você não tem permissão para usar este comando.`,
                ephemeral: true
            });
        }

        const chat = interaction.options.getChannel("canal");
        const cargo = interaction.options.getRole("cargo");

        // --------------------------------------------------
        // BOTÃO INICIAR
        // --------------------------------------------------
        const buttonRow = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId('start-verification')
                .setLabel('Iniciar verificação')
                .setEmoji('<:pesquisa:1448437204807581878>')
                .setStyle(ButtonStyle.Secondary)
        );

        // --------------------------------------------------
        // CONTAINER PRINCIPAL
        // --------------------------------------------------
        const container = new ContainerBuilder()
            .addTextDisplayComponents(
                new TextDisplayBuilder()
                    .setContent(`## <:pesquisa:1448437204807581878> Sistema de Verificação - ${interaction.guild.name}`)
            )
            .addSeparatorComponents(
                new SeparatorBuilder()
                    .setSpacing(SeparatorSpacingSize.Small)
                    .setDivider(true)
            )
            .addTextDisplayComponents(
                new TextDisplayBuilder()
                    .setContent(
                        `Para garantir a segurança do servidor, realize a verificação abaixo para provar que você não é um robô.`
                    )
            )
            .addSeparatorComponents(
                new SeparatorBuilder()
                    .setSpacing(SeparatorSpacingSize.Small)
                    .setDivider(true)
            )
            .addMediaGalleryComponents(
                new Discord.MediaGalleryBuilder({
                    items: [{ media: { url: 'https://i.imgur.com/7jkcWlF.png' } }]
                })
            )
            .addSeparatorComponents(
                new SeparatorBuilder()
                    .setSpacing(SeparatorSpacingSize.Small)
                    .setDivider(true)
            )
            .addActionRowComponents(buttonRow);

        // --------------------------------------------------
        // 🔍 BUSCAR / EDITAR (PADRÃO /CONNECT)
        // --------------------------------------------------
        const mensagens = await chat.messages.fetch({ limit: 10 });
        const botMsg = mensagens.find(m => m.author.id === client.user.id);

        if (botMsg) {
            await botMsg.edit({
                components: [container],
                flags: MessageFlags.IsComponentsV2
            });

            await interaction.reply({
                content: "Painel de verificação **atualizado com sucesso**!",
                ephemeral: true
            });

        } else {
            await chat.send({
                components: [container],
                flags: MessageFlags.IsComponentsV2
            });

            await interaction.reply({
                content: "Painel de verificação **enviado com sucesso**!",
                ephemeral: true
            });
        }

        await VerificationLog.create({
            guildId: interaction.guild.id,
            channelId: chat.id,

            actions: [
                {
                    type: "PANEL",
                    details: "Painel de verificação enviado/atualizado"
                }
            ]
        });


        // --------------------------------------------------
        // INTERAÇÕES (CAPTCHA)
        // --------------------------------------------------
        client.on('interactionCreate', async (i) => {
            if (!i.isButton() && !i.isSelectMenu()) return;

            // BOTÃO INICIAR
            if (i.isButton() && i.customId === 'start-verification') {

                await VerificationLog.findOneAndUpdate(
                    {
                        guildId: i.guild.id,
                        userId: i.user.id
                    },
                    {
                        $setOnInsert: {
                            guildId: i.guild.id,
                            userId: i.user.id,
                            userTag: i.user.tag,
                            channelId: i.channel.id
                        },
                        $push: {
                            actions: {
                                type: "START",
                                details: "Usuário iniciou a verificação"
                            }
                        }
                    },
                    { upsert: true }
                );


                const captcha = CAPTCHA_IMAGES[Math.floor(Math.random() * CAPTCHA_IMAGES.length)];

                const selectMenu = new ActionRowBuilder().addComponents(
                    new SelectMenuBuilder()
                        .setCustomId('captcha-select')
                        .setPlaceholder('Selecione a sequência correta')
                        .addOptions([
                            { label: 'GQK PNB', value: 'A' },
                            { label: 'YDA OXZ', value: 'B' },
                            { label: 'KOK IRL', value: 'C' },
                        ])
                );

                const captchaContainer = new ContainerBuilder()
                    .addTextDisplayComponents(
                        new TextDisplayBuilder()
                            .setContent(`**Olá ${i.user}, complete o CAPTCHA abaixo:**`)
                    )
                    .addSeparatorComponents(
                        new SeparatorBuilder()
                            .setSpacing(SeparatorSpacingSize.Small)
                            .setDivider(true)
                    )
                    .addMediaGalleryComponents(
                        new Discord.MediaGalleryBuilder({
                            items: [{ media: { url: captcha.url } }]
                        })
                    )
                    .addActionRowComponents(selectMenu);

                await i.reply({
                    components: [captchaContainer],
                    ephemeral: true,
                    flags: MessageFlags.IsComponentsV2
                });

                const filter = (m) => m.user.id === i.user.id;
                const collector = i.channel.createMessageComponentCollector({ filter, time: 15000 });

                collector.on('collect', async (menu) => {
                    if (menu.customId !== 'captcha-select') return;

                    const success = new ContainerBuilder()
                        .setAccentColor(0x2ECC71)
                        .addTextDisplayComponents(
                            new TextDisplayBuilder().setContent(`✅ Verificação concluída com sucesso!`)
                        );

                    const fail = new ContainerBuilder()
                        .setAccentColor(0xD43737)
                        .addTextDisplayComponents(
                            new TextDisplayBuilder().setContent(`❌ Resposta incorreta. Tente novamente.`)
                        );

                    if (menu.values[0] === captcha.correctOption) {

                        await VerificationLog.updateOne(
                            { userId: menu.user.id, guildId: menu.guild.id },
                            {
                                $push: {
                                    actions: {
                                        type: "SUCCESS",
                                        details: "Captcha resolvido com sucesso",
                                        selectedOption: menu.values[0],
                                        correctOption: captcha.correctOption
                                    }
                                }
                            }
                        );

                        await menu.update({ components: [success] });
                        const member = await menu.guild.members.fetch(menu.user.id);
                        await member.roles.add(cargo.id);
                        collector.stop('correct');
                    } else {

                        await VerificationLog.updateOne(
                            { userId: menu.user.id, guildId: menu.guild.id },
                            {
                                $push: {
                                    actions: {
                                        type: "FAIL",
                                        details: "Captcha incorreto",
                                        selectedOption: menu.values[0],
                                        correctOption: captcha.correctOption
                                    }
                                }
                            }
                        );

                        await menu.update({ components: [fail] });
                    }
                });

                collector.on('end', async (_, reason) => {
                    if (reason !== 'correct') {

                        if (reason !== 'correct') {
                            await VerificationLog.updateOne(
                                { userId: i.user.id, guildId: i.guild.id },
                                {
                                    $push: {
                                        actions: {
                                            type: "TIMEOUT",
                                            details: "Tempo esgotado na verificação"
                                        }
                                    }
                                }
                            );
                        }

                        const timeout = new ContainerBuilder()
                            .setAccentColor(0xD43737)
                            .addTextDisplayComponents(
                                new TextDisplayBuilder().setContent(`⏳ Tempo esgotado.`)
                            );

                        await i.editReply({ components: [timeout] });
                    }
                });
            }
        });
    }
};
