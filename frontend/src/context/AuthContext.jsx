import React, { createContext, useContext, useState, useCallback } from 'react';
import { api } from '../lib/api';

const AuthContext = createContext(null);

const ROLE_HOME = {
  mother: '/mother/home',
  nurse: '/nurse/dashboard',
  doctor: '/doctor/dashboard',
  hospital: '/hospital/dashboard',
  ambulance: '/ambulance/dashboard',
  admin: '/admin/dashboard'
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('sheon_user');
    return raw ? JSON.parse(raw) : null;
  });

  const login = useCallback(async (phoneOrEmail, password) => {
    const data = await api.post('/api/auth/login', { identifier: phoneOrEmail, password }, { auth: false });

    if (data.pending) {
      const err = new Error('Your account is awaiting approval — you\'ll be notified once it\'s active.');
      err.pending = true;
      throw err;
    }

    localStorage.setItem('sheon_token', data.token);
    localStorage.setItem('sheon_user', JSON.stringify({ id: data.userId, role: data.role, name: data.name }));
    setUser({ id: data.userId, role: data.role, name: data.name });
    return data;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('sheon_token');
    localStorage.removeItem('sheon_user');
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, logout, roleHome: ROLE_HOME }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

export { ROLE_HOME };
