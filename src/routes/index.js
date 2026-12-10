const router = require('express').Router()

// Rutas de trabajadores
router.use('/personas', require('./personas.routes'))

// Rutas de procesos, candidatos y propuestas
router.use('/procesos', require('./procesos.routes'))
router.use('/candidatos', require('./candidatos.routes'))
router.use('/propuestas', require('./propuestas.routes'))

// Rutas para consultar el proceso habilitado y registrar votos
router.use('/eleccion', require('./eleccion.routes'))

module.exports = router
