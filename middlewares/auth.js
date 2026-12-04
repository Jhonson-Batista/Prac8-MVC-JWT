const jwt = require('jsonwebtoken')

// Middleware: se ejecuta antes del controlador y decide si la petición continúa
const verificarToken = (req, res, next) => {
    const encabezado = req.headers.authorization

    // Si no existe el encabezado o no tiene el formato "Bearer TOKEN", 401
    if (!encabezado || !encabezado.startsWith('Bearer ')) {
        return res.status(401).json({ mensaje: 'Falta el token. Use el encabezado Authorization: Bearer TOKEN' })
    }

    // Extrae el token (lo que viene después de "Bearer ")
    const token = encabezado.split(' ')[1]

    try {
        // Verifica la firma y la expiración del token
        req.usuario = jwt.verify(token, process.env.JWT_SECRET)
        next()
    } catch (error) {
        // Token alterado, inválido o expirado
        return res.status(401).json({ mensaje: 'Token invalido o expirado' })
    }
}

module.exports = verificarToken