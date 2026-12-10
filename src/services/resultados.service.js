const db = require('../config/db')
const procesosService = require('./procesos.service')

// Obtiene los resultados de un proceso electoral
const obtenerResultados = async (procesoId) => {
  const proceso = await procesosService.obtenerPorId(procesoId)

  const totalPersonasRow = await db('personas').count({ total: 'id' }).first()
  const totalPersonas = Number(totalPersonasRow?.total || 0)

  const candidatos = await db('candidatos as c')
    .leftJoin('votos as v', function () {
      this.on('v.candidato_id', '=', 'c.id')
        .andOn('v.proceso_id', '=', 'c.proceso_id')
    })
    .where('c.proceso_id', procesoId)
    .groupBy('c.id', 'c.nombre', 'c.slogan')
    .orderBy('c.id', 'asc')
    .select('c.id', 'c.nombre', 'c.slogan')
    .count({ votos: 'v.id' })

  const totalVotos = candidatos.reduce(
    (total, candidato) => total + Number(candidato.votos || 0),
    0
  )

  const resultados = candidatos.map((candidato) => {
    const votos = Number(candidato.votos || 0)
    return {
      id: candidato.id,
      nombre: candidato.nombre,
      slogan: candidato.slogan,
      votos,
      porcentaje: totalVotos ? Number(((votos / totalVotos) * 100).toFixed(2)) : 0
    }
  })

  return {
    proceso: {
      ...proceso,
      ...procesosService.estadoProceso(proceso)
    },
    candidatos: resultados,
    total_votos: totalVotos,
    total_personas: totalPersonas,
    participacion: totalPersonas
      ? Number(((totalVotos / totalPersonas) * 100).toFixed(2))
      : 0
  }
}

module.exports = { obtenerResultados }
