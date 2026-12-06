import axios from 'axios';
import { useCallback, useEffect, useState } from 'react';

export const TOKEN_KEY = 'sahulat_token';
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  withCredentials: true,
});
api.interceptors.request.use((cfg) => {
  const t = localStorage.getItem(TOKEN_KEY);
  if (t) cfg.headers.Authorization = `Bearer ${t}`;
  return cfg;
});
export const errMsg = (e) => e?.response?.data?.message || e?.message || 'Something went wrong';
export const idemKey = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`);

/** GET hook. With live:true it refetches whenever a realtime event fires ('sahulat:refresh'). */
export function useApi(url, params, { live = false } = {}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const key = JSON.stringify([url, params]);
  const load = useCallback(async () => {
    if (!url) return;
    try {
      setError(null);
      const res = await api.get(url, { params });
      setData(res.data);
    } catch (e) { setError(errMsg(e)); } finally { setLoading(false); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  useEffect(() => { setLoading(true); load(); }, [load]);
  useEffect(() => {
    if (!live) return;
    const h = () => load();
    window.addEventListener('sahulat:refresh', h);
    return () => window.removeEventListener('sahulat:refresh', h);
  }, [live, load]);
  return { data, loading, error, reload: load, setData };
}
