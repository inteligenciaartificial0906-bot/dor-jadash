import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const IconHome    = () => <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>;
const IconMusic   = () => <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>;
const IconCalendar= () => <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>;
const IconUsers   = () => <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>;
const IconBook    = () => <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 016.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z"/></svg>;
const IconDollar  = () => <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/></svg>;
const IconChat    = () => <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>;
const IconRule    = () => <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/></svg>;
const IconLogout  = () => <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>;

const LINKS = [
  { to: '/',          label: 'Inicio',    Icon: IconHome },
  { to: '/canciones', label: 'Canciones', Icon: IconMusic },
  { to: '/eventos',   label: 'Eventos',   Icon: IconCalendar },
  { to: '/miembros',  label: 'Miembros',  Icon: IconUsers },
  { to: '/estudios',  label: 'Estudios',  Icon: IconBook },
  { to: '/finanzas',  label: 'Finanzas',  Icon: IconDollar },
  { to: '/chat',      label: 'Chat',      Icon: IconChat },
  { to: '/reglamento',label: 'Reglamento',Icon: IconRule },
];

export default function Navbar() {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();

  const iniciales = usuario?.nombre?.split(' ').map(n => n[0]).join('').slice(0,2).toUpperCase() || 'DJ';

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <>
      {/* ── Sidebar desktop ── */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">🎵</div>
          <div className="sidebar-logo-text">
            <h2>Dor Jadash</h2>
            <p>Grupo de Alabanza</p>
          </div>
        </div>

        <nav className="sidebar-nav">
          {LINKS.map(({ to, label, Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
            >
              <Icon />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-user">
          <div className="avatar">{iniciales}</div>
          <div className="sidebar-user-info">
            <h4>{usuario?.nombre}</h4>
            <p>{usuario?.rol}</p>
          </div>
          <button onClick={handleLogout} style={{background:'none',border:'none',color:'var(--text-faint)',cursor:'pointer',padding:'4px'}} title="Cerrar sesión">
            <IconLogout />
          </button>
        </div>
      </aside>

      {/* ── Bottom nav mobile ── */}
      <nav className="bottom-nav">
        <div className="bottom-nav-items">
          {LINKS.slice(0, 6).map(({ to, label, Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) => `bottom-nav-item${isActive ? ' active' : ''}`}
            >
              <Icon />
              {label}
            </NavLink>
          ))}
        </div>
      </nav>
    </>
  );
}
