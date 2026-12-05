import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { AppState } from 'react-native';
import * as Notifications from 'expo-notifications';
import { api } from './api';
import { useAuth } from './auth';

const Ctx = createContext<{ unread: number; reload: () => void }>({ unread: 0, reload: () => {} });
export const useNotifs = () => useContext(Ctx);

export function NotifProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [unread, setUnread] = useState(0);

  const reload = useCallback(async () => {
    if (!user) return;
    try { setUnread((await api.get('/api/notifications/unread-count')).data.unread ?? 0); } catch {}
  }, [user]);

  useEffect(() => {
    reload();
    const id = setInterval(reload, 60_000);
    const sub = AppState.addEventListener('change', (s) => s === 'active' && reload());
    const rx = Notifications.addNotificationReceivedListener(() => reload());
    return () => { clearInterval(id); sub.remove(); rx.remove(); };
  }, [reload]);

  return <Ctx.Provider value={{ unread, reload }}>{children}</Ctx.Provider>;
}
