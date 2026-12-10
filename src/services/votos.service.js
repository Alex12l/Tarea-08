const db = require('../config/db')
const procesosService = require('./procesos.service')
const { httpError } = require('../utils')

// Busca el proceso que se mostrara en la pantalla de votacion
const buscarProceso = async (procesoId) => {
  if (procesoId !== undefined && procesoId !== null && procesoId !== '') {
    return await procesosService.obtenerPorId(Number(procesoId))
  }

  const hoy = procesosService.fechaLocalISO()

  const activo = await db('procesos')
    .where({ estado: 'ACTIVO', fecha_eleccion: hoy })
    .orderBy('id', 'desc')
    .first()

  if (activo) return activo

  const ultimo = await db('procesos')
    .orderBy('fecha_eleccion', 'desc')
    .orderBy('id', 'desc')
    .first()

  if (!ultimo) {
    throw httpError(404, 'No hay procesos electorales registrados')
  }

  return ultimo
}

// Muestra el proceso disponible y sus candidatos
const obtenerEleccion = async (procesoId) => {
  const proceso = await buscarProceso(procesoId)
  const completo = await procesosService.obtenerCompleto(proceso.id)
  return completo
}

// Valida que el proceso este habilitado para recibir votos
const validarProcesoHabilitado = (proceso) => {
  const estado = procesosService.estadoProceso(proceso)

  if (!estado.habilitado) {
    throw httpError(409, estado.motivo)
  }

  return estado
}

// Verifica el DNI antes de permitir el voto
const verificar = async (datos) => {
  const dni = String(datos.dni || '').trim()

  if (!/^\d{8}$/.test(dni)) {
    throw httpError(400, 'El DNI debe tener exactamente 8 digitos')
  }

  const proceso = await buscarProceso(datos.proceso_id)
  validarProcesoHabilitado(proceso)

  const persona = await db('personas').where({ dni }).first()

  if (!persona) {
    throw httpError(404, 'El DNI no esta registrado como trabajador')
  }

  const voto = await db('votos')
    .where({ proceso_id: proceso.id, persona_id: persona.id })
    .first()

  if (voto) {
    throw httpError(409, 'Ya registraste tu voto en este proceso electoral')
  }

  const completo = await procesosService.obtenerCompleto(proceso.id)

  return {
    proceso: {
      ...completo,
      ...procesosService.estadoProceso(completo)
    },
    persona: {
      id: persona.id,
      dni: persona.dni,
      nombres: persona.nombres,
      apellidos: persona.apellidos,
      tipo_contrato: persona.tipo_contrato
    },
    candidatos: completo.candidatos
  }
}

// Registra el voto del trabajador
const registrar = async (datos) => {
  const dni = String(datos.dni || '').trim()
  const candidatoId = Number(datos.candidato_id)

  if (!/^\d{8}$/.test(dni)) {
    throw httpError(400, 'El DNI debe tener exactamente 8 digitos')
  }

  if (!Number.isInteger(candidatoId) || candidatoId <= 0) {
    throw httpError(400, 'Debe seleccionar un candidato')
  }

  const proceso = await buscarProceso(datos.proceso_id)
  validarProcesoHabilitado(proceso)

  const persona = await db('personas').where({ dni }).first()

  if (!persona) {
    throw httpError(404, 'El DNI no esta registrado como trabajador')
  }

  const voto = await db('votos')
    .where({ proceso_id: proceso.id, persona_id: persona.id })
    .first()

  if (voto) {
    throw httpError(409, 'Ya registraste tu voto en este proceso electoral')
  }

  const candidato = await db('candidatos')
    .where({ id: candidatoId, proceso_id: proceso.id })
    .first()

  if (!candidato) {
    throw httpError(400, 'El candidato no pertenece al proceso electoral')
  }

  try {
    await db.transaction(async (trx) => {
      const votoExistente = await trx('votos')
        .where({ proceso_id: proceso.id, persona_id: persona.id })
        .first()

      if (votoExistente) {
        throw httpError(409, 'Ya registraste tu voto en este proceso electoral')
      }

      await trx('votos').insert({
        proceso_id: proceso.id,
        persona_id: persona.id,
        candidato_id: candidato.id
      })
    })
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      throw httpError(409, 'Ya registraste tu voto en este proceso electoral')
    }
    throw error
  }

  return {
    mensaje: 'Voto registrado correctamente',
    proceso_id: proceso.id,
    candidato: {
      id: candidato.id,
      nombre: candidato.nombre,
      slogan: candidato.slogan
    },
    votante: {
      dni: persona.dni,
      nombres: persona.nombres,
      apellidos: persona.apellidos
    }
  }
}

module.exports = {
  obtenerEleccion,
  verificar,
  registrar
}
