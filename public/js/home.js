// Página de inicio: carga procesos y muestra los resultados
const selectorProceso = document.getElementById('select-proceso')
const contenedorResultados = document.getElementById('resultados-candidatos')
const mensajeSinVotos = document.getElementById('mensaje-sin-votos')

let procesos = []
let procesoSeleccionado = null
let temporizador = null

// Actualiza el recuadro con los datos del proceso
const mostrarProceso = (resultado) => {
  const proceso = resultado.proceso
  const estado = UI.estado(proceso.estado, proceso.habilitado)

  document.getElementById('proceso-objetivo').textContent = proceso.objetivo
  document.getElementById('proceso-periodo').textContent = proceso.periodo
  document.getElementById('proceso-fecha').textContent = UI.fechaLarga(proceso.fecha_eleccion)
  document.getElementById('proceso-horario').textContent =
    `${UI.hora(proceso.hora_inicio)} a ${UI.hora(proceso.hora_fin)}`
  document.getElementById('proceso-creado').textContent = UI.fecha(proceso.fecha_creacion)

  const badge = document.getElementById('proceso-estado')
  badge.className = `status-badge ${estado.clase}`
  badge.innerHTML = `<span></span>${UI.escapar(estado.texto)}`

  document.getElementById('total-candidatos').textContent = resultado.candidatos.length
  document.getElementById('total-votos').textContent = resultado.total_votos
  document.getElementById('participacion').textContent =
    `Participación: ${resultado.participacion}%`
}

// Dibuja las tarjetas de resultados
const mostrarResultados = (resultado) => {
  const candidatos = resultado.candidatos || []

  contenedorResultados.innerHTML = candidatos.map((candidato, indice) => `
    <article class="candidate-card">
      <div class="candidate-info">
        <span class="candidate-number">CANDIDATO ${String(indice + 1).padStart(2, '0')}</span>
        <h3>${UI.escapar(candidato.nombre)}</h3>
        <p class="slogan">"${UI.escapar(candidato.slogan)}"</p>
        <div class="votes-count">
          <strong>${candidato.votos}</strong>
          <span>votos obtenidos</span>
        </div>
      </div>

      <div class="percentage-container">
        <div class="percentage">${Number(candidato.porcentaje).toFixed(2)}<small>%</small></div>
        <div class="progress-circle" data-porcentaje="${candidato.porcentaje}">
          <div class="circle-inner">
            <span>${UI.escapar(UI.iniciales(candidato.nombre))}</span>
          </div>
        </div>
      </div>
    </article>
  `).join('')

  // Aplica el avance del círculo sin usar estilos en línea del HTML
  contenedorResultados.querySelectorAll('.progress-circle').forEach((circulo) => {
    const porcentaje = Number(circulo.dataset.porcentaje) || 0
    const grados = Math.round((porcentaje / 100) * 360)
    circulo.style.background =
      `conic-gradient(var(--primary) ${grados}deg, #e8edf2 ${grados}deg 360deg)`
  })

  mensajeSinVotos.hidden = resultado.total_votos > 0
}

// Carga los resultados del proceso seleccionado
const cargarResultados = async (id) => {
  if (!id) return

  try {
    const resultado = await UI.solicitar(`/procesos/${id}/resultados`)
    mostrarProceso(resultado)
    mostrarResultados(resultado)
  } catch (error) {
    UI.notificar(error.message, 'error')
  }
}

// Llena el selector con los procesos existentes
const llenarSelector = () => {
  selectorProceso.innerHTML = procesos.map((proceso) => `
    <option value="${proceso.id}">${UI.escapar(proceso.objetivo)} (${UI.escapar(proceso.periodo)})</option>
  `).join('')

  if (!procesos.length) {
    selectorProceso.innerHTML = '<option value="">Sin procesos</option>'
  }
}

// Carga la información inicial de la página
const cargarPagina = async () => {
  try {
    const [listaProcesos, personas] = await Promise.all([
      UI.solicitar('/procesos'),
      UI.solicitar('/personas')
    ])

    procesos = listaProcesos
    document.getElementById('total-trabajadores').textContent = personas.length

    llenarSelector()

    const activo = procesos.find((proceso) => proceso.habilitado)
    const seleccionado = procesoSeleccionado || activo?.id || procesos[0]?.id || null

    procesoSeleccionado = seleccionado
    selectorProceso.value = seleccionado || ''

    if (seleccionado) {
      await cargarResultados(seleccionado)
    }
  } catch (error) {
    UI.notificar(error.message, 'error')
  }
}

// Cambia de proceso al usar el selector
selectorProceso.addEventListener('change', async () => {
  procesoSeleccionado = Number(selectorProceso.value) || null
  await cargarResultados(procesoSeleccionado)
})

// Actualiza los resultados cada 20 segundos
temporizador = setInterval(() => {
  if (procesoSeleccionado && !document.hidden) {
    cargarResultados(procesoSeleccionado)
  }
}, 20000)

window.addEventListener('beforeunload', () => clearInterval(temporizador))

cargarPagina()
