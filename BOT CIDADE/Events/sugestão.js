const {
    ModalBuilder, TextInputBuilder, TextInputStyle,
    ActionRowBuilder, ButtonBuilder, ButtonStyle,
    ContainerBuilder, TextDisplayBuilder, SeparatorBuilder,
    SeparatorSpacingSize, SectionBuilder, ThumbnailBuilder, Client, MessageFlags, ChannelType
} = require('discord.js');

const client = require('../index');
const suggestionChannelId = '1445112398242513064';

// Inicializar voteData
client.on('clientReady', () => {
    if (!client.voteData) client.voteData = new Map();
});

// Abrir modal ao clicar no botão "sugerir"
client.on('interactionCreate', async interaction => {
    if (interaction.isButton() && interaction.customId === 'sugerir') {
        const modal = new ModalBuilder()
            .setCustomId('sugestaoModal')
            .setTitle('Envie sua sugestão!');

        const tituloInput = new TextInputBuilder()
            .setCustomId('tituloInput')
            .setLabel('Título da sugestão')
            .setStyle(TextInputStyle.Short);

        const sugestaoInput = new TextInputBuilder()
            .setCustomId('sugestaoInput')
            .setLabel('Detalhes da sugestão')
            .setStyle(TextInputStyle.Paragraph);

        modal.addComponents(
            new ActionRowBuilder().addComponents(tituloInput),
            new ActionRowBuilder().addComponents(sugestaoInput)
        );

        await interaction.showModal(modal);
    }
});

// Envio da sugestão
client.on('interactionCreate', async interaction => {
    if (interaction.isModalSubmit() && interaction.customId === 'sugestaoModal') {
        const titulo = interaction.fields.getTextInputValue('tituloInput');
        const sugestao = interaction.fields.getTextInputValue('sugestaoInput');

        const suggestionChannel = interaction.guild.channels.cache.get(suggestionChannelId);
        if (!suggestionChannel)
            return interaction.reply({ content: 'Canal de sugestões não encontrado.', ephemeral: true });

        // Botões iniciais com 0 votos
        const upvoteButton = new ButtonBuilder()
            .setCustomId('vote_temp_up')
            .setEmoji('<:gostei:1448437159345524746>')
            .setLabel('0 votos | (0%)')
            .setStyle(ButtonStyle.Success);

        const downvoteButton = new ButtonBuilder()
            .setCustomId('vote_temp_down')
            .setEmoji('<:no_gostei:1448437195659804795>')
            .setLabel('0 votos | (0%)')
            .setStyle(ButtonStyle.Danger);

        const closebuton = new ButtonBuilder()
            .setCustomId('vote_temp_close')
            .setEmoji('<:rem:1448437230694699210>')
            .setLabel('Fechar Sugestão')
            .setStyle(ButtonStyle.Secondary);

        const voteRow = new ActionRowBuilder().addComponents(upvoteButton, downvoteButton, closebuton);

        // Criar container da sugestão
        const container = new ContainerBuilder()
            // .addSectionComponents(
            //     new SectionBuilder()
            .addTextDisplayComponents(
                new TextDisplayBuilder().setContent(`### <:ideia:1448437162726133781> NOVA SUGESTÃO ENVIADA!`)
            )
            // .setThumbnailAccessory(
            //     new ThumbnailBuilder({
            //         media: { url: interaction.user.displayAvatarURL({ dynamic: true }) }
            //     })
            // )
            // )
            .addSeparatorComponents(
                new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true)
            )
            .addTextDisplayComponents(
                new TextDisplayBuilder().setContent(`**Enviada por:** ${interaction.user}`)
            )
            .addTextDisplayComponents(
                new TextDisplayBuilder().setContent(`**Título:** ${titulo}`)
            )
            .addTextDisplayComponents(
                new TextDisplayBuilder().setContent(`\`\`\`${sugestao}\`\`\``)
            )
            .addActionRowComponents(voteRow);

        try {
            // Enviar mensagem da sugestão
            const message = await suggestionChannel.send({
                content: " ", // precisa ter algo
                components: [container],
                flags: MessageFlags.IsComponentsV2
            });

            // Atualizar os customIds com o ID real da mensagem
            upvoteButton.setCustomId(`vote_${message.id}_up`);
            downvoteButton.setCustomId(`vote_${message.id}_down`);

            await message.edit({
                content: " ",
                components: [container],
                flags: MessageFlags.IsComponentsV2
            });

            // Criar thread de discussão ligada à sugestão
            await suggestionChannel.threads.create({
                name: `Discussão: ${titulo}`,
                autoArchiveDuration: 1440, // arquivar após 24h sem atividade
                type: ChannelType.PublicThread,
                startMessage: message.id
            });

            return interaction.reply({ content: `Sua sugestão foi enviada com sucesso!`, ephemeral: true });
        } catch (error) {
            console.error(error);
            return interaction.reply({ content: 'Ocorreu um erro ao enviar sua sugestão.', ephemeral: true });
        }
    }
});

