// const {
//     ApplicationCommandType,
//     ApplicationCommandOptionType,
//     PermissionsBitField,
//     StringSelectMenuBuilder,
//     ActionRowBuilder,
//     MessageFlags,
//     ContainerBuilder,
//     TextDisplayBuilder,
//     SeparatorBuilder,
//     SeparatorSpacingSize
// } = require('discord.js');
// const Discord = require('discord.js');
// const Client = require('../index');
// const client = require('../index');
// const Wait = require('wait');
// const Transcript = require('discord-html-transcripts');
// const { QuickDB } = require('quick.db');
// const DB = new QuickDB();
// const { google } = require('googleapis');
// const fs = require('fs');
// const path = require('path');

// // Carregar credenciais do Google Drive
// const KEYFILEPATH = '../BOT CIDADE/mybotss-444718-2b1c76982d9e.json';
// const SCOPES = ['https://www.googleapis.com/auth/drive'];

// const auth = new google.auth.GoogleAuth({
//     keyFile: KEYFILEPATH,
//     scopes: SCOPES,
// });

// const drive = google.drive({ version: 'v3', auth });

// Client.on("interactionCreate", async interaction => {
//     const { ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder } = require('discord.js');

//     if (interaction.isStringSelectMenu() && interaction.customId === 'TicketCategory') {
//         let selectedCategory = interaction.values[0];

//         const modal = new ModalBuilder()
//             .setCustomId('ticketReasonModal')
//             .setTitle(`Motivo do Ticket - ${selectedCategory}`);

//         const reasonInput = new TextInputBuilder()
//             .setCustomId('reasonInput')
//             .setLabel('Qual o motivo do ticket?')
//             .setStyle(TextInputStyle.Paragraph)
//             .setPlaceholder('Digite o motivo do seu ticket...')
//             .setRequired(true);

//         const actionRow = new ActionRowBuilder().addComponents(reasonInput);
//         modal.addComponents(actionRow);

//         await interaction.showModal(modal);
//         await DB.set(`category_${interaction.user.id}`, selectedCategory);
//     }

//     if (interaction.isModalSubmit() && interaction.customId === 'ticketReasonModal') {
//         const selectedCategory = await DB.get(`category_${interaction.user.id}`);
//         await DB.delete(`category_${interaction.user.id}`);

//         const ticketReason = interaction.fields.getTextInputValue('reasonInput');

//         let parentId, cargostaffid;
//         switch (selectedCategory) {
//             case 'Suporte': parentId = '1448524882357780533'; cargostaffid = '1445112396850004108'; break;
//             case 'Doações': parentId = '1449154603370156217'; cargostaffid = '1445112396850004108'; break;
//             case 'Dúvidas': parentId = '1448524958413226117'; cargostaffid = '1445112396850004108'; break;
//             case 'Denúncias': parentId = '1448525030777425970'; cargostaffid = '1445112396850004108'; break;
//             case 'Outro': parentId = '1448525194497884233'; cargostaffid = '1445112396850004108'; break;
//             default: return interaction.reply({ content: "Categoria inválida.", ephemeral: true });
//         }

//         const existingTicket = interaction.guild.channels.cache.find(
//             (channel) => channel.topic === interaction.user.id
//         );

//         if (existingTicket) {
//             return interaction.reply({
//                 content: `Você já possui um ticket aberto: ${existingTicket}. Por favor, feche-o antes de abrir outro.`,
//                 ephemeral: true,
//             });
//         }

//         const ticketChannel = await interaction.guild.channels.create({
//             name: `${selectedCategory}-${interaction.user.username}`,
//             type: Discord.ChannelType.GuildText,
//             permissionOverwrites: [
//                 { id: interaction.guildId, deny: [Discord.PermissionFlagsBits.ViewChannel] },
//                 { id: interaction.user.id, allow: [Discord.PermissionFlagsBits.ViewChannel, Discord.PermissionFlagsBits.SendMessages] },
//                 { id: cargostaffid, allow: [Discord.PermissionFlagsBits.ViewChannel, Discord.PermissionFlagsBits.SendMessages, Discord.PermissionFlagsBits.ManageChannels] }
//             ],
//             parent: parentId,
//         });

