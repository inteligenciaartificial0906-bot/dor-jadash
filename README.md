# 🎵 Dor Jadash — App de Grupo de Alabanza

App PWA completa para el grupo de alabanza Dor Jadash.

## 📁 Estructura del Proyecto

```
dor-jadash/
├── frontend/               ← React PWA (lo que ven los usuarios)
│   ├── public/
│   │   └── manifest.json   ← Configuración PWA (instalable en celular)
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Login.jsx          ← Registro e inicio de sesión
│   │   │   ├── Home.jsx           ← Pantalla principal / dashboard
│   │   │   ├── Canciones.jsx      ← Lista y detalle de canciones
│   │   │   ├── CancionDetalle.jsx ← Letra + acordes + transpositor de tono
│   │   │   ├── Eventos.jsx        ← Calendario y eventos
│   │   │   ├── EventoDetalle.jsx  ← Detalle de evento (setlist, lugar, hora)
│   │   │   ├── Miembros.jsx       ← Lista de miembros del grupo
│   │   │   ├── Estudios.jsx       ← Material de estudio (archivos, links, imágenes)
│   │   │   ├── Finanzas.jsx       ← Aportaciones y gastos
│   │   │   ├── Chat.jsx           ← Chat grupal en tiempo real
│   │   │   └── Reglamento.jsx     ← Reglamento GDA
│   │   ├── components/
│   │   │   ├── Navbar.jsx         ← Navegación lateral/inferior
│   │   │   ├── Transpositor.jsx   ← Componente de cambio de tono automático
│   │   │   ├── NotificacionBell.jsx ← Campana de notificaciones
│   │   │   ├── EventoCard.jsx     ← Tarjeta de evento
│   │   │   ├── CancionCard.jsx    ← Tarjeta de canción
│   │   │   ├── ChatBurbuja.jsx    ← Burbuja de mensaje
│   │   │   └── AdminGuard.jsx     ← Protección de rutas de admin
│   │   ├── context/
│   │   │   ├── AuthContext.jsx    ← Sesión del usuario
│   │   │   └── NotifContext.jsx   ← Estado de notificaciones
│   │   ├── hooks/
│   │   │   ├── useTranspositor.js ← Lógica de transposición de acordes
│   │   │   └── useNotificaciones.js ← Hook de notificaciones push
│   │   └── utils/
│   │       ├── acordes.js         ← Utilidades de transposición musical
│   │       └── api.js             ← Configuración de Axios / fetch
│   └── package.json
│
├── backend/                ← Node.js + Express + MongoDB
│   ├── config/
│   │   ├── db.js           ← Conexión a MongoDB Atlas
│   │   └── email.js        ← Configuración Nodemailer (notificaciones por correo)
│   ├── models/
│   │   ├── Usuario.js      ← Modelo de usuario (correo, contraseña, rol)
│   │   ├── Cancion.js      ← Modelo de canción (letra, tono, acordes)
│   │   ├── Evento.js       ← Modelo de evento (fecha, lugar, setlist)
│   │   ├── Estudio.js      ← Modelo de material de estudio
│   │   ├── Finanza.js      ← Modelo de movimiento financiero
│   │   └── Mensaje.js      ← Modelo de mensaje de chat
│   ├── routes/
│   │   ├── auth.js         ← POST /api/auth/register, /login
│   │   ├── canciones.js    ← CRUD canciones
│   │   ├── eventos.js      ← CRUD eventos
│   │   ├── miembros.js     ← GET/PATCH miembros
│   │   ├── estudios.js     ← CRUD material de estudio
│   │   ├── finanzas.js     ← CRUD finanzas
│   │   └── chat.js         ← Mensajes + Socket.io
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── cancionesController.js
│   │   ├── eventosController.js
│   │   ├── estudiosController.js
│   │   ├── finanzasController.js
│   │   └── chatController.js
│   ├── middleware/
│   │   ├── authMiddleware.js  ← Verificación JWT
│   │   └── adminMiddleware.js ← Verificación de rol admin
│   ├── server.js              ← Servidor principal + Socket.io
│   └── package.json
│
└── README.md
```

## 🚀 Tecnologías

| Capa | Tecnología |
|------|-----------|
| Frontend | React + Vite (PWA instalable) |
| Estilos | CSS Variables (púrpura/azul oscuro) |
| Backend | Node.js + Express |
| Base de datos | MongoDB Atlas (no relacional) |
| Auth | JWT + bcrypt |
| Tiempo real | Socket.io (chat) |
| Notificaciones | Nodemailer (correo) |
| Deploy | Vercel (frontend) + Render (backend) |

## 🎨 Diseño
- Colores: Morado oscuro, púrpura, azul claro
- Texto: Blanco
- Fondo: Oscuro (#0f0f1a base)
- PWA: Instalable en Android e iOS desde el navegador

## ⚙️ Variables de entorno necesarias (.env)

### Backend
```
MONGODB_URI=mongodb+srv://...
JWT_SECRET=tu_clave_secreta
EMAIL_USER=tucorreo@gmail.com
EMAIL_PASS=tu_contraseña_app
PORT=5000
```

### Frontend
```
VITE_API_URL=https://tu-backend.render.com
```
