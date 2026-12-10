// Página de equipos electorales: procesos, candidatos y propuestas
const estadoPagina = {
  procesos: [],
  procesoId: null,
  detalle: null
}

const tablaProcesos = document.getElementById('tabla-procesos')
const listaCandidatos = document.getElementById('lista-candidatos')
const listaPropuestas = document.getElementById('lista-propuestas')
const filtroCandidatos = document.getElementById('filtro-candidatos')

const botonNuevoProceso = document.getElementById('btn-nuevo-proceso')
const botonNuevoCandidato = document.getElementById('btn-nuevo-candidato')
const botonNuevaPropuesta = document.getElementById('btn-nueva-propuesta')

const formProceso = document.getElementById('form-proceso')
const formCandidato = document.getElementById('form-candidato')
const formPropuesta = document.getElementById('form-propuesta')

// Devuelve el resumen del proceso seleccionado
const procesoActual = () => estadoPagina.procesos.find(
  (proceso) => Number(proceso.id) === Number(estadoPagina.procesoId)
)

// Devuelve un candidato del proceso seleccionado
const buscarCandidato = (id) => (estadoPagina.detalle?.candidatos || []).find(
  (candidato) => Number(candidato.id) === Number(id)
)

// Devuelve una propuesta del proceso seleccionado
const buscarPropuesta = (id) => {
  const candidatos = estadoPagina.detalle?.candidatos || []
  for (const candidato of candidatos) {
    const propuesta = candidato.propuestas.find(
      (item) => Number(item.id) === Number(id)
    )
    if (propuesta) return { propuesta, candidato }
  }
  return null
}

// Llena el selector de procesos
const llenarSelectProcesos = () => {
  const opciones = estadoPagina.procesos.map((proceso) => `
    <option value="${proceso.id}">
      ${UI.escapar(proceso.objetivo)} (${UI.escapar(proceso.periodo)})
    </option>
  `).join('')

  filtroCandidatos.innerHTML = opciones || '<option value="">Sin procesos</option>'

  if (estadoPagina.procesoId) {
    filtroCandidatos.value = estadoPagina.procesoId
  }
}

// Llena el selector de candidatos del modal de propuestas
const llenarSelectCandidatos = (seleccionado) => {
  const select = document.getElementById('propuesta-candidato')
  const candidatos = estadoPagina.detalle?.candidatos || []

  select.innerHTML = candidatos.map((candidato) => `
    <option value="${candidato.id}">${UI.escapar(candidato.nombre)}</option>
  `).join('')

  if (!candidatos.length) {
    select.innerHTML = '<option value="">Sin candidatos</option>'
  }

  if (seleccionado) select.value = seleccionado
}

// Llena el selector del modal de candidato
const llenarSelectProcesosModal = () => {
  const select = document.getElementById('candidato-proceso')

  select.innerHTML = estadoPagina.procesos.map((proceso) => `
    <option value="${proceso.id}">
      ${UI.escapar(proceso.objetivo)} (${UI.escapar(proceso.periodo)})
    </option>
  `).join('')

  if (!estadoPagina.procesos.length) {
    select.innerHTML = '<option value="">Sin procesos</option>'
  }
}