//         ticketChannel.setTopic(interaction.user.id);

//         const row = new Discord.ActionRowBuilder().addComponents(
//             new Discord.ButtonBuilder().setStyle(Discord.ButtonStyle.Danger).setCustomId('Close').setLabel('Fechar Ticket').setEmoji('<:cadeado:1448437083168575639>'),
//             new Discord.ButtonBuilder().setStyle(Discord.ButtonStyle.Primary).setCustomId('Notify').setLabel('Notificar Usuário').setEmoji('<:anuncio:1448437066194096188>'),
//             new Discord.ButtonBuilder().setStyle(Discord.ButtonStyle.Secondary).setCustomId('Staff').setLabel('Painel Staff').setEmoji('<:fixar:1448437146900893707>')
//         );

//         const container = new ContainerBuilder()

//             .addTextDisplayComponents(
//                 new TextDisplayBuilder().setContent(`<@&${cargostaffid}>, <@${interaction.user.id}>`),
//                 new TextDisplayBuilder().setContent(`**<:etiqueta:1448437145550454869> Atendimento | Chamado de ${selectedCategory}**`),
//                 new TextDisplayBuilder().setContent(`Olá, ${interaction.user}! Seja muito bem-vindo ao nosso atendimento personalizado.`),
//                 new TextDisplayBuilder().setContent(`Estamos felizes em tê-lo aqui e faremos o possível para fornecer a ajuda que você precisa. Em breve, um dos nossos staff estará disponível para atendê-lo.`),
//                 new TextDisplayBuilder().setContent(`**Responsável pelo atendimento:** --`),
//                 new TextDisplayBuilder().setContent(`**Assunto do atendimento:**\n\`\`\`${ticketReason}\`\`\``),
//                 new TextDisplayBuilder().setContent(`Desde já, agradecemos pelo seu contato. Caso queira realizar alguma alteração no atendimento, fique à vontade para interagir conosco no ticket.`)
//             )
//             .addSeparatorComponents(
//                 new SeparatorBuilder()
//                     .setSpacing(SeparatorSpacingSize.Small)
//                     .setDivider(true)
//             )
//             .addActionRowComponents(row);

//         await ticketChannel.send({
//             components: [container],
//             flags: Discord.MessageFlags.IsComponentsV2
//         });

//         await interaction.reply({ content: `Seu ticket foi criado em ${ticketChannel}`, ephemeral: true });
//     }

//     if (interaction.customId === 'Close') {
//         if (!interaction.member.permissions.has(Discord.PermissionFlagsBits.ManageChannels)) {
//             interaction.reply({ content: `Você não possui permissão para utilizar este comando.`, ephemeral: true });
//             return;
//         } else {
//             let Row = new Discord.ActionRowBuilder().addComponents(
//                 new Discord.ButtonBuilder().setStyle(Discord.ButtonStyle.Danger).setCustomId('Confirm').setLabel('Fechar'),
//                 new Discord.ButtonBuilder().setStyle(Discord.ButtonStyle.Secondary).setCustomId('Cancel').setLabel('Cancelar')
//             );
//             return interaction.reply({ content: "Tem certeza de que deseja fechar este ticket?", components: [Row] });
//         }
//     }

//     if (interaction.customId === 'Cancel') {
//         await interaction.message.delete();
//     }

//     if (interaction.customId === 'Confirm') {
//         if (!interaction.member.permissions.has(Discord.PermissionFlagsBits.ManageChannels)) {
//             interaction.reply({ content: `Você não possui permissão para utilizar este comando.`, ephemeral: true });
//             return;
//         } else {
//             interaction.reply({ content: `<a:loading:1448753273203986673> Fechando o ticket...`, ephemeral: true });
//             interaction.channel.permissionOverwrites.create(interaction.channel.topic, { ViewChannel: false, SendMessages: false });

//             const transcript = await Transcript.createTranscript(interaction.channel, { saveImages: true });
//             const filePath = path.join(__dirname, `transcript-${interaction.channel.name}.html`);
//             fs.writeFileSync(filePath, transcript.attachment);

