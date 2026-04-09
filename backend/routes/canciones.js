const express = require('express');
const router = express.Router();
const Cancion = require('../models/Cancion');
const Usuario = require('../models/Usuario');
const { authMiddleware, adminMiddleware } = require('../middleware/authMiddleware');
const { enviarNotificacion, templateNotificacion } = require('../config/email');

// GET /api/canciones
router.get('/', authMiddleware, async (req, res) => {
  try {
    const canciones = await Cancion.find({ activa: true })
      .populate('creadoPor', 'nombre')
      .sort({ createdAt: -1 });
    res.json(canciones);
  } catch (err) { res.status(500).json({ mensaje: err.message }); }
});

// GET /api/canciones/:id
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const cancion = await Cancion.findById(req.params.id).populate('creadoPor', 'nombre');
    if (!cancion) return res.status(404).json({ mensaje: 'Canción no encontrada' });
    res.json(cancion);
  } catch (err) { res.status(500).json({ mensaje: err.message }); }
});

// POST /api/canciones
router.post('/', authMiddleware, async (req, res) => {
  try {
    const cancion = await Cancion.create({ ...req.body, creadoPor: req.usuario._id });

    // Notificar a todos
    const todos = await Usuario.find({ activo: true }).select('correo nombre');
    enviarNotificacion({
      destinatarios: todos.map(u => u.correo),
      asunto: `🎵 Nueva canción agregada: ${cancion.titulo}`,
      html: templateNotificacion({
        titulo: `Nueva canción: ${cancion.titulo}`,
        mensaje: `${req.usuario.nombre} agregó la canción "${cancion.titulo}" en tono ${cancion.tono}. Ya puedes verla en la app.`,
      }),
    });

    res.status(201).json(cancion);
  } catch (err) { res.status(500).json({ mensaje: err.message }); }
});

// PUT /api/canciones/:id
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const cancion = await Cancion.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(cancion);
  } catch (err) { res.status(500).json({ mensaje: err.message }); }
});

// DELETE /api/canciones/:id
router.delete('/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    await Cancion.findByIdAndUpdate(req.params.id, { activa: false });
    res.json({ mensaje: 'Canción eliminada' });
  } catch (err) { res.status(500).json({ mensaje: err.message }); }
});

module.exports = router;
