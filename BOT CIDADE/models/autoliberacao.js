const { Schema, model } = require("mongoose");

const AutoLiberacaoSchema = new Schema({
    userId: {
        type: String,
        required: true
    },
    username: {
        type: String,
        required: true
    },
    discordId: {
        type: String,
        required: true
    },
    gameId: {
        type: String,
        required: true
    },
    guildId: {
        type: String,
        required: true
    },
    status: {
        type: String,
        default: "Liberado"
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = model("AutoLiberacao", AutoLiberacaoSchema);
