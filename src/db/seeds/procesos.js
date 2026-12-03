exports.seed = async (knex) => {
  await knex('procesos').del()

  await knex('procesos').insert([
    {
      objetivo: 'Elegir al representante de los trabajadores',
      periodo: '2027 - 2028',
      fecha_eleccion: '2027-01-15',
      hora_inicio: '08:00:00',
      hora_fin: '16:00:00',
      estado: 'PENDIENTE'
    },
    {
      objetivo: 'Elegir al comité de seguridad laboral',
      periodo: '2026 - 2027',
      fecha_eleccion: '2026-12-10',
      hora_inicio: '08:00:00',
      hora_fin: '16:00:00',
      estado: 'PENDIENTE'
    },
    {
      objetivo: 'Elegir al delegado de bienestar laboral',
      periodo: '2025 - 2026',
      fecha_eleccion: '2025-12-15',
      hora_inicio: '08:00:00',
      hora_fin: '16:00:00',
      estado: 'FINALIZADO'
    }
  ])
}