// Semilla 05: votos de ejemplo para mostrar resultados
exports.seed = async (knex) => {
  await knex('votos').del()

  const votos = []

  // Proceso 1 finalizado: 18 votos repartidos entre sus 3 candidatos
  const proceso1 = [1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3]
  proceso1.forEach((candidatoId, indice) => {
    votos.push({
      proceso_id: 1,
      persona_id: indice + 1,
      candidato_id: candidatoId
    })
  })

  // Proceso 2 activo: 4 votos para que el HOME muestre datos parciales
  const proceso2 = [4, 4, 5, 6]
  proceso2.forEach((candidatoId, indice) => {
    votos.push({
      proceso_id: 2,
      persona_id: indice + 19,
      candidato_id: candidatoId
    })
  })

  await knex('votos').insert(votos)
}
