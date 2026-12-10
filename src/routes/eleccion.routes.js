const express = require('express')
const router = express.Router()

const eleccionController = require('../controllers/eleccion.controller')

// Consultar el proceso disponible y sus candidatos
router.get('/', eleccionController.obtener)

// Verificar el DNI antes de votar
router.post('/verificar', eleccionController.verificar)

// Registrar el voto
router.post('/votar', eleccionController.votar)

module.exports = router