// Muestra los procesos en la tabla
const mostrarProcesos = () => {
  if (!estadoPagina.procesos.length) {
    tablaProcesos.innerHTML = `
      <tr><td colspan="10" class="empty-cell">No hay procesos electorales registrados.</td></tr>
    `
    return
  }

  tablaProcesos.innerHTML = estadoPagina.procesos.map((proceso) => {
    const estado = UI.estado(proceso.estado, proceso.habilitado)

    return `
      <tr class="${Number(proceso.id) === Number(estadoPagina.procesoId) ? 'selected-row' : ''}">
        <td>${proceso.id}</td>
        <td>${UI.escapar(proceso.objetivo)}</td>
        <td>${UI.escapar(proceso.periodo)}</td>
        <td>${UI.fecha(proceso.fecha_eleccion)}</td>
        <td>${UI.hora(proceso.hora_inicio)} - ${UI.hora(proceso.hora_fin)}</td>
        <td>${UI.fecha(proceso.fecha_creacion)}</td>
        <td>
          <span class="status-badge ${estado.clase}" title="${UI.escapar(proceso.motivo || '')}">
            <span></span>${UI.escapar(estado.texto)}
          </span>
        </td>
        <td>${proceso.candidatos_count}</td>
        <td>${proceso.votos_count}</td>
        <td class="table-actions">
          <button type="button" class="action-edit" data-accion="ver" data-id="${proceso.id}">Ver</button>
          <button type="button" class="action-edit" data-accion="editar-proceso" data-id="${proceso.id}">Editar</button>
          <button type="button" class="action-delete" data-accion="eliminar-proceso" data-id="${proceso.id}">Eliminar</button>
        </td>
      </tr>
    `
  }).join('')
}

// Muestra los candidatos del proceso seleccionado
const mostrarCandidatos = () => {
  const candidatos = estadoPagina.detalle?.candidatos || []

  if (!candidatos.length) {
    listaCandidatos.innerHTML = `
      <p class="empty-state">Este proceso todavía no tiene candidatos registrados.</p>
    `
    return
  }

  listaCandidatos.innerHTML = candidatos.map((candidato, indice) => `
    <article class="candidate-management-card">
      <div class="candidate-avatar">${UI.escapar(UI.iniciales(candidato.nombre))}</div>

      <div class="candidate-management-info">
        <span class="candidate-number">CANDIDATO ${String(indice + 1).padStart(2, '0')}</span>
        <h3>${UI.escapar(candidato.nombre)}</h3>
        <p>${UI.escapar(candidato.slogan)}</p>
        <span class="candidate-proposals-count">
          ${candidato.propuestas.length} propuesta${candidato.propuestas.length === 1 ? '' : 's'}
        </span>
      </div>

      <div class="candidate-actions">
        <button type="button" class="action-edit" data-accion="editar-candidato" data-id="${candidato.id}">Editar</button>
        <button type="button" class="action-delete" data-accion="eliminar-candidato" data-id="${candidato.id}">Eliminar</button>
      </div>
    </article>
  `).join('')
}

// Muestra las propuestas del proceso seleccionado
const mostrarPropuestas = () => {
  const candidatos = estadoPagina.detalle?.candidatos || []

  if (!candidatos.length) {
    listaPropuestas.innerHTML = `
      <p class="empty-state">Registra candidatos para poder agregar propuestas.</p>
    `
    return
  }

  listaPropuestas.innerHTML = candidatos.map((candidato) => {
    const propuestas = candidato.propuestas || []

    const items = propuestas.length
      ? propuestas.map((propuesta) => `
        <li class="proposal-item">
          <span>${UI.escapar(propuesta.descripcion)}</span>
          <span class="proposal-item-actions">
            <button type="button" class="link-btn" data-accion="editar-propuesta" data-id="${propuesta.id}">Editar</button>
            <button type="button" class="link-btn danger" data-accion="eliminar-propuesta" data-id="${propuesta.id}">Eliminar</button>
          </span>
        </li>
      `).join('')
      : '<li class="empty-proposal">Sin propuestas registradas.</li>'

    return `
      <article class="proposal-card">
        <div class="proposal-title">
          <div class="candidate-avatar">${UI.escapar(UI.iniciales(candidato.nombre))}</div>
          <div>
            <h3>${UI.escapar(candidato.nombre)}</h3>
            <span>${propuestas.length} propuestas</span>
          </div>
        </div>

        <ul>${items}</ul>

        <button type="button" class="link-btn add-proposal" data-accion="agregar-propuesta" data-id="${candidato.id}">
          + Agregar propuesta
        </button>
      </article>
    `
  }).join('')
}

