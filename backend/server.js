require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const connectDB = require('./config/db');
const { Mensaje } = require('./models/otros');
const Usuario = require('./models/Usuario');

connectDB();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST'] }
});

app.use(cors());
app.use(express.json());

// ── Rutas ──────────────────────────────────────────────
app.use('/api/auth',      require('./routes/auth'));
app.use('/api/canciones', require('./routes/canciones'));
app.use('/api/eventos',   require('./routes/eventos'));
app.use('/api',           require('./routes/recursos')); // miembros, estudios, finanzas

// ── Health check ───────────────────────────────────────
app.get('/', (_, res) => res.json({ estado: '🎵 Dor Jadash API corriendo' }));

// ── Chat en tiempo real (Socket.io) ───────────────────
io.on('connection', (socket) => {
  console.log(`🔌 Usuario conectado: ${socket.id}`);

  // Enviar historial al conectarse
  socket.on('cargar_mensajes', async () => {
    const mensajes = await Mensaje.find()
      .populate('remitente', 'nombre foto')
      .sort({ createdAt: 1 })
      .limit(100);
    socket.emit('historial', mensajes);
  });

  // Nuevo mensaje
  socket.on('nuevo_mensaje', async (data) => {
    try {
      const msg = await Mensaje.create(data);
      const populated = await msg.populate('remitente', 'nombre foto');
      io.emit('mensaje', populated);

      // Notificar por correo a todos (opcional, puede ser muy frecuente)
      // Solo notificar si es el primer mensaje del día del usuario
    } catch (err) {
      socket.emit('error_mensaje', err.message);
    }
  });

  socket.on('disconnect', () => {
    console.log(`🔌 Usuario desconectado: ${socket.id}`);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`🚀 Servidor en puerto ${PORT}`));
