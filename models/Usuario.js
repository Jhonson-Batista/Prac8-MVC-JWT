const mongoose = require('mongoose')

// Schema del usuario: el email es único y la contraseña se guarda encriptada
const usuarioSchema = new mongoose.Schema({
    nombre: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true }
})

module.exports = mongoose.model('Usuario', usuarioSchema)