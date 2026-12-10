const db = require('../config/db')
const { httpError } = require('../utils')

// Buscar propuesta por ID
const obtenerPorId = async (id) => {
  const propuesta = await db('propuestas').where({ id }).first()

  if (!propuesta) {
    throw httpError(404, 'Propuesta no encontrada')
  }

  return propuesta
}

// Validar la descripcion de una propuesta
const validarDatos = (datos) => {
  const descripcion = String(datos.descripcion || '').trim()

  if (!descripcion) {
    throw httpError(400, 'La descripcion de la propuesta es obligatoria')
  }

  if (descripcion.length > 255) {
    throw httpError(400, 'La propuesta supera el limite de 255 caracteres')
  }

  return { descripcion }
}

// Listar propuestas (por candidato o por proceso)
const listar = async (filtros = {}) => {
  const query = db('propuestas as p')
    .join('candidatos as c', 'p.candidato_id', 'c.id')
    .select('p.*', 'c.nombre as candidato_nombre', 'c.proceso_id')
    .orderBy('p.id', 'asc')

  if (filtros.candidato_id) {
    query.where('p.candidato_id', filtros.candidato_id)
  }

  if (filtros.proceso_id) {
    query.where('c.proceso_id', filtros.proceso_id)
  }

  return await query
}

// Crear propuesta
const crear = async (datos) => {
  const candidatoId = Number(datos.candidato_id)

  if (!Number.isInteger(candidatoId) || candidatoId <= 0) {
    throw httpError(400, 'Debe indicar un candidato valido')
  }

  const candidato = await db('candidatos').where({ id: candidatoId }).first()
  if (!candidato) {
    throw httpError(404, 'Candidato no encontrado')
  }

  const propuesta = validarDatos(datos)

  const [id] = await db('propuestas').insert({
    candidato_id: candidatoId,
    descripcion: propuesta.descripcion
  })

  return await obtenerPorId(id)
}

// Actualizar propuesta
const actualizar = async (id, datos) => {
  await obtenerPorId(id)
  const propuesta = validarDatos(datos)

  await db('propuestas').where({ id }).update(propuesta)

  return await obtenerPorId(id)
}

// Eliminar propuesta
const eliminar = async (id) => {
  await obtenerPorId(id)

  await db('propuestas').where({ id }).del()

  return { mensaje: 'Propuesta eliminada correctamente' }
}

module.exports = {
  listar,
  obtenerPorId,
  crear,
  actualizar,
  eliminar
}
