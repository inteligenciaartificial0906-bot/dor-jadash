const mongoose = require('mongoose');

const cancionSchema = new mongoose.Schema({
  titulo: { type: String, required: true, trim: true },
  artista: { type: String, default: '' },
  tono: { type: String, required: true },  // Ej: "G", "Am", "Bb"
  letra: { type: String, required: true }, // Letra con acordes marcados como [G] [Am]
  bpm: { type: Number, default: 0 },
  notas: { type: String, default: '' },    // Notas técnicas para sonido
  audioUrl: { type: String, default: '' }, // URL del audio de referencia
  pdfUrl: { type: String, default: '' },   // PDF de partitura/cifrado
  tags: [String],
  creadoPor: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario' },
  activa: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Cancion', cancionSchema);
