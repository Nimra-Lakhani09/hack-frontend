import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Bell, CalendarClock, CalendarCheck, FileBarChart, Home, LayoutDashboard, LogOut, Menu, Moon, Receipt, Search, Settings, ShieldCheck, Star, Sun, Users, Wallet, Wrench, X, BadgeCheck, ClipboardList } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { cn } from '../lib/utils';
import AIAssistant from './AIAssistant';

const NAV = {
  customer: [
    ['/app/dashboard', 'nav.dashboard', LayoutDashboard], ['/app/services', 'nav.services', Wrench], ['/app/bookings', 'nav.bookings', CalendarCheck],
    ['/app/wallet', 'nav.wallet', Wallet], ['/app/transactions', 'nav.transactions', Receipt], ['/app/reviews', 'nav.reviews', Star],
    ['/app/notifications', 'nav.notifications', Bell], ['/app/settings', 'nav.settings', Settings],
  ],
  provider: [
    ['/app/dashboard', 'nav.dashboard', LayoutDashboard], ['/app/bookings', 'nav.jobs', CalendarCheck], ['/app/provider/availability', 'nav.availability', CalendarClock],
    ['/app/provider/apply', 'nav.apply', ClipboardList], ['/app/wallet', 'nav.wallet', Wallet], ['/app/transactions', 'nav.transactions', Receipt],
    ['/app/reviews', 'nav.reviews', Star], ['/app/notifications', 'nav.notifications', Bell], ['/app/settings', 'nav.settings', Settings],
  ],
  admin: [
    ['/app/dashboard', 'nav.dashboard', LayoutDashboard], ['/app/admin/providers', 'nav.providers', BadgeCheck], ['/app/admin/customers', 'nav.customers', Users],
    ['/app/bookings', 'nav.bookings', CalendarCheck], ['/app/reviews', 'nav.reviews', Star], ['/app/reports', 'nav.reports', FileBarChart],
    ['/app/notifications', 'nav.notifications', Bell], ['/app/settings', 'nav.settings', Settings],
  ],
};

