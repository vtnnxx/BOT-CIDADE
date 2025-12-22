const {
    ModalBuilder,
    TextInputBuilder,
    TextInputStyle,
    ContainerBuilder,
    TextDisplayBuilder,
    SeparatorBuilder,
    SeparatorSpacingSize,
    MediaDisplayBuilder,
    MediaDisplaySize,
    TextSize
} = require('discord.js');

const {
    Client,
    GatewayIntentBits,
    ApplicationCommandType,
    PermissionFlagsBits,
    ApplicationCommandOptionType,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    Events,
    MessageFlags
} = require("discord.js");

const Discord = require("discord.js");
const fetch = require("node-fetch");

const SERVER_IP = "localhost";
const SERVER_PORT = "30120";

module.exports = {
    name: "connect",
    description: "Enviar mensagem no canal com o connect.",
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

        if (!interaction.member.permissions.has(PermissionFlagsBits.ManageRoles)) {
            return interaction.reply({
                content: `Você não possui permissão para utilizar este comando.`,
                ephemeral: true
            });
        }

        const canal = interaction.options.getChannel("chat");

        // ---------------------------------------------------------------------
        // FUNÇÃO PARA CONSTRUIR O CONTAINER V2
        // ---------------------------------------------------------------------
        function buildContainer(data) {
            const players = data.online || 0;
            const maxPlayers = 1000;


            // ROW COM BOTÃO CONNECT
            const connectRow = new ActionRowBuilder()
                .addComponents(
                    new ButtonBuilder()
                        .setEmoji("<:fivem:1448437591094329411>")
                        .setLabel("Connect FiveM")
                        .setURL(`https://cfx.re/join/k48577`) // Substitua por seu link do servidor do FiveM
                        .setStyle(ButtonStyle.Link)
                );

            const container = new Discord.ContainerBuilder()
                // TÍTULO
                .addTextDisplayComponents(
                    new Discord.TextDisplayBuilder()
                        .setContent(`**Para conectar em nosso servidor, utilize este connect:**`)
                )
                // INPUT DO CONNECT
                .addTextDisplayComponents(
                    new Discord.TextDisplayBuilder()
                        .setContent(`\`\`\`connect ${SERVER_IP}\`\`\``)
                    // .setSize(TextSize.Medium) // opcional
                )
                // LINHA SEPARADORA
                .addSeparatorComponents(
                    new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true),
                )
                // PLAYERS ROW
                .addSectionComponents(
                    new Discord.SectionBuilder()
                        .addTextDisplayComponents(
                            new Discord.TextDisplayBuilder({
                                content: `**Players Conectados:**`
                            })
                        )
                        .setButtonAccessory(
                            new Discord.ButtonBuilder({
                                customId: `refresh_players_button`,
                                label: `${players}/${maxPlayers}`,
                                style: ButtonStyle.Secondary,
                                disabled: true
                            })
                        )
                )
                // LINHA SEPARADORA
                .addSeparatorComponents(
                    new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true),
                )
                .addTextDisplayComponents(
                    new Discord.TextDisplayBuilder()
                        .setContent(
                            data.serverOnline
                                ? `**Status do Servidor:** \`\`\`🟢 Online\`\`\``
                                : `**Status do Servidor:** \`\`\`🔴 Offline\`\`\``
                        )
                )
                // LINHA SEPARADORA
                .addSeparatorComponents(
                    new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true),
                )
                // FOOTER AUTOMÁTICO
                .addTextDisplayComponents(
                    new Discord.TextDisplayBuilder()
                        .setContent(`Atualizado a cada 30 segundos`)
                )
                // LINHA SEPARADORA
                .addSeparatorComponents(
                    new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true),
                )
                // IMAGEM
                .addMediaGalleryComponents(
                    new Discord.MediaGalleryBuilder({
                        items: [{
                            media: {
                                url: `https://i.imgur.com/HCvt2hZ.png`
                            }
                        }]
                    })
                )
                // LINHA SEPARADORA
                .addSeparatorComponents(
                    new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true),
                )
                // CONNECT ROW
                .addActionRowComponents(connectRow);

            return container;
        }

        // ---------------------------------------------------------------------
        // FUNÇÃO DE ATUALIZAÇÃO AUTOMÁTICA
        // ---------------------------------------------------------------------
        const updateContainer = async () => {
            let online = 0;
            let serverOnline = false;

            try {
                const response = await fetch(`http://${SERVER_IP}:${SERVER_PORT}/players.json`);
                if (response.ok) {
                    const players = await response.json();
                    online = players.length;
                    serverOnline = true; // servidor respondeu → está online
                }
            } catch {
                serverOnline = false;
            }

            const container = buildContainer({ online, serverOnline });


            try {
                const msgs = await canal.messages.fetch({ limit: 10 });
                const botMsg = msgs.find(m => m.author.id === client.user.id);

                if (botMsg) {
                    await botMsg.edit({
                        components: [container],
                        flags: MessageFlags.IsComponentsV2
                    });
                } else {
                    await canal.send({
                        components: [container],
                        flags: MessageFlags.IsComponentsV2
                    });
                }

            } catch (err) {
                console.error("Erro ao atualizar container:", err);
            }
        };

        setInterval(updateContainer, 30000);
        await updateContainer();

        return interaction.reply({
            content: "Container de connect enviado com sucesso!",
            ephemeral: true
        });
    }
};
