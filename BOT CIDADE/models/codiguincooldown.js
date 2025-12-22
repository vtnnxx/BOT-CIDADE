// models/CodiguinCooldown.js
const mongoose = require("mongoose");

const CooldownSchema = new mongoose.Schema({
    userId: String,
    lastGenerated: Date
});

module.exports = mongoose.model("CodiguinCooldown", CooldownSchema);