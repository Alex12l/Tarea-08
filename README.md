# MAFESA - Gestión y seguimiento de contratos

Aplicación web para la gestión de contratos de **MAFESA / Techo Propio**.

- **Backend:** Node.js + Express + Knex + MySQL
- **Frontend:** HTML5 + CSS3 + JavaScript (sin frameworks)
- **Autenticación:** JWT en cookie httpOnly
- **Carga de archivos:** Multer (`public/uploads`)

## Funcionalidades

- Inicio de sesión, cierre de sesión y sesión persistente con JWT.
- Panel de inicio con indicadores, contratos recientes y expedientes que requieren atención.
- **Nuevo trámite** en 4 pasos: cliente, expediente, documentos y contrato.
  - Búsqueda de cliente por DNI para reutilizar sus datos.
  - Registro de un cliente nuevo cuando el DNI no existe.
  - Creación transaccional de cliente, personas, expediente, documentos, contrato e historial.
  - Carga de archivos durante el paso de documentos.
- **Seguimiento** de contratos con búsqueda por número, cliente, DNI o expediente y filtros por estado.
- **Detalle del contrato**:
  - Datos del cliente, expediente y contrato.
  - Avance documental obligatorio y estado de cada documento.
  - Aprobación, observación y carga de archivos por documento.
  - Observaciones del expediente: registrar y marcar como resueltas.
  - Historial cronológico de movimientos y cambios de estado.
  - Flujo de estados de un paso a la vez, con comentario de sustento.
  - Eliminación de contratos para administradores.
- **Reportes operativos**:
  - Filtros por periodo: este mes, últimos 30 días, año actual, todo el periodo o rango personalizado.
  - KPIs, distribución por estado, firmas por mes y pendientes de atención.
  - Exportación CSV y vista de impresión.
- **Usuarios** (solo administradores): listado, alta, edición, cambio de contraseña, nivel de acceso, estado y eliminación.

## Flujo de estados

Los contratos avanzan únicamente al siguiente estado, sin retrocesos:

```
PENDIENTE → EN_REVISION → FIRMADO → FINALIZADO
```

- Para pasar a `FIRMADO`, todos los documentos obligatorios deben estar `APROBADO`.
- Al llegar a `FINALIZADO`, el expediente se cierra y los documentos quedan bloqueados.
- Cada cambio genera un registro en `historial_contratos`.

## Usuarios de demostración

| Usuario | Contraseña | Nivel   |
| ------- | ---------- | ------- |
| `hugo`  | `hugo123*` | ADMIN   |
| `paco`  | `paco123?` | USUARIO |

Los usuarios de demostración y los contratos de ejemplo se crean con las semillas. El catálogo de documentos incluye cuatro obligatorios (DNI, declaración jurada BFH, título de propiedad y recibo de servicios) y un documento opcional (certificado de carga familiar).

## Puesta en marcha

1. Copiar `.env.example` a `.env` y completar los datos de MySQL y `JWT_SECRET` (32+ caracteres).

   ```env
   PORT=3000
   NODE_ENV=development
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=
   DB_NAME=mafesa_contratos
   JWT_SECRET=cambia-este-secreto-por-uno-de-32-o-mas-caracteres
   JWT_EXPIRES_IN=8h
   ```

2. Crear la base de datos en MySQL:

   ```sql
   CREATE DATABASE mafesa_contratos
     CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```

3. Instalar dependencias:

   ```bash
   npm install
   ```

4. Ejecutar migraciones y semillas:

   ```bash
   npm run db:reset
   ```

   `db:reset` elimina los datos operativos existentes y vuelve a cargar el catálogo, los usuarios y los contratos de ejemplo. Úsalo solo en desarrollo.

5. Iniciar el servidor:

   ```bash
   npm run dev
   ```

6. Abrir <http://localhost:3000>.

## Scripts

| Comando                 | Descripción                                                |
| ----------------------- | ---------------------------------------------------------- |
| `npm run dev`           | Servidor Express con recarga automática                    |
| `npm start`             | Servidor Express                                           |
| `npm run migrate`       | Ejecuta las migraciones pendientes                         |
| `npm run migrate:rollback` | Revierte todas las migraciones                         |
| `npm run seed`          | Ejecuta las semillas (reinicia los datos operativos)       |
| `npm run db:reset`      | Rollback + migraciones + semillas                          |

