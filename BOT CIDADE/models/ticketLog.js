const mongoose = require("mongoose");

const ActionSchema = new mongoose.Schema({
    type: String, // CREATE | CLOSE | ADD_USER | REMOVE_USER | RECLAIM | REOPEN
    staffId: String,
    staffTag: String,
    targetUserId: String,
    targetUserTag: String,
    details: String,
    createdAt: {
        type: Date,
        default: Date.now
    }
});

const TicketLogSchema = new mongoose.Schema({
    guildId: String,
    channelId: String,
    ticketName: String,

    ownerId: String,
    ownerTag: String,

    category: String,
    reason: String,

    actions: [ActionSchema],

    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model("TicketLog", TicketLogSchema);
