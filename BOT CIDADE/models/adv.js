const { Schema, model } = require("mongoose");

const AdvSchema = new Schema({
    guildId: {
        type: String,
        required: true
    },

    userId: {
        type: String,
        required: true
    },

    userTag: {
        type: String,
        required: true
    },

    roleId: {
        type: String,
        required: true
    },

    roleName: {
        type: String,
        required: true
    },

    motivo: {
        type: String,
        required: true
    },

    responsavelId: {
        type: String,
        required: true
    },

    responsavelTag: {
        type: String,
        required: true
    },

    channelId: {
        type: String,
        required: true
    },

    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = model("Adv", AdvSchema);