// Habilita o deshabilita el botón de nuevos candidatos
const actualizarBotonCandidatos = () => {
  const resumen = procesoActual()
  const candidatos = estadoPagina.detalle?.candidatos || []
  const bloqueado = !resumen ||
    candidatos.length >= 5 ||
    resumen.estado === 'FINALIZADO' ||
    Number(resumen.votos_count) > 0

  botonNuevoCandidato.disabled = bloqueado

  if (!resumen) {
    botonNuevoCandidato.title = 'Primero registra un proceso electoral'
  } else if (resumen.estado === 'FINALIZADO') {
    botonNuevoCandidato.title = 'El proceso está finalizado'
  } else if (Number(resumen.votos_count) > 0) {
    botonNuevoCandidato.title = 'El proceso ya tiene votos registrados'
  } else if (candidatos.length >= 5) {
    botonNuevoCandidato.title = 'El proceso ya tiene 5 candidatos'
  } else {
    botonNuevoCandidato.title = ''
  }
}

// Actualiza las estadísticas de la página
const actualizarEstadisticas = () => {
  const totalCandidatos = estadoPagina.procesos.reduce(
    (total, proceso) => total + Number(proceso.candidatos_count || 0),
    0
  )

  const totalPropuestas = estadoPagina.procesos.reduce(
    (total, proceso) => total + Number(proceso.propuestas_count || 0),
    0
  )

  document.getElementById('total-procesos').textContent = estadoPagina.procesos.length
  document.getElementById('total-candidatos').textContent = totalCandidatos
  document.getElementById('total-propuestas').textContent = totalPropuestas
}

// Carga los candidatos y propuestas del proceso seleccionado
const cargarDetalle = async () => {
  if (!estadoPagina.procesoId) {
    estadoPagina.detalle = null
    mostrarCandidatos()
    mostrarPropuestas()
    actualizarBotonCandidatos()
    return
  }

  try {
    estadoPagina.detalle = await UI.solicitar(
      `/procesos/${estadoPagina.procesoId}/completo`
    )

    mostrarCandidatos()
    mostrarPropuestas()
    actualizarBotonCandidatos()
    llenarSelectCandidatos()
  } catch (error) {
    UI.notificar(error.message, 'error')
  }
}

// Carga todos los datos de la página
const cargarTodo = async () => {
  try {
    estadoPagina.procesos = await UI.solicitar('/procesos')

    const activo = estadoPagina.procesos.find((proceso) => proceso.habilitado)
    const existeSeleccionado = estadoPagina.procesos.some(
      (proceso) => Number(proceso.id) === Number(estadoPagina.procesoId)
    )

    if (!existeSeleccionado) {
      estadoPagina.procesoId = activo?.id || estadoPagina.procesos[0]?.id || null
    }

    llenarSelectProcesos()
    llenarSelectProcesosModal()
    actualizarEstadisticas()
    mostrarProcesos()
    await cargarDetalle()
  } catch (error) {
    UI.notificar(error.message, 'error')
  }
}

// Abre el modal de proceso en modo nuevo
const nuevoProceso = () => {
  formProceso.reset()
  document.getElementById('proceso-id').value = ''
  document.getElementById('titulo-modal-proceso').textContent = 'Nuevo proceso'
  document.getElementById('proceso-inicio').value = '08:00'
  document.getElementById('proceso-fin').value = '16:00'
  document.getElementById('proceso-estado').value = 'PENDIENTE'
  UI.abrirModal('modal-proceso')
}

