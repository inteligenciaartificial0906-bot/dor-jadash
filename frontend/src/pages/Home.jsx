import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

const VERSICULO = '"Mas la hora viene, y ahora es, cuando los verdaderos adoradores adorarán al Padre en espíritu y en verdad."';

export default function Home() {
  const { usuario } = useAuth();
  const [stats, setStats] = useState({ canciones:0, eventos:0, miembros:0, balance:0 });
  const [proximoEvento, setProximoEvento] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const cargar = async () => {
      try {
        const [canc, evs, miem, fin] = await Promise.all([
          api.get('/canciones'),
          api.get('/eventos'),
          api.get('/miembros'),
          api.get('/finanzas'),
        ]);
        const ahora = new Date();
        const proximos = evs.data.filter(e => new Date(e.fecha) >= ahora).sort((a,b) => new Date(a.fecha)-new Date(b.fecha));
        setProximoEvento(proximos[0] || null);

        const balance = fin.data.reduce((acc, f) =>
          f.tipo === 'aportacion' ? acc + f.monto : acc - f.monto, 0);

        setStats({
          canciones: canc.data.length,
          eventos: evs.data.length,
          miembros: miem.data.length,
          balance,
        });
      } catch {}
      setCargando(false);
    };
    cargar();
  }, []);

  const tarjetas = [
    { to:'/canciones', icon:'🎵', titulo:'Canciones', valor: stats.canciones + ' canciones', color:'var(--purple-600)' },
    { to:'/eventos',   icon:'📅', titulo:'Eventos',   valor: stats.eventos + ' agendados',   color:'var(--blue-600)' },
    { to:'/miembros',  icon:'👥', titulo:'Miembros',  valor: stats.miembros + ' integrantes', color:'#0891b2' },
    { to:'/estudios',  icon:'📖', titulo:'Estudios',  valor: 'Material bíblico',              color:'#059669' },
    { to:'/finanzas',  icon:'💰', titulo:'Finanzas',  valor: `$${stats.balance} MXN`,         color:'#d97706' },
    { to:'/chat',      icon:'💬', titulo:'Chat',      valor: 'Grupo general',                 color:'#7c3aed' },
  ];

  return (
    <div className="page">
      {/* Header */}
      <div style={{marginBottom:'28px'}}>
        <p style={{color:'var(--text-muted)', fontSize:'14px', marginBottom:'4px'}}>
          Bienvenido/a de vuelta,
        </p>
        <h1 className="page-title">
          {usuario?.nombre?.split(' ')[0]} <span>✨</span>
        </h1>
      </div>

      {/* Versículo */}
      <div style={{
        background:'linear-gradient(135deg, rgba(124,58,237,0.15), rgba(29,78,216,0.1))',
        border:'1px solid var(--border-bright)', borderRadius:'var(--radius-lg)',
        padding:'20px 24px', marginBottom:'28px',
        borderLeft:'4px solid var(--purple-500)'
      }}>
        <p style={{color:'var(--purple-300)', fontStyle:'italic', fontSize:'14px', lineHeight:'1.7', marginBottom:'6px'}}>
          {VERSICULO}
        </p>
        <p style={{color:'var(--purple-500)', fontSize:'12px', fontWeight:'600'}}>Juan 4:23-24</p>
      </div>

      {/* Próximo evento */}
      {proximoEvento && (
        <Link to={`/eventos/${proximoEvento._id}`} style={{textDecoration:'none', display:'block', marginBottom:'24px'}}>
          <div style={{
            background:'linear-gradient(135deg, rgba(29,78,216,0.2), rgba(124,58,237,0.15))',
            border:'1px solid rgba(59,130,246,0.4)', borderRadius:'var(--radius-lg)', padding:'18px 22px',
            display:'flex', alignItems:'center', gap:'16px'
          }}>
            <div style={{fontSize:'32px'}}>📅</div>
            <div style={{flex:1}}>
              <p style={{color:'var(--blue-300)', fontSize:'12px', fontWeight:'600', marginBottom:'2px', textTransform:'uppercase', letterSpacing:'0.5px'}}>Próximo evento</p>
              <h3 style={{color:'var(--text-primary)', fontSize:'16px', fontWeight:'600'}}>{proximoEvento.titulo}</h3>
              <p style={{color:'var(--text-muted)', fontSize:'13px', marginTop:'2px'}}>
                {new Date(proximoEvento.fecha).toLocaleDateString('es-MX', {weekday:'long', day:'numeric', month:'long'})} · {proximoEvento.horaInicio} · {proximoEvento.lugar}
              </p>
            </div>
            <span style={{color:'var(--blue-400)', fontSize:'20px'}}>›</span>
          </div>
        </Link>
      )}

      {/* Grid de secciones */}
      {cargando ? (
        <div className="empty-state"><p>Cargando...</p></div>
      ) : (
        <div className="card-grid">
          {tarjetas.map(({ to, icon, titulo, valor, color }) => (
            <Link key={to} to={to} style={{textDecoration:'none'}}>
              <div className="card" style={{cursor:'pointer', position:'relative', overflow:'hidden'}}>
                <div style={{position:'absolute', top:0, left:0, right:0, height:'3px', background:color, borderRadius:'12px 12px 0 0'}} />
                <div style={{display:'flex', alignItems:'flex-start', gap:'14px', paddingTop:'4px'}}>
                  <div style={{
                    width:'44px', height:'44px', borderRadius:'12px', flexShrink:0,
                    background:`${color}22`, border:`1px solid ${color}44`,
                    display:'flex', alignItems:'center', justifyContent:'center', fontSize:'22px'
                  }}>{icon}</div>
                  <div>
                    <h3 style={{color:'var(--text-primary)', fontSize:'16px', fontWeight:'600', marginBottom:'3px'}}>{titulo}</h3>
                    <p style={{color:'var(--text-muted)', fontSize:'13px'}}>{valor}</p>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Reglamento acceso rápido */}
      <Link to="/reglamento" style={{textDecoration:'none', display:'block', marginTop:'20px'}}>
        <div style={{
          background:'var(--bg-card)', border:'1px solid var(--border)', borderRadius:'var(--radius-md)',
          padding:'14px 18px', display:'flex', alignItems:'center', gap:'12px'
        }}>
          <span style={{fontSize:'20px'}}>📋</span>
          <div>
            <h4 style={{color:'var(--text-primary)', fontSize:'14px', fontWeight:'600'}}>Reglamento GDA</h4>
            <p style={{color:'var(--text-muted)', fontSize:'12px'}}>Normas del grupo de alabanza</p>
          </div>
          <span style={{color:'var(--text-faint)', marginLeft:'auto'}}>›</span>
        </div>
      </Link>
    </div>
  );
}
