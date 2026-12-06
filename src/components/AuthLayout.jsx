import { Link } from 'react-router-dom';
import { Moon, ShieldCheck, Sun } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function AuthLayout({ title, subtitle, children, footer }) {
  const { t, lang, setLang, theme, toggleTheme } = useApp();
  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_1.1fr]">
      <div className="relative hidden overflow-hidden bg-navy p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <Link to="/" className="flex items-center gap-2 font-display text-2xl font-extrabold"><span className="grid h-10 w-10 place-items-center rounded-xl bg-brand"><ShieldCheck /></span>{t('appName')}</Link>
        <div>
          <p className="font-display text-4xl font-extrabold leading-tight">{t('tagline')}</p>
          <p className="mt-4 max-w-sm text-white/70">{t('landing.sub')}</p>
        </div>
        <p className="text-sm text-white/50">Karachi · Lahore · Islamabad</p>
        <div className="pointer-events-none absolute -bottom-24 -end-24 h-80 w-80 rounded-full bg-brand/40 blur-3xl" />
      </div>
      <div className="flex flex-col p-6 sm:p-10">
        <div className="flex justify-end gap-2">
          <button className="btn-ghost !px-3 !py-2" onClick={() => setLang(lang === 'en' ? 'ur' : 'en')}>{lang === 'en' ? 'اردو' : 'EN'}</button>
          <button className="btn-ghost !px-3 !py-2" onClick={toggleTheme} aria-label="Toggle theme">{theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}</button>
        </div>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-8">
          <h1 className="font-display text-3xl font-extrabold">{title}</h1>
          {subtitle && <p className="mt-2 text-muted">{subtitle}</p>}
          <div className="mt-8">{children}</div>
          <div className="mt-6 text-center text-sm text-muted">{footer}</div>
        </div>
      </div>
    </div>
  );
}