// Abre el modal de proceso en modo edición
const editarProceso = (id) => {
  const proceso = estadoPagina.procesos.find(
    (item) => Number(item.id) === Number(id)
  )

  if (!proceso) return

  document.getElementById('proceso-id').value = proceso.id
  document.getElementById('titulo-modal-proceso').textContent = 'Editar proceso'
  document.getElementById('proceso-objetivo').value = proceso.objetivo
  document.getElementById('proceso-periodo').value = proceso.periodo
  document.getElementById('proceso-fecha').value = String(proceso.fecha_eleccion).slice(0, 10)
  document.getElementById('proceso-inicio').value = UI.hora(proceso.hora_inicio)
  document.getElementById('proceso-fin').value = UI.hora(proceso.hora_fin)
  document.getElementById('proceso-estado').value = proceso.estado
  UI.abrirModal('modal-proceso')
}

// Muestra u oculta las propuestas iniciales del candidato
const mostrarPropuestasIniciales = (visible) => {
  const grupo = document.getElementById('grupo-propuestas')
  const ayuda = document.getElementById('ayuda-propuestas')
  const inputs = grupo.querySelectorAll('input')

  grupo.hidden = !visible
  ayuda.hidden = visible

  inputs.forEach((input) => {
    input.disabled = !visible
    input.required = visible
  })
}

// Abre el modal de candidato en modo nuevo
const nuevoCandidato = () => {
  if (!estadoPagina.procesoId) {
    UI.notificar('Primero registra un proceso electoral', 'error')
    return
  }

  formCandidato.reset()
  document.getElementById('candidato-id').value = ''
  document.getElementById('titulo-modal-candidato').textContent = 'Nuevo candidato'
  document.getElementById('candidato-proceso').disabled = false
  document.getElementById('candidato-proceso').value = estadoPagina.procesoId
  mostrarPropuestasIniciales(true)
  UI.abrirModal('modal-candidato')
}

// Abre el modal de candidato en modo edición
const editarCandidato = (id) => {
  const candidato = buscarCandidato(id)
  if (!candidato) return

  formCandidato.reset()
  document.getElementById('candidato-id').value = candidato.id
  document.getElementById('titulo-modal-candidato').textContent = 'Editar candidato'
  document.getElementById('candidato-proceso').value = candidato.proceso_id
  document.getElementById('candidato-proceso').disabled = true
  document.getElementById('candidato-nombre').value = candidato.nombre
  document.getElementById('candidato-slogan').value = candidato.slogan
  mostrarPropuestasIniciales(false)
  UI.abrirModal('modal-candidato')
}

// Abre el modal de propuesta en modo nuevo
const nuevaPropuesta = (candidatoId) => {
  const candidatos = estadoPagina.detalle?.candidatos || []

  if (!candidatos.length) {
    UI.notificar('Primero registra un candidato', 'error')
    return
  }

  formPropuesta.reset()
  document.getElementById('propuesta-id').value = ''
  document.getElementById('titulo-modal-propuesta').textContent = 'Nueva propuesta'
  document.getElementById('propuesta-candidato').disabled = false
  llenarSelectCandidatos(candidatoId || candidatos[0].id)
  UI.abrirModal('modal-propuesta')
}

// Abre el modal de propuesta en modo edición
const editarPropuesta = (id) => {
  const datos = buscarPropuesta(id)
  if (!datos) return

  document.getElementById('propuesta-id').value = datos.propuesta.id
  document.getElementById('titulo-modal-propuesta').textContent = 'Editar propuesta'
  llenarSelectCandidatos(datos.candidato.id)
  document.getElementById('propuesta-candidato').disabled = true
  document.getElementById('propuesta-descripcion').value = datos.propuesta.descripcion
  UI.abrirModal('modal-propuesta')
}

