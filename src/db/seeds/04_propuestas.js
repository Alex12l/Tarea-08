// Semilla 04: 3 propuestas por candidato
exports.seed = async (knex) => {
  await knex('propuestas').del()

  await knex('propuestas').insert([
    // Candidato 1
    { candidato_id: 1, descripcion: 'Mejorar la comunicación entre trabajadores y directivos' },
    { candidato_id: 1, descripcion: 'Promover reuniones mensuales de coordinación' },
    { candidato_id: 1, descripcion: 'Impulsar actividades de integración laboral' },

    // Candidato 2
    { candidato_id: 2, descripcion: 'Implementar capacitaciones para los trabajadores' },
    { candidato_id: 2, descripcion: 'Promover oportunidades de crecimiento laboral' },
    { candidato_id: 2, descripcion: 'Mejorar los canales de atención al trabajador' },

    // Candidato 3
    { candidato_id: 3, descripcion: 'Crear espacios para recibir sugerencias' },
    { candidato_id: 3, descripcion: 'Fomentar el trabajo en equipo' },
    { candidato_id: 3, descripcion: 'Promover el reconocimiento al desempeño' },

    // Candidato 4
    { candidato_id: 4, descripcion: 'Realizar inspecciones periódicas de seguridad' },
    { candidato_id: 4, descripcion: 'Identificar y reducir riesgos laborales' },
    { candidato_id: 4, descripcion: 'Capacitar sobre prevención de accidentes' },

    // Candidato 5
    { candidato_id: 5, descripcion: 'Implementar campañas de prevención' },
    { candidato_id: 5, descripcion: 'Mejorar la señalización de seguridad' },
    { candidato_id: 5, descripcion: 'Promover el uso adecuado de equipos de protección' },

    // Candidato 6
    { candidato_id: 6, descripcion: 'Organizar charlas sobre salud ocupacional' },
    { candidato_id: 6, descripcion: 'Supervisar las condiciones de trabajo' },
    { candidato_id: 6, descripcion: 'Promover pausas activas durante la jornada' },

    // Candidato 7
    { candidato_id: 7, descripcion: 'Organizar actividades de integración' },
    { candidato_id: 7, descripcion: 'Promover campañas de apoyo al trabajador' },
    { candidato_id: 7, descripcion: 'Mejorar los espacios comunes' },

    // Candidato 8
    { candidato_id: 8, descripcion: 'Crear un canal de atención de sugerencias' },
    { candidato_id: 8, descripcion: 'Promover actividades recreativas' },
    { candidato_id: 8, descripcion: 'Impulsar campañas de bienestar laboral' },

    // Candidato 9
    { candidato_id: 9, descripcion: 'Organizar jornadas de integración' },
    { candidato_id: 9, descripcion: 'Promover el respeto entre compañeros' },
    { candidato_id: 9, descripcion: 'Impulsar iniciativas de apoyo laboral' }
  ])
}
