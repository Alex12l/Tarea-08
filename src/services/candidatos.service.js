const db = require('../config/db')
const { httpError } = require('../utils')

// Normaliza las propuestas recibidas desde el formulario o la API
const normalizarPropuestas = (propuestas) => {
  if (!Array.isArray(propuestas)) return []

  return propuestas
    .map((propuesta) => String(propuesta?.descripcion ?? propuesta ?? '').trim())
    .filter((descripcion) => descripcion.length > 0)
}

// Valida los datos basicos de un candidato
const validarDatos = (datos, candidatoActual = {}) => {
  const candidato = {
    nombre: String(datos.nombre ?? candidatoActual.nombre ?? '').trim(),
    slogan: String(datos.slogan ?? candidatoActual.slogan ?? '').trim()
  }

  if (!candidato.nombre || !candidato.slogan) {
    throw httpError(400, 'El nombre y el slogan son obligatorios')
  }

  if (candidato.nombre.length > 100) {
    throw httpError(400, 'El nombre del candidato supera el limite permitido')
  }

  if (candidato.slogan.length > 255) {
    throw httpError(400, 'El slogan del candidato supera el limite permitido')
  }

  return candidato
}

// Valida las propuestas de un candidato
const validarPropuestas = (propuestas) => {
  if (propuestas.length < 3) {
    throw httpError(400, 'El candidato debe registrar al menos 3 propuestas')
  }

  if (propuestas.some((descripcion) => descripcion.length > 255)) {
    throw httpError(400, 'Una de las propuestas supera el limite permitido')
  }

  return propuestas
}

// Buscar candidato por ID con sus propuestas
const obtenerPorId = async (id) => {
  const candidato = await db('candidatos').where({ id }).first()

  if (!candidato) {
    throw httpError(404, 'Candidato no encontrado')
  }

  const propuestas = await db('propuestas')
    .where({ candidato_id: id })
    .orderBy('id', 'asc')

  return { ...candidato, propuestas }
}

// Listar candidatos (opcionalmente por proceso)
const listar = async (filtros = {}) => {
  const query = db('candidatos').orderBy('id', 'asc')

  if (filtros.proceso_id) {
    query.where({ proceso_id: filtros.proceso_id })
  }

  const candidatos = await query
  if (!candidatos.length) return []

  const ids = candidatos.map((candidato) => candidato.id)

  const propuestas = await db('propuestas')
    .whereIn('candidato_id', ids)
    .orderBy('id', 'asc')

  return candidatos.map((candidato) => ({
    ...candidato,
    propuestas: propuestas.filter(
      (propuesta) => Number(propuesta.candidato_id) === Number(candidato.id)
    )
  }))
}

// Registrar candidato con sus propuestas
const crear = async (datos) => {
  const procesoId = Number(datos.proceso_id)

  if (!Number.isInteger(procesoId) || procesoId <= 0) {
    throw httpError(400, 'Debe indicar un proceso electoral valido')
  }

  const proceso = await db('procesos').where({ id: procesoId }).first()

  if (!proceso) {
    throw httpError(404, 'Proceso electoral no encontrado')
  }

  if (proceso.estado === 'FINALIZADO') {
    throw httpError(409, 'No se pueden agregar candidatos a un proceso finalizado')
  }

  const votos = await db('votos').where({ proceso_id: procesoId }).first()
  if (votos) {
    throw httpError(409, 'No se pueden agregar candidatos cuando el proceso ya tiene votos')
  }

  const total = await db('candidatos')
    .where({ proceso_id: procesoId })
    .count({ total: 'id' })
    .first()

  if (Number(total?.total || 0) >= 5) {
    throw httpError(409, 'El proceso electoral admite un maximo de 5 candidatos')
  }

  const candidato = validarDatos(datos)
  const propuestas = validarPropuestas(normalizarPropuestas(datos.propuestas))

  const id = await db.transaction(async (trx) => {
    const [nuevoId] = await trx('candidatos').insert({
      proceso_id: procesoId,
      nombre: candidato.nombre,
      slogan: candidato.slogan
    })

    await trx('propuestas').insert(
      propuestas.map((descripcion) => ({
        candidato_id: nuevoId,
        descripcion
      }))
    )

    return nuevoId
  })

  return await obtenerPorId(id)
}

// Actualizar candidato y, si se envían, sus propuestas
const actualizar = async (id, datos) => {
  const candidatoActual = await obtenerPorId(id)
  const candidato = validarDatos(datos, candidatoActual)

  const propuestas = datos.propuestas === undefined
    ? null
    : validarPropuestas(normalizarPropuestas(datos.propuestas))

  await db.transaction(async (trx) => {
    await trx('candidatos')
      .where({ id })
      .update(candidato)

    if (propuestas) {
      await trx('propuestas').where({ candidato_id: id }).del()
      await trx('propuestas').insert(
        propuestas.map((descripcion) => ({
          candidato_id: id,
          descripcion
        }))
      )
    }
  })

  return await obtenerPorId(id)
}

// Eliminar candidato
const eliminar = async (id) => {
  await obtenerPorId(id)

  const votos = await db('votos').where({ candidato_id: id }).first()

  if (votos) {
    throw httpError(409, 'No se puede eliminar un candidato que ya tiene votos')
  }

  await db('candidatos').where({ id }).del()

  return { mensaje: 'Candidato eliminado correctamente' }
}

module.exports = {
  listar,
  obtenerPorId,
  crear,
  actualizar,
  eliminar,
  normalizarPropuestas
}
