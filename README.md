# 🎫 Sistema de Gestión de Tickets — Backend API

Backend REST API para el sistema de gestión de tickets de asistencia técnica, construido con **Node.js + Express + MongoDB** siguiendo el patrón de arquitectura **MVC**.

---

## 🏗️ Arquitectura MVC

```
src/
├── config/
│   ├── database.js        # Conexión a MongoDB
│   └── seed.js            # Datos iniciales de prueba
├── controllers/           # Lógica de negocio (Controller)
│   ├── auth.controller.js
│   ├── tecnico.controller.js
│   ├── cliente.controller.js
│   └── ticket.controller.js
├── middlewares/
│   ├── auth.middleware.js # Verificación JWT
│   └── error.middleware.js# Manejo global de errores
├── models/                # Esquemas de MongoDB (Model)
│   ├── Usuario.js
│   ├── Tecnico.js
│   ├── Cliente.js
│   └── Ticket.js
├── routes/                # Definición de endpoints (View/Router)
│   ├── auth.routes.js
│   ├── tecnico.routes.js
│   ├── cliente.routes.js
│   └── ticket.routes.js
└── app.js                 # Punto de entrada
```

---

## 🗃️ Modelo de Base de Datos

### Relaciones
- **Ticket → Cliente**: Muchos a uno (un ticket pertenece a un cliente)
- **Ticket → Técnicos**: Muchos a muchos (un ticket puede tener varios técnicos; un técnico puede tener varios tickets)
- Un cliente puede tener **múltiples tickets** cada uno con **distintos técnicos**

```
Usuario           Tecnico          Cliente
────────          ───────          ───────
_id               _id              _id
nombre            nombre           nombre
email             especialidad     contacto
clave (hash)      email            email
rol               telefono         telefono
activo            activo           direccion
                                   activo
              ┌──────────┐
              │  Ticket  │
              ├──────────┤
              │ titulo   │
              │ descripcion│
              │ estado   │──── pendiente | en_proceso | resuelto | cerrado
              │ prioridad│──── baja | media | alta | critica
              │ cliente  │──→ Cliente._id
              │ tecnicos │──→ [Tecnico._id, ...]  (array)
              │ creadoPor│──→ Usuario._id
              │ notas    │
              └──────────┘
```

---

## ⚙️ Instalación y Configuración

### 1. Requisitos previos
- Node.js v18+
- MongoDB (local o MongoDB Atlas)

### 2. Clonar e instalar dependencias
```bash
git clone <url-del-repositorio>
cd ticket-system
npm install
```

### 3. Configurar variables de entorno
```bash
cp .env.example .env
```
Editar `.env`:
```env
PORT=3000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/ticket_system
JWT_SECRET=tu_clave_secreta_muy_segura
JWT_EXPIRES_IN=8h
```

### 4. Cargar datos de prueba
```bash
npm run seed
```
Esto crea:
- 👤 **Admin**: `admin@sistema.com` / `admin123`
- 2 técnicos de ejemplo
- 2 clientes de ejemplo

### 5. Iniciar el servidor
```bash
# Producción
npm start

# Desarrollo (con hot-reload)
npm run dev
```

---

## 📡 Endpoints de la API

Base URL: `http://localhost:3000/api`

### 🔐 Autenticación (`/api/auth`)

| Método | Endpoint | Descripción | Auth |
|--------|----------|-------------|------|
| POST | `/auth/login` | Inicio de sesión | ❌ |
| GET | `/auth/perfil` | Perfil del usuario actual | ✅ |
| POST | `/auth/registrar` | Registrar nuevo usuario | ✅ Admin |

#### POST `/auth/login`
**Body:**
```json
{
  "email": "admin@sistema.com",
  "clave": "admin123"
}
```
**Respuesta exitosa (200):**
```json
{
  "success": true,
  "message": "Bienvenido, Administrador",
  "token": "eyJhbGc...",
  "usuario": {
    "id": "...",
    "nombre": "Administrador",
    "email": "admin@sistema.com",
    "rol": "admin"
  }
}
```
**Error de credenciales (401):**
```json
{
  "success": false,
  "message": "Usuario o contraseña incorrectos."
}
```

---

