// // Importando as bibliotecas necessárias
// const { ModalBuilder, TextInputBuilder, TextInputStyle, MediaGalleryBuilder, Client, GatewayIntentBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, PermissionFlagsBits, Events } = require('discord.js');
// const client = require('../index');
// const Discord = require('discord.js');
// // require('dotenv').config();

// const suggestionChannelId = '1445112398242513064';

// // Inicializando o objeto voteData se ele não existir
// client.on('clientReady', () => {
//     if (!client.voteData) {
//         client.voteData = new Map(); // Usando um Map para armazenar os votos dos usuários
//     }
// });


// client.on('interactionCreate', async interaction => {
//     // Lógica para abrir o modal ao clicar no botão "sugerir"
//     if (interaction.isButton() && interaction.customId === 'sugerir') {
//         const modal = new ModalBuilder()
//             .setCustomId('sugestaoModal')
//             .setTitle('Envie sua sugestão!');

//         const tituloInput = new TextInputBuilder()
//             .setCustomId('tituloInput')
//             .setLabel('Digite o título da sua sugestão:')
//             .setStyle(TextInputStyle.Short);

//         const sugestaoInput = new TextInputBuilder()
//             .setCustomId('sugestaoInput')
//             .setLabel('Digite os detalhes da sua sugestão:')
//             .setStyle(TextInputStyle.Paragraph);

//         const tituloRow = new ActionRowBuilder().addComponents(tituloInput);
//         const sugestaoRow = new ActionRowBuilder().addComponents(sugestaoInput);

//         modal.addComponents(tituloRow, sugestaoRow);

//         await interaction.showModal(modal);
//     }

//     // Lógica para o envio da sugestão
//     if (interaction.isModalSubmit() && interaction.customId === 'sugestaoModal') {
//         const titulo = interaction.fields.getTextInputValue('tituloInput');
//         const sugestao = interaction.fields.getTextInputValue('sugestaoInput');

//         const containersug = new Discord.ContainerBuilder()
//             .addTextDisplayComponents(
//                 new Discord.TextDisplayBuilder()
//                     .setContent(`### <:ideia:1448437162726133781> NOVA SUGESTÃO ENVIADA!`)
//             )
//             .addSeparatorComponents(
//                 new Discord.SeparatorBuilder()
//                     .setSpacing(Discord.SeparatorSpacingSize.Small)
//                     .setDivider(true)
//             )
//             .addTextDisplayComponents(
//                 new Discord.TextDisplayBuilder({
//                     content: `**Enviada por:** ${interaction.user}`
//                 })
//             )
//             .addSeparatorComponents(
//                 new Discord.SeparatorBuilder()
//                     .setSpacing(Discord.SeparatorSpacingSize.Small)
//                     .setDivider(true)
//             )
//             .addTextDisplayComponents(
//                 new Discord.TextDisplayBuilder()
//                     .setContent(`**Título:** ${titulo}`)
//             )
//             .addTextDisplayComponents(
//                 new Discord.TextDisplayBuilder()
//                     .setContent(`\`\`\`${sugestao}\`\`\``)
//             )
//             .addSeparatorComponents(
//                 new Discord.SeparatorBuilder()
//                     .setSpacing(Discord.SeparatorSpacingSize.Small)
//                     .setDivider(true)
//             );

//         const suggestionChannel = interaction.guild.channels.cache.get(suggestionChannelId);
//         if (!suggestionChannel) {
//             return interaction.reply({ content: 'Canal de sugestões não encontrado.', ephemeral: true });
//         }

//         try {
//             const message = await suggestionChannel.send({
//                 content: " ", // ← precisa ter algo aqui!
//                 components: [containersug],
//                 flags: Discord.MessageFlags.IsComponentsV2
//             });

//             const topicChannel = await suggestionChannel.threads.create({
//                 name: `Discussão: ${titulo}`,
//                 // autoArchiveDuration: 1440, // Arquivar após 24 horas sem atividade
//                 type: Discord.ChannelType.PublicThread, // Tópico público
//                 startMessage: message.id // Conecta o tópico à mensagem da sugestão
//             });

