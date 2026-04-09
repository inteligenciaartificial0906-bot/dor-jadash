const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const usuarioSchema = new mongoose.Schema({
  nombre: { type: String, required: true, trim: true },
  correo: { type: String, required: true, unique: true, lowercase: true },
  contrasena: { type: String, required: true },
  rol: { type: String, enum: ['admin', 'miembro'], default: 'miembro' },
  instrumento: { type: String, default: '' },
  foto: { type: String, default: '' },
  disponibilidad: [{
    fecha: Date,
    disponible: Boolean,
  }],
  aportaciones: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Finanza' }],
  activo: { type: Boolean, default: true },
}, { timestamps: true });

usuarioSchema.pre('save', async function (next) {
  if (!this.isModified('contrasena')) return next();
  this.contrasena = await bcrypt.hash(this.contrasena, 10);
  next();
});

usuarioSchema.methods.verificarContrasena = async function (contrasena) {
  return bcrypt.compare(contrasena, this.contrasena);
};

usuarioSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.contrasena;
  return obj;
};

module.exports = mongoose.model('Usuario', usuarioSchema);
