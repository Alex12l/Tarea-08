const express = require('express')
const router = express.Router()

const propuestasController = require('../controllers/propuestas.controller')

// Listar propuestas (filtro por candidato o proceso)
router.get('/', propuestasController.listar)

// Registrar propuesta
router.post('/', propuestasController.crear)

// Actualizar propuesta
router.put('/:id', propuestasController.actualizar)

// Eliminar propuesta
router.delete('/:id', propuestasController.eliminar)

module.exports = router
