exports.seed = async (knex) => {
  await knex('candidatos').del()

  await knex('candidatos').insert([
    // Proceso 4
    { id: 1, proceso_id: 4, nombre: 'Carlos García', slogan: 'Unidos por el cambio' },
    { id: 2, proceso_id: 4, nombre: 'María Torres', slogan: 'Un futuro mejor para todos' },
    { id: 3, proceso_id: 4, nombre: 'José Ramírez', slogan: 'Trabajo y compromiso' },

    // Proceso 5
    { id: 4, proceso_id: 5, nombre: 'Ana Flores', slogan: 'Seguridad para todos' },
    { id: 5, proceso_id: 5, nombre: 'Luis Castro', slogan: 'Prevenir es avanzar' },
    { id: 6, proceso_id: 5, nombre: 'Rosa Mendoza', slogan: 'Un ambiente laboral seguro' },

    // Proceso 6
    { id: 7, proceso_id: 6, nombre: 'Pedro Herrera', slogan: 'Bienestar y unidad' },
    { id: 8, proceso_id: 6, nombre: 'Claudia Vargas', slogan: 'Escuchar para mejorar' },
    { id: 9, proceso_id: 6, nombre: 'Miguel Ramos', slogan: 'Juntos hacemos la diferencia' }
  ])
}