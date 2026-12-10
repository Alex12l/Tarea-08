// Semilla 03: 3 candidatos por proceso electoral
exports.seed = async (knex) => {
  // Limpia votos y propuestas antes de los candidatos
  await knex('votos').del()
  await knex('propuestas').del()
  await knex('candidatos').del()

  await knex('candidatos').insert([
    // Proceso 1
    { id: 1, proceso_id: 1, nombre: 'Carlos García', slogan: 'Unidos por el cambio' },
    { id: 2, proceso_id: 1, nombre: 'María Torres', slogan: 'Un futuro mejor para todos' },
    { id: 3, proceso_id: 1, nombre: 'José Ramírez', slogan: 'Trabajo y compromiso' },

    // Proceso 2
    { id: 4, proceso_id: 2, nombre: 'Ana Flores', slogan: 'Seguridad para todos' },
    { id: 5, proceso_id: 2, nombre: 'Luis Castro', slogan: 'Prevenir es avanzar' },
    { id: 6, proceso_id: 2, nombre: 'Rosa Mendoza', slogan: 'Un ambiente laboral seguro' },

    // Proceso 3
    { id: 7, proceso_id: 3, nombre: 'Pedro Herrera', slogan: 'Bienestar y unidad' },
    { id: 8, proceso_id: 3, nombre: 'Claudia Vargas', slogan: 'Escuchar para mejorar' },
    { id: 9, proceso_id: 3, nombre: 'Miguel Ramos', slogan: 'Juntos hacemos la diferencia' }
  ])
}
