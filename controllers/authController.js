const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const Usuario = require('../models/Usuario')

// Devuelve solo los datos publicos del usuario (nunca la contraseña)
const datosPublicos = (usuario) => ({
    _id: usuario._id,
    nombre: usuario.nombre,
    email: usuario.email
})

// POST /auth/registro
const registrar = async (req, res) => {
    try {
        const { nombre, email, password } = req.body || {}

        // 400: falta alguno de los tres campos
        if (!nombre || !email || !password) {
            return res.status(400).json({ mensaje: 'Nombre, email y password son obligatorios' })
        }

        // 409: ya existe un usuario con ese email
        const emailNormalizado = String(email).trim().toLowerCase()
        const usuarioExistente = await Usuario.findOne({ email: emailNormalizado })
        if (usuarioExistente) {
            return res.status(409).json({ mensaje: 'Ya existe un usuario con ese email' })
        }

        // Se encripta la contraseña antes de guardar (10 rondas de sal)
        const passwordEncriptado = await bcrypt.hash(String(password), 10)

        const usuario = await Usuario.create({
            nombre,
            email: emailNormalizado,
            password: passwordEncriptado
        })

        res.status(201).json({
            mensaje: 'Usuario registrado',
            usuario: datosPublicos(usuario)
        })
    } catch (error) {
        // 11000 = indice unico duplicado (dos registros simultaneos con el mismo email)
        if (error.code === 11000) {
            return res.status(409).json({ mensaje: 'Ya existe un usuario con ese email' })
        }
        if (error.name === 'ValidationError') {
            return res.status(400).json({ mensaje: 'Datos de usuario no validos' })
        }
        res.status(500).json({ mensaje: 'Error al registrar el usuario' })
    }
}

// POST /auth/login
const iniciarSesion = async (req, res) => {
    try {
        const { email, password } = req.body || {}

        // 400: falta email o password
        if (!email || !password) {
            return res.status(400).json({ mensaje: 'Email y password son obligatorios' })
        }

        const usuario = await Usuario.findOne({ email: String(email).trim().toLowerCase() })

        // Mismo mensaje si el email no existe o si la contraseña es incorrecta,
        // para no revelar si el correo esta registrado
        if (!usuario) {
            return res.status(401).json({ mensaje: 'Credenciales invalidas' })
        }

        const passwordCorrecto = await bcrypt.compare(String(password), usuario.password)
        if (!passwordCorrecto) {
            return res.status(401).json({ mensaje: 'Credenciales invalidas' })
        }

        // Token firmado con la clave secreta del .env; expira en 1 hora
        const token = jwt.sign(
            { id: usuario._id },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        )

        res.status(200).json({
            mensaje: 'Login exitoso',
            token,
            usuario: datosPublicos(usuario)
        })
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al iniciar sesion' })
    }
}

module.exports = { registrar, iniciarSesion }
