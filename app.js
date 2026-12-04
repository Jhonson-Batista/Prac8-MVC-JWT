// Carga las variables del archivo .env
require('dotenv').config()

const express = require('express')
const mongoose = require('mongoose')

const app = express()

// Permite leer el cuerpo de las peticiones en formato JSON
app.use(express.json())

// Conexión a MongoDB (la URI viene del archivo .env)
mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('Conectado a MongoDB'))
    .catch(error => console.error('Error al conectar a MongoDB:', error.message))

// Monta las rutas: app.js ya no contiene la lógica
app.use('/productos', require('./routes/productoRoutes'))
app.use('/auth', require('./routes/authRoutes'))

const PORT = process.env.PORT || 3000

app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`)
})