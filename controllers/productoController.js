const Producto = require('../models/Producto')

// Convierte los errores de Mongoose en la respuesta HTTP correcta
function manejarError(error, res) {
    // Falla una validación del schema (campo faltante, precio negativo)
    if (error.name === 'ValidationError') {
        return res.status(400).json({ mensaje: error.message })
    }
    // Un dato no se pudo convertir al tipo del schema (id o precio inválido)
    if (error.name === 'CastError') {
        const mensaje = error.path === '_id' ? 'Id no valido' : 'Dato no valido: ' + error.path
        return res.status(400).json({ mensaje })
    }
    // Cualquier otro error es del servidor
    console.error(error)
    res.status(500).json({ mensaje: 'Error del servidor' })
}

// Verifica que vengan los tres campos obligatorios
function faltanCampos({ nombre, descripcion, precio }) {
    return !nombre || !descripcion || precio === undefined || precio === ''
}

// GET /productos - Listar todos los productos
const listarProductos = async (req, res) => {
    try {
        const productos = await Producto.find()
        res.json(productos)
    } catch (error) {
        manejarError(error, res)
    }
}

// GET /productos/:id - Obtener un producto por id
const obtenerProducto = async (req, res) => {
    try {
        const producto = await Producto.findById(req.params.id)

        // Si no existe, 404
        if (!producto) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' })
        }

        res.json(producto)
    } catch (error) {
        manejarError(error, res)
    }
}

// POST /productos - Crear un producto
const crearProducto = async (req, res) => {
    try {
        const { nombre, descripcion, precio } = req.body

        // Si falta algún campo, 400
        if (faltanCampos(req.body)) {
            return res.status(400).json({ mensaje: 'Nombre, descripcion y precio son obligatorios' })
        }

        // Guarda el producto en MongoDB (el _id lo genera MongoDB)
        const nuevoProducto = await Producto.create({ nombre, descripcion, precio })

        res.status(201).json(nuevoProducto)
    } catch (error) {
        manejarError(error, res)
    }
}

// PUT /productos/:id - Actualizar un producto
const actualizarProducto = async (req, res) => {
    try {
        const { nombre, descripcion, precio } = req.body

        // Si falta algún campo, 400
        if (faltanCampos(req.body)) {
            return res.status(400).json({ mensaje: 'Nombre, descripcion y precio son obligatorios' })
        }

        // new: true devuelve el producto ya actualizado; runValidators aplica el schema
        const actualizado = await Producto.findByIdAndUpdate(
            req.params.id,
            { nombre, descripcion, precio },
            { new: true, runValidators: true }
        )

        // Si no existe, 404
        if (!actualizado) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' })
        }

        res.status(200).json(actualizado)
    } catch (error) {
        manejarError(error, res)
    }
}

// DELETE /productos/:id - Eliminar un producto
const eliminarProducto = async (req, res) => {
    try {
        const eliminado = await Producto.findByIdAndDelete(req.params.id)

        // Si no existe, 404
        if (!eliminado) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' })
        }

        res.json({ mensaje: 'Producto eliminado', producto: eliminado })
    } catch (error) {
        manejarError(error, res)
    }
}

module.exports = {
    listarProductos,
    obtenerProducto,
    crearProducto,
    actualizarProducto,
    eliminarProducto
}