//             const fileMetadata = {
//                 name: `transcript-${interaction.channel.name}.html`,
//                 parents: ['1t9JTCR9UZYKBQsa5CwOzve1EORZsgsR-'],
//             };
//             const media = { mimeType: 'text/html', body: fs.createReadStream(filePath) };
//             const driveResponse = await drive.files.create({ resource: fileMetadata, media, fields: 'id, webViewLink' });
//             fs.unlinkSync(filePath);

//             const fileId = driveResponse.data.id;
//             const fileDownloadLink = `https://drive.google.com/uc?id=${fileId}&export=download`;

//             const actionRowx = new Discord.ActionRowBuilder().addComponents(
//                 new Discord.ButtonBuilder()
//                     .setStyle(Discord.ButtonStyle.Link)
//                     .setURL(fileDownloadLink)
//                     .setLabel('Baixar Transcript')
//                     .setEmoji('<:salvar:1448437235601899692>')
//             );

//             const logContainer = new ContainerBuilder()
//                 .addTextDisplayComponents(
//                     new TextDisplayBuilder().setContent(`**Ticket Fechado**`),
//                     new TextDisplayBuilder().setContent(`O ticket **${interaction.channel.name}** foi fechado.`),
//                     new TextDisplayBuilder().setContent(`Usuário: <@${interaction.channel.topic}>\nFechado por: <@${interaction.user.id}>`),
//                     new TextDisplayBuilder().setContent(`Transcript: Clique no botão abaixo para baixar a LOG do Ticket!`)
//                 )
//                 .addActionRowComponents(actionRowx);

//             const logChannel = interaction.guild.channels.cache.get('1445112400406642935');
//             if (logChannel) {
//                 try {
//                     const fetched = await interaction.channel.messages.fetch({ limit: 100 });
//                     const attachments = [];

//                     // ⛔ REMOVIDO: containersToLog
//                     // ⛔ REMOVIDO: coleta de containers
//                     // ⛔ REMOVIDO: reenvio de containers no log

//                     fetched.forEach(m => {
//                         m.attachments.forEach(a =>
//                             attachments.push(
//                                 new Discord.AttachmentBuilder(a.url, {
//                                     name: a.name || `file-${a.id}`
//                                 })
//                             )
//                         );
//                     });

//                     const chunkSize = 10;

//                     // Envia o container do log + primeiros attachments
//                     const firstBatch = attachments.slice(0, chunkSize);
//                     await logChannel.send({
//                         components: [logContainer],
//                         files: firstBatch.length > 0 ? firstBatch : undefined,
//                         flags: Discord.MessageFlags.IsComponentsV2
//                     });

//                     // Envia o resto dos attachments
//                     for (let i = chunkSize; i < attachments.length; i += chunkSize) {
//                         const batch = attachments.slice(i, i + chunkSize);
//                         await logChannel.send({ files: batch });
//                     }

//                 } catch (err) {
//                     console.error('Erro ao enviar log com attachments:', err);
//                     await logChannel.send({
//                         components: [logContainer],
//                         flags: Discord.MessageFlags.IsComponentsV2
//                     });
//                 }
//             }

//             await interaction.message.delete();
//             await interaction.channel.setName(`${interaction.channel.name}`);
//             return interaction.channel.delete();
//         }
//     }


//     if (interaction.customId === 'Open') {
//         if (!interaction.member.permissions.has(Discord.PermissionFlagsBits.ManageChannels)) {
//             interaction.reply({ content: `Você não possui permissão para utilizar este comando.`, ephemeral: true });
//             return;
//         } else {
//             const reopenContainer = new ContainerBuilder()

//                 .addTextDisplayComponents(
//                     new TextDisplayBuilder().setContent(`Ticket reaberto por ${interaction.user}.`)
//                 );

//             await interaction.message.delete();
//             await interaction.channel.permissionOverwrites.edit(interaction.channel.topic, { 'ViewChannel': true });
//             return interaction.reply({ components: [reopenContainer], flags: Discord.MessageFlags.IsComponentsV2, ephemeral: true });
//         }
//     }

