// Funciones de sesión compartidas por todas las páginas
async function getSession() {
  try {
    return await api.get('/auth/me', { redirectOn401: false })
  } catch (error) {
    return null
  }
}

// Devuelve el usuario o redirige si no hay sesión 
async function requireAuth({ adminOnly = false } = {}) {
  const user = await getSession()

  if (!user) {
    window.location.replace('/login.html')
    return null
  }

  if (adminOnly && user.nivel_acceso !== 'ADMIN') {
    window.location.replace('/index.html')
    return null
  }

  return user
}

async function loginUser(credentials) {
  return api.post('/auth/login', credentials, { redirectOn401: false })
}

async function logoutUser() {
  try {
    await api.post('/auth/logout', undefined, { redirectOn401: false })
  } finally {
    window.location.replace('/login.html')
  }
}

function userInitials(user) {
  const first = user && user.nombres ? user.nombres.charAt(0) : ''
  const last = user && user.apellidos ? user.apellidos.charAt(0) : ''
  return (first + last).toUpperCase() || 'U'
}

window.getSession = getSession
window.requireAuth = requireAuth
window.loginUser = loginUser
window.logoutUser = logoutUser
window.userInitials = userInitials
