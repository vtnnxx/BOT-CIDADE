// Importando as bibliotecas necessárias
const {
    ApplicationCommandType,
    ApplicationCommandOptionType,
    PermissionFlagsBits,
    MessageFlags,
    ContainerBuilder,
    TextDisplayBuilder,
    SeparatorBuilder,
    SeparatorSpacingSize
} = require('discord.js');

const AdvModel = require("../../models/adv");

module.exports = {
    name: "adv",
    description: "Enviar uma mensagem em formato de CONTAINER.",
    type: ApplicationCommandType.ChatInput,
    options: [
        {
            name: "chat",
            description: "Escolha o canal para ser enviado.",
            type: ApplicationCommandOptionType.Channel,
            required: true,
        },
        {
            name: "userx",
            description: "Escolha o usuário para ser punido.",
            type: ApplicationCommandOptionType.User,
            required: true,
        },
        {
            name: "motivo",
            description: "Diga o motivo da advertência.",
            type: ApplicationCommandOptionType.String,
            required: true,
        },
        {
            name: "adv",
            description: "Escolha a advertência.",
            type: ApplicationCommandOptionType.Role,
            required: true,
        },
        {
            name: "responsavel",
            description: "Escolha o responsável pela advertência.",
            type: ApplicationCommandOptionType.User,
            required: true,
        }
    ],

    run: async (client, interaction) => {
        if (!interaction.member.permissions.has(PermissionFlagsBits.ManageRoles)) {
            return interaction.reply({
                ephemeral: true,
                components: [
                    new ContainerBuilder().addTextDisplayComponents(
                        new TextDisplayBuilder()
                            .setContent("❌ **Você não possui permissão para utilizar este comando.**")
                    )
                ]
            });
        }

        const canal = interaction.options.getChannel("chat");
        const userx = interaction.options.getUser("userx");
        const motivo = interaction.options.getString("motivo");
        const ADV = interaction.options.getRole("adv");
        const responsavel = interaction.options.getUser("responsavel");

        // Container da advertência
        const container = new ContainerBuilder()
            .addTextDisplayComponents(
                new TextDisplayBuilder()
                    .setContent("### ⚠️ AVISO DE ADVERTÊNCIA")
            )
            .addSeparatorComponents(
                new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small)
            )
            .addTextDisplayComponents(
                new TextDisplayBuilder()
                    .setContent(
                        `<:perfil:1448437202064244746> **Usuário:** ${userx}\n` +
                        `<:prancheta:1448437219131002973> **Motivo:** ${motivo}\n` +
                        `<:info:1448437166928826552> **Punição:** ${ADV}\n` +
                        `<:seguro:1448437239569842371> **Responsável:** ${responsavel}`
                    )
            );

        // Envia no canal escolhido
        await canal.send({
            content: " ",
            components: [container],
            flags: MessageFlags.IsComponentsV2
        });

        // Aplica o cargo
        const membro = interaction.guild.members.cache.get(userx.id);
        if (!membro) {
            return interaction.reply({
                content: " ",
                ephemeral: true,
                flags: MessageFlags.IsComponentsV2,
                components: [
                    new ContainerBuilder().addTextDisplayComponents(
                        new TextDisplayBuilder()
                            .setContent("\`❌\` **Não foi possível encontrar esse usuário no servidor.**")
                    )
                ]
            });
        }

        await membro.roles.add(ADV);
        
        await AdvModel.create({
            guildId: interaction.guild.id,
            userId: userx.id,
            userTag: userx.tag,
            roleId: ADV.id,
            roleName: ADV.name,
            motivo: motivo,
            responsavelId: responsavel.id,
            responsavelTag: responsavel.tag,
            channelId: canal.id
        });

        return interaction.reply({
            content: " ",
            ephemeral: true,
            flags: MessageFlags.IsComponentsV2,
            components: [
                new ContainerBuilder().addTextDisplayComponents(
                    new TextDisplayBuilder()
                        .setContent(`\`✅\` **Advertência aplicada!**\nA advertência **${ADV.name}** foi aplicada para ${userx}.`)
                )
            ]
        });
    },
};
