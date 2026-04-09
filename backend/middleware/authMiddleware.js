const jwt = require('jsonwebtoken');
const Usuario = require('../models/Usuario');

const authMiddleware = async (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ mensaje: 'No autorizado, token requerido' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.usuario = await Usuario.findById(decoded.id).select('-contrasena');
    if (!req.usuario) return res.status(401).json({ mensaje: 'Usuario no encontrado' });
    next();
  } catch {
    res.status(401).json({ mensaje: 'Token inválido o expirado' });
  }
};

const adminMiddleware = (req, res, next) => {
  if (req.usuario?.rol !== 'admin')
    return res.status(403).json({ mensaje: 'Solo administradores pueden hacer esto' });
  next();
};

module.exports = { authMiddleware, adminMiddleware };
