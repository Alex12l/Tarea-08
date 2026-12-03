const db = require('../config/db')

// Listar procesos electorales
const listar = async () => {
  return await db('procesos')
    .select('*')
    .orderBy('id', 'desc')
}

// Buscar proceso por ID
const obtenerPorId = async (id) => {
  const proceso = await db('procesos')
    .where({ id })
    .first()

  if (!proceso) {
    const error = new Error('Proceso electoral no encontrado')
    error.statusCode = 404
    throw error
  }

  return proceso
}

// Validar datos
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
    const error = new Error('Todos los campos son obligatorios')
    error.statusCode = 400
    throw error
  }

  if (proceso.objetivo.length > 255 || proceso.periodo.length > 50) {
    const error = new Error('El objetivo o periodo supera el límite permitido')
    error.statusCode = 400
    throw error
  }

  const fechaValida = /^\d{4}-\d{2}-\d{2}$/.test(proceso.fecha_eleccion) &&
    !isNaN(Date.parse(proceso.fecha_eleccion)) &&
    new Date(proceso.fecha_eleccion + 'T00:00:00').toISOString().slice(0, 10) === proceso.fecha_eleccion

  if (!fechaValida) {
    const error = new Error('La fecha de elección no es válida')
    error.statusCode = 400
    throw error
  }

  const horaValida = hora =>
    /^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/.test(hora)

  if (!horaValida(proceso.hora_inicio) || !horaValida(proceso.hora_fin)) {
    const error = new Error('Las horas deben tener un formato válido')
    error.statusCode = 400
    throw error
  }

  const inicio = proceso.hora_inicio.slice(0, 8).padEnd(8, ':00')
  const fin = proceso.hora_fin.slice(0, 8).padEnd(8, ':00')

  if (inicio >= fin) {
    const error = new Error('La hora de inicio debe ser menor que la hora de fin')
    error.statusCode = 400
    throw error
  }

  if (!['PENDIENTE', 'ACTIVO', 'FINALIZADO'].includes(proceso.estado)) {
    const error = new Error('Estado de proceso no válido')
    error.statusCode = 400
    throw error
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
    const error = new Error('No se puede eliminar un proceso que ya tiene votos')
    error.statusCode = 409
    throw error
  }

  await db('procesos')
    .where({ id })
    .del()

  return { mensaje: 'Proceso electoral eliminado correctamente' }
}

module.exports = {
  listar,
  obtenerPorId,
  crear,
  actualizar,
  eliminar
}