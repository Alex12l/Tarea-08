const db = require('../config/db')
const { httpError } = require('../utils')

// Devuelve una fecha local en formato AAAA-MM-DD
const fechaLocalISO = (fecha = new Date()) => {
  const anio = fecha.getFullYear()
  const mes = String(fecha.getMonth() + 1).padStart(2, '0')
  const dia = String(fecha.getDate()).padStart(2, '0')
  return `${anio}-${mes}-${dia}`
}

// Devuelve la hora local en formato HH:mm:ss
const horaLocal = (fecha = new Date()) => {
  const horas = String(fecha.getHours()).padStart(2, '0')
  const minutos = String(fecha.getMinutes()).padStart(2, '0')
  const segundos = String(fecha.getSeconds()).padStart(2, '0')
  return `${horas}:${minutos}:${segundos}`
}

// Normaliza una hora para poder compararla (HH:mm -> HH:mm:ss)
const normalizarHora = (hora) => {
  const texto = String(hora || '')
  return texto.length === 5 ? `${texto}:00` : texto.slice(0, 8)
}

// Indica si un proceso esta habilitado para recibir votos
const estadoProceso = (proceso) => {
  if (!proceso) {
    return { habilitado: false, motivo: 'No hay procesos electorales registrados.' }
  }

  const hoy = fechaLocalISO()
  const fecha = String(proceso.fecha_eleccion || '').slice(0, 10)

  if (proceso.estado === 'FINALIZADO') {
    return { habilitado: false, motivo: 'El proceso electoral ya finalizo.' }
  }

  if (proceso.estado !== 'ACTIVO') {
    return { habilitado: false, motivo: 'El proceso se encuentra pendiente de habilitacion.' }
  }

  if (fecha !== hoy) {
    return {
      habilitado: false,
      motivo: `El proceso esta programado para el ${fecha.split('-').reverse().join('/')}.`
    }
  }

  const ahora = horaLocal()
  const inicio = normalizarHora(proceso.hora_inicio)
  const fin = normalizarHora(proceso.hora_fin)

  if (ahora < inicio) {
    return { habilitado: false, motivo: `La votacion inicia a las ${inicio.slice(0, 5)}.` }
  }

  if (ahora > fin) {
    return { habilitado: false, motivo: `La votacion finalizo a las ${fin.slice(0, 5)}.` }
  }

  return { habilitado: true, motivo: 'El proceso esta habilitado para votar.' }
}

// Listar procesos electorales con sus totales
const listar = async () => {
  const procesos = await db('procesos')
    .select('*')
    .orderBy('fecha_eleccion', 'desc')
    .orderBy('id', 'desc')

  if (!procesos.length) return []

  const ids = procesos.map((proceso) => proceso.id)

  const candidatos = await db('candidatos')
    .whereIn('proceso_id', ids)
    .groupBy('proceso_id')
    .select('proceso_id')
    .count({ total: 'id' })

  const votos = await db('votos')
    .whereIn('proceso_id', ids)
    .groupBy('proceso_id')
    .select('proceso_id')
    .count({ total: 'id' })

  const propuestas = await db('propuestas as p')
    .join('candidatos as c', 'p.candidato_id', 'c.id')
    .whereIn('c.proceso_id', ids)
    .groupBy('c.proceso_id')
    .select('c.proceso_id')
    .count({ total: 'p.id' })

  const contar = (lista, id) => {
    const fila = lista.find((item) => Number(item.proceso_id) === Number(id))
    return fila ? Number(fila.total) : 0
  }

  return procesos.map((proceso) => ({
    ...proceso,
    ...estadoProceso(proceso),
    candidatos_count: contar(candidatos, proceso.id),
    propuestas_count: contar(propuestas, proceso.id),
    votos_count: contar(votos, proceso.id)
  }))
}

// Buscar proceso por ID
const obtenerPorId = async (id) => {
  const proceso = await db('procesos')
    .where({ id })
    .first()

  if (!proceso) {
    throw httpError(404, 'Proceso electoral no encontrado')
  }

  return proceso
}

