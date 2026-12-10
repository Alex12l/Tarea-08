// Semilla 01: procesos electorales de ejemplo
exports.seed = async (knex) => {
  // Limpia las tablas dependientes antes de los procesos
  await knex('votos').del()
  await knex('propuestas').del()
  await knex('candidatos').del()
  await knex('procesos').del()

  // Devuelve una fecha local en formato AAAA-MM-DD
  const fechaISO = (fecha) => {
    const anio = fecha.getFullYear()
    const mes = String(fecha.getMonth() + 1).padStart(2, '0')
    const dia = String(fecha.getDate()).padStart(2, '0')
    return `${anio}-${mes}-${dia}`
  }

  // Devuelve una fecha y hora local para fecha_creacion
  const fechaHoraISO = (fecha) => {
    const horas = String(fecha.getHours()).padStart(2, '0')
    const minutos = String(fecha.getMinutes()).padStart(2, '0')
    const segundos = String(fecha.getSeconds()).padStart(2, '0')
    return `${fechaISO(fecha)} ${horas}:${minutos}:${segundos}`
  }

  // Permite crear fechas relativas al día en que se ejecuta la semilla
  const sumarDias = (dias) => {
    const fecha = new Date()
    fecha.setDate(fecha.getDate() + dias)
    return fecha
  }

  const hoy = new Date()

  await knex('procesos').insert([
    {
      id: 1,
      fecha_creacion: fechaHoraISO(new Date(hoy.getFullYear() - 1, 10, 1, 9, 0, 0)),
      objetivo: 'Elegir al delegado de bienestar laboral',
      periodo: '2025 - 2026',
      fecha_eleccion: fechaISO(sumarDias(-1)),
      hora_inicio: '08:00:00',
      hora_fin: '16:00:00',
      estado: 'FINALIZADO'
    },
    {
      id: 2,
      fecha_creacion: fechaHoraISO(new Date(hoy.getFullYear(), hoy.getMonth() - 6, 1, 9, 0, 0)),
      objetivo: 'Elegir al comité de seguridad laboral',
      periodo: '2026 - 2027',
      fecha_eleccion: fechaISO(hoy),
      hora_inicio: '00:00:00',
      hora_fin: '23:59:59',
      estado: 'ACTIVO'
    },
    {
      id: 3,
      fecha_creacion: fechaHoraISO(new Date(hoy.getFullYear(), hoy.getMonth(), 1, 9, 0, 0)),
      objetivo: 'Elegir al representante de los trabajadores',
      periodo: '2027 - 2028',
      fecha_eleccion: fechaISO(sumarDias(1)),
      hora_inicio: '08:00:00',
      hora_fin: '16:00:00',
      estado: 'PENDIENTE'
    }
  ])
}
