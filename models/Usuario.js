const mongoose = require('mongoose')

const usuarioSchema = new mongoose.Schema(
    {
        nombre: { type: String, required: true, trim: true },
        // unique crea un indice en MongoDB que impide dos usuarios con el mismo email
        email: { type: String, required: true, unique: true, trim: true, lowercase: true },
        password: { type: String, required: true }
    },
    { timestamps: true, versionKey: false }
)

module.exports = mongoose.model('Usuario', usuarioSchema)
