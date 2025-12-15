const Discord = require("discord.js");
const {
    ModalBuilder,
    TextInputBuilder,
    TextInputStyle,
    ActionRowBuilder,
    MessageFlags
} = require('discord.js');

const Bug = require("../models/bug");

module.exports = {
    name: "interactionCreate",
    async execute(interaction, client) {

        // BOTÃO
        if (interaction.isButton() && interaction.customId === "abrir_modal_bug") {

            const modal = new ModalBuilder()
                .setCustomId("modal_report_bug")
                .setTitle("🐞 Reportar Bug");

            const categoria = new TextInputBuilder()
                .setCustomId("categoria")
                .setLabel("Categoria do bug")
                .setStyle(TextInputStyle.Short)
                .setRequired(true);

            const descricao = new TextInputBuilder()
                .setCustomId("descricao")
                .setLabel("Descreva o bug")
                .setStyle(TextInputStyle.Paragraph)
                .setRequired(true);

            modal.addComponents(
                new ActionRowBuilder().addComponents(categoria),
                new ActionRowBuilder().addComponents(descricao)
            );

            return interaction.showModal(modal);
        }

        // MODAL
        if (interaction.isModalSubmit() && interaction.customId === "modal_report_bug") {

            const categoria = interaction.fields.getTextInputValue("categoria");
            const descricao = interaction.fields.getTextInputValue("descricao");

            const bug = await Bug.create({
                userId: interaction.user.id,
                username: interaction.user.username,
                categoria,
                descricao
            });

            const canalEquipe = "1450176235945721988"; // Substitua pelo ID do canal de logs dos bug's

            const container = new Discord.ContainerBuilder()
                .setAccentColor(0xE74C3C)
                .addTextDisplayComponents(
                    new Discord.TextDisplayBuilder()
                        .setContent("## 🐞 Novo Bug Reportado")
                )
                .addTextDisplayComponents(
                    new Discord.TextDisplayBuilder()
                        .setContent(
                            `**Usuário:** ${interaction.user}\n` +
                            `**Categoria: **\`\`\`${categoria}\`\`\`\n` +
                            `**Status: **\`\`\`Em análise\`\`\`\n\n` +
                            `**Descrição:**\n\`\`\`> ${descricao}\`\`\``
                        )
                );

            client.channels.cache.get(canalEquipe).send({
                content: " ",
                components: [container],
                flags: MessageFlags.IsComponentsV2
            });

            return interaction.reply({
                content: "✅ Seu bug foi enviado para a equipe!",
                ephemeral: true
            });
        }
    }
};