//             let upvotes = 0;
//             let downvotes = 0;
//             const totalVotes = upvotes + downvotes;
//             const upvotePercentage = totalVotes > 0 ? ((upvotes / totalVotes) * 100).toFixed(2) : 0;
//             const downvotePercentage = totalVotes > 0 ? ((downvotes / totalVotes) * 100).toFixed(2) : 0;

//             // Criar botões com o ID real da mensagem
//             const actionRow = new ActionRowBuilder().addComponents(
//                 new ButtonBuilder()
//                     .setCustomId(`vote_${message.id}_up`)
//                     .setEmoji(`<a:positivo_verdin:1204871756985409607>`)
//                     .setLabel(`${upvotes} votos | (${upvotePercentage}%)`)
//                     .setStyle(ButtonStyle.Success),
//                 new ButtonBuilder()
//                     .setCustomId(`vote_${message.id}_down`)
//                     .setEmoji(`<a:x_vermelhin:1204871752409415750>`)
//                     .setLabel(`${downvotes} votos | (${downvotePercentage}%)`)
//                     .setStyle(ButtonStyle.Danger)
//             );

//             const containersug2 = new Discord.ContainerBuilder()
//                 .addSectionComponents(
//                     new Discord.SectionBuilder()
//                         .addTextDisplayComponents(
//                             new Discord.TextDisplayBuilder()
//                                 .setContent(`### <:ideia:1448437162726133781> NOVA SUGESTÃO ENVIADA POR: ${interaction.user}!`)
//                         )
//                         .setThumbnailAccessory(
//                             new Discord.ThumbnailBuilder({
//                                 media: {
//                                     url: interaction.user.displayAvatarURL({ dynamic: true })
//                                 }
//                             })
//                         )
//                 )
//                 .addSeparatorComponents(
//                     new Discord.SeparatorBuilder()
//                         .setSpacing(Discord.SeparatorSpacingSize.Small)
//                         .setDivider(true)
//                 )
//                 .addTextDisplayComponents(
//                     new Discord.TextDisplayBuilder()
//                         .setContent(`**Título:** ${titulo}`)
//                 )
//                 .addTextDisplayComponents(
//                     new Discord.TextDisplayBuilder()
//                         .setContent(`\`\`\`${sugestao}\`\`\``)
//                 )
//                 .addSeparatorComponents(
//                     new Discord.SeparatorBuilder()
//                         .setSpacing(Discord.SeparatorSpacingSize.Small)
//                         .setDivider(true)
//                 )
//                 .addActionRowComponents(actionRow);

//             // Editar a mensagem para adicionar os botões
//             await message.edit({ components: [containersug2] });

//             return interaction.reply({ content: `Sua sugestão foi enviada com sucesso em ${suggestionChannel}`, ephemeral: true });
//         } catch (error) {
//             console.error('Erro ao enviar a sugestão:', error);
//             return interaction.reply({ content: 'Ocorreu um erro ao enviar sua sugestão.', ephemeral: true });
//         }
//     }
// })

// client.on('interactionCreate', async interaction => {
//     // Lógica para os botões de voto
//     if (interaction.isButton() && interaction.customId.startsWith('vote')) {
//         const [_, suggestionId, voteType] = interaction.customId.split('_');

//         // Verificar o voto anterior do usuário
//         const userVoteKey = `vote_${suggestionId}_${interaction.user.id}`;
//         const previousVote = interaction.client.voteData.get(userVoteKey); // Usando armazenamento para votos

//         try {
//             const message = await interaction.channel.messages.fetch(suggestionId);

//             if (!message) {
//                 return interaction.reply({ content: 'Não consegui encontrar a sugestão.', ephemeral: true });
//             }

//             let upvotes = 0;
//             let downvotes = 0;

//             // Obter o valor atual de votos dos botões
//             const upvoteButton = message.components[0].components[0];
//             const downvoteButton = message.components[0].components[1];

//             // Pegar os valores de votos dos botões
//             if (upvoteButton.label) {
//                 const upvoteText = upvoteButton.label.split(' | ')[0];
//                 upvotes = parseInt(upvoteText) || 0;
//             }

//             if (downvoteButton.label) {
//                 const downvoteText = downvoteButton.label.split(' | ')[0];
//                 downvotes = parseInt(downvoteText) || 0;
//             }

