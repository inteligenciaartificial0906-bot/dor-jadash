const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const Usuario = require('../models/Usuario');
const { enviarNotificacion, templateNotificacion } = require('../config/email');

const generarToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { nombre, correo, contrasena, instrumento } = req.body;
    const existe = await Usuario.findOne({ correo });
    if (existe) return res.status(400).json({ mensaje: 'El correo ya está registrado' });

    // Primer usuario = admin
    const totalUsuarios = await Usuario.countDocuments();
    const rol = totalUsuarios === 0 ? 'admin' : 'miembro';

    const usuario = await Usuario.create({ nombre, correo, contrasena, instrumento, rol });

    // Notificar a todos los miembros
    const todos = await Usuario.find({ activo: true }).select('correo');
    const correos = todos.map(u => u.correo);
    enviarNotificacion({
      destinatarios: correos,
      asunto: '🎵 Nuevo miembro en Dor Jadash',
      html: templateNotificacion({
        titulo: 'Nuevo miembro se unió',
        mensaje: `${nombre} (${instrumento || 'sin instrumento definido'}) se ha unido al grupo Dor Jadash. ¡Bienvenido/a!`,
      }),
    });

    res.status(201).json({
      token: generarToken(usuario._id),
      usuario,
    });
  } catch (err) {
    res.status(500).json({ mensaje: err.message });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { correo, contrasena } = req.body;
    const usuario = await Usuario.findOne({ correo });
    if (!usuario) return res.status(400).json({ mensaje: 'Correo o contraseña incorrectos' });

    const ok = await usuario.verificarContrasena(contrasena);
    if (!ok) return res.status(400).json({ mensaje: 'Correo o contraseña incorrectos' });

    res.json({ token: generarToken(usuario._id), usuario });
  } catch (err) {
    res.status(500).json({ mensaje: err.message });
  }
});

module.exports = router;
