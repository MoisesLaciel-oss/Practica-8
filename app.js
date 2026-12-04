require('dotenv').config()

const express = require('express')
const mongoose = require('mongoose')

const app = express()
const PORT = process.env.PORT || 3000

app.use(express.json())

// app.js ya no contiene la logica de las rutas: solo las monta.
// Cada archivo de rutas asocia el metodo y la ruta con su controlador.
app.use('/productos', require('./routes/productoRoutes'))
app.use('/auth', require('./routes/authRoutes'))

// Cualquier otra ruta que no exista en la API
app.use((req, res) => {
    res.status(404).json({ mensaje: 'Ruta no encontrada' })
})

// Si el cuerpo de la peticion no es un JSON valido, el error es del cliente (400)
app.use((error, req, res, next) => {
    if (error.type === 'entity.parse.failed') {
        return res.status(400).json({ mensaje: 'El cuerpo de la peticion no es un JSON valido' })
    }
    res.status(500).json({ mensaje: 'Error en el servidor' })
})

// Conexion a MongoDB: el servidor arranca solo si la conexion fue exitosa
mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
        console.log('Conectado a MongoDB')
        app.listen(PORT, () => {
            console.log(`Servidor corriendo en http://localhost:${PORT}`)
        })
    })
    .catch((error) => {
        console.log('Error al conectar a MongoDB:', error.message)
    })
