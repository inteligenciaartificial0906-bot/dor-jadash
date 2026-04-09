// ═══════════════════════════════════════
// MIEMBROS
// ═══════════════════════════════════════
import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { io } from 'socket.io-client';

export function Miembros() {
  const { usuario } = useAuth();
  const [miembros, setMiembros] = useState([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    api.get('/miembros').then(r => { setMiembros(r.data); setCargando(false); });
  }, []);

  const cambiarRol = async (id, rol) => {
    await api.patch(`/miembros/${id}`, { rol });
    const { data } = await api.get('/miembros');
    setMiembros(data);
  };

  const iniciales = nombre => nombre?.split(' ').map(n=>n[0]).join('').slice(0,2).toUpperCase() || '?';
  const colors = ['#7c3aed','#1d4ed8','#0891b2','#059669','#d97706','#dc2626'];

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Miem<span>bros</span></h1>
        <span className="badge badge-purple">{miembros.length} integrantes</span>
      </div>
      {cargando ? <div className="empty-state"><p>Cargando...</p></div> : (
        <div className="card-grid">
          {miembros.map((m, i) => (
            <div key={m._id} className="card">
              <div style={{display:'flex',alignItems:'center',gap:'14px',marginBottom:'12px'}}>
                <div style={{
                  width:'48px',height:'48px',borderRadius:'50%',flexShrink:0,
                  background:`linear-gradient(135deg, ${colors[i%colors.length]}, ${colors[(i+1)%colors.length]})`,
                  display:'flex',alignItems:'center',justifyContent:'center',
                  fontWeight:'700',fontSize:'16px',color:'white'
                }}>{iniciales(m.nombre)}</div>
                <div style={{flex:1,minWidth:0}}>
                  <h3 style={{color:'var(--text-primary)',fontWeight:'600',marginBottom:'2px'}}>{m.nombre}</h3>
                  <p style={{color:'var(--text-muted)',fontSize:'13px'}}>{m.instrumento || 'Sin instrumento'}</p>
                </div>
                <span className={`badge ${m.rol==='admin'?'badge-purple':'badge-blue'}`}>{m.rol}</span>
              </div>
              <p style={{color:'var(--text-faint)',fontSize:'12px'}}>{m.correo}</p>
              {usuario?.rol === 'admin' && m._id !== usuario._id && (
                <div style={{marginTop:'12px',display:'flex',gap:'8px'}}>
                  <button className="btn btn-ghost btn-sm" onClick={() => cambiarRol(m._id, m.rol==='admin'?'miembro':'admin')}>
                    {m.rol==='admin' ? '👤 Quitar admin' : '⭐ Hacer admin'}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════
// ESTUDIOS
// ═══════════════════════════════════════
export function Estudios() {
  const { usuario } = useAuth();
  const [estudios, setEstudios] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ titulo:'', descripcion:'', tipo:'enlace', url:'', contenido:'' });
  const [cargando, setCargando] = useState(true);

  const cargar = () => api.get('/estudios').then(r => { setEstudios(r.data); setCargando(false); });
  useEffect(() => { cargar(); }, []);

  const guardar = async e => {
    e.preventDefault();
    await api.post('/estudios', form);
    cargar(); setModal(false);
    setForm({ titulo:'', descripcion:'', tipo:'enlace', url:'', contenido:'' });
  };

  const tipoIcon = { enlace:'🔗', archivo:'📄', imagen:'🖼️', texto:'📝' };

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Estu<span>dios</span></h1>
        {usuario?.rol === 'admin' && (
          <button className="btn btn-primary btn-sm" onClick={() => setModal(true)}>+ Subir material</button>
        )}
      </div>

      {cargando ? <div className="empty-state"><p>Cargando...</p></div> : estudios.length === 0 ? (
        <div className="empty-state"><p style={{fontSize:'40px'}}>📖</p><p>No hay material de estudio aún</p></div>
      ) : (
        <div style={{display:'flex',flexDirection:'column',gap:'12px'}}>
          {estudios.map(e => (
            <div key={e._id} className="card" style={{display:'flex',alignItems:'flex-start',gap:'14px'}}>
              <div style={{
                width:'44px',height:'44px',borderRadius:'12px',flexShrink:0,
                background:'rgba(124,58,237,0.2)',border:'1px solid rgba(124,58,237,0.3)',
                display:'flex',alignItems:'center',justifyContent:'center',fontSize:'22px'
              }}>{tipoIcon[e.tipo]}</div>
              <div style={{flex:1,minWidth:0}}>
                <h3 style={{color:'var(--text-primary)',fontWeight:'600',marginBottom:'4px'}}>{e.titulo}</h3>
                {e.descripcion && <p style={{color:'var(--text-muted)',fontSize:'13px',marginBottom:'6px'}}>{e.descripcion}</p>}
                {e.contenido && <p style={{color:'var(--text-primary)',fontSize:'14px',lineHeight:'1.7',whiteSpace:'pre-wrap',background:'var(--bg-elevated)',padding:'12px',borderRadius:'8px'}}>{e.contenido}</p>}
                {e.url && (
                  <a href={e.url} target="_blank" rel="noreferrer"
                    style={{color:'var(--blue-400)',fontSize:'13px',textDecoration:'none'}}>
                    🔗 Ver recurso →
                  </a>
                )}
                <p style={{color:'var(--text-faint)',fontSize:'12px',marginTop:'8px'}}>
                  Por {e.subidoPor?.nombre} · {new Date(e.createdAt).toLocaleDateString('es-MX')}
                </p>
              </div>
              {usuario?.rol === 'admin' && (
                <button className="btn btn-danger btn-sm" onClick={async () => {
                  await api.delete(`/estudios/${e._id}`); cargar();
                }}>🗑</button>
              )}
            </div>
          ))}
        </div>
      )}

      {modal && (
        <div className="modal-overlay" onClick={e => e.target===e.currentTarget && setModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <h2 className="modal-title">Subir material</h2>
              <button onClick={() => setModal(false)} style={{background:'none',border:'none',color:'var(--text-muted)',cursor:'pointer',fontSize:'22px'}}>×</button>
            </div>
            <form onSubmit={guardar}>
              <div className="form-group">
                <label className="form-label">Título *</label>
                <input className="form-input" value={form.titulo} onChange={e=>setForm({...form,titulo:e.target.value})} required />
              </div>
              <div className="form-group">
                <label className="form-label">Tipo</label>
                <select className="form-select" value={form.tipo} onChange={e=>setForm({...form,tipo:e.target.value})}>
                  <option value="enlace">Enlace</option>
                  <option value="texto">Texto</option>
                  <option value="imagen">Imagen (URL)</option>
                  <option value="archivo">Archivo (URL)</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Descripción</label>
                <input className="form-input" value={form.descripcion} onChange={e=>setForm({...form,descripcion:e.target.value})} />
              </div>
              {(form.tipo==='enlace'||form.tipo==='imagen'||form.tipo==='archivo') && (
                <div className="form-group">
                  <label className="form-label">URL</label>
                  <input className="form-input" value={form.url} onChange={e=>setForm({...form,url:e.target.value})} placeholder="https://..." />
                </div>
              )}
              {form.tipo==='texto' && (
                <div className="form-group">
                  <label className="form-label">Contenido</label>
                  <textarea className="form-textarea" value={form.contenido} onChange={e=>setForm({...form,contenido:e.target.value})} />
                </div>
              )}
              <div style={{display:'flex',gap:'10px',justifyContent:'flex-end'}}>
                <button type="button" className="btn btn-ghost" onClick={() => setModal(false)}>Cancelar</button>
                <button type="submit" className="btn btn-primary">📤 Subir</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════
// FINANZAS
// ═══════════════════════════════════════
export function Finanzas() {
  const { usuario } = useAuth();
  const [movimientos, setMovimientos] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ tipo:'aportacion', concepto:'Aportación semanal', monto:15, moneda:'MXN' });

  const cargar = () => api.get('/finanzas').then(r => setMovimientos(r.data));
  useEffect(() => { cargar(); }, []);

  const guardar = async e => {
    e.preventDefault();
    await api.post('/finanzas', { ...form, usuario: usuario._id });
    cargar(); setModal(false);
  };

  const ingresos = movimientos.filter(m=>m.tipo==='aportacion').reduce((a,m)=>a+m.monto,0);
  const gastos   = movimientos.filter(m=>m.tipo==='gasto').reduce((a,m)=>a+m.monto,0);
  const balance  = ingresos - gastos;

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Finan<span>zas</span></h1>
        <button className="btn btn-primary btn-sm" onClick={() => setModal(true)}>+ Registrar</button>
      </div>

      {/* Resumen */}
      <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:'12px',marginBottom:'24px'}}>
        {[
          { label:'Ingresos', monto:ingresos, color:'var(--success)', icon:'⬆️' },
          { label:'Gastos',   monto:gastos,   color:'var(--danger)',  icon:'⬇️' },
          { label:'Balance',  monto:balance,  color: balance>=0?'var(--success)':'var(--danger)', icon:'💰' },
        ].map(({label,monto,color,icon}) => (
          <div key={label} className="card" style={{textAlign:'center'}}>
            <p style={{fontSize:'22px',marginBottom:'4px'}}>{icon}</p>
            <p style={{color:'var(--text-muted)',fontSize:'12px',marginBottom:'4px'}}>{label}</p>
            <p style={{color,fontWeight:'700',fontSize:'18px'}}>${monto.toFixed(2)}</p>
          </div>
        ))}
      </div>

      {/* Lista */}
      <div style={{display:'flex',flexDirection:'column',gap:'8px'}}>
        {movimientos.map(m => (
          <div key={m._id} className="card" style={{display:'flex',alignItems:'center',gap:'12px',padding:'14px 18px'}}>
            <span style={{fontSize:'24px'}}>{m.tipo==='aportacion'?'💚':'🔴'}</span>
            <div style={{flex:1}}>
              <p style={{color:'var(--text-primary)',fontWeight:'500'}}>{m.concepto}</p>
              <p style={{color:'var(--text-faint)',fontSize:'12px'}}>{m.usuario?.nombre} · {new Date(m.fecha).toLocaleDateString('es-MX')}</p>
            </div>
            <p style={{color: m.tipo==='aportacion'?'var(--success)':'var(--danger)', fontWeight:'700'}}>
              {m.tipo==='aportacion'?'+':'-'}${m.monto} {m.moneda}
            </p>
          </div>
        ))}
        {movimientos.length === 0 && <div className="empty-state"><p>No hay movimientos registrados</p></div>}
      </div>

      {modal && (
        <div className="modal-overlay" onClick={e => e.target===e.currentTarget && setModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <h2 className="modal-title">Registrar movimiento</h2>
              <button onClick={() => setModal(false)} style={{background:'none',border:'none',color:'var(--text-muted)',cursor:'pointer',fontSize:'22px'}}>×</button>
            </div>
            <form onSubmit={guardar}>
              <div className="form-group">
                <label className="form-label">Tipo</label>
                <select className="form-select" value={form.tipo} onChange={e=>setForm({...form,tipo:e.target.value})}>
                  <option value="aportacion">Aportación</option>
                  <option value="gasto">Gasto</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Concepto</label>
                <input className="form-input" value={form.concepto} onChange={e=>setForm({...form,concepto:e.target.value})} required />
              </div>
              <div style={{display:'grid',gridTemplateColumns:'2fr 1fr',gap:'12px'}}>
                <div className="form-group">
                  <label className="form-label">Monto</label>
                  <input className="form-input" type="number" value={form.monto} onChange={e=>setForm({...form,monto:parseFloat(e.target.value)})} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Moneda</label>
                  <select className="form-select" value={form.moneda} onChange={e=>setForm({...form,moneda:e.target.value})}>
                    <option>MXN</option><option>USD</option>
                  </select>
                </div>
              </div>
              <div style={{display:'flex',gap:'10px',justifyContent:'flex-end'}}>
                <button type="button" className="btn btn-ghost" onClick={() => setModal(false)}>Cancelar</button>
                <button type="submit" className="btn btn-primary">💾 Guardar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════
// CHAT
// ═══════════════════════════════════════
export function Chat() {
  const { usuario } = useAuth();
  const [mensajes, setMensajes] = useState([]);
  const [texto, setTexto] = useState('');
  const socketRef = useRef(null);
  const bottomRef = useRef(null);
  const SOCKET_URL = import.meta.env.VITE_API_URL?.replace('/api','') || 'http://localhost:5000';

  useEffect(() => {
    socketRef.current = io(SOCKET_URL);
    socketRef.current.emit('cargar_mensajes');
    socketRef.current.on('historial', msgs => setMensajes(msgs));
    socketRef.current.on('mensaje', msg => setMensajes(prev => [...prev, msg]));
    return () => socketRef.current?.disconnect();
  }, []);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior:'smooth' }); }, [mensajes]);

  const enviar = e => {
    e.preventDefault();
    if (!texto.trim()) return;
    socketRef.current.emit('nuevo_mensaje', { remitente: usuario._id, texto });
    setTexto('');
  };

  const iniciales = nombre => nombre?.split(' ').map(n=>n[0]).join('').slice(0,2).toUpperCase()||'?';

  return (
    <div style={{display:'flex',flexDirection:'column',height:'100%'}}>
      <div className="page-header" style={{padding:'20px 24px',borderBottom:'1px solid var(--border)',marginBottom:0}}>
        <h1 className="page-title">Ch<span>at</span></h1>
        <span className="badge badge-green">En línea</span>
      </div>

      {/* Mensajes */}
      <div style={{flex:1,overflowY:'auto',padding:'20px 24px',display:'flex',flexDirection:'column',gap:'12px'}}>
        {mensajes.map((m, i) => {
          const esPropio = m.remitente?._id === usuario?._id || m.remitente === usuario?._id;
          return (
            <div key={m._id || i} style={{display:'flex',gap:'10px',alignItems:'flex-end',flexDirection:esPropio?'row-reverse':'row'}}>
              {!esPropio && (
                <div style={{width:'32px',height:'32px',borderRadius:'50%',background:'var(--purple-700)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'12px',fontWeight:'700',flexShrink:0}}>
                  {iniciales(m.remitente?.nombre)}
                </div>
              )}
              <div style={{maxWidth:'70%'}}>
                {!esPropio && <p style={{color:'var(--purple-400)',fontSize:'11px',marginBottom:'3px',fontWeight:'600'}}>{m.remitente?.nombre}</p>}
                <div style={{
                  padding:'10px 14px',borderRadius:esPropio?'16px 16px 4px 16px':'16px 16px 16px 4px',
                  background:esPropio?'linear-gradient(135deg,var(--purple-600),var(--blue-600))':'var(--bg-elevated)',
                  border:esPropio?'none':'1px solid var(--border)',
                  color:'var(--text-primary)',fontSize:'14px',lineHeight:'1.5'
                }}>{m.texto}</div>
                <p style={{color:'var(--text-faint)',fontSize:'10px',marginTop:'3px',textAlign:esPropio?'right':'left'}}>
                  {new Date(m.createdAt).toLocaleTimeString('es-MX',{hour:'2-digit',minute:'2-digit'})}
                </p>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <form onSubmit={enviar} style={{padding:'14px 20px',borderTop:'1px solid var(--border)',display:'flex',gap:'10px'}}>
        <input className="form-input" value={texto} onChange={e=>setTexto(e.target.value)}
          placeholder="Escribe un mensaje..." style={{flex:1}} />
        <button type="submit" className="btn btn-primary" disabled={!texto.trim()}>Enviar</button>
      </form>
    </div>
  );
}

// ═══════════════════════════════════════
// REGLAMENTO
// ═══════════════════════════════════════
export function Reglamento() {
  const reglas = [
    { n:1,  texto:'Avisar justificando cuando vayas a faltar.' },
    { n:2,  texto:'Avisar todo mediante el grupo general.' },
    { n:3,  texto:'Llegada 3:30 pm (sin break). Término de ensayo 5:30 pm. Estar al frente a las 5:50 pm.' },
    { n:4,  texto:'Cargos para recoger:', sub:['Conectar y desconectar las bocinas — Ari','Conectar y desconectar los cablecitos de colores — Ari','Sacar, conectar y guardar la mezcladora — Adolfo'] },
    { n:5,  texto:'Primer sábado de cada mes: vestimenta formal.' },
    { n:6,  texto:'Al término de la alabanza sentarse lo más al frente posible.' },
    { n:7,  texto:'Gastos de instrumentos propios (usados en casa e iglesia) los cubre la banda en un 50%.' },
    { n:8,  texto:'Gastos de instrumentos de la iglesia exclusivamente, los cubre la banda en un 100%.' },
    { n:9,  texto:'Aportación semanal de $15.' },
    { n:10, texto:'Equipos espirituales estarán a cargo por 15 días. Se harán cargo de materiales, tareas, revisión y lo que se requiera.' },
  ];

  return (
    <div className="page">
      <div style={{marginBottom:'24px'}}>
        <h1 className="page-title">Regla<span>mento</span></h1>
        <p style={{color:'var(--purple-400)',fontSize:'13px',marginTop:'4px',textTransform:'uppercase',letterSpacing:'1.5px'}}>GDA — Grupo de Alabanza</p>
      </div>

      <div style={{display:'flex',flexDirection:'column',gap:'10px'}}>
        {reglas.map(r => (
          <div key={r.n} className="card" style={{display:'flex',gap:'16px',alignItems:'flex-start'}}>
            <div style={{
              width:'32px',height:'32px',borderRadius:'8px',flexShrink:0,
              background:'linear-gradient(135deg,var(--purple-700),var(--blue-600))',
              display:'flex',alignItems:'center',justifyContent:'center',
              fontWeight:'700',fontSize:'13px',color:'white'
            }}>{r.n}</div>
            <div>
              <p style={{color:'var(--text-primary)',fontSize:'14px',lineHeight:'1.6'}}>{r.texto}</p>
              {r.sub && (
                <ul style={{listStyle:'none',marginTop:'8px',display:'flex',flexDirection:'column',gap:'4px'}}>
                  {r.sub.map((s,i) => (
                    <li key={i} style={{color:'var(--purple-300)',fontSize:'13px',paddingLeft:'12px',borderLeft:'2px solid var(--purple-700)'}}>
                      {s}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        ))}
      </div>

      <div style={{
        marginTop:'24px', padding:'20px', borderRadius:'var(--radius-lg)',
        background:'linear-gradient(135deg,rgba(124,58,237,0.1),rgba(29,78,216,0.08))',
        border:'1px solid var(--border-bright)', textAlign:'center'
      }}>
        <p style={{color:'var(--purple-300)',fontStyle:'italic',fontSize:'15px'}}>
          "Mas la hora viene, cuando los verdaderos adoradores adorarán al Padre en espíritu y en verdad."
        </p>
        <p style={{color:'var(--purple-500)',fontSize:'13px',marginTop:'6px',fontWeight:'600'}}>Juan 4:23-24</p>
      </div>
    </div>
  );
}
