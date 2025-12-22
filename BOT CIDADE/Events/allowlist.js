// events/whitelistButtons.js
const Discord = require("discord.js");
const {
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    ChannelType,
    PermissionsBitField,
    ContainerBuilder,
    TextDisplayBuilder,
    SeparatorBuilder,
    SeparatorSpacingSize,
    ModalBuilder,
    TextInputBuilder,
    TextInputStyle
} = require("discord.js");

const client = require('../index');

const WhitelistLog = require("../models/whitelistLog");

// CONFIGURAÇÕES IMPORTANTES (ajuste os IDs conforme seu servidor)
const CATEGORY_ID = "1448733931959746768";
const LOGS_CODIGUIN_CHANNEL_ID = "1450521750894018610";
const LOGS_CHANNEL_ID = "1448734146510983313";
const ROLE_PADRAO_ID = "1445112396497817620";
const ROLE_ANALISE_ID = "1445112396816322713";
const ROLE_APROVADO_ID = "1445112396816322712";
const RESULTADOS_APROVADO = "1445112397336416403";
const RESULTADOS_REPROVADO = "1445112397336416404";

// PERGUNTAS
const questions = [
    "Qual seu nome e sua idade? (REAL)",
    "Você já participou de outro servidor de RP?",
    "Explique o que é RDM.",
    "Explique o que é VDM.",
    "Explique o que é PowerGaming.",
    "Explique o que é MetaGaming.",
    "Conte a história completa do seu personagem:"
];

// Clique no botão "Começar Whitelist"
client.on("interactionCreate", async (interaction) => {
    if (!interaction.isButton()) return;
    if (interaction.customId !== "start_whitelist") return;

    const usedCodiguin = await Codiguin.findOne({
        userId: interaction.user.id,
        used: true
    });

    if (usedCodiguin) {
        return interaction.reply({
            content: "🎟️ Você já entrou utilizando **codiguin**, não é necessário fazer allowlist.",
            ephemeral: true
        });
    }

    // Criar canal privado
    const channel = await interaction.guild.channels.create({
        name: `allowlist-${interaction.user.username}`,
        type: ChannelType.GuildText,
        parent: CATEGORY_ID,
        permissionOverwrites: [
            {
                id: interaction.guild.id,
                deny: [PermissionsBitField.Flags.ViewChannel]
            },
            {
                id: interaction.user.id,
                allow: [
                    PermissionsBitField.Flags.ViewChannel,
                    PermissionsBitField.Flags.SendMessages, // apenas texto
                    PermissionsBitField.Flags.ReadMessageHistory
                ],
                deny: [
                    PermissionsBitField.Flags.AttachFiles,
                    PermissionsBitField.Flags.EmbedLinks,
                    PermissionsBitField.Flags.UseApplicationCommands,
                    PermissionsBitField.Flags.AddReactions,
                    PermissionsBitField.Flags.SendTTSMessages,
                    PermissionsBitField.Flags.SendVoiceMessages,
                    PermissionsBitField.Flags.SendPolls
                ]
            },
            {
                id: client.user.id,
                allow: [
                    PermissionsBitField.Flags.ViewChannel,
                    PermissionsBitField.Flags.SendMessages,
                    PermissionsBitField.Flags.EmbedLinks
                ]
            }
        ]
    });

    await WhitelistLog.create({
        guildId: interaction.guild.id,
        channelId: channel.id,

        userId: interaction.user.id,
        userTag: interaction.user.tag,

        answers: [],

        actions: [
            {
                type: "CREATE",
                details: "Allowlist iniciada"
            }
        ]
    });



    await interaction.reply({
        content: `<:alertar:1448437056668831965> Sua sala de allowlist foi criada: ${channel}`,
        ephemeral: true
    });

    startWhitelist(interaction.user, channel, client);
});

