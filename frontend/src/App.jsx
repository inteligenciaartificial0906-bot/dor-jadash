import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Home from './pages/Home';
import Canciones from './pages/Canciones';
import Eventos from './pages/Eventos';
import { Miembros, Estudios, Finanzas, Chat, Reglamento } from './pages/otrasPages';
import './index.css';

function ProtectedLayout() {
  const { usuario } = useAuth();
  if (!usuario) return <Navigate to="/login" replace />;
  return (
    <div className="app-layout">
      <Navbar />
      <div className="main-content">
        <Routes>
          <Route path="/"           element={<Home />} />
          <Route path="/canciones"  element={<Canciones />} />
          <Route path="/eventos"    element={<Eventos />} />
          <Route path="/miembros"   element={<Miembros />} />
          <Route path="/estudios"   element={<Estudios />} />
          <Route path="/finanzas"   element={<Finanzas />} />
          <Route path="/chat"       element={<Chat />} />
          <Route path="/reglamento" element={<Reglamento />} />
          <Route path="*"           element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<PublicRoute />} />
          <Route path="/*"     element={<ProtectedLayout />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

function PublicRoute() {
  const { usuario } = useAuth();
  if (usuario) return <Navigate to="/" replace />;
  return <Login />;
}
