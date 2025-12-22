const { Client, GatewayIntentBits } = require('discord.js');
const Discord = require("discord.js")

const config = require("./config.json")

const client = new Discord.Client({
  intents: [1, 512, 32768, 2, 128,
    Discord.IntentsBitField.Flags.DirectMessages,
    Discord.IntentsBitField.Flags.GuildInvites,
    Discord.IntentsBitField.Flags.GuildMembers,
    Discord.IntentsBitField.Flags.GuildPresences,
    Discord.IntentsBitField.Flags.Guilds,
    Discord.IntentsBitField.Flags.MessageContent,
    Discord.IntentsBitField.Flags.Guilds,
    Discord.IntentsBitField.Flags.GuildMessageReactions,
    Discord.IntentsBitField.Flags.GuildEmojisAndStickers
  ],
  partials: [
    Discord.Partials.User,
    Discord.Partials.Message,
    Discord.Partials.Reaction,
    Discord.Partials.Channel,
    Discord.Partials.GuildMember
  ]
});

module.exports = client

client.on("clientReady", () => {

  console.log("O pai tá on! - ✅")

})

client.on('interactionCreate', (interaction) => {

  if (interaction.type === Discord.InteractionType.ApplicationCommand) {

    const cmd = client.slashCommands.get(interaction.commandName);

    if (!cmd) return interaction.reply(`Error`);

    interaction["member"] = interaction.guild.members.cache.get(interaction.user.id);

    cmd.run(client, interaction)

  }
})

client.slashCommands = new Discord.Collection()

require('./handler')(client)

client.login(config.token)

const fs = require('fs');

fs.readdir('./Events', (err, file) => {
  file.forEach(event => {
    require(`./Events/${event}`)
  })
})

const eventFiles = fs.readdirSync('./Events').filter(file => file.endsWith('.js'));

for (const file of eventFiles) {
  const event = require(`./Events/${file}`);
  client.on(event.name, (...args) => event.execute(...args, client));
};

const path = require("path");

const eventsPath = path.join(__dirname, "Events");

for (const file of eventFiles) {
    const event = require(`./Events/${file}`);
    client.on(event.name, (...args) => event.execute(...args));
}

const mongoose = require("mongoose");

mongoose.connect("")
  .then(() => console.log("MongoDB conectado ✅"))
  .catch(err => console.error(err));

client.on("guildMemberAdd", (member) => {
  const botao = new Discord.ActionRowBuilder()
    .addComponents(
      new Discord.ButtonBuilder()
        .setEmoji("<:prancheta:1448437219131002973>")
        .setLabel("Ir para WHITELIST")
        .setURL(`https://discord.com/channels/1445112396497817613/1445112397336416400`) // Substitua por seu link do servidor do FiveM
        .setStyle(Discord.ButtonStyle.Link)
    );
  const canal_logs = "1449057804013797557";
  if (!canal_logs) return;
  const container = new Discord.ContainerBuilder()
    .addTextDisplayComponents(
      new Discord.TextDisplayBuilder()
        .setContent(`### ${member.user} entrou no servidor!`)
    )
    .addSeparatorComponents(
      new Discord.SeparatorBuilder()
        .setSpacing(Discord.SeparatorSpacingSize.Small)
        .setDivider(true)
    )
    .addTextDisplayComponents(
      new Discord.TextDisplayBuilder()
        .setContent(`> Seja bem-vindo(a) à nossa cidade!\n> Não se esqueça de ler as **regras** para evitar punições!\n> Para realizar sua **WHITELIST**, clique no botão de **WHITELIST** abaixo.`)
    )
    .addSeparatorComponents(
      new Discord.SeparatorBuilder()
        .setSpacing(Discord.SeparatorSpacingSize.Small)
        .setDivider(true)
    )
    .addTextDisplayComponents(
      new Discord.TextDisplayBuilder()
        .setContent(`Boa sorte em sua nova jornada, e tenha um ótimo RP!`)
    )
    .addSeparatorComponents(
      new Discord.SeparatorBuilder()
        .setSpacing(Discord.SeparatorSpacingSize.Small)
        .setDivider(true)
    )
    .addMediaGalleryComponents(
      new Discord.MediaGalleryBuilder()
        .addItems(
          new Discord.MediaGalleryItemBuilder().setURL('https://i.imgur.com/oH2u2pm.png'),
        ),
    )
    .addActionRowComponents(botao);

  member.guild.channels.cache.get(canal_logs).send({
    components: [container],
    flags: Discord.MessageFlags.IsComponentsV2
  });
})

client.on("guildMemberAdd", (member) => {
  let canal_logs = "1445112400406642934";
  if (!canal_logs) return;
  const container = new Discord.ContainerBuilder()
    .setAccentColor(0x2ECC71)
    .addTextDisplayComponents(
      new Discord.TextDisplayBuilder()
        .setContent(`**O usuário \`${member.user.username}\` entrou no servidor!**`)
    )
    .addTextDisplayComponents(
      new Discord.TextDisplayBuilder()
        .setContent(`${member} veio se divertir com a gente, fazendo assim com que tenhamos \`${member.guild.memberCount}\` pessoas.`)
    )

  member.guild.channels.cache.get(canal_logs).send({
    components: [container],
    flags: Discord.MessageFlags.IsComponentsV2
  });
})

client.on("guildMemberRemove", (member) => {
  let canal_logs = "1445112400406642934";
  if (!canal_logs) return;
  const container = new Discord.ContainerBuilder()
    .setAccentColor(0xD43737)
    .addTextDisplayComponents(
      new Discord.TextDisplayBuilder()
        .setContent(`**<a:1182078888914989076:1204871752409415750> O usuário \`${member.user.username}\` saiu no servidor!**`)
    )
    .addTextDisplayComponents(
      new Discord.TextDisplayBuilder()
        .setContent(`😥 O usuário \`${member.user.username}\` infelizmente nos deixou, espero que retorne um dia!\nEstamos com \`${member.guild.memberCount}\` pessoas.`)
    )

  member.guild.channels.cache.get(canal_logs).send({
    components: [container],
    flags: Discord.MessageFlags.IsComponentsV2
  });
})
