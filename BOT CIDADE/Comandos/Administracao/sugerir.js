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
    name: "sugerir",
    description: "Enviar ou atualizar o painel de sugestões.",
    type: Discord.ApplicationCommandType.ChatInput,
    options: [
        {
            name: "chat",
            description: "Escolha o chat para ser enviado.",
            type: Discord.ApplicationCommandOptionType.Channel,
            required: true,
        }
    ],

    run: async (client, interaction) => {

        if (!interaction.member.permissions.has(Discord.PermissionFlagsBits.ManageRoles)) {
            return interaction.reply({
                content: `Você não possui permissão para utilizar este comando.`,
                ephemeral: true
            });
        }

        const chat = interaction.options.getChannel("chat");

        // --------------------------------------------------
        // BOTÃO
        // --------------------------------------------------
        const buttonRow = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId('sugerir')
                .setLabel('Sugerir')
                .setEmoji('<a:sino:1313239194583306370>')
                .setStyle(ButtonStyle.Primary)
        );

        // --------------------------------------------------
        // CONTAINER
        // --------------------------------------------------
        const container = new ContainerBuilder()
             
            .addTextDisplayComponents(
                new TextDisplayBuilder()
                    .setContent(`# <:ideia:1448437162726133781> Sistema de Sugestões - ${interaction.guild.name} #`)
            )
            .addSeparatorComponents(
                new SeparatorBuilder()
                    .setSpacing(SeparatorSpacingSize.Large)
                    .setDivider(true)
            )
            .addTextDisplayComponents(
                new TextDisplayBuilder()
                    .setContent(
                        `Para realizar uma sugestão clique no botão abaixo.\n` +
                        `Após isso irá aparecer uma tela para você colocar sua sugestão e, caso tenha uma imagem de exemplo, coloque o link direto dela também.\n` +
                        `Obrigado por contribuir com a sua sugestão para o servidor.`
                    )
            )
            .addSeparatorComponents(
                new SeparatorBuilder()
                    .setSpacing(SeparatorSpacingSize.Large)
                    .setDivider(true)
            )
            .addMediaGalleryComponents(
                new MediaGalleryBuilder().addItems(
                    new MediaGalleryItemBuilder().setURL('https://i.imgur.com/yndbGp6.png')
                )
            )
            .addSeparatorComponents(
                new SeparatorBuilder()
                    .setSpacing(SeparatorSpacingSize.Large)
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
                content: "Painel de sugestões **atualizado com sucesso**!",
                ephemeral: true
            });

        } else {
            await chat.send({
                components: [container],
                flags: MessageFlags.IsComponentsV2
            });

            await interaction.reply({
                content: "Painel de sugestões **enviado com sucesso**!",
                ephemeral: true
            });
        }
    }
};