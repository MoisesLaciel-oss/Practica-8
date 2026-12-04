const mongoose = require('mongoose')
const Producto = require('../models/Producto')

// Revisa que vengan los tres campos y que el precio sea un numero no negativo.
// Devuelve el mensaje de error, o null si los datos estan correctos.
function validarProducto(datos) {
    const { nombre, descripcion, precio } = datos || {}

    if (!nombre || !descripcion || precio === undefined || precio === null || precio === '') {
        return 'Los campos nombre, descripcion y precio son obligatorios'
    }

    const precioNumerico = Number(precio)
    if (isNaN(precioNumerico) || precioNumerico < 0) {
        return 'El precio debe ser un numero no negativo'
    }

    return null
}

// Indica si el id tiene el formato de un ObjectId de MongoDB
function idValido(id) {
    return mongoose.Types.ObjectId.isValid(id)
}

// GET /productos (publico)
const listarProductos = async (req, res) => {
    try {
        const productos = await Producto.find()
        res.json(productos)
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al consultar los productos' })
    }
}

// GET /productos/:id (publico)
const obtenerProducto = async (req, res) => {
    try {
        const producto = await Producto.findById(req.params.id)

        if (!producto) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' })
        }

        res.json(producto)
    } catch (error) {
        res.status(400).json({ mensaje: 'Id no valido' })
    }
}

// POST /productos (requiere token)
const crearProducto = async (req, res) => {
    const errorValidacion = validarProducto(req.body)
    if (errorValidacion) {
        return res.status(400).json({ mensaje: errorValidacion })
    }

    try {
        const { nombre, descripcion, precio } = req.body
        const nuevoProducto = await Producto.create({ nombre, descripcion, precio })

        res.status(201).json(nuevoProducto)
    } catch (error) {
        // Si el schema rechaza los datos, el error es del cliente (400)
        if (error.name === 'ValidationError') {
            return res.status(400).json({ mensaje: 'Datos del producto no validos' })
        }
        res.status(500).json({ mensaje: 'Error al crear el producto' })
    }
}

// PUT /productos/:id (requiere token)
const actualizarProducto = async (req, res) => {
    if (!idValido(req.params.id)) {
        return res.status(400).json({ mensaje: 'Id no valido' })
    }

    const errorValidacion = validarProducto(req.body)
    if (errorValidacion) {
        return res.status(400).json({ mensaje: errorValidacion })
    }

    try {
        const { nombre, descripcion, precio } = req.body

        // new: true devuelve el producto ya actualizado; runValidators aplica el schema
        const productoActualizado = await Producto.findByIdAndUpdate(
            req.params.id,
            { nombre, descripcion, precio },
            { new: true, runValidators: true }
        )

        if (!productoActualizado) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' })
        }

        res.status(200).json(productoActualizado)
    } catch (error) {
        if (error.name === 'ValidationError' || error.name === 'CastError') {
            return res.status(400).json({ mensaje: 'Datos del producto no validos' })
        }
        res.status(500).json({ mensaje: 'Error al actualizar el producto' })
    }
}

// DELETE /productos/:id (requiere token)
const eliminarProducto = async (req, res) => {
    try {
        const productoEliminado = await Producto.findByIdAndDelete(req.params.id)

        if (!productoEliminado) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' })
        }

        res.status(200).json({
            mensaje: 'Producto eliminado',
            producto: productoEliminado
        })
    } catch (error) {
        res.status(400).json({ mensaje: 'Id no valido' })
    }
}

module.exports = {
    listarProductos,
    obtenerProducto,
    crearProducto,
    actualizarProducto,
    eliminarProducto
}
