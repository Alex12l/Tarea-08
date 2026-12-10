require("dotenv").config()

// Modulos de aplicacion
const path = require('path') // Gestion de rutas
const express = require('express') // Framework Backend
const helmet = require('helmet') // Seguridad (cabeceras HTTP)
const cookieParser = require('cookie-parser') // Lectura de cookies

// Gestion de rutas
const routes = require('./routes')

// Otras configuraciones
const { apiLimiter } = require('./middlewares/rateLimit')
const { notFound, errorHandler } = require('./middlewares/errorHandler')

const app = express()
const isProd = process.env.NODE_ENV === 'production'

// Proxy = mascaras de navegacion (Nginx)
if (process.env.TRUST_PROXY) app.set('trust proxy', Number(process.env.TRUST_PROXY))

// Configuracion de seguridad
app.use(helmet({
  contentSecurityPolicy: {
    useDefaults: true,
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      // Permite la hoja de estilos y las fuentes de Google usadas por el diseno
      styleSrc: ["'self'", 'https://fonts.googleapis.com'],
      imgSrc: ["'self'", 'data:'],
      fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
      connectSrc: ["'self'"],
      objectSrc: ["'none'"],
      baseUri: ["'self'"],
      formAction: ["'self'"],
      upgradeInsecureRequests: isProd ? [] : null
    }
  }
}))

// Configuracion de Express
app.use(express.json({ limit: '10kb' }))
app.use(cookieParser())

// Archivos del frontend (HTML, CSS y JavaScript)
app.use(express.static(path.join(__dirname, '..', 'public')))

// API
app.use('/api', apiLimiter, routes)

// Rutas amigables para las paginas del frontend
const pages = {
  '/': 'home.html',
  '/home': 'home.html',
  '/trabajadores': 'trabajadores.html',
  '/equipos': 'equipos.html',
  '/sufragio': 'sufragio.html'
}

Object.entries(pages).forEach(([route, file]) => {
  app.get(route, (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', file))
  })
})

// Rutas de API inexistentes
app.use('/api', notFound)
app.use(errorHandler)

module.exports = app
