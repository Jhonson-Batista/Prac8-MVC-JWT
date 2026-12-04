const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const Usuario = require('../models/Usuario')

// POST /auth/registro - Registrar un usuario nuevo
const registrar = async (req, res) => {
    try {
        const { nombre, email, password } = req.body

        // Si falta algún campo, 400
        if (!nombre || !email || !password) {
            return res.status(400).json({ mensaje: 'Nombre, email y password son obligatorios' })
        }

        // Si ya existe un usuario con ese email, 409
        const existente = await Usuario.findOne({ email })
        if (existente) {
            return res.status(409).json({ mensaje: 'El email ya esta registrado' })
        }

        // Encripta la contraseña: nunca se guarda en texto plano
        const passwordEncriptada = await bcrypt.hash(password, 10)

        const usuario = await Usuario.create({ nombre, email, password: passwordEncriptada })

        // Responde sin incluir la contraseña
        res.status(201).json({
            mensaje: 'Usuario registrado',
            usuario: { _id: usuario._id, nombre: usuario.nombre, email: usuario.email }
        })
    } catch (error) {
        console.error(error)
        res.status(500).json({ mensaje: 'Error del servidor' })
    }
}

// POST /auth/login - Iniciar sesión y recibir el token
const login = async (req, res) => {
    try {
        const { email, password } = req.body

        // Si falta algún campo, 400
        if (!email || !password) {
            return res.status(400).json({ mensaje: 'Email y password son obligatorios' })
        }

        // Busca el usuario por su email
        const usuario = await Usuario.findOne({ email })

        // Email inexistente y contraseña incorrecta dan el MISMO mensaje,
        // para no revelar si el correo está registrado
        if (!usuario) {
            return res.status(401).json({ mensaje: 'Credenciales invalidas' })
        }

        // Compara la contraseña recibida con la encriptada
        const coincide = await bcrypt.compare(password, usuario.password)
        if (!coincide) {
            return res.status(401).json({ mensaje: 'Credenciales invalidas' })
        }

        // Genera el token con el id del usuario, firmado con la clave del .env
        const token = jwt.sign(
            { id: usuario._id },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        )

        res.status(200).json({
            mensaje: 'Login exitoso',
            token,
            usuario: { _id: usuario._id, nombre: usuario.nombre, email: usuario.email }
        })
    } catch (error) {
        console.error(error)
        res.status(500).json({ mensaje: 'Error del servidor' })
    }
}

module.exports = { registrar, login }