// Guarda un proceso (nuevo o editado)
formProceso.addEventListener('submit', async (evento) => {
  evento.preventDefault()

  const id = document.getElementById('proceso-id').value

  const datos = {
    objetivo: document.getElementById('proceso-objetivo').value.trim(),
    periodo: document.getElementById('proceso-periodo').value.trim(),
    fecha_eleccion: document.getElementById('proceso-fecha').value,
    hora_inicio: document.getElementById('proceso-inicio').value,
    hora_fin: document.getElementById('proceso-fin').value,
    estado: document.getElementById('proceso-estado').value
  }

  try {
    if (id) {
      await UI.solicitar(`/procesos/${id}`, { method: 'PUT', body: datos })
      UI.notificar('Proceso actualizado correctamente')
    } else {
      const creado = await UI.solicitar('/procesos', { method: 'POST', body: datos })
      estadoPagina.procesoId = creado.id
      UI.notificar('Proceso registrado correctamente')
    }

    UI.cerrarModal('modal-proceso')
    await cargarTodo()
  } catch (error) {
    UI.notificar(error.message, 'error')
  }
})

// Guarda un candidato (nuevo o editado)
formCandidato.addEventListener('submit', async (evento) => {
  evento.preventDefault()

  const id = document.getElementById('candidato-id').value
  const procesoId = Number(document.getElementById('candidato-proceso').value)

  const datos = {
    nombre: document.getElementById('candidato-nombre').value.trim(),
    slogan: document.getElementById('candidato-slogan').value.trim()
  }

  if (!id) {
    datos.proceso_id = procesoId
    datos.propuestas = [...document.querySelectorAll('.propuesta-input')]
      .map((input) => input.value.trim())
      .filter(Boolean)
  }

  try {
    if (id) {
      await UI.solicitar(`/candidatos/${id}`, { method: 'PUT', body: datos })
      UI.notificar('Candidato actualizado correctamente')
    } else {
      await UI.solicitar('/candidatos', { method: 'POST', body: datos })
      estadoPagina.procesoId = procesoId
      UI.notificar('Candidato registrado correctamente')
    }

    UI.cerrarModal('modal-candidato')
    await cargarTodo()
  } catch (error) {
    UI.notificar(error.message, 'error')
  }
})

// Guarda una propuesta (nueva o editada)
formPropuesta.addEventListener('submit', async (evento) => {
  evento.preventDefault()

  const id = document.getElementById('propuesta-id').value
  const candidatoId = Number(document.getElementById('propuesta-candidato').value)
  const descripcion = document.getElementById('propuesta-descripcion').value.trim()

  try {
    if (id) {
      await UI.solicitar(`/propuestas/${id}`, {
        method: 'PUT',
        body: { descripcion }
      })
      UI.notificar('Propuesta actualizada correctamente')
    } else {
      await UI.solicitar('/propuestas', {
        method: 'POST',
        body: { candidato_id: candidatoId, descripcion }
      })
      UI.notificar('Propuesta registrada correctamente')
    }

    UI.cerrarModal('modal-propuesta')
    await cargarTodo()
  } catch (error) {
    UI.notificar(error.message, 'error')
  }
})

// Acciones de la tabla de procesos
tablaProcesos.addEventListener('click', async (evento) => {
  const boton = evento.target.closest('button[data-accion]')
  if (!boton) return

  const id = Number(boton.dataset.id)
  const accion = boton.dataset.accion

  if (accion === 'ver') {
    estadoPagina.procesoId = id
    filtroCandidatos.value = id
    mostrarProcesos()
    await cargarDetalle()
    document.getElementById('lista-candidatos').scrollIntoView({ behavior: 'smooth' })
    return
  }

  if (accion === 'editar-proceso') {
    editarProceso(id)
    return
  }

  if (accion === 'eliminar-proceso') {
    const proceso = estadoPagina.procesos.find((item) => Number(item.id) === id)
    if (!proceso) return

    const confirmado = await UI.confirmar({
      titulo: '¿Eliminar el proceso?',
      mensaje: `Se eliminará "${proceso.objetivo}" y todos sus candidatos y propuestas.`,
      textoConfirmar: 'Sí, eliminar',
      peligro: true
    })

    if (!confirmado) return

    try {
      await UI.solicitar(`/procesos/${id}`, { method: 'DELETE' })
      if (Number(estadoPagina.procesoId) === id) estadoPagina.procesoId = null
      UI.notificar('Proceso eliminado correctamente')
      await cargarTodo()
    } catch (error) {
      UI.notificar(error.message, 'error')
    }
  }
})

