import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [modo, setModo] = useState('login'); // 'login' | 'registro'
  const [form, setForm] = useState({ nombre:'', correo:'', contrasena:'', instrumento:'' });
  const [error, setError] = useState('');
  const { login, registro, cargando } = useAuth();
  const navigate = useNavigate();

  const cambiar = e => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async e => {
    e.preventDefault();
    setError('');
    const res = modo === 'login'
      ? await login(form.correo, form.contrasena)
      : await registro(form);
    if (res.ok) navigate('/');
    else setError(res.mensaje);
  };

  return (
    <div style={{
      minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center',
      background:'var(--bg-base)', padding:'20px',
      backgroundImage:'radial-gradient(ellipse at 20% 50%, rgba(124,58,237,0.08) 0%, transparent 60%), radial-gradient(ellipse at 80% 20%, rgba(29,78,216,0.06) 0%, transparent 60%)'
    }}>
      <div style={{width:'100%', maxWidth:'420px'}}>
        {/* Logo */}
        <div style={{textAlign:'center', marginBottom:'32px'}}>
          <div style={{
            width:'64px', height:'64px', margin:'0 auto 12px',
            background:'linear-gradient(135deg, var(--purple-600), var(--blue-600))',
            borderRadius:'18px', display:'flex', alignItems:'center', justifyContent:'center',
            fontSize:'30px'
          }}>🎵</div>
          <h1 style={{fontFamily:'Cinzel, serif', fontSize:'26px', color:'var(--text-primary)', marginBottom:'4px'}}>
            Dor Jadash
          </h1>
          <p style={{color:'var(--purple-400)', fontSize:'13px', letterSpacing:'2px', textTransform:'uppercase'}}>
            Grupo de Alabanza
          </p>
        </div>

        {/* Card */}
        <div className="card" style={{padding:'28px'}}>
          {/* Tabs */}
          <div style={{display:'flex', background:'var(--bg-elevated)', borderRadius:'10px', padding:'4px', marginBottom:'24px'}}>
            {['login','registro'].map(m => (
              <button key={m} onClick={() => { setModo(m); setError(''); }}
                style={{
                  flex:1, padding:'8px', borderRadius:'8px', border:'none', cursor:'pointer',
                  fontWeight:600, fontSize:'14px', transition:'all 0.2s',
                  background: modo===m ? 'linear-gradient(135deg,var(--purple-600),var(--blue-600))' : 'transparent',
                  color: modo===m ? 'white' : 'var(--text-muted)',
                }}>
                {m === 'login' ? 'Iniciar sesión' : 'Registrarse'}
              </button>
            ))}
          </div>

          <form onSubmit={submit}>
            {modo === 'registro' && (
              <>
                <div className="form-group">
                  <label className="form-label">Nombre completo</label>
                  <input className="form-input" name="nombre" value={form.nombre}
                    onChange={cambiar} placeholder="Tu nombre" required />
                </div>
                <div className="form-group">
                  <label className="form-label">Instrumento</label>
                  <select className="form-select" name="instrumento" value={form.instrumento} onChange={cambiar}>
                    <option value="">Selecciona tu instrumento</option>
                    <option>Guitarra</option>
                    <option>Bajo</option>
                    <option>Batería</option>
                    <option>Teclado</option>
                    <option>Voz principal</option>
                    <option>Coros</option>
                    <option>Violín</option>
                    <option>Saxofón</option>
                    <option>Otro</option>
                  </select>
                </div>
              </>
            )}

            <div className="form-group">
              <label className="form-label">Correo electrónico</label>
              <input className="form-input" type="email" name="correo" value={form.correo}
                onChange={cambiar} placeholder="correo@ejemplo.com" required />
            </div>

            <div className="form-group">
              <label className="form-label">Contraseña</label>
              <input className="form-input" type="password" name="contrasena" value={form.contrasena}
                onChange={cambiar} placeholder="••••••••" required minLength={6} />
            </div>

            {error && (
              <div style={{background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.3)', borderRadius:'8px', padding:'10px 14px', color:'#fca5a5', fontSize:'14px', marginBottom:'16px'}}>
                {error}
              </div>
            )}

            <button className="btn btn-primary" type="submit" disabled={cargando}
              style={{width:'100%', justifyContent:'center', padding:'12px'}}>
              {cargando ? 'Cargando...' : modo === 'login' ? 'Entrar' : 'Crear cuenta'}
            </button>
          </form>

          <p style={{textAlign:'center', marginTop:'20px', color:'var(--text-faint)', fontSize:'13px'}}>
            Juan 4:23-24
          </p>
        </div>
      </div>
    </div>
  );
}