//     // if (interaction.customId === 'Delete') {
//     //     if (!interaction.member.permissions.has(Discord.PermissionFlagsBits.ManageChannels)) {
//     //         interaction.reply({ content: `Você não possui permissão para utilizar este comando.`, ephemeral: true });
//     //         return;
//     //     } else {
//     //         interaction.message.components[0].components[2].data.disabled = true;
//     //         await interaction.update({ components: [interaction.message.components[0]] });
//     //         await Wait(5000);
//     //         return interaction.channel.delete();
//     //     }
//     // }

//     if (interaction.customId === 'Notify') {
//         if (!interaction.member.permissions.has(Discord.PermissionFlagsBits.ManageChannels)) {
//             interaction.reply({ content: `Você não possui permissão para utilizar este comando.`, ephemeral: true });
//             return;
//         } else {
//             // Notify the user
//             const user = await interaction.guild.members.fetch(interaction.channel.topic);

//             const channel = interaction.channel;

//             const butom = new Discord.ActionRowBuilder().addComponents(
//                 new Discord.ButtonBuilder()
//                     .setEmoji("<:link2:1448437176625791048>")
//                     .setLabel("Acessar Ticket")
//                     .setStyle(5)
//                     .setURL(`${channel.url}`)
//             );

//             const notifyContainer = new ContainerBuilder()

//                 .addTextDisplayComponents(
//                     new TextDisplayBuilder().setContent(`# Notificação de Ticket\n\n**Seu ticket foi respondido por um de nossos STAFF's! Clique no botão abaixo para visualizá-lo.**`)
//                 )
//                 .addActionRowComponents(butom);

//             user.send({ components: [notifyContainer], flags: Discord.MessageFlags.IsComponentsV2 });
//             return interaction.reply({ content: `Usuário notificado.`, ephemeral: true });
//         }
//     }

//     if (interaction.customId === 'Staff') {
//         if (interaction.member.permissions.has(Discord.PermissionFlagsBits.ManageChannels)) {
//             const staffContainer = new ContainerBuilder()

//                 .addTextDisplayComponents(
//                     new TextDisplayBuilder().setContent(`<:config:1448437116504772700> **Painel Staff Aberto Com Sucesso!**`)
//                 );

//             interaction.reply({
//                 components: [staffContainer, new Discord.ActionRowBuilder().addComponents(
//                     new Discord.StringSelectMenuBuilder()
//                         .setCustomId("options_member")
//                         .setPlaceholder("Escolha uma opção!")
//                         .addOptions(
//                             {
//                                 label: "Deletar Ticket",
//                                 value: `delete_ticket`,
//                             },
//                             {
//                                 label: "Adicionar usuário",
//                                 value: `add_user`,
//                             },
//                             {
//                                 label: "Remover usuário",
//                                 value: `remove_user`,
//                             },
//                             {
//                                 label: "Reinvindicar Ticket",
//                                 value: `reclaim`,
//                             }
//                         )
//                 )], ephemeral: true, flags: Discord.MessageFlags.IsComponentsV2
//             });
//         }
//     }

//     if (
//         interaction.isStringSelectMenu() &&
//         interaction.customId === "options_member"
//     ) {
//         const option = interaction.values[0];

//         if (option === "add_user") {
//             interaction.reply({ content: 'Por favor, digite o ID do usuário que deseja adicionar:', ephemeral: true });

//             const filter = (msg) => msg.author.id === interaction.user.id;
//             const collector = interaction.channel.createMessageCollector({ filter, time: 60000 });

//             collector.on('collect', async (msg) => {
//                 const userId = msg.content.trim();
//                 const user = await interaction.guild.members.fetch(userId).catch(() => null);

//                 if (!user) {
//                     return msg.reply('Não foi possível encontrar o usuário com o ID fornecido.');
//                 }

//                 msg.delete()

//                 interaction.channel.permissionOverwrites.create(user.id, { ViewChannel: true, SendMessages: true });

//                 const chat = interaction.channel;

//                 const addedContainer = new ContainerBuilder()

