// models/Codiguin.js
const mongoose = require("mongoose");

const CodeSchema = new mongoose.Schema({
    code: {
        type: String,
        required: true
    },
    used: {
        type: Boolean,
        default: false
    },
    usedBy: {
        type: String,
        default: null
    },
    usedAt: {
        type: Date,
        default: null
    }
}, { _id: false });

const CodiguinSchema = new mongoose.Schema({
    // Quem gerou
    generatedBy: {
        type: String,
        required: true
    },

    // Para quem foi gerado
    generatedFor: {
        type: String,
        required: true
    },

    // Lista de códigos
    codes: {
        type: [CodeSchema],
        required: true
    }

}, {
    timestamps: true // createdAt / updatedAt
});

module.exports = mongoose.model("Codiguin", CodiguinSchema);
