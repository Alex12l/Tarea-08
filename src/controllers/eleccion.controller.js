const votosService = require('../services/votos.service')

// Obtener el proceso electoral disponible para votar
const obtener = async (req, res, next) => {
  try {
    const eleccion = await votosService.obtenerEleccion(req.query.proceso_id)
    res.json(eleccion)
  } catch (error) {
    next(error)
  }
}

// Verificar el DNI del trabajador
const verificar = async (req, res, next) => {
  try {
    const datos = await votosService.verificar(req.body)
    res.json(datos)
  } catch (error) {
    next(error)
  }
}

// Registrar el voto
const votar = async (req, res, next) => {
  try {
    const datos = await votosService.registrar(req.body)
    res.status(201).json(datos)
  } catch (error) {
    next(error)
  }
}

module.exports = {
  obtener,
  verificar,
  votar
}