//                     .addTextDisplayComponents(
//                         new TextDisplayBuilder().setContent(`**Usuário adicionado ao ticket!**\n\n**Quem adicionou:** ${interaction.user}\n\n**Usuário adicionado:** \`${user.user.username}\`\n**ID:** \`${user.user.id}\``)
//                     );

//                 chat.send({ components: [addedContainer], flags: Discord.MessageFlags.IsComponentsV2 });

//                 const botao_dmadd = new Discord.ActionRowBuilder()
//                     .addComponents([
//                         new Discord.ButtonBuilder()
//                             .setLabel('Ir para o Ticket')
//                             .setEmoji('<:enviar:1448437136411066523>')
//                             .setURL(`https://discord.com/channels/${interaction.guild.id}/${chat.id}`)
//                             .setStyle(Discord.ButtonStyle.Link)
//                     ]);

//                 const dmAddedContainer = new ContainerBuilder()

//                     .addTextDisplayComponents(
//                         new TextDisplayBuilder().setContent(`# Adicionado ao Ticket\n\n${user.user}\n\n**Você foi adicionado a um ticket em: ** \` ${interaction.guild.name} \`\n\n**Clique no botão abaixo para ser redirecionado ao Ticket!**`)
//                     )
//                     .addActionRowComponents(botao_dmadd);

//                 user.send({ components: [dmAddedContainer], flags: Discord.MessageFlags.IsComponentsV2 })
//                 collector.stop();
//             });
//         } else if (option === "remove_user") {
//             interaction.reply({ content: 'Por favor, digite o ID do usuário que deseja remover:', ephemeral: true });

//             const filter = (msg) => msg.author.id === interaction.user.id;
//             const collector = interaction.channel.createMessageCollector({ filter, time: 60000 });

//             collector.on('collect', async (msg) => {
//                 const userId = msg.content.trim();
//                 const user = await interaction.guild.members.fetch(userId).catch(() => null);

//                 if (!user) {
//                     return msg.reply('Não foi possível encontrar o usuário com o ID fornecido.');
//                 }

//                 msg.delete()

//                 interaction.channel.permissionOverwrites.delete(user.id);

//                 const chat = interaction.channel;

//                 const removedContainer = new ContainerBuilder()

//                     .addTextDisplayComponents(
//                         new TextDisplayBuilder().setContent(`**Usuário removido do ticket!**\n\n**Quem retirou:** ${interaction.user}\n\n**Usuário Removido:** \`${user.user.username}\`\n**ID:** \`${user.user.id}\``)
//                     );

//                 chat.send({ components: [removedContainer], flags: Discord.MessageFlags.IsComponentsV2 });

//                 const dmRemovedContainer = new ContainerBuilder()

//                     .addTextDisplayComponents(
//                         new TextDisplayBuilder().setContent(`# Removido do Ticket!\n\n${user.user}\n\n**Você foi removido do ticket em:** \` ${interaction.guild.name} \`\n\n**Quem removeu:** \`${interaction.user.username}\``)
//                     );

//                 user.send({ components: [dmRemovedContainer], flags: Discord.MessageFlags.IsComponentsV2 })
//                 collector.stop();
//             });

//             collector.on('end', (collected, reason) => {
//                 if (reason === 'time') {
//                     interaction.reply('Tempo esgotado. Por favor, tente novamente.');
//                 }
//             });

//         } else if (option === "delete_ticket") {

//             const confirmDeleteContainer = new ContainerBuilder()

//                 .addTextDisplayComponents(
//                     new TextDisplayBuilder().setContent(`${interaction.user} você tem certeza que deseja excluir esse ticket?`)
//                 );

//             const deleteRow = new Discord.ActionRowBuilder().addComponents(
//                 new Discord.ButtonBuilder()
//                     .setCustomId(`delete_agora`)
//                     .setLabel("SIM")
//                     .setStyle(Discord.ButtonStyle.Danger)
//             );

//             interaction.reply({ components: [confirmDeleteContainer, deleteRow], ephemeral: true, flags: Discord.MessageFlags.IsComponentsV2 });
//         } else if (option === "reclaim") {
//             try {
//                 // Tenta localizar a mensagem do ticket enviada pelo bot (container original)
//                 const messages = await interaction.channel.messages.fetch({ limit: 50 });
//                 const botMsg = messages.find(m => m.author.id === client.user.id && JSON.stringify(m.components).includes('Responsável pelo atendimento'));

