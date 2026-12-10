// Página de sufragio: verifica el DNI y registra el voto
const formDni = document.getElementById('form-dni')
const inputDni = document.getElementById('dni-votante')
const botonVerificar = document.getElementById('btn-verificar')

const panelCandidatos = document.getElementById('panel-candidatos')
const listaCandidatosVotar = document.getElementById('lista-candidatos-votar')
const confirmacionVoto = document.getElementById('confirmacion-voto')
const botonVotar = document.getElementById('btn-votar')
const panelExito = document.getElementById('panel-exito')

let eleccion = null
let votante = null
let candidatoSeleccionado = null

// Muestra la información del proceso electoral
const mostrarProceso = (proceso) => {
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
  badge.title = proceso.motivo || ''

  const aviso = document.getElementById('aviso-proceso')
  const texto = document.getElementById('aviso-texto')

  aviso.classList.toggle('ok-box', Boolean(proceso.habilitado))
  aviso.classList.toggle('warning-box', !proceso.habilitado)

  if (proceso.habilitado) {
    texto.textContent = 'El proceso está habilitado. Ingresa tu DNI para comenzar.'
  } else {
    texto.textContent = proceso.motivo || 'La votación no está habilitada en este momento.'
  }

  const hayCandidatos = (proceso.candidatos || []).length > 0

  botonVerificar.disabled = !proceso.habilitado || !hayCandidatos
  inputDni.disabled = !proceso.habilitado || !hayCandidatos

  if (proceso.habilitado && !hayCandidatos) {
    texto.textContent = 'El proceso no tiene candidatos registrados.'
  }
}

// Dibuja las tarjetas de los candidatos
const mostrarCandidatos = (candidatos) => {
  listaCandidatosVotar.innerHTML = candidatos.map((candidato, indice) => `
    <label class="voting-card" data-id="${candidato.id}">
      <div class="candidate-avatar">${UI.escapar(UI.iniciales(candidato.nombre))}</div>

      <div class="voting-card-info">
        <span class="candidate-number">CANDIDATO ${String(indice + 1).padStart(2, '0')}</span>
        <h3>${UI.escapar(candidato.nombre)}</h3>
        <p>${UI.escapar(candidato.slogan)}</p>

        ${(candidato.propuestas || []).length ? `
          <ul class="voting-proposals">
            ${candidato.propuestas.map((propuesta) => `
              <li>${UI.escapar(propuesta.descripcion)}</li>
            `).join('')}
          </ul>
        ` : ''}
      </div>

      <input type="radio" name="candidato" value="${candidato.id}" />
    </label>
  `).join('')
}

// Muestra los datos del trabajador verificado
const mostrarVotante = (persona) => {
  document.getElementById('identidad-texto').textContent =
    `${persona.nombres} ${persona.apellidos} — DNI ${persona.dni}`

  document.getElementById('identidad-info').hidden = false
}

// Carga el proceso electoral disponible
const cargarEleccion = async () => {
  try {
    eleccion = await UI.solicitar('/eleccion')
    mostrarProceso(eleccion)
  } catch (error) {
    UI.notificar(error.message, 'error')

    document.getElementById('proceso-objetivo').textContent = 'Sin proceso electoral'
    document.getElementById('aviso-texto').textContent = error.message
    botonVerificar.disabled = true
    inputDni.disabled = true
  }
}

// Envía el DNI para verificarlo
formDni.addEventListener('submit', async (evento) => {
  evento.preventDefault()

  if (!eleccion || !eleccion.habilitado) {
    UI.notificar('La votación no está habilitada', 'error')
    return
  }

  const dni = inputDni.value.trim()

  if (!/^\d{8}$/.test(dni)) {
    UI.notificar('El DNI debe tener exactamente 8 dígitos', 'error')
    return
  }

  const textoOriginal = botonVerificar.textContent
  botonVerificar.disabled = true
  botonVerificar.textContent = 'Verificando...'

  try {
    const respuesta = await UI.solicitar('/eleccion/verificar', {
      method: 'POST',
      body: { dni }
    })

    votante = respuesta.persona
    eleccion = respuesta.proceso
    candidatoSeleccionado = null

    mostrarVotante(votante)
    mostrarCandidatos(respuesta.candidatos || [])

    panelCandidatos.hidden = false
    confirmacionVoto.hidden = true
    botonVotar.disabled = true

    inputDni.disabled = true
    botonVerificar.textContent = 'DNI verificado'

    UI.notificar(`Bienvenido(a), ${votante.nombres} ${votante.apellidos}`)
    panelCandidatos.scrollIntoView({ behavior: 'smooth' })
  } catch (error) {
    UI.notificar(error.message, 'error')
    botonVerificar.disabled = false
    botonVerificar.textContent = textoOriginal
  }
})

// Marca el candidato seleccionado
listaCandidatosVotar.addEventListener('change', (evento) => {
  const radio = evento.target.closest('input[name="candidato"]')
  if (!radio) return

  candidatoSeleccionado = Number(radio.value)

  listaCandidatosVotar.querySelectorAll('.voting-card').forEach((tarjeta) => {
    tarjeta.classList.toggle(
      'seleccionado',
      Number(tarjeta.dataset.id) === candidatoSeleccionado
    )
  })

  confirmacionVoto.hidden = false
  botonVotar.disabled = false
})

// Confirma y registra el voto
botonVotar.addEventListener('click', async () => {
  if (!candidatoSeleccionado || !votante || !eleccion) return

  const candidato = (eleccion.candidatos || []).find(
    (item) => Number(item.id) === Number(candidatoSeleccionado)
  )

  if (!candidato) {
    UI.notificar('Selecciona un candidato válido', 'error')
    return
  }

  const confirmado = await UI.confirmar({
    titulo: '¿Estás seguro de tu voto?',
    mensaje: `Vas a votar por ${candidato.nombre} ("${candidato.slogan}"). Después de confirmar, tu voto no podrá modificarse.`,
    textoConfirmar: 'Sí, confirmar voto'
  })

  if (!confirmado) return

  botonVotar.disabled = true
  botonVotar.textContent = 'Registrando...'

  try {
    const respuesta = await UI.solicitar('/eleccion/votar', {
      method: 'POST',
      body: {
        dni: votante.dni,
        candidato_id: candidato.id,
        proceso_id: eleccion.id
      }
    })

    panelCandidatos.hidden = true
    formDni.hidden = true

    document.getElementById('exito-texto').textContent =
      `Tu voto por ${respuesta.candidato.nombre} fue registrado correctamente.`

    panelExito.hidden = false
    UI.notificar('Voto registrado correctamente')
    panelExito.scrollIntoView({ behavior: 'smooth' })
  } catch (error) {
    UI.notificar(error.message, 'error')
    botonVotar.disabled = false
    botonVotar.textContent = 'Confirmar voto'
  }
})

// Solo permite escribir números en el DNI
inputDni.addEventListener('input', () => {
  inputDni.value = inputDni.value.replace(/\D/g, '').slice(0, 8)
})

cargarEleccion()
