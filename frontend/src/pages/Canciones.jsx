import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { TONOS, transponerATono } from '../utils/acordes';

// ── Componente letra con acordes resaltados ─────────────────────────────────
function LetraAcordes({ texto }) {
  const partes = texto.split(/(\[[^\]]+\])/g);
  return (
    <div className="letra-acordes">
      {partes.map((p, i) =>
        p.match(/^\[.+\]$/)
          ? <span key={i} className="acorde">{p.slice(1,-1)}</span>
          : <span key={i}>{p}</span>
      )}
    </div>
  );
}

// ── Modal agregar canción ────────────────────────────────────────────────────
function ModalCancion({ onClose, onGuardado }) {
  const [form, setForm] = useState({ titulo:'', artista:'', tono:'G', letra:'', bpm:'', notas:'' });
  const [guardando, setGuardando] = useState(false);

  const submit = async e => {
    e.preventDefault();
    setGuardando(true);
    try {
      await api.post('/canciones', form);
      onGuardado();
      onClose();
    } catch (err) {
      alert(err.response?.data?.mensaje || 'Error al guardar');
    }
    setGuardando(false);
  };

  return (
    <div className="modal-overlay" onClick={e => e.target===e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">Nueva canción</h2>
          <button onClick={onClose} style={{background:'none',border:'none',color:'var(--text-muted)',cursor:'pointer',fontSize:'22px'}}>×</button>
        </div>
        <form onSubmit={submit}>
          <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:'12px'}}>
            <div className="form-group" style={{gridColumn:'1/-1'}}>
              <label className="form-label">Título *</label>
              <input className="form-input" value={form.titulo} onChange={e=>setForm({...form,titulo:e.target.value})} required placeholder="Ej: Grande es el Señor" />
            </div>
            <div className="form-group">
              <label className="form-label">Artista / Ministerio</label>
              <input className="form-input" value={form.artista} onChange={e=>setForm({...form,artista:e.target.value})} placeholder="Ej: Hillsong" />
            </div>
            <div className="form-group">
              <label className="form-label">Tono original *</label>
              <select className="form-select" value={form.tono} onChange={e=>setForm({...form,tono:e.target.value})}>
                {TONOS.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">BPM</label>
              <input className="form-input" type="number" value={form.bpm} onChange={e=>setForm({...form,bpm:e.target.value})} placeholder="120" />
            </div>
            <div className="form-group">
              <label className="form-label">Notas técnicas</label>
              <input className="form-input" value={form.notas} onChange={e=>setForm({...form,notas:e.target.value})} placeholder="Ej: Capo 2, intro con arpegios" />
            </div>
            <div className="form-group" style={{gridColumn:'1/-1'}}>
              <label className="form-label">Letra con acordes</label>
              <p style={{color:'var(--text-faint)',fontSize:'12px',marginBottom:'6px'}}>Pon los acordes entre corchetes: [G] [Am] [C] [F]</p>
              <textarea className="form-textarea" style={{minHeight:'200px', fontFamily:'monospace'}}
                value={form.letra} onChange={e=>setForm({...form,letra:e.target.value})}
                placeholder={`[G] Grande es el Señor\n[Em] digno de alabar\n[C] Santo es Su nombre\n[D] por la eternidad`} />
            </div>
          </div>
          <div style={{display:'flex',gap:'10px',justifyContent:'flex-end',marginTop:'8px'}}>
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancelar</button>
            <button type="submit" className="btn btn-primary" disabled={guardando}>
              {guardando ? 'Guardando...' : '💾 Guardar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Vista detalle de canción con transpositor ────────────────────────────────
function DetalleCancion({ cancion, onClose }) {
  const [tonoActual, setTonoActual] = useState(cancion.tono);
  const letraTranspuesta = transponerATono(cancion.letra, cancion.tono, tonoActual);

  return (
    <div className="modal-overlay" onClick={e => e.target===e.currentTarget && onClose()}>
      <div className="modal" style={{maxWidth:'640px'}}>
        <div className="modal-header">
          <div>
            <h2 className="modal-title">{cancion.titulo}</h2>
            {cancion.artista && <p style={{color:'var(--text-muted)',fontSize:'13px',marginTop:'2px'}}>{cancion.artista}</p>}
          </div>
          <button onClick={onClose} style={{background:'none',border:'none',color:'var(--text-muted)',cursor:'pointer',fontSize:'22px'}}>×</button>
        </div>

        {/* Transpositor */}
        <div style={{
          background:'var(--bg-elevated)', border:'1px solid var(--border)',
          borderRadius:'var(--radius-md)', padding:'14px 18px', marginBottom:'18px',
          display:'flex', alignItems:'center', gap:'12px', flexWrap:'wrap'
        }}>
          <span style={{color:'var(--text-muted)',fontSize:'13px',fontWeight:'500'}}>🎵 Tono:</span>
          <div style={{display:'flex', gap:'6px', flexWrap:'wrap'}}>
            {TONOS.map(t => (
              <button key={t} onClick={() => setTonoActual(t)}
                style={{
                  padding:'4px 10px', borderRadius:'6px', border:'1px solid',
                  cursor:'pointer', fontSize:'13px', fontWeight:'600', transition:'all 0.15s',
                  background: tonoActual===t ? 'var(--purple-600)' : 'transparent',
                  borderColor: tonoActual===t ? 'var(--purple-500)' : 'var(--border)',
                  color: tonoActual===t ? 'white' : 'var(--text-muted)',
                }}>
                {t}
              </button>
            ))}
          </div>
          {tonoActual !== cancion.tono && (
            <span style={{color:'var(--purple-300)',fontSize:'12px',marginLeft:'auto'}}>
              Original: {cancion.tono} → Actual: {tonoActual}
            </span>
          )}
        </div>

        {/* Info extra */}
        <div style={{display:'flex',gap:'10px',marginBottom:'16px',flexWrap:'wrap'}}>
          {cancion.bpm > 0 && <span className="badge badge-blue">♩ {cancion.bpm} BPM</span>}
          {cancion.notas && <span className="badge badge-purple">📝 {cancion.notas}</span>}
        </div>

        {/* Letra */}
        <LetraAcordes texto={letraTranspuesta} />
      </div>
    </div>
  );
}

// ── Página principal ─────────────────────────────────────────────────────────
export default function Canciones() {
  const { usuario } = useAuth();
  const [canciones, setCanciones] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [modalNueva, setModalNueva] = useState(false);
  const [seleccionada, setSeleccionada] = useState(null);
  const [cargando, setCargando] = useState(true);

  const cargar = async () => {
    try {
      const { data } = await api.get('/canciones');
      setCanciones(data);
    } catch {}
    setCargando(false);
  };
  useEffect(() => { cargar(); }, []);

  const filtradas = canciones.filter(c =>
    c.titulo.toLowerCase().includes(busqueda.toLowerCase()) ||
    c.artista?.toLowerCase().includes(busqueda.toLowerCase())
  );

  const eliminar = async (id, e) => {
    e.stopPropagation();
    if (!confirm('¿Eliminar canción?')) return;
    await api.delete(`/canciones/${id}`);
    cargar();
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Canci<span>ones</span></h1>
        {(usuario?.rol === 'admin') && (
          <button className="btn btn-primary btn-sm" onClick={() => setModalNueva(true)}>
            + Nueva canción
          </button>
        )}
      </div>

      <input className="form-input" placeholder="🔍 Buscar canción o artista..."
        value={busqueda} onChange={e => setBusqueda(e.target.value)}
        style={{marginBottom:'20px'}} />

      {cargando ? (
        <div className="empty-state"><p>Cargando canciones...</p></div>
      ) : filtradas.length === 0 ? (
        <div className="empty-state">
          <p style={{fontSize:'40px',marginBottom:'8px'}}>🎵</p>
          <p>No hay canciones aún</p>
        </div>
      ) : (
        <div className="card-grid">
          {filtradas.map(c => (
            <div key={c._id} className="card" style={{cursor:'pointer'}} onClick={() => setSeleccionada(c)}>
              <div style={{display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:'10px'}}>
                <div style={{flex:1, minWidth:0}}>
                  <h3 style={{color:'var(--text-primary)', fontWeight:'600', marginBottom:'3px',
                    overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap'}}>{c.titulo}</h3>
                  {c.artista && <p style={{color:'var(--text-muted)', fontSize:'13px'}}>{c.artista}</p>}
                </div>
                {usuario?.rol === 'admin' && (
                  <button onClick={e => eliminar(c._id, e)} className="btn btn-danger btn-sm" style={{flexShrink:0}}>🗑</button>
                )}
              </div>
              <div style={{marginTop:'12px', display:'flex', gap:'8px', flexWrap:'wrap'}}>
                <span className="badge badge-purple">🎸 {c.tono}</span>
                {c.bpm > 0 && <span className="badge badge-blue">♩ {c.bpm}</span>}
              </div>
            </div>
          ))}
        </div>
      )}

      {modalNueva && <ModalCancion onClose={() => setModalNueva(false)} onGuardado={cargar} />}
      {seleccionada && <DetalleCancion cancion={seleccionada} onClose={() => setSeleccionada(null)} />}
    </div>
  );
}
