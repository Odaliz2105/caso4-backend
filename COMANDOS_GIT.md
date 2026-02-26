# 📦 Comandos Git - Backend

## 🚀 Preparar y Subir a GitHub

### 1. **Inicializar repositorio**
```bash
cd Backend
git init
```

### 2. **Configurar .gitignore** (ya actualizado)
✅ Archivos que se IGNORARÁN:
- `node_modules/` - Dependencias
- `.env` - Variables de entorno (¡seguridad!)
- `.env.local` - Variables locales
- `.env.production` - Variables producción
- `*.log` - Logs
- `dist/` - Builds
- `.DS_Store` - Archivos macOS
- `.vscode/` - Configuración VS Code

### 3. **Archivos que SÍ se suben:**
✅ **Código fuente:**
- `src/` - Todo el código
- `package.json` - Dependencias
- `README.md` - Documentación
- `.env.example` - Plantilla de variables
- `Postman_Collection.json` - Tests API
- `INSTRUCCIONES_POSTMAN.md` - Guía
- `CONFIGURACION_MONGODB.md` - Configuración
- `GUIA_DESPLIEGUE.md` - Guía despliegue

### 4. **Comandos para subir:**
```bash
# Agregar archivos
git add .

# Ver qué se agregará
git status

# Primer commit
git commit -m "🚀 Backend completo - Sistema de Tickets

✅ Features:
- Autenticación JWT
- CRUD Técnicos
- CRUD Clientes  
- CRUD Tickets
- MongoDB Atlas listo
- Postman collection
- Guías de configuración

🔧 Tecnologías:
- Node.js + Express
- MongoDB + Mongoose
- JWT + bcrypt
- Validaciones completas"

# Conectar a GitHub (primera vez)
git branch -M main
git remote add origin https://github.com/TU_USUARIO/ticket-system-backend.git

# Subir
git push -u origin main
```

### 5. **Para futuros cambios:**
```bash
git add .
git commit -m "Descripción del cambio"
git push
```

---

## 🔐 **Seguridad - Variables NO subidas:**

### ❌ **Archivos IGNORADOS (seguridad):**
- `.env` - ¡Contiene contraseñas!
- `.env.local` - Configuración local
- `.env.production` - Configuración producción
- `node_modules/` - Dependencias (se instalan con npm)

### ✅ **En su lugar:**
- `.env.example` - Plantilla segura
- `README.md` - Instrucciones de configuración

---

## 🎯 **Estructura Final en GitHub:**
```
ticket-system-backend/
├── src/
│   ├── app.js
│   ├── config/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   └── middlewares/
├── .env.example          # ✅ Plantilla segura
├── .gitignore           # ✅ Archivos ignorados
├── package.json
├── README.md
├── Postman_Collection.json
├── INSTRUCCIONES_POSTMAN.md
├── CONFIGURACION_MONGODB.md
├── GUIA_DESPLIEGUE.md
└── COMANDOS_GIT.md      # ✅ Esta guía
```

---

## 🌐 **Listo para Despliegue:**

Una vez en GitHub, puedes desplegar en:
- **Railway**: Connect Repo → Deploy
- **Render**: New Web Service → Connect Repo
- **Heroku**: Create App → Connect GitHub

**El backend está 100% listo para producción** 🚀
