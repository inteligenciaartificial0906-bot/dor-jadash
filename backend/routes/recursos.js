const express = require('express');
const router = express.Router();
const { Estudio, Finanza } = require('../models/otros');
const Usuario = require('../models/Usuario');
const { authMiddleware, adminMiddleware } = require('../middleware/authMiddleware');
const { enviarNotificacion, templateNotificacion } = require('../config/email');

// ═══════════════════════════════════════════════════════
// ESTUDIOS
// ═══════════════════════════════════════════════════════
router.get('/estudios', authMiddleware, async (req, res) => {
  try {
    const estudios = await Estudio.find()
      .populate('subidoPor', 'nombre')
      .sort({ createdAt: -1 });
    res.json(estudios);
  } catch (err) { res.status(500).json({ mensaje: err.message }); }
});

router.post('/estudios', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const estudio = await Estudio.create({ ...req.body, subidoPor: req.usuario._id });

    const todos = await Usuario.find({ activo: true }).select('correo');
    enviarNotificacion({
      destinatarios: todos.map(u => u.correo),
      asunto: `📖 Nuevo material de estudio: ${estudio.titulo}`,
      html: templateNotificacion({
        titulo: `Nuevo material disponible`,
        mensaje: `${req.usuario.nombre} subió nuevo material de estudio: "${estudio.titulo}". Revísalo en la sección Estudios de la app.`,
      }),
    });

    res.status(201).json(estudio);
  } catch (err) { res.status(500).json({ mensaje: err.message }); }
});

router.delete('/estudios/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    await Estudio.findByIdAndDelete(req.params.id);
    res.json({ mensaje: 'Material eliminado' });
  } catch (err) { res.status(500).json({ mensaje: err.message }); }
});

// ═══════════════════════════════════════════════════════
// FINANZAS
// ═══════════════════════════════════════════════════════
router.get('/finanzas', authMiddleware, async (req, res) => {
  try {
    const movimientos = await Finanza.find()
      .populate('usuario', 'nombre')
      .populate('registradoPor', 'nombre')
      .sort({ fecha: -1 });
    res.json(movimientos);
  } catch (err) { res.status(500).json({ mensaje: err.message }); }
});

router.post('/finanzas', authMiddleware, async (req, res) => {
  try {
    const finanza = await Finanza.create({ ...req.body, registradoPor: req.usuario._id });

    // Notificar a todos del movimiento
    const todos = await Usuario.find({ activo: true }).select('correo');
    enviarNotificacion({
      destinatarios: todos.map(u => u.correo),
      asunto: `💰 Nuevo movimiento: ${finanza.concepto}`,
      html: templateNotificacion({
        titulo: `Movimiento financiero registrado`,
        mensaje: `${req.usuario.nombre} registró un ${finanza.tipo === 'aportacion' ? 'ingreso' : 'gasto'}: "${finanza.concepto}" por $${finanza.monto} ${finanza.moneda}.`,
      }),
    });

    res.status(201).json(finanza);
  } catch (err) { res.status(500).json({ mensaje: err.message }); }
});

// ═══════════════════════════════════════════════════════
// MIEMBROS
// ═══════════════════════════════════════════════════════
router.get('/miembros', authMiddleware, async (req, res) => {
  try {
    const miembros = await Usuario.find({ activo: true }).select('-contrasena');
    res.json(miembros);
  } catch (err) { res.status(500).json({ mensaje: err.message }); }
});

router.patch('/miembros/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { rol, instrumento, activo } = req.body;
    const actualizado = await Usuario.findByIdAndUpdate(
      req.params.id,
      { rol, instrumento, activo },
      { new: true }
    ).select('-contrasena');
    res.json(actualizado);
  } catch (err) { res.status(500).json({ mensaje: err.message }); }
});

module.exports = router;
