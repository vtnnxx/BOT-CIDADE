const client = require("discord.js");
const { ActivityType } = require('discord.js');


module.exports = {
    name: 'clientReady',
    async execute(client) {

        const activities = [
        {
            name: `${client.guilds.cache.get('1445112396497817613').name}`,
            type: ActivityType.Playing
        },
        {
            name: `Feito por: Formigadas DEV`,
            type: ActivityType.Listening
        },
        {
            name: `${client.users.cache.size} pessoas`,
            type: ActivityType.Watching
        },
        ];

        const status = 'dnd';
        client.user.setStatus(status);

        let i = 0;

        setInterval(() => {
            if (i >= activities.length) i = 0
            client.user.setActivity(activities[i])
            i++;
        }, 8000);
    }
};