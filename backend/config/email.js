const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const enviarNotificacion = async ({ destinatarios, asunto, html }) => {
  try {
    await transporter.sendMail({
      from: `"Dor Jadash 🎵" <${process.env.EMAIL_USER}>`,
      to: destinatarios.join(','),
      subject: asunto,
      html,
    });
    console.log(`📧 Correo enviado: ${asunto}`);
  } catch (err) {
    console.error('❌ Error enviando correo:', err.message);
  }
};

const templateNotificacion = ({ titulo, mensaje, accion }) => `
  <div style="font-family: sans-serif; background:#0f0f1a; color:#fff; padding:32px; border-radius:12px; max-width:480px; margin:auto;">
    <div style="text-align:center; margin-bottom:24px;">
      <img src="https://i.imgur.com/placeholder.png" alt="Dor Jadash" style="width:60px; border-radius:50%;">
      <h1 style="color:#a855f7; margin:8px 0 4px;">Dor Jadash</h1>
      <p style="color:#7c3aed; margin:0; font-size:13px;">Grupo de Alabanza</p>
    </div>
    <div style="background:#1a1a2e; border-left:4px solid #7c3aed; padding:20px; border-radius:8px; margin-bottom:20px;">
      <h2 style="color:#c4b5fd; margin:0 0 8px;">${titulo}</h2>
      <p style="color:#e2e8f0; margin:0; line-height:1.6;">${mensaje}</p>
    </div>
    ${accion ? `<div style="text-align:center;"><a href="${accion.url}" style="background:#7c3aed; color:#fff; padding:12px 28px; border-radius:8px; text-decoration:none; font-weight:600;">${accion.texto}</a></div>` : ''}
    <p style="color:#4a5568; font-size:12px; text-align:center; margin-top:24px;">Juan 4:23-24 — Dios busca verdaderos adoradores</p>
  </div>
`;

module.exports = { enviarNotificacion, templateNotificacion };
