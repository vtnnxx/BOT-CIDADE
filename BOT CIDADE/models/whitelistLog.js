const mongoose = require("mongoose");

const WhitelistLogSchema = new mongoose.Schema({
    guildId: String,
    channelId: String,

    userId: String,
    userTag: String,

    actions: [
        {
            type: {
                type: String
            },
            staffId: String,
            staffTag: String,
            details: String,
            createdAt: {
                type: Date,
                default: Date.now
            }
        }
    ],

    answers: [
        {
            question: String,
            answer: String,
            createdAt: {
                type: Date,
                default: Date.now
            }
        }
    ]

}, { timestamps: true });

module.exports = mongoose.model("WhitelistLog", WhitelistLogSchema);