# GRUPOJAVAL - Sistema de sufragio y resultados electorales

Aplicación web para administrar los procesos de elección de **GRUPOJAVAL**, registrar los votos de los trabajadores y consultar los resultados en tiempo real.

- **Backend:** Node.js + Express + Knex + MySQL
- **Frontend:** HTML5 + CSS3 + JavaScript (sin frameworks)
- **Base de datos:** migraciones y semillas con Knex
- **Estilos:** hoja de estilos propia (`public/css/home.css`)

## Funcionalidades

- **Inicio:** muestra los resultados del proceso seleccionado, la participación, la cantidad de candidatos y los votos registrados. Se actualiza automáticamente cada 20 segundos.
- **Trabajadores:** CRUD completo (listar, registrar, editar y eliminar) con búsqueda por DNI o nombre y filtro por tipo de contrato.
- **Equipos electorales:** CRUD de procesos, candidatos y propuestas. Cada proceso admite como máximo 5 candidatos, y cada candidato se registra con 3 propuestas iniciales (dato referencial).
- **Sufragio:** el trabajador ingresa su DNI, el sistema valida que exista y que no haya votado antes en ese proceso, permite seleccionar un candidato y pide confirmación antes de registrar el voto.
- **Resultados:** conteo por candidato, porcentaje y participación sobre el total de trabajadores registrados.

## Reglas implementadas

- Un proceso tiene fecha de creación, objetivo, periodo, fecha de elección, hora de inicio, hora de fin y estado (`PENDIENTE`, `ACTIVO` o `FINALIZADO`).
- Un proceso solo recibe votos cuando:
  - su estado es `ACTIVO`,
  - la fecha de elección es el día actual,
  - la hora actual está dentro del intervalo configurado.
- Un trabajador solo puede votar una vez por proceso. La base de datos también lo impide con una restricción única.
- No se puede eliminar un trabajador, proceso o candidato que ya tenga votos.
- Un proceso finalizado no admite nuevos candidatos.

## Puesta en marcha

### 1. Requisitos

- Node.js 18 o superior
- MySQL 8 o MariaDB 10.5 o superior

### 2. Crear la base de datos

```sql
CREATE DATABASE grupojaval
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 3. Configurar el archivo `.env`

El proyecto incluye un `.env` de desarrollo. También puedes copiar `.env.example` y ajustar los datos:

```env
PORT=3000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=grupojaval

JWT_SECRET=cambia_esta_clave_por_una_de_32_o_mas_caracteres
JWT_EXPIRES_IN=8h
```

### 4. Instalar dependencias

```bash
npm install
```

### 5. Ejecutar migraciones y semillas

```bash
npm run db:reset
```

Este comando revierte las migraciones, las vuelve a ejecutar y carga los datos de prueba.

### 6. Iniciar el servidor

```bash
npm run dev
```

Abrir <http://localhost:3000>.

## Datos de prueba

Las semillas crean:

- **3 procesos electorales:**
  - uno **FINALIZADO** (ayer),
  - uno **ACTIVO** (hoy, de 00:00 a 23:59),
  - uno **PENDIENTE** (mañana).
- **30 trabajadores** con datos personales y tipo de contrato.
- **9 candidatos** (3 por proceso).
- **27 propuestas** (3 por candidato).
- **22 votos** de ejemplo para que el inicio muestre resultados.

Las fechas de los procesos se calculan al ejecutar la semilla, por lo que el proceso activo siempre será el día en que se carguen los datos.

### DNIs para probar el sufragio

El proceso activo es el **comité de seguridad laboral**.

- Ya votaron en el proceso activo: `70000019`, `70000020`, `70000021` y `70000022`.
- Puedes votar con cualquier otro DNI, por ejemplo: `70000001`, `70000010` o `70000030`.

## Scripts

| Comando | Descripción |
| --- | --- |
| `npm start` | Inicia el servidor |
| `npm run dev` | Inicia el servidor con recarga automática |
| `npm run migrate` | Ejecuta las migraciones pendientes |
| `npm run migrate:rollback` | Revierte todas las migraciones |
| `npm run seed` | Ejecuta las semillas |
| `npm run db:reset` | Reinicia la base de datos completa |

## Estructura del proyecto

```text
public/
  home.html                 Resultados electorales
  trabajadores.html         CRUD de trabajadores
  equipos.html              Procesos, candidatos y propuestas
  sufragio.html             Identificación, voto y confirmación
  css/home.css              Estilos del sistema
  js/common.js              Utilidades compartidas
  js/home.js                Lógica de resultados
  js/trabajadores.js        Lógica del CRUD de trabajadores
  js/equipos.js             Lógica de procesos, candidatos y propuestas
  js/sufragio.js            Lógica de votación

src/
  app.js                    Configuración de Express y rutas de páginas
  server.js                 Arranque del servidor
  config/                   Conexión a la base de datos y variables
  controllers/              Controladores de la API
  services/                 Reglas de negocio y consultas
  routes/                   Rutas de la API
  middlewares/              Manejo de errores y límite de solicitudes
  db/migrations/            Tablas de la base de datos
  db/seeds/                 Datos de prueba
```

## API principal

| Método | Ruta | Descripción |
| --- | --- | --- |
| `GET` | `/api/personas` | Lista los trabajadores |
| `POST` | `/api/personas` | Registra un trabajador |
| `PUT` | `/api/personas/:id` | Actualiza un trabajador |
| `DELETE` | `/api/personas/:id` | Elimina un trabajador |
| `GET` | `/api/procesos` | Lista procesos con sus totales |
| `GET` | `/api/procesos/:id/completo` | Proceso con candidatos y propuestas |
| `GET` | `/api/procesos/:id/resultados` | Resultados y participación |
| `POST` | `/api/procesos` | Crea un proceso |
| `PUT` | `/api/procesos/:id` | Actualiza un proceso |
| `DELETE` | `/api/procesos/:id` | Elimina un proceso sin votos |
| `GET` | `/api/candidatos?proceso_id=1` | Lista candidatos |
| `POST` | `/api/candidatos` | Crea un candidato con 3 propuestas |
| `PUT` | `/api/candidatos/:id` | Actualiza un candidato |
| `DELETE` | `/api/candidatos/:id` | Elimina un candidato sin votos |
| `GET` | `/api/propuestas?proceso_id=1` | Lista propuestas |
| `POST` | `/api/propuestas` | Crea una propuesta |
| `PUT` | `/api/propuestas/:id` | Actualiza una propuesta |
| `DELETE` | `/api/propuestas/:id` | Elimina una propuesta |
| `GET` | `/api/eleccion` | Proceso disponible para votar |
| `POST` | `/api/eleccion/verificar` | Valida el DNI y si ya votó |
| `POST` | `/api/eleccion/votar` | Registra el voto |

## Notas

- Los comentarios del código indican de forma simple qué hace cada bloque de funciones.
- La aplicación no requiere autenticación porque el enunciado no la solicita; el panel se presenta como administración interna.
- Para reiniciar los datos de demostración en cualquier momento, ejecutar `npm run db:reset`.
