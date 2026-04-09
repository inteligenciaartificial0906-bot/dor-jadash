# 🚀 Guía de Instalación y Despliegue — Dor Jadash

## Paso 1: Preparar MongoDB Atlas (Base de datos GRATIS)

1. Ve a https://www.mongodb.com/atlas
2. Crea cuenta gratuita
3. Crea un cluster GRATIS (M0)
4. En "Database Access" → agrega usuario y contraseña
5. En "Network Access" → agrega IP: 0.0.0.0/0 (acceso desde cualquier lugar)
6. En "Connect" → copia la cadena de conexión
   Ejemplo: mongodb+srv://usuario:password@cluster0.abc123.mongodb.net/

---

## Paso 2: Configurar el correo (Gmail)

1. Entra a tu cuenta Gmail
2. Ve a "Seguridad" → "Verificación en dos pasos" (activa si no está)
3. Ve a "Contraseñas de aplicación"
4. Genera una contraseña para "Correo" + "Otra app"
5. Copia los 16 caracteres → esa es tu EMAIL_PASS

---

## Paso 3: Desplegar el Backend en Render (GRATIS)

1. Ve a https://render.com y crea cuenta
2. "New Web Service" → conecta tu repositorio de GitHub
3. Configuración:
   - Root Directory: `backend`
   - Build Command: `npm install`
   - Start Command: `npm start`
4. Variables de entorno:
   - MONGODB_URI → tu cadena de Atlas
   - JWT_SECRET  → cualquier texto largo y aleatorio
   - EMAIL_USER  → tu correo Gmail
   - EMAIL_PASS  → contraseña de app de Gmail
5. Deploy → copia la URL: https://dor-jadash-backend.onrender.com

---

## Paso 4: Desplegar el Frontend en Vercel (GRATIS)

1. Ve a https://vercel.com y crea cuenta
2. "New Project" → conecta tu repositorio de GitHub
3. Configuración:
   - Root Directory: `frontend`
   - Build Command: `npm run build`
   - Output Directory: `dist`
4. Variable de entorno:
   - VITE_API_URL → https://dor-jadash-backend.onrender.com/api
5. Deploy → obtienes tu URL: https://dor-jadash.vercel.app

---

## Paso 5: Instalar en los celulares del grupo

### Android:
1. Abre Chrome en el celular
2. Ve a https://dor-jadash.vercel.app
3. Toca los 3 puntitos (⋮)
4. "Instalar aplicación" o "Agregar a pantalla de inicio"
5. ¡Listo! Aparece como app en el celular ✅

### iPhone:
1. Abre Safari (DEBE ser Safari, no Chrome)
2. Ve a https://dor-jadash.vercel.app
3. Toca el botón compartir (□↑)
4. "Agregar a inicio"
5. ¡Listo! ✅

---

## Paso 6: Primer usuario = Administrador

El primero que se registre automáticamente será admin.
Los demás serán miembros normales.
El admin puede cambiar roles desde la sección Miembros.

---

## Desarrollo local (opcional)

```bash
# Clonar el proyecto
git clone https://github.com/tuusuario/dor-jadash

# Backend
cd backend
npm install
cp ../.env.example .env  # llena las variables
npm run dev

# Frontend (nueva terminal)
cd frontend
npm install
cp ../.env.example .env  # solo VITE_API_URL=http://localhost:5000/api
npm run dev
```

La app abre en http://localhost:5173

---

## Estructura de archivos

```
dor-jadash/
├── backend/
│   ├── config/       → MongoDB, Email
│   ├── models/       → Usuario, Cancion, Evento, Estudio, Finanza, Mensaje
│   ├── routes/       → auth, canciones, eventos, recursos
│   ├── middleware/   → JWT auth, admin check
│   └── server.js     → Express + Socket.io
├── frontend/
│   ├── src/
│   │   ├── pages/    → Login, Home, Canciones, Eventos, Miembros, Estudios, Finanzas, Chat, Reglamento
│   │   ├── components/ → Navbar
│   │   ├── context/  → AuthContext
│   │   └── utils/    → api.js, acordes.js (transpositor)
│   └── vite.config.js → PWA configurado
└── README.md
```
