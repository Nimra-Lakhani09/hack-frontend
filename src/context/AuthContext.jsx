import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { api, TOKEN_KEY } from '../lib/api';
import { connectSocket, disconnectSocket } from '../lib/socket';

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [unread, setUnread] = useState(0);

  const refreshUnread = useCallback(async () => {
    try { const { data } = await api.get('/notifications', { params: { limit: 1 } }); setUnread(data.unreadCount ?? 0); } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    (async () => {
      if (!localStorage.getItem(TOKEN_KEY)) return setLoading(false);
      try { const { data } = await api.get('/auth/me'); setUser(data.user); } catch { localStorage.removeItem(TOKEN_KEY); }
      setLoading(false);
    })();
  }, []);

  // Realtime: one authenticated socket per session. The server decides which rooms we join.
  useEffect(() => {
    if (!user) { disconnectSocket(); return; }
    const s = connectSocket(localStorage.getItem(TOKEN_KEY));
    refreshUnread();
    const refresh = () => window.dispatchEvent(new Event('sahulat:refresh'));
    s.on('notification:new', (n) => { setUnread((c) => c + 1); toast(n.title, { description: n.message }); refresh(); });
    ['booking:updated', 'dashboard:update', 'wallet:updated'].forEach((e) => s.on(e, refresh));
    return () => disconnectSocket();
  }, [user?._id, refreshUnread]); // eslint-disable-line

  const login = async (body) => {
    const { data } = await api.post('/auth/login', body);
    localStorage.setItem(TOKEN_KEY, data.token); setUser(data.user); return data.user;
  };
  const register = async (body) => {
    const { data } = await api.post('/auth/register', body);
    localStorage.setItem(TOKEN_KEY, data.token); setUser(data.user); return data.user;
  };
  const logout = async () => {
    try { await api.post('/auth/logout'); } catch { /* ignore */ }
    localStorage.removeItem(TOKEN_KEY); setUser(null); setUnread(0);
  };
  return <Ctx.Provider value={{ user, setUser, loading, login, register, logout, unread, setUnread, refreshUnread }}>{children}</Ctx.Provider>;
}