### 👷 Técnicos (`/api/tecnicos`) — Requiere JWT

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/tecnicos` | Listar todos (con paginación y filtros) |
| GET | `/tecnicos/:id` | Obtener técnico por ID |
| POST | `/tecnicos` | Crear técnico |
| PUT | `/tecnicos/:id` | Actualizar técnico |
| DELETE | `/tecnicos/:id` | Desactivar técnico (soft delete) |

**Query params GET `/tecnicos`:**
- `buscar` — búsqueda por nombre, especialidad o email
- `activo` — `true` o `false`
- `pagina` — número de página (default: 1)
- `limite` — registros por página (default: 10)

**Body POST/PUT:**
```json
{
  "nombre": "Carlos Mendoza",
  "especialidad": "Redes y Conectividad",
  "email": "carlos@tecnico.com",
  "telefono": "0991234567"
}
```

---

### 🏢 Clientes (`/api/clientes`) — Requiere JWT

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/clientes` | Listar todos (con paginación y filtros) |
| GET | `/clientes/:id` | Obtener cliente por ID |
| POST | `/clientes` | Crear cliente |
| PUT | `/clientes/:id` | Actualizar cliente |
| DELETE | `/clientes/:id` | Desactivar cliente (soft delete) |

**Body POST/PUT:**
```json
{
  "nombre": "Empresa ABC S.A.",
  "contacto": "Juan Pérez",
  "email": "juan@empresaabc.com",
  "telefono": "022345678",
  "direccion": "Av. Principal 123, Quito"
}
```

---

### 🎫 Tickets (`/api/tickets`) — Requiere JWT

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/tickets` | Listar todos (con paginación y filtros) |
| GET | `/tickets/estadisticas` | Estadísticas por estado y prioridad |
| GET | `/tickets/:id` | Obtener ticket por ID |
| POST | `/tickets` | Crear ticket |
| PUT | `/tickets/:id` | Actualizar ticket |
| DELETE | `/tickets/:id` | Eliminar ticket (solo resueltos/cerrados) |

**Query params GET `/tickets`:**
- `estado` — `pendiente` | `en_proceso` | `resuelto` | `cerrado`
- `prioridad` — `baja` | `media` | `alta` | `critica`
- `cliente` — ID del cliente
- `tecnico` — ID del técnico
- `buscar` — búsqueda en título y descripción
- `pagina`, `limite`

**Body POST:**
```json
{
  "titulo": "Falla en servidor principal",
  "descripcion": "El servidor no responde desde las 09:00 AM.",
  "prioridad": "critica",
  "cliente": "64f1a2b3c4d5e6f7a8b9c0d1",
  "tecnicos": ["64f1a2b3c4d5e6f7a8b9c0d2", "64f1a2b3c4d5e6f7a8b9c0d3"],
  "notas": "Revisar logs del sistema"
}
```

---

## 🔑 Autenticación JWT

Incluir el token en el header de cada petición protegida:
```
Authorization: Bearer <token>
```

El token expira en **8 horas** (configurable en `.env`).

---

## 🛡️ Reglas de Negocio

- Los passwords se almacenan con **bcrypt** (salt 10)
- **Soft delete** en técnicos y clientes (campo `activo: false`)
- No se puede desactivar un técnico/cliente con tickets **pendientes o en proceso**
- No se puede eliminar un ticket **pendiente o en proceso**
- La fecha de cierre se asigna automáticamente al cambiar estado a `resuelto` o `cerrado`
- Un ticket puede tener **múltiples técnicos** asignados (relación array de referencias)

---

## 🚀 Despliegue en Producción

### Variables de entorno requeridas:
```env
NODE_ENV=production
PORT=3000
MONGO_URI=mongodb+srv://usuario:clave@cluster.mongodb.net/ticket_system
JWT_SECRET=clave_muy_larga_y_segura_minimo_32_caracteres
JWT_EXPIRES_IN=8h
CORS_ORIGIN=https://tu-frontend.com
```

### Opciones de despliegue recomendadas:
- **Backend**: Railway, Render, Heroku, DigitalOcean
- **Base de datos**: MongoDB Atlas (gratuito hasta 512MB)

---

## 📊 Health Check

```
GET /api/health
```
```json
{
  "success": true,
  "message": "API de Sistema de Tickets funcionando correctamente.",
  "version": "1.0.0",
  "timestamp": "2026-02-23T12:00:00.000Z"
}
```
