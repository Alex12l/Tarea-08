// Utilidades compartidas por las páginas del sistema
const UI = (() => {
  const API = '/api'
  const MESES = [
    'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
    'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'
  ]

  // Realiza una solicitud a la API y devuelve los datos JSON
  const solicitar = async (ruta, { method = 'GET', body } = {}) => {
    let respuesta

    try {
      respuesta = await fetch(API + ruta, {
        method,
        headers: body ? { 'Content-Type': 'application/json' } : undefined,
        body: body ? JSON.stringify(body) : undefined
      })
    } catch (error) {
      throw new Error('No se pudo conectar con el servidor')
    }

    const datos = await respuesta.json().catch(() => ({}))

    if (!respuesta.ok) {
      throw new Error(datos.message || 'Ocurrió un error en la solicitud')
    }

    return datos
  }

  // Escapa texto para insertarlo en HTML
  const escapar = (valor) => String(valor ?? '').replace(/[&<>"']/g, (caracter) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[caracter])

  // Convierte AAAA-MM-DD en DD/MM/AAAA
  const fecha = (valor) => {
    const texto = String(valor || '').slice(0, 10)
    const partes = texto.split('-')
    return partes.length === 3 ? `${partes[2]}/${partes[1]}/${partes[0]}` : '—'
  }

  // Convierte AAAA-MM-DD en una fecha larga en español
  const fechaLarga = (valor) => {
    const texto = String(valor || '').slice(0, 10)
    const partes = texto.split('-').map(Number)
    if (partes.length !== 3 || partes.some((parte) => !parte)) return '—'
    return `${partes[2]} de ${MESES[partes[1] - 1]} de ${partes[0]}`
  }

  // Devuelve solo la hora HH:mm
  const hora = (valor) => String(valor || '').slice(0, 5) || '—'

  // Devuelve las iniciales de un nombre
  const iniciales = (nombre) => {
    const partes = String(nombre || '').trim().split(/\s+/).filter(Boolean)
    return partes.slice(0, 2).map((parte) => parte.charAt(0)).join('').toUpperCase() || '?'
  }

  // Devuelve el texto y la clase visual de un estado
  const estado = (valor, habilitado) => {
    const clave = String(valor || '').toUpperCase()

    if (habilitado) return { clase: 'activo', texto: 'HABILITADO' }
    if (clave === 'FINALIZADO') return { clase: 'finalizado', texto: 'FINALIZADO' }
    if (clave === 'ACTIVO') return { clase: 'no-habilitado', texto: 'NO DISPONIBLE' }
    return { clase: 'pendiente', texto: clave || 'PENDIENTE' }
  }

  // Muestra una notificación flotante
  const notificar = (mensaje, tipo = 'success') => {
    let contenedor = document.getElementById('notificaciones')

    if (!contenedor) {
      contenedor = document.createElement('div')
      contenedor.id = 'notificaciones'
      contenedor.className = 'notifications-container'
      document.body.appendChild(contenedor)
    }

    const notificacion = document.createElement('div')
    notificacion.className = `notificacion ${tipo === 'error' ? 'error' : ''}`
    notificacion.innerHTML = `
      <div class="notificacion-icono">${tipo === 'error' ? '✕' : '✓'}</div>
      <div class="notificacion-contenido">
        <strong>${tipo === 'error' ? 'Ocurrió un error' : 'Operación exitosa'}</strong>
        <p></p>
      </div>
      <button class="notificacion-cerrar" type="button">&times;</button>
    `

    notificacion.querySelector('p').textContent = mensaje
    contenedor.appendChild(notificacion)
    requestAnimationFrame(() => notificacion.classList.add('mostrar'))

    let cerrada = false
    const cerrar = () => {
      if (cerrada) return
      cerrada = true
      notificacion.classList.remove('mostrar')
      setTimeout(() => notificacion.remove(), 300)
    }

    notificacion.querySelector('.notificacion-cerrar').addEventListener('click', cerrar)
    setTimeout(cerrar, 4000)
  }

  // Abre un modal agregando la clase activo
  const abrirModal = (id) => {
    const modal = document.getElementById(id)
    if (!modal) return
    modal.classList.add('activo')
    document.body.style.overflow = 'hidden'
  }

  // Cierra un modal quitando la clase activo
  const cerrarModal = (id) => {
    const modal = document.getElementById(id)
    if (!modal) return
    modal.classList.remove('activo')
    document.body.style.overflow = ''
  }

  let confirmacionIniciada = false
  let resolverConfirmacion = null

  // Prepara los botones del modal de confirmación
  const iniciarConfirmacion = () => {
    if (confirmacionIniciada) return
    confirmacionIniciada = true

    const modal = document.getElementById('modal-confirmacion')
    if (!modal) return

    const cancelar = document.getElementById('modal-cancelar')
    const confirmar = document.getElementById('modal-confirmar')

    cancelar?.addEventListener('click', () => cerrarConfirmacion(false))
    confirmar?.addEventListener('click', () => cerrarConfirmacion(true))

    modal.addEventListener('click', (evento) => {
      if (evento.target === modal) cerrarConfirmacion(false)
    })

    document.addEventListener('keydown', (evento) => {
      if (evento.key === 'Escape' && modal.classList.contains('activo')) {
        cerrarConfirmacion(false)
      }
    })
  }

  // Cierra el modal de confirmación y devuelve la respuesta
  const cerrarConfirmacion = (valor) => {
    const modal = document.getElementById('modal-confirmacion')
    if (modal) modal.classList.remove('activo')
    document.body.style.overflow = ''

    if (resolverConfirmacion) {
      resolverConfirmacion(valor)
      resolverConfirmacion = null
    }
  }

  // Muestra un modal de confirmación y espera la respuesta
  const confirmar = ({ titulo, mensaje, textoConfirmar = 'Confirmar', peligro = false }) => {
    iniciarConfirmacion()

    const modal = document.getElementById('modal-confirmacion')
    if (!modal) return Promise.resolve(window.confirm(`${titulo}\n\n${mensaje}`))

    return new Promise((resolve) => {
      resolverConfirmacion = resolve

      document.getElementById('modal-titulo').textContent = titulo
      document.getElementById('modal-mensaje').textContent = mensaje

      const boton = document.getElementById('modal-confirmar')
      boton.textContent = textoConfirmar
      boton.classList.toggle('peligro', peligro)

      document.getElementById('modal-icono').classList.toggle('peligro', peligro)

      modal.classList.add('activo')
      document.body.style.overflow = 'hidden'
      boton.focus()
    })
  }

  return {
    solicitar,
    escapar,
    fecha,
    fechaLarga,
    hora,
    iniciales,
    estado,
    notificar,
    abrirModal,
    cerrarModal,
    confirmar
  }
})()

window.UI = UI
