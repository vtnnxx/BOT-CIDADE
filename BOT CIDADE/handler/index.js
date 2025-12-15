const fs = require("fs")

module.exports = async (client) => {

  const SlashsArray = []

  fs.readdir(`./Comandos`, (error, folder) => {
    if (error) return console.log("Erro ao ler pasta Comandos:", error);
    folder.forEach(subfolder => {
      fs.readdir(`./Comandos/${subfolder}/`, (error, files) => {
        files.forEach(files => {

          if (!files?.endsWith('.js')) return;
          files = require(`../Comandos/${subfolder}/${files}`);
          if (!files?.name) return;
          client.slashCommands.set(files?.name, files);

          SlashsArray.push(files)
        });
      });
    });
  });
  fs.readdir(`./Events/`, (erro, arquivos) => {
    if (erro) return console.log("Erro ao ler pasta Eventos:", erro);
    arquivos.forEach(arquivo => {
      if (!arquivo.endsWith('.js')) return; require(`../Events/${arquivo}`);
    });
  });

  client.on("clientReady", async () => {
    client.guilds.cache.forEach(guild => guild.commands.set(SlashsArray));
  });

  client.on("guildCreate", async () => {
    client.guilds.cache.forEach(guild => guild.commands.set(SlashsArray));
  });

  process.on('multipleResolutions', (type, reason, promise) => {
    console.log(`Err:\n` + type, promise, reason);
  });

  process.on('unhandledRejection', (reason, promise) => {
    console.log(`Err:\n` + reason, promise);
  });

  process.on('uncaughtException', (error, origin) => {
    console.log(`Err:\n` + error, origin);
  });

  process.on('uncaughtExceptionMonitor', (error, origin) => {
    console.log(`Err:\n` + error, origin);
  });
};