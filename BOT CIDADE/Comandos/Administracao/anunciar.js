const {
  ApplicationCommandType,
  ApplicationCommandOptionType,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  PermissionFlagsBits,
  ActionRowBuilder
} = require('discord.js');

module.exports = {
  name: "anunciar",
  description: "Enviar uma mensagem usando Container (Components v2).",
  type: ApplicationCommandType.ChatInput,
  options: [
    {
      name: "chat",
      description: "Escolha o chat para ser enviado.",
      type: ApplicationCommandOptionType.Channel,
      required: true,
    }
  ],

  run: async (client, interaction) => {
    if (!interaction.member.permissions.has(PermissionFlagsBits.ManageRoles)) {
      return interaction.reply({
        content: "❌ Você não possui permissão para utilizar este comando.",
        ephemeral: true
      });
    }

    const canalId = interaction.options.getChannel("chat").id;

    const modal = new ModalBuilder()
      .setCustomId(`containerModal:${canalId}`)
      .setTitle("Criar anúncio (Container)");

    modal.addComponents(
      new ActionRowBuilder().addComponents(
        new TextInputBuilder()
          .setCustomId("titulo")
          .setLabel("Título")
          .setStyle(TextInputStyle.Short)
      ),
      new ActionRowBuilder().addComponents(
        new TextInputBuilder()
          .setCustomId("descricao")
          .setLabel("Descrição")
          .setStyle(TextInputStyle.Paragraph)
      ),
      new ActionRowBuilder().addComponents(
        new TextInputBuilder()
          .setCustomId("imagem")
          .setLabel("Link da imagem (opcional)")
          .setStyle(TextInputStyle.Short)
          .setRequired(false)
      )
    );

    await interaction.showModal(modal);
  }
};