const express = require('express')
const router = express.Router()

const personasController = require('../controllers/personas.controller')

// Listar trabajadores
router.get('/', personasController.listar)

// Obtener trabajador por ID
router.get('/:id', personasController.obtenerPorId)

// Registrar trabajador
router.post('/', personasController.crear)

// Actualizar trabajador
router.put('/:id', personasController.actualizar)

// Eliminar trabajador
router.delete('/:id', personasController.eliminar)

module.exports = router