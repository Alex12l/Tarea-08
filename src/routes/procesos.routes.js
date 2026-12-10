const express = require('express')
const router = express.Router()

const procesosController = require('../controllers/procesos.controller')

// Listar procesos electorales
router.get('/', procesosController.listar)

// Obtener resultados de un proceso
router.get('/:id/resultados', procesosController.resultados)

// Obtener un proceso con candidatos y propuestas
router.get('/:id/completo', procesosController.obtenerCompleto)

// Obtener proceso por ID
router.get('/:id', procesosController.obtenerPorId)

// Registrar proceso
router.post('/', procesosController.crear)

// Actualizar proceso
router.put('/:id', procesosController.actualizar)

// Eliminar proceso
router.delete('/:id', procesosController.eliminar)

module.exports = router