//             // Atualizar o voto se o usuário já tiver votado
//             if (previousVote) {
//                 if (previousVote === 'up' && voteType === 'down') {
//                     upvotes--; // Remover o voto do up
//                     downvotes++; // Adicionar o voto ao down
//                 } else if (previousVote === 'down' && voteType === 'up') {
//                     downvotes--; // Remover o voto do down
//                     upvotes++; // Adicionar o voto ao up
//                 }
//             } else {
//                 // Caso o usuário não tenha votado ainda
//                 if (voteType === 'up') {
//                     upvotes++;
//                 } else if (voteType === 'down') {
//                     downvotes++;
//                 }
//             }

//             const totalVotes = upvotes + downvotes;
//             const upvotePercentage = totalVotes > 0 ? ((upvotes / totalVotes) * 100).toFixed(2) : 0;
//             const downvotePercentage = totalVotes > 0 ? ((downvotes / totalVotes) * 100).toFixed(2) : 0;

//             const titulo = interaction.fields.getTextInputValue('tituloInput');
//             const sugestao = interaction.fields.getTextInputValue('sugestaoInput');

//             const updatedActionRow = new ActionRowBuilder().addComponents(
//                 new ButtonBuilder()
//                     .setCustomId(`vote_${suggestionId}_up`)
//                     .setEmoji(`<a:positivo_verdin:1204871756985409607>`)
//                     .setLabel(`${upvotes} votos | (${upvotePercentage}%)`)
//                     .setStyle(ButtonStyle.Success)
//                     .setDisabled(false), // Não desabilitar botão após votar
//                 new ButtonBuilder()
//                     .setCustomId(`vote_${suggestionId}_down`)
//                     .setEmoji(`<a:x_vermelhin:1204871752409415750>`)
//                     .setLabel(`${downvotes} votos | (${downvotePercentage}%)`)
//                     .setStyle(ButtonStyle.Danger)
//                     .setDisabled(false) // Não desabilitar botão após votar
//             );

//             const containersug3 = new Discord.ContainerBuilder()
//                 .setAccentColor(0x393a41)
//                 .addTextDisplayComponents(
//                     new Discord.TextDisplayBuilder()
//                         .setContent(`### <:ideia:1448437162726133781> NOVA SUGESTÃO ENVIADA!`)
//                 )
//                 .addSeparatorComponents(
//                     new Discord.SeparatorBuilder()
//                         .setSpacing(Discord.SeparatorSpacingSize.Small)
//                         .setDivider(true)
//                 )
//                 .addSectionComponents(
//                     new Discord.SectionBuilder()
//                         .addTextDisplayComponents(
//                             new Discord.TextDisplayBuilder({
//                                 content: `**Enviada por:** ${interaction.user}`
//                             })
//                         )
//                         .setThumbnailAccessory(
//                             new Discord.ThumbnailBuilder({
//                                 media: {
//                                     url: interaction.user.displayAvatarURL({ dynamic: true })
//                                 }
//                             })
//                         )
//                 )
//                 .addSeparatorComponents(
//                     new Discord.SeparatorBuilder()
//                         .setSpacing(Discord.SeparatorSpacingSize.Small)
//                         .setDivider(true)
//                 )
//                 .addTextDisplayComponents(
//                     new Discord.TextDisplayBuilder()
//                         .setContent(`**Título:** ${titulo}`)
//                 )
//                 .addTextDisplayComponents(
//                     new Discord.TextDisplayBuilder()
//                         .setContent(`\`\`\`${sugestao}\`\`\``)
//                 )
//                 .addSeparatorComponents(
//                     new Discord.SeparatorBuilder()
//                         .setSpacing(Discord.SeparatorSpacingSize.Small)
//                         .setDivider(true)
//                 )
//                 .addActionRowComponents(updatedActionRow);

//             // Armazenar o voto atualizado do usuário
//             interaction.client.voteData.set(userVoteKey, voteType);

//             // Atualizar a mensagem com os novos votos
//             await message.edit({ components: [containersug3] });

//             return interaction.reply({ content: 'Seu voto foi registrado!', ephemeral: true });
//         } catch (error) {
//             console.error('Erro ao processar o voto:', error);
//             return interaction.reply({ content: 'Ocorreu um erro ao processar seu voto.', ephemeral: true });
//         }
//     }
// });