// SISTEMA DE PERGUNTAS USANDO CONTAINERS V2
async function startWhitelist(user, channel, client) {

    let answers = [];
    let index = 0;
    let containerMsg;

    sendQuestion();

    // Enviar container da pergunta
    async function sendQuestion() {

        if (index >= questions.length) return sendFinalStep();

        const container = new ContainerBuilder()
            .addTextDisplayComponents(
                new TextDisplayBuilder()
                    .setContent(`<:prancheta:1448437219131002973> **Allowlist – Pergunta ${index + 1}**`)
            )
            .addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small))
            .addTextDisplayComponents(
                new TextDisplayBuilder()
                    .setContent(questions[index])
            )
            .addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small))
            .addTextDisplayComponents(
                new TextDisplayBuilder()
                    .setContent("<:conversa:1448437118597861467> Responda abaixo no chat.")
            );

        if (!containerMsg) {
            containerMsg = await channel.send({
                content: " ",
                components: [container],
                flags: Discord.MessageFlags.IsComponentsV2
            });
        } else {
            await containerMsg.edit({
                content: " ",
                components: [container],
                flags: Discord.MessageFlags.IsComponentsV2
            });
        }

        collectAnswer();
    }

    // Coletar resposta
    function collectAnswer() {
        const collector = channel.createMessageCollector({
            filter: msg => msg.author.id === user.id,
            max: 1,
            time: 120000
        });

        collector.on("collect", msg => {

            answers.push({
                question: questions[index],
                answer: msg.content
            });

            if (index + 1 === questions.length) {
                channel.permissionOverwrites.edit(user.id, {
                    SendMessages: false
                }).catch(() => { });
            }

            msg.delete().catch(() => { });

            index++;
            sendQuestion();
        });

        collector.on("end", collected => {
            if (collected.size === 0) {
                channel.send("<:relogio:1448437228039573576> Tempo esgotado! Reinicie a allowlist.");
            }
        });
    }

    // FINAL — enviar para análise
    async function sendFinalStep() {

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId("send_whitelist_review")
                .setLabel("Enviar para análise")
                .setStyle(ButtonStyle.Success)
        );

        const container = new ContainerBuilder()
            .addTextDisplayComponents(
                new TextDisplayBuilder()
                    .setContent("<:foguete:1448437148612034602> **Finalizar Allowlist**")
            )
            .addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Large))
            .addTextDisplayComponents(
                new TextDisplayBuilder()
                    .setContent("Deseja enviar sua allowlist para análise da staff?")
            );

        await containerMsg.edit({
            content: " ",
            components: [container, row],
            flags: Discord.MessageFlags.IsComponentsV2
        });

        const collector = channel.createMessageComponentCollector({
            filter: i => i.user.id === user.id,
            max: 1,
            time: 120000
        });

        collector.on("collect", async i => {
            if (i.customId !== "send_whitelist_review") return;

            await WhitelistLog.updateOne(
                { channelId: channel.id },
                {
                    $push: {
                        answers: { $each: answers }, // 👈 uma embaixo da outra
                        actions: {
                            type: "SEND_REVIEW",
                            details: "Allowlist enviada para análise"
                        }
                    }
                }
            );


            const member = await i.guild.members.fetch(user.id);

            await member.roles.remove(ROLE_PADRAO_ID);
            await member.roles.add(ROLE_ANALISE_ID);

            await i.reply({
                content: "<:enviar:1448437136411066523> Sua allowlist foi enviada para análise! Esse canal será deletado em 10 segundos.",
                ephemeral: true
            });

            // enviar para logs (staff)
            await sendToLogs(member, answers, client, channel);

            // APAGAR CANAL EM 10s
            setTimeout(() => {
                channel.delete().catch(() => { });
            }, 10000);
        });

    }
}

// ENVIAR PARA LOGS
async function sendToLogs(member, answers, client, userChannel) {

    const logs = await client.channels.fetch(LOGS_CHANNEL_ID);

    // transformando perguntas/respostas em blocos separados
    const blocks = [];
    let count = 1;

    for (const item of answers) {
        blocks.push({
            question: `**Pergunta ${count}:** ${item.question}`,
            answer: `\`\`\`${item.answer}\`\`\``
        });
        count++;
    }

    // Montando o container
    const container = new ContainerBuilder()
        .addTextDisplayComponents(
            new TextDisplayBuilder()
                .setContent(`<:perfil:1448437202064244746> **Allowlist de ${member.user}**`)
        )
        .addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Large));

    // Inserindo cada pergunta + resposta + separador small
    for (let i = 0; i < blocks.length; i++) {

        container.addTextDisplayComponents(
            new TextDisplayBuilder().setContent(blocks[i].question)
        );

        container.addTextDisplayComponents(
            new TextDisplayBuilder().setContent(blocks[i].answer)
        );

        // adiciona SMALL somente entre elas (não no final)
        if (i < blocks.length - 1) {
            container.addSeparatorComponents(
                new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small)
            );
        }
    }

    // separador final grande + botões
    container
        .addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Large))
        .addActionRowComponents(
            new ActionRowBuilder()
                .addComponents(
                    new ButtonBuilder()
                        .setLabel("Aprovar")
                        .setStyle(ButtonStyle.Success)
                        .setEmoji(`<:check:1448437105595388076>`)
                        .setCustomId(`aprovar_${member.id}`),
                    new ButtonBuilder()
                        .setLabel("Reprovar")
                        .setStyle(ButtonStyle.Danger)
                        .setEmoji(`<:rem:1448437230694699210>`)
                        .setCustomId(`reprovar_${member.id}`)
                )
        );

    const logMessage = await logs.send({
        content: " ",
        components: [container],
        flags: Discord.MessageFlags.IsComponentsV2
    });

    return logMessage;
}


