const db = require('../config/db')

// Listar todos los trabajadores
const listar = async () => {
  return await db('personas')
    .select('*')
    .orderBy('id', 'desc')
}

// Buscar trabajador por ID
const obtenerPorId = async (id) => {
  const persona = await db('personas')
    .where({ id })
    .first()

  if (!persona) {
    const error = new Error('Trabajador no encontrado')
    error.statusCode = 404
    throw error
  }

  return persona
}

// Validar los datos del trabajador
const validarDatos = (datos) => {
  const persona = {
    dni: String(datos.dni || '').trim(),
    apellidos: String(datos.apellidos || '').trim(),
    nombres: String(datos.nombres || '').trim(),
    genero: datos.genero,
    fecha_nacimiento: datos.fecha_nacimiento,
    tipo_contrato: datos.tipo_contrato
  }

  if (Object.values(persona).some(valor => !valor)) {
    const error = new Error('Todos los campos son obligatorios')
    error.statusCode = 400
    throw error
  }

  if (!/^\d{8}$/.test(persona.dni)) {
    const error = new Error('El DNI debe tener 8 dígitos')
    error.statusCode = 400
    throw error
  }

  if (!['MASCULINO', 'FEMENINO'].includes(persona.genero)) {
    const error = new Error('Género no válido')
    error.statusCode = 400
    throw error
  }

  if (!['DIRECTO', 'TERCERO'].includes(persona.tipo_contrato)) {
    const error = new Error('Tipo de contrato no válido')
    error.statusCode = 400
    throw error
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(persona.fecha_nacimiento) ||
      isNaN(Date.parse(persona.fecha_nacimiento))) {
    const error = new Error('Fecha de nacimiento no válida')
    error.statusCode = 400
    throw error
  }

  return persona
}

// Registrar trabajador
const crear = async (datos) => {
  const persona = validarDatos(datos)

  const existe = await db('personas')
    .where({ dni: persona.dni })
    .first()

  if (existe) {
    const error = new Error('El DNI ya está registrado')
    error.statusCode = 409
    throw error
  }

  const [id] = await db('personas').insert(persona)

  return await obtenerPorId(id)
}

// Actualizar trabajador
const actualizar = async (id, datos) => {
  await obtenerPorId(id)

  const persona = validarDatos(datos)

  const existe = await db('personas')
    .where({ dni: persona.dni })
    .whereNot({ id })
    .first()

  if (existe) {
    const error = new Error('El DNI ya pertenece a otro trabajador')
    error.statusCode = 409
    throw error
  }

  await db('personas')
    .where({ id })
    .update(persona)

  return await obtenerPorId(id)
}

// Eliminar trabajador
const eliminar = async (id) => {
  await obtenerPorId(id)

  const tieneVotos = await db('votos')
    .where({ persona_id: id })
    .first()

  if (tieneVotos) {
    const error = new Error('No se puede eliminar un trabajador que ya votó')
    error.statusCode = 409
    throw error
  }

  await db('personas')
    .where({ id })
    .del()

  return { mensaje: 'Trabajador eliminado correctamente' }
}

module.exports = {
  listar,
  obtenerPorId,
  crear,
  actualizar,
  eliminar
}