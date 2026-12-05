import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, errText, setToken, setUnauthorizedHandler, storage } from './api';
import { unregisterPush } from './push';

export type Role = 'ADMIN' | 'TEACHER' | 'PARENT';

export interface User {
  id: string;
  role: Role;
  email?: string;
  phone?: string;
  first_name?: string;
  middle_name?: string;
  last_name?: string;
  profile?: { first_name?: string; last_name?: string };
  [k: string]: any;
}

interface AuthCtx {
  user: User | null;
  access: { can?: Record<string, boolean> } | null;
  ready: boolean;
  setName: (v: Partial<User>) => Promise<void>;
  login: (email: string, password: string, role: Role) => Promise<void>;
  logout: () => Promise<void>;
  isStaff: boolean;
  isAdmin: boolean;
  isParent: boolean;
  can: (key: string) => boolean;
}

const Ctx = createContext<AuthCtx | null>(null);
export const useAuth = () => useContext(Ctx)!;

/** Display name from a user object (profile name, falling back to email/username). */
export function displayName(u?: User | null) {
  if (!u) return '';
  const n = [u.first_name ?? u.profile?.first_name, u.last_name ?? u.profile?.last_name].filter(Boolean).join(' ');
  return n || u.email || u.username || '';
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [access, setAccess] = useState<AuthCtx['access']>(null);
  const [ready, setReady] = useState(false);

  const loadAccess = useCallback(async (u: User | null) => {
    if (u?.role === 'TEACHER') {
      try { setAccess((await api.get('/api/teacher/me/access')).data); } catch { setAccess(null); }
    } else setAccess(null);
  }, []);

  const logout = useCallback(async () => {
    await unregisterPush().catch(() => {});
    setToken(null);
    await storage.del('token').catch(() => {});
    await storage.del('user').catch(() => {});
    setUser(null);
    setAccess(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => { logout(); });
  }, [logout]);

  // Restore a saved session.
  useEffect(() => {
    (async () => {
      try {
        const t = await storage.get('token');
        if (t) {
          setToken(t);
          const me = (await api.get('/api/user/me')).data;
          setUser(me);
          await loadAccess(me);
        }
      } catch {
        setToken(null);
      } finally {
        setReady(true);
      }
    })();
  }, [loadAccess]);

  const login = useCallback(async (email: string, password: string, role: Role) => {
    const res = (await api.post('/api/auth/login', { email: email.trim(), password })).data;
    const u: User = res.user;
    if (!['ADMIN', 'TEACHER', 'PARENT'].includes(u?.role)) {
      throw { response: { data: { message: 'Your account type cannot sign in here yet.' } } };
    }
    if (res.must_change_password) {
      throw { response: { data: { message: 'Please set your new password on the website first, then sign in here.' } } };
    }
    if (u.role !== role) {
      const label = (r: string) => (r === 'PARENT' ? 'Parent' : r === 'TEACHER' ? 'Teacher' : 'Admin');
      throw { response: { data: { message: `This account is a ${u.role.toLowerCase()} account. Pick "${label(u.role)}" above and try again.` } } };
    }
    setToken(res.token);
    await storage.set('token', res.token);
    await storage.set('user', JSON.stringify(u));
    setUser(u);
    await loadAccess(u);
  }, [loadAccess]);

  const setName = useCallback(async (v: Partial<User>) => {
    setUser((cur) => (cur ? { ...cur, ...v } : cur));
  }, []);

  const value = useMemo<AuthCtx>(() => ({
    user, access, ready, setName, login, logout,
    isStaff: user?.role === 'ADMIN' || user?.role === 'TEACHER',
    isAdmin: user?.role === 'ADMIN',
    isParent: user?.role === 'PARENT',
    can: (key) => user?.role === 'ADMIN' || (user?.role === 'TEACHER' && !!access?.can?.[key]),
  }), [user, access, ready, setName, login, logout]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export { errText };