//                 // Extrair assunto (ticketReason) se possível a partir do container existente
//                 let ticketReason = '—';
//                 let staffRoleId = null;
//                 if (botMsg) {
//                     const raw = JSON.stringify(botMsg.components);
//                     const match = raw.match(/```([\s\S]*?)```/);
//                     if (match) ticketReason = match[1];
//                     const staffMatch = raw.match(/<@&(\d+)>/);
//                     if (staffMatch) staffRoleId = staffMatch[1];
//                 }

//                 // Categoria do ticket a partir do nome do canal (prefixo antes do primeiro '-')
//                 const categoryFromName = interaction.channel.name ? interaction.channel.name.split('-')[0] : 'Atendimento';

//                 const row = new Discord.ActionRowBuilder().addComponents(
//                     new Discord.ButtonBuilder().setStyle(Discord.ButtonStyle.Danger).setCustomId('Close').setLabel('Fechar Ticket').setEmoji('<:cadeado:1448437083168575639>'),
//                     new Discord.ButtonBuilder().setStyle(Discord.ButtonStyle.Primary).setCustomId('Notify').setLabel('Notificar Usuário').setEmoji('<:anuncio:1448437066194096188>'),
//                     new Discord.ButtonBuilder().setStyle(Discord.ButtonStyle.Secondary).setCustomId('Staff').setLabel('Painel Staff').setEmoji('<:fixar:1448437146900893707>')
//                 );

//                 // Construir novo container atualizando o responsável
//                 const updatedContainer = new ContainerBuilder()
//                     .addTextDisplayComponents(
//                         new TextDisplayBuilder().setContent(`${staffRoleId ? `<@&${staffRoleId}>, ` : ''}<@${interaction.channel.topic}>`),
//                         new TextDisplayBuilder().setContent(`**<:etiqueta:1448437145550454869> Atendimento | Chamado de ${categoryFromName}**`),
//                         new TextDisplayBuilder().setContent(`Olá, <@${interaction.channel.topic}>! Seja muito bem-vindo ao nosso atendimento personalizado.`),
//                         new TextDisplayBuilder().setContent(`Estamos felizes em tê-lo aqui e faremos o possível para fornecer a ajuda que você precisa. Em breve, um dos nossos staff estará disponível para atendê-lo.`),
//                         new TextDisplayBuilder().setContent(`**Responsável pelo atendimento:** <@${interaction.user.id}>`),
//                         new TextDisplayBuilder().setContent(`**Assunto do atendimento:**\n\`\`\`${ticketReason}\`\`\``),
//                         new TextDisplayBuilder().setContent(`Desde já, agradecemos pelo seu contato. Caso queira realizar alguma alteração no atendimento, fique à vontade para interagir conosco no ticket.`)
//                     )
//                     .addSeparatorComponents(
//                         new SeparatorBuilder()
//                             .setSpacing(SeparatorSpacingSize.Small)
//                             .setDivider(true)
//                     )

//                     .addActionRowComponents(
//                         row
//                     );

//                 if (botMsg) {
//                     // Edita a mensagem original do bot com o container atualizado
//                     await botMsg.edit({ components: [updatedContainer], flags: Discord.MessageFlags.IsComponentsV2 });
//                     await interaction.reply({ content: `Você reinvindicou este ticket!`, ephemeral: true });
//                 } else {
//                     // fallback: envia um aviso no canal
//                     await interaction.channel.send({ components: [updatedContainer], flags: Discord.MessageFlags.IsComponentsV2 });
//                     await interaction.reply({ content: `Você reinvindicou este ticket! (container enviado)`, ephemeral: true });
//                 }
//             } catch (err) {
//                 console.error('Erro ao reinvindicar ticket:', err);
//                 await interaction.reply({ content: 'Erro ao reivindicar o ticket. Verifique os logs.', ephemeral: true });
//             }
//         }
//     }
// });