const {
    ApplicationCommandType,
    ApplicationCommandOptionType,
    PermissionsBitField,
    StringSelectMenuBuilder,
    ActionRowBuilder,
    MessageFlags,
    ContainerBuilder,
    TextDisplayBuilder,
    MediaGalleryBuilder,
    MediaGalleryItemBuilder,
    SeparatorBuilder,
    SeparatorSpacingSize,
} = require('discord.js');

const Discord = require('discord.js');

module.exports = {
    name: "ticket",
    description: "Painel com select menu para abrir tickets.",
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

        if (!interaction.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
            return interaction.reply({
                content: "Você não possui permissão para utilizar este comando.",
                ephemeral: true
            });
        }

        const chat = interaction.options.getChannel("chat");

        // --------------------------------------------------
        // SELECT MENU
        // --------------------------------------------------
        const selectRow = new ActionRowBuilder().addComponents(
            new StringSelectMenuBuilder()
                .setCustomId('TicketCategory')
                .setPlaceholder('Selecione a categoria do ticket')
                .addOptions(
                    { label: 'Suporte Geral', description: "Crie um ticket para suporte geral.", value: 'Suporte' },
                    { label: 'Doações', description: "Crie um ticket para tirar suas dúvidas.", value: 'Doações' },
                    { label: 'Dúvidas', description: "Crie um ticket para tirar suas dúvidas.", value: 'Dúvidas' },
                    { label: 'Denúncias', description: "Crie um ticket para denunciar.", value: 'Denúncias' },
                    { label: 'Outro', description: "Crie um ticket para falar sobre outros assuntos.", value: 'Outro' },
                    { label: 'Resetar opção', description: "Vai aparecer um ERRO, é normal.", value: 'reset' }
                )
        );

        // --------------------------------------------------
        // CONTAINER
        // --------------------------------------------------
        const container = new ContainerBuilder()
             
            .addTextDisplayComponents(
                new TextDisplayBuilder()
                    .setContent(`# <:prancheta:1448437219131002973> Sistema de Tickets - ${interaction.guild.name} #`)
            )
            .addSeparatorComponents(
                new SeparatorBuilder()
                    .setSpacing(SeparatorSpacingSize.Small)
                    .setDivider(true)
            )
            .addTextDisplayComponents(
                new TextDisplayBuilder()
                    .setContent(`Os tickets são uma forma de entrar em contato com a administração de forma privada e organizada.`)
            )
            .addSeparatorComponents(
                new SeparatorBuilder()
                    .setSpacing(SeparatorSpacingSize.Small)
                    .setDivider(true)
            )
            .addTextDisplayComponents(
                new TextDisplayBuilder()
                    .setContent(`**<:relogio:1448437228039573576> Tempo de resposta**\n*Geralmente respondemos em até 24 horas.*`)
            )
            .addSeparatorComponents(
                new SeparatorBuilder()
                    .setSpacing(SeparatorSpacingSize.Small)
                    .setDivider(true)
            )
            .addTextDisplayComponents(
                new TextDisplayBuilder()
                    .setContent(`Selecione a categoria do seu problema no menu abaixo e aguarde um administrador entrar em contato.`)
            )
            .addMediaGalleryComponents(
                new MediaGalleryBuilder().addItems(
                    new MediaGalleryItemBuilder().setURL('https://i.imgur.com/eVUmCuC.png')
                )
            )
            .addSeparatorComponents(
                new SeparatorBuilder()
                    .setSpacing(SeparatorSpacingSize.Small)
                    .setDivider(true)
            )
            .addActionRowComponents(selectRow);

        // --------------------------------------------------
        // 🔍 BUSCAR / EDITAR (PADRÃO /CONNECT)
        // --------------------------------------------------
        const mensagens = await chat.messages.fetch({ limit: 10 });
        const botMsg = mensagens.find(m => m.author.id === client.user.id);

        if (botMsg) {
            await botMsg.edit({
                components: [container],
                flags: MessageFlags.IsComponentsV2
            });

            await interaction.reply({
                content: "Painel de tickets **atualizado com sucesso**!",
                ephemeral: true
            });

        } else {
            await chat.send({
                components: [container],
                flags: MessageFlags.IsComponentsV2
            });

            await interaction.reply({
                content: "Painel de tickets **enviado com sucesso**!",
                ephemeral: true
            });
        }
    }
};
