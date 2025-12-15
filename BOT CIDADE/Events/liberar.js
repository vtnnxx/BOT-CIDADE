const Discord = require("discord.js");
const client = require('../index');
const {
    ModalBuilder, TextInputBuilder, TextInputStyle,
    ActionRowBuilder, ButtonBuilder, ButtonStyle,
    ContainerBuilder, TextDisplayBuilder, SeparatorBuilder,
    SeparatorSpacingSize, SectionBuilder, ThumbnailBuilder, Client, MessageFlags, ChannelType
} = require('discord.js');

const cargoRemover = "1449132057132404898";
const cargoAdicionar = "1445112396816322715";

// Abrir modal ao clicar no botão "sugerir"
client.on('interactionCreate', async interaction => {
    if (interaction.isButton() && interaction.customId === 'liberar') {
        const modal = new ModalBuilder()
            .setCustomId('liberacaoModal')
            .setTitle(`Sistema de AutoLiberação - ${interaction.guild.name}`);

        const textinput_id = new TextInputBuilder()
            .setCustomId('tituloInput')
            .setLabel('Qual o seu ID apresentado no jogo?')
            .setStyle(TextInputStyle.Short)
            .setMinLength(1)
            .setMaxLength(5)
            .setPlaceholder("Digite seu ID")
            .setRequired(true);

        modal.addComponents(
            new ActionRowBuilder().addComponents(textinput_id),
        );

        await interaction.showModal(modal);
    }
});

client.on('interactionCreate', async interaction => {
    // CHECA SE É MODAL SUBMIT
    if (interaction.isModalSubmit() && interaction.customId === 'liberacaoModal') {
        const id = interaction.fields.getTextInputValue("tituloInput");

        // RESPOSTA EPHEMERAL
        await interaction.reply({
            content: `<:check:1448437105595388076> Seu ID ${id} foi enviado com sucesso!`,
            ephemeral: true,
        });

        // -------------------------------
        // PARTE DO MYSQL (comente se não usar ainda)
        // -------------------------------

        const { pool } = require("../mysql");

        await pool.query(`UPDATE vrp_account SET whitelisted = '1' WHERE id = ?`, [id]);
        // await pool.query(`UPDATE characters SET discord = ? WHERE id = ?`, [interaction.user.id, id]);
        await pool.query(`UPDATE vrp_account SET discord = ? WHERE id = ?`, [interaction.user.id, id]);

        try {
            const membro = await interaction.guild.members.fetch(interaction.user.id);

            await membro.roles.remove(cargoRemover).catch(() => {});
            await membro.roles.add(cargoAdicionar).catch(() => {});

        } catch (err) {
            console.log("Erro ao trocar cargos:", err.message);
        }

        // -------------------------------
        // ENVIA NO CANAL DE LOG
        // -------------------------------
        const channel = client.channels.cache.get('1445112400406642931'); // Troque pelo seu canal
        if (channel) {
            const container = new Discord.ContainerBuilder()
                .addSectionComponents(
                    new Discord.SectionBuilder()
                        .addTextDisplayComponents(
                            new Discord.TextDisplayBuilder()
                                .setContent(`## <:cadeado:1448437083168575639> Sistema de AutoLiberação - ${interaction.guild.name}`)
                        )
                        .addTextDisplayComponents(
                            new Discord.TextDisplayBuilder()
                                .setContent(`> Discord: ${interaction.user}\n> ID de liberação: \`${id}\``)
                        )
                        .setThumbnailAccessory(
                            new Discord.ThumbnailBuilder({
                                media: { url: interaction.user.displayAvatarURL({ dynamic: true }) }
                            })
                        )
                );

            await channel.send({
                content: " ", // Precisa ter algo
                components: [container],
                flags: Discord.MessageFlags.IsComponentsV2
            });
        }

        // -------------------------------
        // ENVIA DM PARA O USUÁRIO
        // -------------------------------
        const botao = new Discord.ActionRowBuilder().addComponents(
            new Discord.ButtonBuilder()
                .setLabel('Donates')
                .setStyle(Discord.ButtonStyle.Link)
                .setURL('https://discord.com/channels/1445112396497817613/1445112398007636191'),
            
            new Discord.ButtonBuilder()
                .setLabel('Connect')
                .setStyle(Discord.ButtonStyle.Link)
                .setURL('https://discord.com/channels/1445112396497817613/1445112397835534497')
        );
        const container2 = new Discord.ContainerBuilder()
            .addSectionComponents(
                new Discord.SectionBuilder()
                    .addTextDisplayComponents(
                        new Discord.TextDisplayBuilder()
                            .setContent(`## Sistema de AutoLiberação - ${interaction.guild.name}`)
                    )
                    .addTextDisplayComponents(
                        new Discord.TextDisplayBuilder()
                            .setContent(`\`\`\`✅ SEU ID FOI LIBERADO!\`\`\`
**・**Caso queira algum **BENEFÍCIO** consulte nossos **DONATES clicando no botão abaixo!**
**・**Para se **CONECTAR** à cidade acesse a sala **CONNECT** clicando no botão abaixo!`)
                    )
                    .setThumbnailAccessory(
                        new Discord.ThumbnailBuilder({
                            media: { url: interaction.user.displayAvatarURL({ dynamic: true }) }
                        })
                    )
            )
            .addActionRowComponents(botao);

        try {
            await interaction.user.send({
                content: " ",
                components: [container2],
                flags: Discord.MessageFlags.IsComponentsV2
            });
        } catch (err) {
            console.log("Não foi possível enviar DM para o usuário:", err.message);
        }
    }
});