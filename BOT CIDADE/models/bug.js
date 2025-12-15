const mongoose = require('mongoose');

const BugSchema = new mongoose.Schema({
    userId: String,
    username: String,
    categoria: String,
    descricao: String,
    status: { type: String, default: "Em análise" },
    criadoEm: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Bug", BugSchema);