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
    name: "liberacao",
    description: "Enviar ou atualizar o painel de liberação de Allowlist.",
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

        // -----------------------------------------------------
        // BOTÃO
        // -----------------------------------------------------
        const buttonRow = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId('liberar')
                .setLabel('Liberar ID')
                .setEmoji('<:verificado:1448437265872195666>')
                .setStyle(ButtonStyle.Primary)
        );

        // -----------------------------------------------------
        // CONTAINER
        // -----------------------------------------------------
        const container = new ContainerBuilder()
            .addTextDisplayComponents(
                new TextDisplayBuilder()
                    .setContent(`## <:cadeado:1448437083168575639> Sistema de liberação - ${interaction.guild.name}`)
            )
            .addSeparatorComponents(
                new SeparatorBuilder()
                    .setSpacing(SeparatorSpacingSize.Large)
                    .setDivider(true)
            )
            .addTextDisplayComponents(
                new TextDisplayBuilder()
                    .setContent(
                        `\`\`\`🚨 LEIA PARA PROSSEGUIR 🚨\`\`\`\n` +
                        `**Clique no botão** para liberar seu ID, após sua liberação você terá livre acesso à cidade!\n` +
                        `\`\`\`OBSERVAÇÕES\`\`\`\n` +
                        `Efetue a primeira conexão no servidor através do canal <#1445112397835534497> para você pegar seu ID de liberação!`
                    )
            )
            .addSeparatorComponents(
                new SeparatorBuilder()
                    .setSpacing(SeparatorSpacingSize.Large)
                    .setDivider(true)
            )
            .addMediaGalleryComponents(
                new MediaGalleryBuilder().addItems(
                    new MediaGalleryItemBuilder().setURL('https://i.imgur.com/GSV1fd5.png')
                )
            )
            .addSeparatorComponents(
                new SeparatorBuilder()
                    .setSpacing(SeparatorSpacingSize.Large)
                    .setDivider(true)
            )
            .addActionRowComponents(buttonRow);

        // -----------------------------------------------------
        // 🔍 BUSCA / EDIÇÃO (MESMO PADRÃO DO /CONNECT)
        // -----------------------------------------------------
        const mensagens = await chat.messages.fetch({ limit: 10 });
        const botMsg = mensagens.find(m => m.author.id === client.user.id);

        if (botMsg) {
            await botMsg.edit({
                content: " ",
                components: [container],
                flags: MessageFlags.IsComponentsV2
            });

            await interaction.reply({
                content: "Painel de liberação **atualizado com sucesso**!",
                ephemeral: true
            });

        } else {
            await chat.send({
                content: " ",
                components: [container],
                flags: MessageFlags.IsComponentsV2
            });

            await interaction.reply({
                content: "Painel de liberação **enviado com sucesso**!",
                ephemeral: true
            });
        }
    }
};