// Buscar un proceso con sus candidatos y propuestas
const obtenerCompleto = async (id) => {
  const proceso = await obtenerPorId(id)

  const candidatos = await db('candidatos')
    .where({ proceso_id: id })
    .orderBy('id', 'asc')

  const idsCandidatos = candidatos.map((candidato) => candidato.id)

  const propuestas = idsCandidatos.length
    ? await db('propuestas')
      .whereIn('candidato_id', idsCandidatos)
      .orderBy('id', 'asc')
    : []

  const candidatosConPropuestas = candidatos.map((candidato) => ({
    ...candidato,
    propuestas: propuestas.filter(
      (propuesta) => Number(propuesta.candidato_id) === Number(candidato.id)
    )
  }))

  return {
    ...proceso,
    ...estadoProceso(proceso),
    candidatos: candidatosConPropuestas
  }
}

// Validar datos del proceso
const validarDatos = (datos, estadoActual) => {
  const proceso = {
    objetivo: String(datos.objetivo || '').trim(),
    periodo: String(datos.periodo || '').trim(),
    fecha_eleccion: datos.fecha_eleccion,
    hora_inicio: datos.hora_inicio,
    hora_fin: datos.hora_fin,
    estado: datos.estado || estadoActual || 'PENDIENTE'
  }

  if (Object.values(proceso).some(valor => !valor)) {
    throw httpError(400, 'Todos los campos son obligatorios')
  }

  if (proceso.objetivo.length > 255 || proceso.periodo.length > 50) {
    throw httpError(400, 'El objetivo o periodo supera el limite permitido')
  }

  const fechaValida = (() => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(proceso.fecha_eleccion)) return false
    const [anio, mes, dia] = proceso.fecha_eleccion.split('-').map(Number)
    const fecha = new Date(anio, mes - 1, dia)
    return fecha.getFullYear() === anio &&
      fecha.getMonth() === mes - 1 &&
      fecha.getDate() === dia
  })()

  if (!fechaValida) {
    throw httpError(400, 'La fecha de eleccion no es valida')
  }

  const horaValida = hora =>
    /^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/.test(hora)

  if (!horaValida(proceso.hora_inicio) || !horaValida(proceso.hora_fin)) {
    throw httpError(400, 'Las horas deben tener un formato valido')
  }

  const inicio = normalizarHora(proceso.hora_inicio)
  const fin = normalizarHora(proceso.hora_fin)

  if (inicio >= fin) {
    throw httpError(400, 'La hora de inicio debe ser menor que la hora de fin')
  }

  if (!['PENDIENTE', 'ACTIVO', 'FINALIZADO'].includes(proceso.estado)) {
    throw httpError(400, 'Estado de proceso no valido')
  }

  return proceso
}

// Crear proceso
const crear = async (datos) => {
  const proceso = validarDatos(datos)

  const [id] = await db('procesos').insert(proceso)

  return await obtenerPorId(id)
}

// Actualizar proceso
const actualizar = async (id, datos) => {
  const procesoActual = await obtenerPorId(id)
  const proceso = validarDatos(datos, procesoActual.estado)

  await db('procesos')
    .where({ id })
    .update(proceso)

  return await obtenerPorId(id)
}

// Eliminar proceso
const eliminar = async (id) => {
  await obtenerPorId(id)

  const tieneVotos = await db('votos')
    .where({ proceso_id: id })
    .first()

  if (tieneVotos) {
    throw httpError(409, 'No se puede eliminar un proceso que ya tiene votos')
  }

  await db('procesos')
    .where({ id })
    .del()

  return { mensaje: 'Proceso electoral eliminado correctamente' }
}

module.exports = {
  listar,
  obtenerPorId,
  obtenerCompleto,
  crear,
  actualizar,
  eliminar,
  estadoProceso,
  fechaLocalISO,
  normalizarHora
}
