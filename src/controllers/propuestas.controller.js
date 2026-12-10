const propuestasService = require('../services/propuestas.service')

// Listar propuestas
const listar = async (req, res, next) => {
  try {
    const propuestas = await propuestasService.listar({
      candidato_id: req.query.candidato_id,
      proceso_id: req.query.proceso_id
    })
    res.json(propuestas)
  } catch (error) {
    next(error)
  }
}

// Crear propuesta
const crear = async (req, res, next) => {
  try {
    const propuesta = await propuestasService.crear(req.body)
    res.status(201).json(propuesta)
  } catch (error) {
    next(error)
  }
}

// Actualizar propuesta
const actualizar = async (req, res, next) => {
  try {
    const propuesta = await propuestasService.actualizar(req.params.id, req.body)
    res.json(propuesta)
  } catch (error) {
    next(error)
  }
}

// Eliminar propuesta
const eliminar = async (req, res, next) => {
  try {
    const resultado = await propuestasService.eliminar(req.params.id)
    res.json(resultado)
  } catch (error) {
    next(error)
  }
}

module.exports = {
  listar,
  crear,
  actualizar,
  eliminar
}
