const mensagensProcessadas = new Set();
const Discord = require("discord.js");

const CANAL_LOG = "1445112400222355586";

module.exports = {
    name: "messageCreate",
    async execute(message) {

        // Ignorar bots e DM
        if (message.author.bot || !message.guild) return;

        // Ignorar mensagens Administrador
        if (message.member.permissions.has(Discord.PermissionFlagsBits.Administrator)) return;

        // 🔐 Anti-duplicação
        if (mensagensProcessadas.has(message.id)) return;
        mensagensProcessadas.add(message.id);
        setTimeout(() => mensagensProcessadas.delete(message.id), 10000);

        // 🟢 Canais permitidos
        const canaisPermitidos = [
            "1445112397835534505",
            "1445112397835534504",
            "1445112397835534506",
            "1445112398007636199",
            "1445112398007636197",
            "1445112398242513057",
        ];

        if (canaisPermitidos.includes(message.channel.id)) return;

        // 🎭 Cargos permitidos
        const cargosPermitidos = [
            "1445112396816322720",
            "1445112396816322721",
            "1445112396824969278",
            "1445112396824969279",
            "1445112396824969280",
            "1445112396824969281",
        ];

        if (message.member.roles.cache.some(role => cargosPermitidos.includes(role.id))) return;

        // 🔍 Regex de links
        const linkRegex = /(https?:\/\/|www\.|discord\.gg\/|discord\.com\/invite\/)/i;
        if (!linkRegex.test(message.content)) return;

        try {
            // Apaga a mensagem
            if (message.deletable) {
                await message.delete().catch(() => { });
            }

            // 🔔 Aviso ao usuário (temporário)
            const aviso = await message.channel.send({
                content: `❌ ${message.author}, **links não são permitidos neste canal!**`
            });

            setTimeout(() => aviso.delete().catch(() => { }), 5000);

            // 📢 LOG PRA STAFF
            const canalLog = message.guild.channels.cache.get(CANAL_LOG);
            if (canalLog) {
                const container = new Discord.ContainerBuilder()
                    .addTextDisplayComponents(
                        new Discord.TextDisplayBuilder()
                            .setContent(`### 🚫 TENTATIVA DE LINK BLOQUEADA`)
                    )
                    .addSeparatorComponents(
                        new Discord.SeparatorBuilder()
                            .setSpacing(Discord.SeparatorSpacingSize.Small)
                            .setDivider(true)
                    )
                    .addSectionComponents(
                        new Discord.SectionBuilder()
                            .addTextDisplayComponents(
                                new Discord.TextDisplayBuilder()
                                    .setContent(`> \`👤\` **Usuário:** ${message.author}\n> \`📍\` **Canal:** ${message.channel}\n> \`🕒\` **Data:** <t:${Math.floor(Date.now() / 1000)}:F>\n> \`🔗\` **Conteúdo:** ${message.content}`)
                            )
                            .setThumbnailAccessory(
                                new Discord.ThumbnailBuilder({
                                    media: { url: message.author.displayAvatarURL({ dynamic: true }) }
                                })
                            )
                    );
                canalLog.send({
                    content: " ", // Precisa ter algo
                    components: [container],
                    flags: Discord.MessageFlags.IsComponentsV2
                });
            }

        } catch (err) {
            if (err.code !== 10008) {
                console.error("Erro no sistema anti-links:", err);
            }
        }
    }
};
