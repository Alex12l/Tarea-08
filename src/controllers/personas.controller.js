const personasService = require('../services/personas.service')

// Listar trabajadores
const listar = async (req, res, next) => {
  try {
    const personas = await personasService.listar()
    res.json(personas)
  } catch (error) {
    next(error)
  }
}

// Obtener trabajador por ID
const obtenerPorId = async (req, res, next) => {
  try {
    const persona = await personasService.obtenerPorId(req.params.id)
    res.json(persona)
  } catch (error) {
    next(error)
  }
}

// Registrar trabajador
const crear = async (req, res, next) => {
  try {
    const persona = await personasService.crear(req.body)
    res.status(201).json(persona)
  } catch (error) {
    next(error)
  }
}

// Actualizar trabajador
const actualizar = async (req, res, next) => {
  try {
    const persona = await personasService.actualizar(req.params.id, req.body)
    res.json(persona)
  } catch (error) {
    next(error)
  }
}

// Eliminar trabajador
const eliminar = async (req, res, next) => {
  try {
    const resultado = await personasService.eliminar(req.params.id)
    res.json(resultado)
  } catch (error) {
    next(error)
  }
}

module.exports = {
  listar,
  obtenerPorId,
  crear,
  actualizar,
  eliminar
}