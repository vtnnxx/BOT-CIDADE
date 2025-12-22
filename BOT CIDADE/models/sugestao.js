const { Schema, model } = require("mongoose");

const SugestaoSchema = new Schema({
    messageId: {
        type: String,
        required: true
    },
    userId: {
        type: String,
        required: true
    },
    username: {
        type: String,
        required: true
    },
    guildId: {
        type: String,
        required: true
    },
    channelId: {
        type: String,
        required: true
    },
    titulo: {
        type: String,
        required: true
    },
    sugestao: {
        type: String,
        required: true
    },
    upvotes: {
        type: Number,
        default: 0
    },
    downvotes: {
        type: Number,
        default: 0
    },
    status: {
        type: String,
        default: "Aberta"
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = model("Sugestao", SugestaoSchema);