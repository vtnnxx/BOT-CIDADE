const Discord = require("discord.js");
const {
    ContainerBuilder,
    TextDisplayBuilder,
    SeparatorBuilder,
    SeparatorSpacingSize,
    ButtonBuilder,
    ButtonStyle,
    ActionRowBuilder,
    ApplicationCommandType,
    ApplicationCommandOptionType,
    MessageFlags
} = require('discord.js');

module.exports = {
    name: "reportar-bug",
    description: "Enviar painel de reporte de bugs",
    type: ApplicationCommandType.ChatInput,
    options: [
        {
            name: "canal",
            description: "Canal onde o painel será enviado",
            type: ApplicationCommandOptionType.Channel,
            required: true
        }
    ],

    run: async (client, interaction) => {

        if (!interaction.member.permissions.has(Discord.PermissionFlagsBits.Administrator)) {
            return interaction.reply({
                content: "❌ Você não tem permissão para usar este comando.",
                ephemeral: true
            });
        }

        const canal = interaction.options.getChannel("canal");

        const container = new ContainerBuilder()
            .setAccentColor(0xE67E22)
            .addTextDisplayComponents(
                new TextDisplayBuilder()
                    .setContent("## 🐞 Sistema de Reporte de Bugs")
            )
            .addTextDisplayComponents(
                new TextDisplayBuilder()
                    .setContent(
                        "Encontrou algum erro no servidor?\n" +
                        "Clique no botão abaixo e descreva o problema para nossa equipe."
                    )
            )
            .addSeparatorComponents(
                new SeparatorBuilder()
                    .setDivider(true)
                    .setSpacing(SeparatorSpacingSize.Small)
            )
            .addActionRowComponents(
                new ActionRowBuilder().addComponents(
                    new ButtonBuilder()
                        .setCustomId("abrir_modal_bug")
                        .setLabel("Reportar Bug")
                        .setEmoji("🐞")
                        .setStyle(ButtonStyle.Danger)
                )
            );

        await canal.send({
            components: [container],
            flags: MessageFlags.IsComponentsV2
        });

        await interaction.reply({
            content: "✅ Painel de reporte de bugs enviado com sucesso!",
            ephemeral: true
        });
    }
};