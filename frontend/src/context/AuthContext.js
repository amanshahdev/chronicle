import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import { authAPI } from '../utils/api';
import toast from 'react-hot-toast';

const Ctx = createContext(null);

const reducer = (s, a) => {
  switch (a.type) {
    case 'SET_AUTH':   return { ...s, user: a.user, token: a.token, authed: true,  loading: false };
    case 'UPDATE':     return { ...s, user: { ...s.user, ...a.user } };
    case 'LOGOUT':     return { ...s, user: null,   token: null,    authed: false, loading: false };
    case 'LOADED':     return { ...s, loading: false };
    default:           return s;
  }
};

export const AuthProvider = ({ children }) => {
  const [s, dispatch] = useReducer(reducer, {
    user: null, token: localStorage.getItem('ch_token'), authed: false, loading: true,
  });

  useEffect(() => {
    (async () => {
      if (!localStorage.getItem('ch_token')) { dispatch({ type: 'LOADED' }); return; }
      try {
        const r = await authAPI.getMe();
        dispatch({ type: 'SET_AUTH', user: r.data.user, token: localStorage.getItem('ch_token') });
      } catch {
        localStorage.removeItem('ch_token');
        dispatch({ type: 'LOGOUT' });
      }
    })();
  }, []);

  const register = useCallback(async d => {
    const r = await authAPI.register(d);
    localStorage.setItem('ch_token', r.data.token);
    dispatch({ type: 'SET_AUTH', user: r.data.user, token: r.data.token });
    toast.success(`Welcome, ${r.data.user.name.split(' ')[0]}.`);
    return r.data;
  }, []);

  const login = useCallback(async d => {
    const r = await authAPI.login(d);
    localStorage.setItem('ch_token', r.data.token);
    dispatch({ type: 'SET_AUTH', user: r.data.user, token: r.data.token });
    toast.success(`Good to have you back.`);
    return r.data;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('ch_token');
    dispatch({ type: 'LOGOUT' });
    toast.success('Signed out.');
  }, []);

  const updateUser = useCallback(async d => {
    const r = await authAPI.updateProfile(d);
    dispatch({ type: 'UPDATE', user: r.data.user });
    toast.success('Profile saved.');
  }, []);

  return <Ctx.Provider value={{ ...s, register, login, logout, updateUser }}>{children}</Ctx.Provider>;
};

export const useAuth = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error('useAuth outside AuthProvider');
  return c;
};
