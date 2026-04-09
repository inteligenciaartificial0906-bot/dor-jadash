import { createContext, useContext, useState, useEffect } from 'react';
import api from '../utils/api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(() => {
    const stored = localStorage.getItem('dj_usuario');
    return stored ? JSON.parse(stored) : null;
  });
  const [cargando, setCargando] = useState(false);

  const login = async (correo, contrasena) => {
    setCargando(true);
    try {
      const { data } = await api.post('/auth/login', { correo, contrasena });
      localStorage.setItem('dj_token', data.token);
      localStorage.setItem('dj_usuario', JSON.stringify(data.usuario));
      setUsuario(data.usuario);
      return { ok: true };
    } catch (err) {
      return { ok: false, mensaje: err.response?.data?.mensaje || 'Error al iniciar sesión' };
    } finally {
      setCargando(false);
    }
  };

  const registro = async (datos) => {
    setCargando(true);
    try {
      const { data } = await api.post('/auth/register', datos);
      localStorage.setItem('dj_token', data.token);
      localStorage.setItem('dj_usuario', JSON.stringify(data.usuario));
      setUsuario(data.usuario);
      return { ok: true };
    } catch (err) {
      return { ok: false, mensaje: err.response?.data?.mensaje || 'Error al registrarse' };
    } finally {
      setCargando(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('dj_token');
    localStorage.removeItem('dj_usuario');
    setUsuario(null);
  };

  return (
    <AuthContext.Provider value={{ usuario, login, registro, logout, cargando }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
