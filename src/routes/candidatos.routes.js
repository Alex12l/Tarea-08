const express = require('express')
const router = express.Router()

const candidatosController = require('../controllers/candidatos.controller')

// Listar candidatos (filtro opcional por proceso)
router.get('/', candidatosController.listar)

// Obtener candidato por ID
router.get('/:id', candidatosController.obtenerPorId)

// Registrar candidato
router.post('/', candidatosController.crear)

// Actualizar candidato
router.put('/:id', candidatosController.actualizar)

// Eliminar candidato
router.delete('/:id', candidatosController.eliminar)

module.exports = router
