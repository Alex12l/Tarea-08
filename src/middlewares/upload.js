const fs = require('fs')
const path = require('path')
const multer = require('multer')

// Carpeta pública donde se guardan los archivos adjuntos
const uploadsDir = path.join(__dirname, '..', '..', 'public', 'uploads')
fs.mkdirSync(uploadsDir, { recursive: true })

const EXTENSIONES = ['.pdf', '.jpg', '.jpeg', '.png', '.doc', '.docx']

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase()
    const base = path
      .basename(file.originalname, extension)
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9_-]/g, '-')
      .slice(0, 40) || 'documento'

    cb(null, `${Date.now()}-${base}${extension}`)
  }
})

const upload = multer({
  storage,
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase()

    if (!EXTENSIONES.includes(extension)) {
      const error = new Error('Solo se permiten archivos PDF, Word o imágenes')
      error.status = 400
      return cb(error)
    }

    cb(null, true)
  }
})

module.exports = { upload, uploadsDir }
