const candidatosService = require('../services/candidatos.service')

// Listar candidatos
const listar = async (req, res, next) => {
  try {
    const candidatos = await candidatosService.listar({
      proceso_id: req.query.proceso_id
    })
    res.json(candidatos)
  } catch (error) {
    next(error)
  }
}

// Obtener candidato por ID
const obtenerPorId = async (req, res, next) => {
  try {
    const candidato = await candidatosService.obtenerPorId(req.params.id)
    res.json(candidato)
  } catch (error) {
    next(error)
  }
}

// Crear candidato
const crear = async (req, res, next) => {
  try {
    const candidato = await candidatosService.crear(req.body)
    res.status(201).json(candidato)
  } catch (error) {
    next(error)
  }
}

// Actualizar candidato
const actualizar = async (req, res, next) => {
  try {
    const candidato = await candidatosService.actualizar(req.params.id, req.body)
    res.json(candidato)
  } catch (error) {
    next(error)
  }
}

// Eliminar candidato
const eliminar = async (req, res, next) => {
  try {
    const resultado = await candidatosService.eliminar(req.params.id)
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
