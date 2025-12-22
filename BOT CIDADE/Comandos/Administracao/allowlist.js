const Discord = require("discord.js");
const {
    MediaGalleryBuilder,
    MediaGalleryItemBuilder,
    TextDisplayBuilder,
    SeparatorBuilder,
    SeparatorSpacingSize,
    ButtonBuilder,
    ButtonStyle,
    ActionRowBuilder,
    ContainerBuilder,
    MessageFlags
} = require('discord.js');

module.exports = {
    name: "allowlist",
    description: "Enviar ou atualizar o painel de allowlist.",
    type: Discord.ApplicationCommandType.ChatInput,
    options: [
        {
            name: "canal",
            description: "Escolha o canal para enviar a allowlist.",
            type: Discord.ApplicationCommandOptionType.Channel,
            required: true,
        },
    ],

    run: async (client, interaction) => {

        if (!interaction.member.permissions.has(Discord.PermissionFlagsBits.Administrator)) {
            return interaction.reply({
                content: `Você não tem permissão para usar este comando.`,
                ephemeral: true
            });
        }

        const canal = interaction.options.getChannel("canal");

        // --------------------------------------------------
        // CONTAINER
        // --------------------------------------------------
        const container = new ContainerBuilder()
            .addMediaGalleryComponents(
                new MediaGalleryBuilder().addItems(
                    new MediaGalleryItemBuilder().setURL('https://i.imgur.com/RI8KJNl.png')
                )
            )
            .addTextDisplayComponents(
                new TextDisplayBuilder().setContent(`# <:prancheta:1448437219131002973> Sistema de Allowlist - ${interaction.guild.name}`)
            )
            .addTextDisplayComponents(
                new TextDisplayBuilder().setContent(
                    "Para dar continuidade à inscrição em nosso servidor, responda as perguntas da allowlist e aguarde a análise da nossa equipe."
                )
            )
            .addTextDisplayComponents(
                new TextDisplayBuilder().setContent("ㅤ")
            )
            .addTextDisplayComponents(
                new TextDisplayBuilder().setContent(
                    "### <:info:1448437166928826552> Atenção!\n" +
                    "- Lembre-se de dar uma lida completa em nossas **[REGRAS](https://discord.com/channels/1445112396497817613/1445112397835534498)** antes de começar a responder nossas perguntas;\n" +
                    "- Clique em **Começar a Responder** para ser configurado um canal para você poder responder nossas perguntas;\n" +
                    "- Caso possua um **CODIGUIN**, clique em **Usar Codiguin** para validar seu código e ser aprovado automaticamente;\n" +
                    "- Abra sua **DM** nesse servidor, o resultado irá ser enviado em sua **DM**, e caso sua **DM** esteja fechada a notificação não será enviada, apenas será entregue o devido cargo do resultado da sua análise."
                )
            )
            .addSeparatorComponents(
                new SeparatorBuilder()
                    .setSpacing(SeparatorSpacingSize.Large)
                    .setDivider(true)
            )
            .addTextDisplayComponents(
                new TextDisplayBuilder().setContent(
                    "Aqui vão algumas dicas antes de iniciar sua **ALLOWLIST**:\n" +
                    "> Você tem **2 minutos por pergunta (somados)**, caso contrário o canal será deletado automaticamente.\n\n" +
                    "> Atualmente não há limite de envio de allowlist."
                )
            )
            .addSeparatorComponents(
                new SeparatorBuilder()
                    .setSpacing(SeparatorSpacingSize.Large)
                    .setDivider(true)
            )
            .addActionRowComponents(
                new ActionRowBuilder().addComponents(
                    new ButtonBuilder()
                        .setStyle(ButtonStyle.Primary)
                        .setLabel('Começar a Responder')
                        .setEmoji('<:enviar:1448437136411066523>')
                        .setCustomId('start_whitelist'),

                    new ButtonBuilder()
                        .setCustomId("insert_codiguin")
                        .setLabel("Usar Codiguin")
                        .setStyle(ButtonStyle.Success)
                        .setEmoji("<:trofel:1448437253272764558>"),

                    new ButtonBuilder()
                        .setStyle(ButtonStyle.Link)
                        .setLabel('Ler as Regras')
                        .setEmoji('<:livro:1448437179469533245>')
                        .setURL('https://discord.com/channels/1445112396497817613/1445112397835534498')
                )
            );

        // --------------------------------------------------
        // 🔍 BUSCAR / EDITAR (PADRÃO /CONNECT)
        // --------------------------------------------------
        const mensagens = await canal.messages.fetch({ limit: 10 });
        const botMsg = mensagens.find(m => m.author.id === client.user.id);

        if (botMsg) {
            await botMsg.edit({
                content: " ",
                components: [container],
                flags: MessageFlags.IsComponentsV2
            });

            await interaction.reply({
                content: "Painel de allowlist **atualizado com sucesso**!",
                ephemeral: true
            });

        } else {
            await canal.send({
                content: " ",
                components: [container],
                flags: MessageFlags.IsComponentsV2
            });

            await interaction.reply({
                content: "Painel de allowlist **enviado com sucesso**!",
                ephemeral: true
            });
        }
    }
};
