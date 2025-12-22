const {
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    Events,
    MessageFlags,

    ContainerBuilder,
    TextDisplayBuilder,
    SeparatorBuilder,
    SeparatorSpacingSize,
    MediaGalleryBuilder
} = require('discord.js');

const client = require('../index');

client.on(Events.InteractionCreate, async (interaction) => {
    if (!interaction.isModalSubmit()) return;
    if (!interaction.customId.startsWith("containerModal:")) return;

    const canalId = interaction.customId.split(":")[1];
    const canal = interaction.guild.channels.cache.get(canalId);

    if (!canal) {
        return interaction.reply({
            content: "❌ Canal inválido.",
            ephemeral: true
        });
    }

    const titulo = interaction.fields.getTextInputValue("titulo");
    const descricao = interaction.fields.getTextInputValue("descricao");
    const imagem = interaction.fields.getTextInputValue("imagem");

    // 🧱 CONTAINER PREVIEW
    const container = new ContainerBuilder()
        .addTextDisplayComponents(
            new TextDisplayBuilder()
                .setContent(`## ${titulo}`)
        )
        .addSeparatorComponents(
            new SeparatorBuilder()
                .setDivider(true)
                .setSpacing(SeparatorSpacingSize.Small)
        )
        .addTextDisplayComponents(
            new TextDisplayBuilder()
                .setContent(descricao)
        );

    if (imagem && imagem.trim() !== '') {
        container.addSeparatorComponents(
            new SeparatorBuilder()
                .setDivider(true)
                .setSpacing(SeparatorSpacingSize.Small)
        );

        container.addMediaGalleryComponents(
            new MediaGalleryBuilder({
                items: [{ media: { url: imagem } }]
            })
        );
    }

    // 🔘 Botões de confirmação
    const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
            .setCustomId(`confirmar_envio:${canalId}`)
            .setLabel("Enviar anúncio")
            .setStyle(ButtonStyle.Success),
        new ButtonBuilder()
            .setCustomId("cancelar_envio")
            .setLabel("Cancelar")
            .setStyle(ButtonStyle.Danger)
    );

    await interaction.reply({
        content: " ",
        components: [container, row],
        flags: MessageFlags.IsComponentsV2,
        ephemeral: true
    });
});

client.on(Events.InteractionCreate, async (interaction) => {
    if (!interaction.isButton()) return;

    // ❌ Cancelar
    if (interaction.customId === "cancelar_envio") {
        return interaction.update({
            content: "❌ Envio cancelado.",
            components: []
        });
    }

    // ✅ Confirmar envio
    if (interaction.customId.startsWith("confirmar_envio:")) {
        const canalId = interaction.customId.split(":")[1];
        const canal = interaction.guild.channels.cache.get(canalId);

        if (!canal) {
            return interaction.update({
                content: "❌ Canal inválido.",
                components: []
            });
        }

        // Recupera o container do preview
        const container = interaction.message.components[0];

        await canal.send({
            content: " ",
            components: [container],
            flags: MessageFlags.IsComponentsV2
        });

        const feedbackContainer = new ContainerBuilder()
            .addTextDisplayComponents(
                new TextDisplayBuilder()
                    .setContent("\`✅\` **Anúncio enviado com sucesso!**")
            );

        await interaction.update({
            components: [feedbackContainer],
            flags: MessageFlags.IsComponentsV2
        });

    }
});