// Sistema de votação
// Sistema de votação e fechamento de sugestões
client.on('interactionCreate', async interaction => {
    if (!interaction.isButton() || !interaction.customId.startsWith('vote_')) return;

    const [_, messageId, voteType] = interaction.customId.split('_');
    const userVoteKey = `vote_${messageId}_${interaction.user.id}`;
    const previousVote = client.voteData.get(userVoteKey);

    try {
        const message = await interaction.channel.messages.fetch(messageId);
        if (!message)
            return interaction.reply({ content: 'Não consegui encontrar a sugestão.', ephemeral: true });

        // Pegar container atual
        const container = message.components[0]; // ContainerBuilder
        const voteRow = container.components[container.components.length - 1]; // Última ActionRow

        // Extrair votos atuais
        let upvotes = parseInt(voteRow.components[0].label.split(' votos')[0]) || 0;
        let downvotes = parseInt(voteRow.components[1].label.split(' votos')[0]) || 0;

        // Atualizar votos
        if (previousVote) {
            if (previousVote === 'up' && voteType === 'down') { upvotes--; downvotes++; }
            else if (previousVote === 'down' && voteType === 'up') { downvotes--; upvotes++; }
        } else {
            if (voteType === 'up') upvotes++;
            else if (voteType === 'down') downvotes++;
        }

        const totalVotes = upvotes + downvotes;
        const upvotePercentage = totalVotes > 0 ? ((upvotes / totalVotes) * 100).toFixed(2) : 0;
        const downvotePercentage = totalVotes > 0 ? ((downvotes / totalVotes) * 100).toFixed(2) : 0;

        // Criar botões atualizados
        const updatedUpvote = new ButtonBuilder()
            .setCustomId(`vote_${messageId}_up`)
            .setEmoji('<:gostei:1448437159345524746>')
            .setLabel(`${upvotes} votos | (${upvotePercentage}%)`)
            .setStyle(ButtonStyle.Success);

        const updatedDownvote = new ButtonBuilder()
            .setCustomId(`vote_${messageId}_down`)
            .setEmoji('<:no_gostei:1448437195659804795>')
            .setLabel(`${downvotes} votos | (${downvotePercentage}%)`)
            .setStyle(ButtonStyle.Danger);

        const closeButton = new ButtonBuilder()
            .setCustomId(`vote_${messageId}_close`)
            .setEmoji('<:rem:1448437230694699210>')
            .setLabel('Fechar Sugestão')
            .setStyle(ButtonStyle.Secondary);

        // Se for fechar sugestão
        if (voteType === 'close') {
            if (!interaction.member.permissions.has('Administrator'))
                return interaction.reply({ content: 'Apenas administradores podem encerrar sugestões.', ephemeral: true });

            // Criar botões desativados
            const disabledUpvote = updatedUpvote.setDisabled(true);
            const disabledDownvote = updatedDownvote.setDisabled(true);
            const disabledClose = closeButton.setDisabled(true);
            const disabledRow = new ActionRowBuilder().addComponents(disabledUpvote, disabledDownvote, disabledClose);

            // Pegar os campos da mensagem original
            const textDisplays = message.components[0].components.filter(c => c.type === 7); // type 7 = TextDisplay
            const titulo = textDisplays[1]?.content?.replace('**Título:** ', '') || 'Sem título';
            const sugestao = textDisplays[2]?.content?.replace(/```/g, '') || 'Sem sugestão';
            const autor = textDisplays[0]?.content?.replace('**Enviada por:** ', '') || interaction.user.username;

            // Recriar container
            const closedContainer = new ContainerBuilder()
                .addTextDisplayComponents(
                    new TextDisplayBuilder().setContent(`### <:ideia:1448437162726133781> SUGESTÃO REVISADA!`)
                )
                .addSeparatorComponents(
                    new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true)
                )
                .addTextDisplayComponents(
                    new TextDisplayBuilder().setContent(`**Enviada por:** ${interaction.user}`)
                )
                .addTextDisplayComponents(
                    new TextDisplayBuilder().setContent(`**Título:** ${titulo}`)
                )
                .addTextDisplayComponents(
                    new TextDisplayBuilder().setContent(`\`\`\`${sugestao}\`\`\``)
                )
                .addActionRowComponents(disabledRow);

            // Trancar thread
            const thread = message.hasThread ? await message.thread.fetch() : null;
            if (thread) await thread.setLocked(true);

            await message.edit({
                content: " ",
                components: [closedContainer],
                flags: MessageFlags.IsComponentsV2
            });

            return interaction.reply({ content: 'Sugestão encerrada com sucesso!', ephemeral: true });
        }

        // Atualizar row de votos normalmente
        const updatedRow = new ActionRowBuilder().addComponents(updatedUpvote, updatedDownvote, closeButton);
        container.components[container.components.length - 1] = updatedRow;

        await message.edit({
            content: " ",
            components: [container],
            flags: MessageFlags.IsComponentsV2
        });

        // Salvar voto do usuário
        client.voteData.set(userVoteKey, voteType);

        return interaction.reply({ content: 'Seu voto foi registrado!', ephemeral: true });
    } catch (error) {
        console.error(error);
        return interaction.reply({ content: 'Ocorreu um erro ao processar seu voto.', ephemeral: true });
    }
});

