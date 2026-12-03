const router = require('express').Router()

// Rutas de trabajadores
router.use('/personas', require('./personas.routes'))

module.exports = router