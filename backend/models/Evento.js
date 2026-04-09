const mongoose = require('mongoose');

const eventoSchema = new mongoose.Schema({
  titulo: { type: String, required: true },
  tipo: { type: String, enum: ['ensayo', 'servicio', 'especial'], default: 'servicio' },
  fecha: { type: Date, required: true },
  horaInicio: { type: String, required: true },  // "17:30"
  horaFin: { type: String },
  lugar: { type: String, default: 'Iglesia' },
  descripcion: { type: String, default: '' },
  setlist: [{
    cancion: { type: mongoose.Schema.Types.ObjectId, ref: 'Cancion' },
    tono: String,       // Tono para este evento (puede diferir del original)
    orden: Number,
    notas: String,
  }],
  miembros: [{
    usuario: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario' },
    confirmado: { type: Boolean, default: null }, // null=pendiente, true=confirmado, false=no va
    rol: String,   // qué instrumento toca en este evento
  }],
  notas: { type: String, default: '' },
  vestimenta: { type: String, default: '' },
  creadoPor: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario' },
}, { timestamps: true });

module.exports = mongoose.model('Evento', eventoSchema);
