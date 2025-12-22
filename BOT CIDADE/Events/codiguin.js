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

const Client = require('../index');

// CONFIGURAÇÕES IMPORTANTES (ajuste os IDs conforme seu servidor)
const LOGS_CODIGUIN_STAFF_CHANNEL_ID = "1450521750894018610";
const LOGS_CODIGUIN_RESULT_CHANNEL_ID = "1445112397336416403";
const ROLE_PADRAO_ID = "1445112396497817620";
const ROLE_APROVADO_ID = "1445112396816322712";

Client.on("interactionCreate", async (interaction) => {

    if (!interaction.isButton()) return;
    if (interaction.customId !== "insert_codiguin") return;

    // Modal para inserir o codiguin
    if (interaction.customId === "insert_codiguin") {

        const modal = new ModalBuilder()
            .setCustomId("codiguin_modal")
            .setTitle("Inserir Codiguin");

        const input = new TextInputBuilder()
            .setCustomId("codiguin_input")
            .setLabel("Digite seu codiguin")
            .setStyle(TextInputStyle.Short)
            .setRequired(true);

        modal.addComponents(
            new ActionRowBuilder().addComponents(input)
        );

        return interaction.showModal(modal);
    }
});

const Codiguin = require("../models/codiguin");

Client.on("interactionCreate", async interaction => {

    if (!interaction.isModalSubmit()) return;
    if (interaction.customId !== "codiguin_modal") return;

    const code = interaction.fields
        .getTextInputValue("codiguin_input")
        .toUpperCase();

    const codiguin = await Codiguin.findOne({
        "codes.code": code
    });

    if (!codiguin) {
        return interaction.reply({
            content: "❌ Codiguin inválido.",
            ephemeral: true
        });
    }

    const codeData = codiguin.codes.find(c => c.code === code);

    if (!codeData || codeData.used) {
        return interaction.reply({
            content: "❌ Codiguin inválido ou já utilizado.",
            ephemeral: true
        });
    }

    await Codiguin.findOneAndUpdate(
        {
            "codes.code": code
        },
        {
            $set: {
                "codes.$.used": true,
                "codes.$.usedBy": interaction.user.id,
                "codes.$.usedAt": new Date()
            }
        }
    );

    const geradoPara = await Client.users.fetch(codiguin.generatedFor);

    const member = await interaction.guild.members.fetch(interaction.user.id);

    // REMOVER CARGO PADRÃO / ADD APROVADO
    await member.roles.remove(ROLE_PADRAO_ID).catch(() => { });
    await member.roles.add(ROLE_APROVADO_ID).catch(() => { });

    // LOG STAFF
    const logs = await interaction.guild.channels.fetch(LOGS_CODIGUIN_STAFF_CHANNEL_ID);
    const resulCodig = await interaction.guild.channels.fetch(LOGS_CODIGUIN_RESULT_CHANNEL_ID);

    const container = new ContainerBuilder()
        .addTextDisplayComponents(
            new TextDisplayBuilder()
                .setContent(`## <:trofel:1448437253272764558> Codiguin utilizado`),
        )
        .addSeparatorComponents(
            new SeparatorBuilder()
                .setSpacing(SeparatorSpacingSize.Large)
                .setDivider(true)
        )
        .addSectionComponents(
            new Discord.SectionBuilder()
                .addTextDisplayComponents(
                    new TextDisplayBuilder()
                        .setContent(`\`👤\`** Usado por: **${member.user}\n\`🎯\`** Gerado para: **<@${codiguin.generatedFor}>\n\`🎫\`** Código: **\`${code}\`\n\`📅\`** Data: **<t:${Math.floor(Date.now() / 1000)}:f>`)
                )
                .setThumbnailAccessory(
                    new Discord.ThumbnailBuilder({
                        media: { url: interaction.user.displayAvatarURL({ dynamic: true }) }
                    })
                )
        );

    await interaction.reply({
        content: "\`✅\` **Codiguin validado!** Você foi aprovado automaticamente. Seja bem-vindo!",
        ephemeral: true
    });

    await logs.send({
        content: " ", // Precisa ter algo
        components: [container],
        flags: Discord.MessageFlags.IsComponentsV2
        //         content: `<:trofel:1448437253272764558> **Codiguin utilizado**
        // 👤 Usuário: ${member.user}
        // 🔑 Código: \`${code}\`
        // 📅 Data: <t:${Math.floor(Date.now() / 1000)}:f>`
    });

    await resulCodig.send({
        content: `<:check:1448437105595388076> <@${interaction.user.id}>, seu **CODIGUIN foi VALIDADO** em nosso servidor! Seja bem-vindo! Agora aguarde para realizar a sua **ENTREVISTA**.`
    });
});
