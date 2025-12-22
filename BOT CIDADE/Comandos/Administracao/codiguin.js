// commands/codiguin.js
const Discord = require("discord.js");
const Codiguin = require("../../models/codiguin");
const Cooldown = require("../../models/codiguincooldown");
const gerarCodiguin = require("../../utils/gerarcodiguin");

module.exports = {
    name: "codiguin",
    description: "Gerar codiguinhos para um usuário",
    type: Discord.ApplicationCommandType.ChatInput,
    options: [
        {
            name: "usuario",
            description: "ID do usuário",
            type: Discord.ApplicationCommandOptionType.String,
            required: true
        }
    ],

    run: async (client, interaction) => {

        if (!interaction.member.permissions.has(Discord.PermissionFlagsBits.Administrator)) {
            return interaction.reply({ content: "Sem permissão.", ephemeral: true });
        }

        const generatedFor = interaction.options.getString("usuario");
        const generatedBy = interaction.user.id;

        // ⏱️ Cooldown
        const cooldown = await Cooldown.findOne({ userId: generatedFor });

        if (cooldown && Date.now() - cooldown.lastGenerated.getTime() < 86400000) {
            return interaction.reply({
                content: "⏱️ Esse usuário já recebeu codiguin nas últimas 24h.",
                ephemeral: true
            });
        }

        const codes = [];
        const codesReply = [];

        // 🔢 Gera 10 códigos
        for (let i = 0; i < 10; i++) {
            const code = gerarCodiguin(20);

            codes.push({
                code,
                used: false,
                usedBy: null,
                usedAt: null
            });

            codesReply.push(code);
        }

        // 📦 Cria UM documento só
        await Codiguin.create({
            generatedBy,
            generatedFor,
            codes
        });

        // 🕒 Atualiza cooldown
        await Cooldown.findOneAndUpdate(
            { userId: generatedFor },
            { lastGenerated: new Date() },
            { upsert: true }
        );

        await interaction.reply({
            content:
                `✅ **10 codiguinhos gerados**\n` +
                `👤 Para: <@${generatedFor}>\n\n` +
                `\`\`\`\n${codesReply.join("\n")}\n\`\`\``,
            ephemeral: true
        });
    }
};