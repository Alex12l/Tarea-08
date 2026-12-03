// Utilidades de interfaz compartidas
const LABELS = {
  PENDIENTE: 'Pendiente',
  EN_REVISION: 'En revisión',
  FIRMADO: 'Firmado',
  FINALIZADO: 'Finalizado',
  COMPRAVENTA: 'Compraventa',
  CONSTRUCCION: 'Construcción',
  ADMIN: 'Administrador',
  USUARIO: 'Usuario',
  ACTIVO: 'Activo',
  INACTIVO: 'Inactivo',
  APROBADO: 'Aprobado',
  OBSERVADO: 'Observado',
  RESUELTA: 'Resuelta'
}

const MESES_CORTOS = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic'
]

function formatDate(value) {
  if (!value) return '—'
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(value))
  if (!match) return String(value)
  return `${match[3]} ${MESES_CORTOS[Number(match[2]) - 1] || match[2]} ${match[1]}`
}

function formatDateTime(value) {
  if (!value) return '—'
  const text = String(value)
  const date = formatDate(text)
  const match = /[T ](\d{2}):(\d{2})/.exec(text)
  return match ? `${date}, ${match[1]}:${match[2]}` : date
}

function formatNumber(value) {
  return new Intl.NumberFormat('es-PE').format(Number(value) || 0)
}

function percent(part, total) {
  return total ? Math.round((Number(part) / Number(total)) * 100) : 0
}

function todayISO() {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

function fullName(person) {
  if (!person) return '—'
  return `${person.nombres || ''} ${person.apellidos || ''}`.trim() || '—'
}


function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => {
    const entities = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }
    return entities[character]
  })
}

function badgeHTML(value) {
  const key = String(value ?? '').toUpperCase()
  return `<span class="badge badge-${escapeHTML(key.toLowerCase())}">${escapeHTML(
    LABELS[key] || value || ''
  )}</span>`
}

function documentBadgeHTML(value) {
  const key = String(value ?? 'PENDIENTE').toUpperCase()
  return `<span class="badge badge-doc-${escapeHTML(key.toLowerCase())}">${escapeHTML(
    LABELS[key] || value || 'Pendiente'
  )}</span>`
}

function viewButtonHTML(id) {
  return `<a class="icon-btn-sm" href="detalle.html?id=${encodeURIComponent(id)}" title="Ver detalle" aria-label="Ver detalle">${ICONS.eye}</a>`
}


function setText(id, value) {
  const element = document.getElementById(id)
  if (element) element.textContent = value ?? ''
}

function setValue(id, value) {
  const element = document.getElementById(id)
  if (element) element.value = value ?? ''
}

// Botones de editar/eliminar para las tablas
function actionButtons(id, { canDelete = true } = {}) {
  return `
    <div class="row-actions">
      <button type="button" class="icon-btn-sm" data-edit="${id}" title="Editar" aria-label="Editar">
        ${ICONS.pencil}
      </button>
      ${
        canDelete
          ? `<button type="button" class="icon-btn-sm danger" data-delete="${id}" title="Eliminar" aria-label="Eliminar">
        ${ICONS.trash}
      </button>`
          : ''
      }
    </div>`
}

function emptyRow(colspan, text) {
  return `<tr><td colspan="${colspan}" class="empty-cell">${escapeHTML(text)}</td></tr>`
}

function showPageError(message) {
  const box = document.getElementById('pageError')
  const text = document.getElementById('pageErrorText')

  if (!box || !text) {
    window.alert(message)
    return
  }

  text.textContent = message
  box.hidden = false
}

function hidePageError() {
  const box = document.getElementById('pageError')
  if (box) box.hidden = true
}

function showSuccess(message) {
  const box = document.getElementById('successBox')
  const text = document.getElementById('successText')
  if (!box || !text) return

  text.textContent = message
  box.hidden = false

  window.clearTimeout(window.__successTimer)
  window.__successTimer = window.setTimeout(() => {
    box.hidden = true
  }, 5000)
}

function hideSuccess() {
  const box = document.getElementById('successBox')
  if (box) box.hidden = true
}

function showFormError(formErrorId, message) {
  const box = document.getElementById(formErrorId)
  if (!box) return

  const text = box.querySelector('span')
  if (text) text.textContent = message
  else box.textContent = message

  box.hidden = false
}

function hideFormError(formErrorId) {
  const box = document.getElementById(formErrorId)
  if (box) box.hidden = true
}

function openModal(modalId) {
  const modal = document.getElementById(modalId)
  if (!modal) return

  modal.hidden = false
  document.body.style.overflow = 'hidden'

  const firstField = modal.querySelector('input, select, textarea')
  if (firstField) window.setTimeout(() => firstField.focus(), 40)
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId)
  if (!modal) return

  modal.hidden = true
  document.body.style.overflow = ''

  const form = modal.querySelector('form')
  if (form) form.reset()

  const error = modal.querySelector('.alert-error')
  if (error) error.hidden = true
}

// Cierra el modal al hacer clic fuera o presionar Escape
function setupModal(modalId, onClose) {
  const modal = document.getElementById(modalId)
  if (!modal) return

  modal.addEventListener('mousedown', (event) => {
    if (event.target === modal) onClose()
  })

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !modal.hidden) onClose()
  })
}

window.LABELS = LABELS
window.escapeHTML = escapeHTML
window.badgeHTML = badgeHTML
window.documentBadgeHTML = documentBadgeHTML
window.viewButtonHTML = viewButtonHTML
window.formatDate = formatDate
window.formatDateTime = formatDateTime
window.formatNumber = formatNumber
window.percent = percent
window.todayISO = todayISO
window.fullName = fullName
window.setText = setText
window.setValue = setValue
window.actionButtons = actionButtons
window.emptyRow = emptyRow
window.showPageError = showPageError
window.hidePageError = hidePageError
window.showSuccess = showSuccess
window.hideSuccess = hideSuccess
window.showFormError = showFormError
window.hideFormError = hideFormError
window.openModal = openModal
window.closeModal = closeModal
window.setupModal = setupModal