// Acciones de las tarjetas de candidatos
listaCandidatos.addEventListener('click', async (evento) => {
  const boton = evento.target.closest('button[data-accion]')
  if (!boton) return

  const id = Number(boton.dataset.id)
  const accion = boton.dataset.accion

  if (accion === 'editar-candidato') {
    editarCandidato(id)
    return
  }

  if (accion === 'eliminar-candidato') {
    const candidato = buscarCandidato(id)
    if (!candidato) return

    const confirmado = await UI.confirmar({
      titulo: '¿Eliminar el candidato?',
      mensaje: `Se eliminará a ${candidato.nombre} y todas sus propuestas.`,
      textoConfirmar: 'Sí, eliminar',
      peligro: true
    })

    if (!confirmado) return

    try {
      await UI.solicitar(`/candidatos/${id}`, { method: 'DELETE' })
      UI.notificar('Candidato eliminado correctamente')
      await cargarTodo()
    } catch (error) {
      UI.notificar(error.message, 'error')
    }
  }
})

// Acciones de las propuestas
listaPropuestas.addEventListener('click', async (evento) => {
  const boton = evento.target.closest('button[data-accion]')
  if (!boton) return

  const id = Number(boton.dataset.id)
  const accion = boton.dataset.accion

  if (accion === 'agregar-propuesta') {
    nuevaPropuesta(id)
    return
  }

  if (accion === 'editar-propuesta') {
    editarPropuesta(id)
    return
  }

  if (accion === 'eliminar-propuesta') {
    const datos = buscarPropuesta(id)
    if (!datos) return

    const confirmado = await UI.confirmar({
      titulo: '¿Eliminar la propuesta?',
      mensaje: 'La propuesta se quitará del candidato seleccionado.',
      textoConfirmar: 'Sí, eliminar',
      peligro: true
    })

    if (!confirmado) return

    try {
      await UI.solicitar(`/propuestas/${id}`, { method: 'DELETE' })
      UI.notificar('Propuesta eliminada correctamente')
      await cargarTodo()
    } catch (error) {
      UI.notificar(error.message, 'error')
    }
  }
})

// Botones para abrir los modales
botonNuevoProceso.addEventListener('click', nuevoProceso)
botonNuevoCandidato.addEventListener('click', nuevoCandidato)
botonNuevaPropuesta.addEventListener('click', () => nuevaPropuesta())

// Botones para cerrar los modales
document.getElementById('cancelar-proceso').addEventListener('click', () => {
  UI.cerrarModal('modal-proceso')
})
document.getElementById('cancelar-candidato').addEventListener('click', () => {
  UI.cerrarModal('modal-candidato')
})
document.getElementById('cancelar-propuesta').addEventListener('click', () => {
  UI.cerrarModal('modal-propuesta')
})

// Cierra un modal al hacer clic fuera de su contenido
document.querySelectorAll('.modal-overlay:not(#modal-confirmacion)').forEach((modal) => {
  modal.addEventListener('click', (evento) => {
    if (evento.target === modal) UI.cerrarModal(modal.id)
  })
})

// Cierra el último modal abierto al presionar Escape
document.addEventListener('keydown', (evento) => {
  if (evento.key !== 'Escape') return

  const abiertos = [...document.querySelectorAll('.modal-overlay.activo:not(#modal-confirmacion)')]
  if (abiertos.length) UI.cerrarModal(abiertos[abiertos.length - 1].id)
})

// Cambia el proceso seleccionado desde el filtro
filtroCandidatos.addEventListener('change', async () => {
  estadoPagina.procesoId = Number(filtroCandidatos.value) || null
  mostrarProcesos()
  await cargarDetalle()
})

// Inicia la página
cargarTodo()
