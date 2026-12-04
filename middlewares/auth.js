const jwt = require('jsonwebtoken')

const verificarToken = (req, res, next) => {
    const encabezado = req.headers.authorization

    // El encabezado debe existir y tener el formato "Bearer <token>"
    if (!encabezado || !encabezado.startsWith('Bearer ')) {
        return res.status(401).json({ mensaje: 'Falta el token de autenticacion' })
    }

    // Se separa la palabra "Bearer" del token
    const token = encabezado.split(' ')[1]
    if (!token) {
        return res.status(401).json({ mensaje: 'Falta el token de autenticacion' })
    }

    try {
        // jwt.verify lanza un error si el token fue alterado o ya expiro
        const datos = jwt.verify(token, process.env.JWT_SECRET)
        req.usuario = datos // queda disponible para el controlador (ej. req.usuario.id)
        next()
    } catch (error) {
        return res.status(401).json({ mensaje: 'Token invalido o expirado' })
    }
}

module.exports = verificarToken
