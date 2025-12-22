const Discord = require("discord.js");
const {
    ContainerBuilder,
    TextDisplayBuilder
} = require("discord.js");

module.exports = {
    name: "limpardm",
    description: `Limpar a DM com o bot`,
    type: Discord.ApplicationCommandType.ChatInput,

    run: async (client, interaction) => {

        const dm = await interaction.member.createDM();

        // Função para criar containers facilmente
        function buildContainer(text) {
            return new ContainerBuilder()
                .addTextDisplayComponents(
                    new TextDisplayBuilder().setContent(text)
                );
        }

        // CONTAINER INICIAL
        const containerInicio = buildContainer(
            `Estou limpando a nossa \`DM\`, ${interaction.user} aguarde um pouco em quanto eu á limpo.`
        );

        await interaction.reply({
            ephemeral: true,
            components: [containerInicio],
            flags: Discord.MessageFlags.IsComponentsV2
        });

        // Função de update para containers
        async function updateLoading(text) {
            await interaction.editReply({
                ephemeral: true,
                components: [buildContainer(text)], // <-- CORREÇÃO
                flags: Discord.MessageFlags.IsComponentsV2
            });
        }

        // animações
        setTimeout(() => updateLoading(`<a:loading:1448753273203986673> **Limpando nossa DM..**`), 1000);
        setTimeout(() => updateLoading(`<a:loading:1448753273203986673> **Limpando nossa DM...**`), 2000);
        setTimeout(() => updateLoading(`<a:loading:1448753273203986673> **Limpando nossa DM..**`), 3000);
        setTimeout(() => updateLoading(`<a:loading:1448753273203986673> **Limpando nossa DM...**`), 4000);
        setTimeout(() => updateLoading(`<a:loading:1448753273203986673> **Limpando nossa DM..**`), 5000);
        setTimeout(() => updateLoading(`<a:loading:1448753273203986673> **Limpando nossa DM...**`), 6000);

        // Mensagem final
        setTimeout(() => {
            const containerFim = buildContainer(
                `<:check:1448437105595388076> Prontinho, ${interaction.user} nossa DM foi limpada com sucesso!`,
                0x2ecc71
            );

            interaction.editReply({
                ephemeral: true,
                components: [containerFim],
                flags: Discord.MessageFlags.IsComponentsV2
            });
        }, 8000);

        // Apagar mensagens da DM
        const deleteMessages = await dm.messages.fetch({ limit: 100 });

        deleteMessages.map((msg) => {
            if (msg.author.bot) msg.delete();
        });
    }
};
