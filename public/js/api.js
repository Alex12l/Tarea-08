// Cliente HTTP para comunicarse con la API de Express
const API_BASE = '/api'

class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

async function apiRequest(path, { method = 'GET', body, redirectOn401 = true } = {}) {
  let response

  try {
    response = await fetch(API_BASE + path, {
      method,
      credentials: 'include',
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined
    })
  } catch (error) {
    throw new ApiError(
      'No se pudo conectar con el servidor. Verifica que el backend esté encendido.',
      0
    )
  }

  return handleResponse(response, redirectOn401)
}

// Envío de archivos (FormData): el navegador define el Content-Type
async function apiUpload(path, formData, { redirectOn401 = true } = {}) {
  let response

  try {
    response = await fetch(API_BASE + path, {
      method: 'POST',
      credentials: 'include',
      body: formData
    })
  } catch (error) {
    throw new ApiError(
      'No se pudo conectar con el servidor. Verifica que el backend esté encendido.',
      0
    )
  }

  return handleResponse(response, redirectOn401)
}

async function handleResponse(response, redirectOn401) {
  const data = await response.json().catch(() => ({}))

  if (response.status === 401 && redirectOn401) {
    window.location.replace('/login.html')
    throw new ApiError(data.message || 'Sesión expirada', 401)
  }

  if (!response.ok) {
    throw new ApiError(data.message || 'Ocurrió un error en la solicitud', response.status)
  }

  return data
}

const api = {
  get: (path, options) => apiRequest(path, options),
  post: (path, body, options) => apiRequest(path, { ...options, method: 'POST', body }),
  put: (path, body, options) => apiRequest(path, { ...options, method: 'PUT', body }),
  delete: (path, options) => apiRequest(path, { ...options, method: 'DELETE' }),
  upload: (path, formData, options) => apiUpload(path, formData, options)
}

window.ApiError = ApiError
window.api = api
