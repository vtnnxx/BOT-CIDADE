const mongoose = require("mongoose");

const verificationLogSchema = new mongoose.Schema({
    guildId: String,

    channelId: String,
    messageId: String,

    userId: String,
    userTag: String,

    actions: [
        {
            type: {
                type: String // START | SUCCESS | FAIL | TIMEOUT
            },
            details: String,
            selectedOption: String,
            correctOption: String,
            createdAt: {
                type: Date,
                default: Date.now
            }
        }
    ]

}, { timestamps: true });

module.exports = mongoose.model("VerificationLog", verificationLogSchema);