export default function AppShell() {
  const { t, lang, setLang, theme, toggleTheme } = useApp();
  const { user, logout, unread } = useAuth();
  const nav = useNavigate();
  const [drawer, setDrawer] = useState(false);
  const [menu, setMenu] = useState(false);
  const [q, setQ] = useState('');
  const menuRef = useRef(null);
  const items = NAV[user.role] || [];

  useEffect(() => {
    const h = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setMenu(false); };
    document.addEventListener('mousedown', h); return () => document.removeEventListener('mousedown', h);
  }, []);

  const link = ({ isActive }) => cn('flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition',
    isActive ? 'bg-brand text-white dark:text-navy' : 'text-muted hover:bg-brand-soft hover:text-ink');

  const NavList = ({ onClick }) => (
    <nav className="space-y-1">
      {items.map(([to, key, Icon]) => (
        <NavLink key={to} to={to} onClick={onClick} className={link}>
          <Icon size={18} /> <span className="flex-1">{t(key)}</span>
          {key === 'nav.notifications' && unread > 0 && <span className="rounded-full bg-accent px-1.5 text-xs font-bold text-white dark:text-navy">{unread}</span>}
        </NavLink>
      ))}
    </nav>
  );

  const search = (e) => { e.preventDefault(); if (q.trim()) nav(user.role === 'customer' ? `/app/services?q=${encodeURIComponent(q)}` : `/app/bookings?q=${encodeURIComponent(q)}`); };

  return (
    <div className="min-h-screen lg:flex">
      <aside className="no-print sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-e border-line bg-surface p-4 lg:flex">
        <Link to="/" className="mb-6 flex items-center gap-2 px-2 font-display text-xl font-extrabold"><span className="grid h-9 w-9 place-items-center rounded-xl bg-brand text-white dark:text-navy"><ShieldCheck size={20} /></span>{t('appName')}</Link>
        <div className="flex-1 overflow-y-auto"><NavList /></div>
        <p className="px-2 text-xs text-muted">{t('tagline')}</p>
      </aside>

      {drawer && (
        <div className="fixed inset-0 z-50 lg:hidden" onClick={() => setDrawer(false)}>
          <div className="absolute inset-0 bg-navy/50" />
          <aside className="absolute inset-y-0 start-0 w-72 bg-surface p-4" onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between"><span className="font-display text-xl font-extrabold">{t('appName')}</span><button onClick={() => setDrawer(false)} aria-label="Close"><X /></button></div>
            <NavList onClick={() => setDrawer(false)} />
          </aside>
        </div>
      )}

      <div className="min-w-0 flex-1">
        <header className="no-print glass sticky top-0 z-30 flex items-center gap-3 px-4 py-3 sm:px-6">
          <button className="lg:hidden" onClick={() => setDrawer(true)} aria-label="Menu"><Menu /></button>
          <form onSubmit={search} className="relative hidden max-w-md flex-1 sm:block">
            <Search size={16} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-muted" />
            <input className="input !ps-9" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('common.search')} />
          </form>
          <div className="ms-auto flex items-center gap-1.5">
            <button className="btn-ghost !px-3 !py-2" onClick={() => setLang(lang === 'en' ? 'ur' : 'en')} aria-label="Language">{lang === 'en' ? 'اردو' : 'EN'}</button>
            <button className="btn-ghost !px-3 !py-2" onClick={toggleTheme} aria-label="Toggle theme">{theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}</button>
            <Link to="/app/notifications" className="btn-ghost relative !px-3 !py-2" aria-label={t('nav.notifications')}>
              <Bell size={16} />{unread > 0 && <span className="absolute -end-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-[10px] font-bold text-white dark:text-navy">{unread}</span>}
            </Link>
            <div className="relative" ref={menuRef}>
              <button onClick={() => setMenu((m) => !m)} className="flex items-center gap-2 rounded-xl border border-line bg-surface px-2 py-1.5" aria-haspopup="menu" aria-expanded={menu}>
                <span className="grid h-7 w-7 place-items-center rounded-lg bg-brand text-sm font-bold text-white dark:text-navy">{user.name?.[0]?.toUpperCase()}</span>
                <span className="hidden text-sm font-medium sm:block">{user.name?.split(' ')[0]}</span>
              </button>
              {menu && (
                <div className="card absolute end-0 mt-2 w-56 p-2" role="menu">
                  <div className="px-3 py-2"><p className="truncate text-sm font-semibold">{user.name}</p><p className="truncate text-xs text-muted">{user.email} · {user.role}</p></div>
                  <Link to="/app/settings" onClick={() => setMenu(false)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-brand-soft"><Settings size={15} />{t('nav.settings')}</Link>
                  <button onClick={async () => { await logout(); nav('/'); }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-brand-soft"><LogOut size={15} />{t('common.logout')}</button>
                </div>
              )}
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-6xl p-4 pb-28 sm:p-6 lg:pb-10"><Outlet /></main>
      </div>

      <nav className="no-print glass fixed inset-x-0 bottom-0 z-30 flex justify-around py-2 lg:hidden">
        {items.slice(0, 4).map(([to, key, Icon]) => (
          <NavLink key={to} to={to} className={({ isActive }) => cn('flex flex-col items-center gap-0.5 px-3 py-1 text-[11px]', isActive ? 'text-brand' : 'text-muted')}><Icon size={20} />{t(key)}</NavLink>
        ))}
        <button onClick={() => setDrawer(true)} className="flex flex-col items-center gap-0.5 px-3 py-1 text-[11px] text-muted"><Menu size={20} />{t('nav.more')}</button>
      </nav>
      {user.role === 'customer' && <AIAssistant />}
    </div>
  );
}
