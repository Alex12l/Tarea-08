const procesosService = require('../services/procesos.service')
const resultadosService = require('../services/resultados.service')

// Listar procesos
const listar = async (req, res, next) => {
  try {
    const procesos = await procesosService.listar()
    res.json(procesos)
  } catch (error) {
    next(error)
  }
}

// Obtener proceso por ID
const obtenerPorId = async (req, res, next) => {
  try {
    const proceso = await procesosService.obtenerPorId(req.params.id)
    res.json(proceso)
  } catch (error) {
    next(error)
  }
}

// Obtener proceso con sus candidatos y propuestas
const obtenerCompleto = async (req, res, next) => {
  try {
    const proceso = await procesosService.obtenerCompleto(req.params.id)
    res.json(proceso)
  } catch (error) {
    next(error)
  }
}

// Obtener los resultados de un proceso
const resultados = async (req, res, next) => {
  try {
    const datos = await resultadosService.obtenerResultados(req.params.id)
    res.json(datos)
  } catch (error) {
    next(error)
  }
}

// Crear proceso
const crear = async (req, res, next) => {
  try {
    const proceso = await procesosService.crear(req.body)
    res.status(201).json(proceso)
  } catch (error) {
    next(error)
  }
}

// Actualizar proceso
const actualizar = async (req, res, next) => {
  try {
    const proceso = await procesosService.actualizar(req.params.id, req.body)
    res.json(proceso)
  } catch (error) {
    next(error)
  }
}

// Eliminar proceso
const eliminar = async (req, res, next) => {
  try {
    const resultado = await procesosService.eliminar(req.params.id)
    res.json(resultado)
  } catch (error) {
    next(error)
  }
}

module.exports = {
  listar,
  obtenerPorId,
  obtenerCompleto,
  resultados,
  crear,
  actualizar,
  eliminar
}
