import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { TONOS } from '../utils/acordes';

function ModalEvento({ onClose, onGuardado }) {
  const [canciones, setCanciones] = useState([]);
  const [form, setForm] = useState({ titulo:'', tipo:'servicio', fecha:'', horaInicio:'', horaFin:'', lugar:'Iglesia', descripcion:'', vestimenta:'', setlist:[] });
  const [guardando, setGuardando] = useState(false);

  useEffect(() => { api.get('/canciones').then(r => setCanciones(r.data)); }, []);

  const agregarCancion = () => {
    setForm(f => ({ ...f, setlist: [...f.setlist, { cancion:'', tono:'G', notas:'', orden: f.setlist.length+1 }] }));
  };

  const submit = async e => {
    e.preventDefault();
    setGuardando(true);
    try {
      await api.post('/eventos', form);
      onGuardado(); onClose();
    } catch (err) { alert(err.response?.data?.mensaje || 'Error'); }
    setGuardando(false);
  };

  return (
    <div className="modal-overlay" onClick={e => e.target===e.currentTarget && onClose()}>
      <div className="modal" style={{maxWidth:'580px'}}>
        <div className="modal-header">
          <h2 className="modal-title">Nuevo evento</h2>
          <button onClick={onClose} style={{background:'none',border:'none',color:'var(--text-muted)',cursor:'pointer',fontSize:'22px'}}>×</button>
        </div>
        <form onSubmit={submit}>
          <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:'12px'}}>
            <div className="form-group" style={{gridColumn:'1/-1'}}>
              <label className="form-label">Título *</label>
              <input className="form-input" value={form.titulo} onChange={e=>setForm({...form,titulo:e.target.value})} required placeholder="Ej: Servicio dominical" />
            </div>
            <div className="form-group">
              <label className="form-label">Tipo</label>
              <select className="form-select" value={form.tipo} onChange={e=>setForm({...form,tipo:e.target.value})}>
                <option value="servicio">Servicio</option>
                <option value="ensayo">Ensayo</option>
                <option value="especial">Evento especial</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Lugar</label>
              <input className="form-input" value={form.lugar} onChange={e=>setForm({...form,lugar:e.target.value})} />
            </div>
            <div className="form-group">
              <label className="form-label">Fecha *</label>
              <input className="form-input" type="date" value={form.fecha} onChange={e=>setForm({...form,fecha:e.target.value})} required />
            </div>
            <div className="form-group">
              <label className="form-label">Hora inicio *</label>
              <input className="form-input" type="time" value={form.horaInicio} onChange={e=>setForm({...form,horaInicio:e.target.value})} required />
            </div>
            <div className="form-group">
              <label className="form-label">Hora fin</label>
              <input className="form-input" type="time" value={form.horaFin} onChange={e=>setForm({...form,horaFin:e.target.value})} />
            </div>
            <div className="form-group">
              <label className="form-label">Vestimenta</label>
              <input className="form-input" value={form.vestimenta} onChange={e=>setForm({...form,vestimenta:e.target.value})} placeholder="Ej: Formal, casual..." />
            </div>
            <div className="form-group" style={{gridColumn:'1/-1'}}>
              <label className="form-label">Descripción / Notas</label>
              <textarea className="form-textarea" style={{minHeight:'70px'}} value={form.descripcion} onChange={e=>setForm({...form,descripcion:e.target.value})} />
            </div>

            {/* Setlist */}
            <div className="form-group" style={{gridColumn:'1/-1'}}>
              <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:'8px'}}>
                <label className="form-label" style={{margin:0}}>Setlist (canciones)</label>
                <button type="button" className="btn btn-ghost btn-sm" onClick={agregarCancion}>+ Agregar</button>
              </div>
              {form.setlist.map((item, i) => (
                <div key={i} style={{display:'grid',gridTemplateColumns:'1fr auto auto',gap:'8px',marginBottom:'8px',alignItems:'center'}}>
                  <select className="form-select" value={item.cancion}
                    onChange={e => {
                      const sl = [...form.setlist];
                      sl[i] = {...sl[i], cancion:e.target.value};
                      setForm({...form, setlist:sl});
                    }}>
                    <option value="">-- Seleccionar --</option>
                    {canciones.map(c => <option key={c._id} value={c._id}>{c.titulo}</option>)}
                  </select>
                  <select className="form-select" style={{width:'70px'}} value={item.tono}
                    onChange={e => {
                      const sl = [...form.setlist];
                      sl[i] = {...sl[i], tono:e.target.value};
                      setForm({...form, setlist:sl});
                    }}>
                    {TONOS.map(t => <option key={t}>{t}</option>)}
                  </select>
                  <button type="button" className="btn btn-danger btn-sm"
                    onClick={() => setForm({...form, setlist: form.setlist.filter((_,j)=>j!==i)})}>×</button>
                </div>
              ))}
            </div>
          </div>

          <div style={{display:'flex',gap:'10px',justifyContent:'flex-end',marginTop:'8px'}}>
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancelar</button>
            <button type="submit" className="btn btn-primary" disabled={guardando}>
              {guardando ? 'Guardando...' : '📅 Crear evento'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function DetalleEvento({ evento, onClose, onConfirmar }) {
  const { usuario } = useAuth();
  const miConfirmacion = evento.miembros?.find(m => m.usuario?._id === usuario?._id || m.usuario === usuario?._id);

  return (
    <div className="modal-overlay" onClick={e => e.target===e.currentTarget && onClose()}>
      <div className="modal" style={{maxWidth:'560px'}}>
        <div className="modal-header">
          <div>
            <h2 className="modal-title">{evento.titulo}</h2>
            <span className={`badge ${evento.tipo==='ensayo'?'badge-amber':evento.tipo==='especial'?'badge-purple':'badge-blue'}`} style={{marginTop:'6px',display:'inline-flex'}}>
              {evento.tipo}
            </span>
          </div>
          <button onClick={onClose} style={{background:'none',border:'none',color:'var(--text-muted)',cursor:'pointer',fontSize:'22px'}}>×</button>
        </div>

        <div style={{display:'flex',flexDirection:'column',gap:'10px',marginBottom:'20px'}}>
          <p>📅 {new Date(evento.fecha).toLocaleDateString('es-MX',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</p>
          <p>⏰ {evento.horaInicio}{evento.horaFin && ` — ${evento.horaFin}`}</p>
          <p>📍 {evento.lugar}</p>
          {evento.vestimenta && <p>👔 Vestimenta: {evento.vestimenta}</p>}
          {evento.descripcion && <p style={{color:'var(--text-muted)'}}>{evento.descripcion}</p>}
        </div>

        {/* Setlist */}
        {evento.setlist?.length > 0 && (
          <>
            <h4 style={{color:'var(--purple-300)',fontSize:'14px',fontWeight:'600',marginBottom:'10px'}}>🎵 Setlist</h4>
            <div style={{display:'flex',flexDirection:'column',gap:'8px',marginBottom:'20px'}}>
              {evento.setlist.map((item, i) => (
                <div key={i} style={{display:'flex',alignItems:'center',gap:'10px',padding:'10px 14px',background:'var(--bg-elevated)',borderRadius:'8px'}}>
                  <span style={{color:'var(--text-faint)',fontSize:'13px',width:'20px'}}>{i+1}.</span>
                  <span style={{flex:1,color:'var(--text-primary)',fontSize:'14px'}}>{item.cancion?.titulo || 'Canción'}</span>
                  <span className="badge badge-purple">{item.tono}</span>
                  {item.notas && <span style={{color:'var(--text-muted)',fontSize:'12px'}}>{item.notas}</span>}
                </div>
              ))}
            </div>
          </>
        )}

        {/* Confirmación asistencia */}
        <div style={{background:'var(--bg-elevated)',borderRadius:'var(--radius-md)',padding:'16px'}}>
          <p style={{color:'var(--text-muted)',fontSize:'13px',marginBottom:'10px'}}>Tu asistencia:</p>
          <div style={{display:'flex',gap:'8px'}}>
            <button className="btn btn-sm" onClick={() => onConfirmar(evento._id, true)}
              style={{background: miConfirmacion?.confirmado===true ? 'rgba(16,185,129,0.3)' : 'var(--bg-card)',
                color: miConfirmacion?.confirmado===true ? 'var(--success)' : 'var(--text-muted)',
                border:'1px solid', borderColor: miConfirmacion?.confirmado===true ? 'var(--success)' : 'var(--border)'}}>
              ✅ Voy
            </button>
            <button className="btn btn-sm" onClick={() => onConfirmar(evento._id, false)}
              style={{background: miConfirmacion?.confirmado===false ? 'rgba(239,68,68,0.2)' : 'var(--bg-card)',
                color: miConfirmacion?.confirmado===false ? 'var(--danger)' : 'var(--text-muted)',
                border:'1px solid', borderColor: miConfirmacion?.confirmado===false ? 'var(--danger)' : 'var(--border)'}}>
              ❌ No puedo
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Eventos() {
  const { usuario } = useAuth();
  const [eventos, setEventos] = useState([]);
  const [modal, setModal] = useState(false);
  const [seleccionado, setSeleccionado] = useState(null);
  const [cargando, setCargando] = useState(true);

  const cargar = async () => {
    try { const { data } = await api.get('/eventos'); setEventos(data); } catch {}
    setCargando(false);
  };
  useEffect(() => { cargar(); }, []);

  const confirmar = async (id, confirmado) => {
    await api.patch(`/eventos/${id}/confirmar`, { confirmado });
    cargar();
    if (seleccionado?._id === id) {
      const { data } = await api.get(`/eventos/${id}`);
      setSeleccionado(data);
    }
  };

  const ahora = new Date();
  const proximos = eventos.filter(e => new Date(e.fecha) >= ahora);
  const pasados = eventos.filter(e => new Date(e.fecha) < ahora);

  const EventoCard = ({ e }) => (
    <div className="card" style={{cursor:'pointer'}} onClick={() => setSeleccionado(e)}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:'10px'}}>
        <span className={`badge ${e.tipo==='ensayo'?'badge-amber':e.tipo==='especial'?'badge-purple':'badge-blue'}`}>{e.tipo}</span>
        <span style={{color:'var(--text-faint)',fontSize:'12px'}}>
          {new Date(e.fecha).toLocaleDateString('es-MX',{day:'numeric',month:'short'})}
        </span>
      </div>
      <h3 style={{color:'var(--text-primary)',fontWeight:'600',marginBottom:'4px'}}>{e.titulo}</h3>
      <p style={{color:'var(--text-muted)',fontSize:'13px'}}>⏰ {e.horaInicio} · 📍 {e.lugar}</p>
      {e.setlist?.length > 0 && (
        <p style={{color:'var(--purple-400)',fontSize:'12px',marginTop:'8px'}}>🎵 {e.setlist.length} canciones</p>
      )}
    </div>
  );

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Even<span>tos</span></h1>
        {usuario?.rol === 'admin' && (
          <button className="btn btn-primary btn-sm" onClick={() => setModal(true)}>+ Nuevo evento</button>
        )}
      </div>

      {cargando ? <div className="empty-state"><p>Cargando...</p></div> : (
        <>
          {proximos.length > 0 && (
            <>
              <h3 style={{color:'var(--blue-300)',fontSize:'14px',fontWeight:'600',marginBottom:'12px',textTransform:'uppercase',letterSpacing:'1px'}}>Próximos</h3>
              <div className="card-grid" style={{marginBottom:'28px'}}>
                {proximos.map(e => <EventoCard key={e._id} e={e} />)}
              </div>
            </>
          )}
          {pasados.length > 0 && (
            <>
              <h3 style={{color:'var(--text-faint)',fontSize:'14px',fontWeight:'600',marginBottom:'12px',textTransform:'uppercase',letterSpacing:'1px'}}>Pasados</h3>
              <div className="card-grid" style={{opacity:'0.6'}}>
                {pasados.map(e => <EventoCard key={e._id} e={e} />)}
              </div>
            </>
          )}
          {eventos.length === 0 && <div className="empty-state"><p style={{fontSize:'40px'}}>📅</p><p>No hay eventos aún</p></div>}
        </>
      )}

      {modal && <ModalEvento onClose={() => setModal(false)} onGuardado={cargar} />}
      {seleccionado && <DetalleEvento evento={seleccionado} onClose={() => setSeleccionado(null)} onConfirmar={confirmar} />}
    </div>
  );
}
