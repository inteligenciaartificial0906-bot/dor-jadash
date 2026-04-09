const mongoose = require('mongoose');

// ─── Estudio ────────────────────────────────────────────────────────────────
const estudioSchema = new mongoose.Schema({
  titulo: { type: String, required: true },
  descripcion: { type: String, default: '' },
  tipo: { type: String, enum: ['archivo', 'enlace', 'imagen', 'texto'], required: true },
  url: { type: String, default: '' },       // Para enlaces y archivos subidos
  contenido: { type: String, default: '' }, // Para texto
  subidoPor: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario' },
  vistos: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Usuario' }],
}, { timestamps: true });

// ─── Finanza ─────────────────────────────────────────────────────────────────
const finanzaSchema = new mongoose.Schema({
  tipo: { type: String, enum: ['aportacion', 'gasto'], required: true },
  concepto: { type: String, required: true },
  monto: { type: Number, required: true },
  moneda: { type: String, default: 'MXN' },
  usuario: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario' },
  comprobante: { type: String, default: '' },
  registradoPor: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario' },
  fecha: { type: Date, default: Date.now },
}, { timestamps: true });

// ─── Mensaje ─────────────────────────────────────────────────────────────────
const mensajeSchema = new mongoose.Schema({
  remitente: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true },
  texto: { type: String, default: '' },
  tipo: { type: String, enum: ['texto', 'imagen', 'archivo'], default: 'texto' },
  url: { type: String, default: '' },
  leidoPor: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Usuario' }],
}, { timestamps: true });

module.exports = {
  Estudio: mongoose.model('Estudio', estudioSchema),
  Finanza: mongoose.model('Finanza', finanzaSchema),
  Mensaje: mongoose.model('Mensaje', mensajeSchema),
};