// APROVAR / REPROVAR
client.on("interactionCreate", async (interaction) => {

    if (!interaction.isButton()) return;

    const id = interaction.customId;

    // APROVAR
    if (id.startsWith("aprovar_")) {
        const userId = id.replace("aprovar_", "");
        const member = await interaction.guild.members.fetch(userId);

        await member.roles.remove(ROLE_ANALISE_ID);
        await member.roles.add(ROLE_APROVADO_ID);

        const resultadosAproved = await interaction.guild.channels.fetch(RESULTADOS_APROVADO);

        await resultadosAproved.send({
            content: `<:check:1448437105595388076> <@${userId}>, sua **ALLOWLIST foi APROVADA** em nosso servidor! Seja bem-vindo! Agora aguarde para realizar a sua **ENTREVISTA**!`
        });

        // APAGAR A LOG
        setTimeout(() => {
            interaction.message.delete().catch(() => { });
        }, 3000);

        await WhitelistLog.updateOne(
            { userId },
            {
                $push: {
                    actions: {
                        type: "APPROVE",
                        staffId: interaction.user.id,
                        staffTag: interaction.user.tag,
                        details: "Whitelist aprovada"
                    }
                }
            }
        );


        // ENVIAR DM ✔️
        if (member) {
            const container = new ContainerBuilder()
                .addTextDisplayComponents(
                    new TextDisplayBuilder()
                        .setContent("<:check:1448437105595388076> Sua allowlist foi **APROVADA**! Seja bem-vindo, agora aguarde para realizar a sua **ENTREVISTA**!")
                )
                .addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Large))
                .addActionRowComponents(
                    new ActionRowBuilder()
                        .addComponents(
                            new ButtonBuilder()
                                .setStyle(ButtonStyle.Link)
                                .setLabel('Ver Resultados da Allowlist')
                                .setEmoji('<:mascara:1448437184297177108>')
                                .setURL('https://discord.com/channels/1445112396497817613/1445112397336416403'),
                        ),
                );
            member.send({
                content: " ",
                components: [container],
                flags: Discord.MessageFlags.IsComponentsV2
            }).catch(() => { });
        }

        return interaction.reply({
            content: `<:check:1448437105595388076> Aprovado!\n<@${userId}> recebeu a mensagem na DM, e também o cargo.`,
            ephemeral: true
        });

    }

    // REPROVAR
    if (id.startsWith("reprovar_")) {

        const userId = id.replace("reprovar_", "");
        const member = await interaction.guild.members.fetch(userId);

        await member.roles.remove(ROLE_ANALISE_ID);
        await member.roles.add(ROLE_PADRAO_ID);

        const resultadosReproved = await interaction.guild.channels.fetch(RESULTADOS_REPROVADO);

        await resultadosReproved.send({
            content: `<:rem:1448437230694699210> <@${userId}>, sua **ALLOWLIST** foi **REPROVADA** em nosso servidor! Preste mais atenção nas perguntas e na elaboração da sua próxima whitelist.`
        });

        // APAGAR A LOG
        setTimeout(() => {
            interaction.message.delete().catch(() => { });
        }, 3000);

        await WhitelistLog.updateOne(
            { userId },
            {
                $push: {
                    actions: {
                        type: "REJECT",
                        staffId: interaction.user.id,
                        staffTag: interaction.user.tag,
                        details: "Allowlist reprovada"
                    }
                }
            }
        );

        // ENVIAR DM ✔️
        if (member) {
            const container = new ContainerBuilder()
                .addTextDisplayComponents(
                    new TextDisplayBuilder()
                        .setContent("<:rem:1448437230694699210> Sua allowlist foi **REPROVADA**. Você pode tentar novamente quando quiser.")
                )
                .addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Large))
                .addActionRowComponents(
                    new ActionRowBuilder()
                        .addComponents(
                            new ButtonBuilder()
                                .setStyle(ButtonStyle.Link)
                                .setLabel('Ver Resultados da Allowlist')
                                .setEmoji('<:mascara:1448437184297177108>')
                                .setURL('https://discord.com/channels/1445112396497817613/1445112397336416404'),
                        ),
                );
            member.send({
                content: " ",
                components: [container],
                flags: Discord.MessageFlags.IsComponentsV2
            }).catch(() => { });
        }

        return interaction.reply({
            content: `<:rem:1448437230694699210> Reprovado!\n<@${userId}> recebeu a mensagem na DM, e agora poderá refazer a allowlist.`,
            ephemeral: true
        });
    }
});