## Estructura del proyecto

```
public/                     Frontend (HTML, CSS y JS)
  login.html                Inicio de sesión
  index.html                Panel de inicio
  tramites.html             Nuevo trámite en 4 pasos
  seguimiento.html          Listado, búsqueda y edición de contratos
  detalle.html              Detalle del contrato, documentos e historial
  reportes.html             Reportes operativos y exportación CSV
  usuarios.html             Administración de usuarios
  buscador.html             Redirección al módulo de seguimiento
  css/styles.css            Diseño responsive e impresión
  js/                       Lógica de cada página y utilidades compartidas
  uploads/                  Archivos adjuntos (solo se versiona el PDF de demostración)

src/                        Backend Express
  app.js                    Configuración, CSP, estáticos y rutas amigables
  server.js                 Arranque del servidor
  config/db.js              Conexión Knex/MySQL
  controllers/              Auth, clientes, contratos, documentos, observaciones, reportes, usuarios
  services/                 Reglas de negocio y consultas de indicadores
  routes/                   Rutas de la API
  middlewares/              Autenticación, permisos, errores, rate limit y upload
  db/migrations/            Esquema de la base de datos
  db/seeds/                 Catálogo, usuarios, personas y datos de ejemplo
```

## API principal

Todas las rutas, excepto el login, requieren la cookie de sesión.

| Método | Ruta | Descripción |
| ------ | ---- | ----------- |
| `POST` | `/api/auth/login` | Iniciar sesión |
| `POST` | `/api/auth/logout` | Cerrar sesión |
| `GET` | `/api/auth/me` | Usuario autenticado |
| `GET` | `/api/dashboard` | Indicadores del panel |
| `GET` | `/api/clientes/dni/:dni` | Buscar cliente por DNI |
| `GET` | `/api/contratos` | Listar y filtrar contratos |
| `GET` | `/api/contratos/:id` | Detalle del contrato |
| `POST` | `/api/contratos` | Registrar un trámite completo |
| `PUT` | `/api/contratos/:id` | Editar datos del cliente y del contrato |
| `PUT` | `/api/contratos/:id/estado` | Avanzar el estado del contrato |
| `PUT` | `/api/contratos/:id/documentos/:idtipodocumento` | Actualizar el estado de un documento |
| `POST` | `/api/contratos/:id/documentos/:idtipodocumento/archivo` | Subir un archivo (`archivo`) |
| `POST` | `/api/contratos/:id/observaciones` | Registrar una observación |
| `PUT` | `/api/contratos/:id/observaciones/:idobservacion` | Marcar una observación como resuelta |
| `DELETE` | `/api/contratos/:id` | Eliminar un contrato (solo ADMIN) |
| `GET` | `/api/reportes?desde=AAAA-MM-DD&hasta=AAAA-MM-DD` | Reporte operativo |
| `GET` | `/api/catalogos/documentos` | Catálogo de documentos |
| `GET/POST/PUT/DELETE` | `/api/usuarios` | Administración de usuarios (solo ADMIN) |

## Adjuntos

- Formatos permitidos: `.pdf`, `.jpg`, `.jpeg`, `.png`, `.doc`, `.docx`.
- Tamaño máximo: 8 MB por archivo.
- Los archivos se guardan en `public/uploads` y se sirven desde `/uploads/...`.
- La carpeta está ignorada por Git, salvo `demo-documento.pdf`, usado por los expedientes de ejemplo.

## Seguridad

- Contraseñas con bcrypt.
- JWT en cookie httpOnly y SameSite.
- Helmet con Content Security Policy: no se permiten scripts, estilos ni manejadores inline.
- Rate limit en login y en la API.
- Rutas de administración protegidas por nivel de acceso.
- Un usuario no puede eliminar ni desactivar su propia cuenta, quitarse el nivel de administrador ni eliminar al último administrador activo.
