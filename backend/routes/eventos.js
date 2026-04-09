const express = require('express');
const router = express.Router();
const Evento = require('../models/Evento');
const Usuario = require('../models/Usuario');
const { authMiddleware, adminMiddleware } = require('../middleware/authMiddleware');
const { enviarNotificacion, templateNotificacion } = require('../config/email');

// GET /api/eventos
router.get('/', authMiddleware, async (req, res) => {
  try {
    const eventos = await Evento.find()
      .populate('setlist.cancion', 'titulo tono')
      .populate('miembros.usuario', 'nombre instrumento foto')
      .sort({ fecha: 1 });
    res.json(eventos);
  } catch (err) { res.status(500).json({ mensaje: err.message }); }
});

// GET /api/eventos/:id
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const evento = await Evento.findById(req.params.id)
      .populate('setlist.cancion')
      .populate('miembros.usuario', 'nombre instrumento foto');
    if (!evento) return res.status(404).json({ mensaje: 'Evento no encontrado' });
    res.json(evento);
  } catch (err) { res.status(500).json({ mensaje: err.message }); }
});

// POST /api/eventos
router.post('/', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const evento = await Evento.create({ ...req.body, creadoPor: req.usuario._id });

    const todos = await Usuario.find({ activo: true }).select('correo');
    const fecha = new Date(evento.fecha).toLocaleDateString('es-MX', {
      weekday: 'long', day: 'numeric', month: 'long'
    });
    enviarNotificacion({
      destinatarios: todos.map(u => u.correo),
      asunto: `📅 Nuevo evento: ${evento.titulo}`,
      html: templateNotificacion({
        titulo: `Nuevo evento agendado`,
        mensaje: `"${evento.titulo}" — ${fecha} a las ${evento.horaInicio} en ${evento.lugar}. Confirma tu asistencia en la app.`,
      }),
    });

    res.status(201).json(evento);
  } catch (err) { res.status(500).json({ mensaje: err.message }); }
});

// PATCH /api/eventos/:id/confirmar — El miembro confirma o rechaza asistencia
router.patch('/:id/confirmar', authMiddleware, async (req, res) => {
  try {
    const { confirmado } = req.body;
    const evento = await Evento.findById(req.params.id);
    if (!evento) return res.status(404).json({ mensaje: 'Evento no encontrado' });

    const idx = evento.miembros.findIndex(
      m => m.usuario.toString() === req.usuario._id.toString()
    );
    if (idx >= 0) evento.miembros[idx].confirmado = confirmado;
    else evento.miembros.push({ usuario: req.usuario._id, confirmado });

    await evento.save();
    res.json({ mensaje: confirmado ? '✅ Confirmado' : '❌ No disponible' });
  } catch (err) { res.status(500).json({ mensaje: err.message }); }
});

// PUT /api/eventos/:id
router.put('/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const evento = await Evento.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(evento);
  } catch (err) { res.status(500).json({ mensaje: err.message }); }
});

// DELETE /api/eventos/:id
router.delete('/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    await Evento.findByIdAndDelete(req.params.id);
    res.json({ mensaje: 'Evento eliminado' });
  } catch (err) { res.status(500).json({ mensaje: err.message }); }
});

module.exports = router;
