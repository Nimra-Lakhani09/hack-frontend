import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Moon, ShieldCheck, Sun, Wallet, BellRing, QrCode, Languages, ArrowRight, Sparkles, Star, CheckCircle2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { STATUS_FLOW, STATUS_META } from '../../lib/utils';

import Photo from '../../components/Photo';
import { CATEGORY_IMG } from '../../lib/images';

const CATS = ['home', 'health', 'bills', 'tutoring'];

// Scroll-reveal wrapper: fades/slides children in once they enter the viewport
function Reveal({ as: Tag = 'div', delay = 0, className = '', children, ...rest }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!('IntersectionObserver' in window)) { el.classList.add('in'); return; }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { el.classList.add('in'); io.disconnect(); }
    }, { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <Tag ref={ref} className={`reveal ${className}`} style={{ '--d': `${delay}s` }} {...rest}>{children}</Tag>;
}

export default function Landing() {
  const { t, lang, setLang, theme, toggleTheme } = useApp();
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-bg text-ink selection:bg-brand selection:text-white">
      {/* Header */}
      <header className="glass sticky top-0 z-40 border-b border-line/55 px-4 py-3 sm:px-8 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Link to="/" className="flex items-center gap-3 font-display text-2xl font-extrabold tracking-tight">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-tr from-brand to-accent text-white shadow-lg shadow-brand/30">
              <ShieldCheck size={22} />
            </span>
            <span className="bg-gradient-to-r from-ink via-brand to-accent bg-clip-text text-transparent">Profix</span>
          </Link>
          
          <div className="flex items-center gap-2.5">
            <button className="btn-ghost !px-3 !py-2 text-xs font-bold" onClick={() => setLang(lang === 'en' ? 'ur' : 'en')}>
              <Languages size={15} /> {lang === 'en' ? 'اردو' : 'EN'}
            </button>
            <button className="btn-ghost !px-3 !py-2" onClick={toggleTheme} aria-label="Toggle theme">
              {theme === 'dark' ? <Sun size={16} className="text-amber-400" /> : <Moon size={16} className="text-indigo-600" />}
            </button>
            {user ? (
              <Link to="/app/dashboard" className="btn-primary">Dashboard</Link>
            ) : (
              <>
                <Link to="/login" className="btn-ghost hidden sm:inline-flex">{t('common.login')}</Link>
                <Link to="/signup" className="btn-primary">Get Started</Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden px-4 pb-10 pt-6 sm:pb-16 sm:pt-8 lg:pb-20 lg:pt-10">
        <div className="pointer-events-none absolute -top-32 left-1/4 -z-10 h-96 w-96 rounded-full bg-brand/20 blur-[120px] animate-blob" />
        <div className="pointer-events-none absolute top-1/3 right-0 -z-10 h-80 w-80 rounded-full bg-accent/20 blur-[120px] animate-blob" style={{ animationDelay: '-6s' }} />
        
        <div className="mx-auto grid max-w-7xl items-start gap-12 lg:grid-cols-2 lg:gap-16">
          {/* Left: text pinned to the top of the hero */}
          <div className="min-w-0 space-y-6 text-start">
            <div className="inline-flex items-center gap-2 rounded-full bg-brand-soft px-4 py-1.5 text-xs font-bold text-brand shadow-sm border border-brand/20 animate-slideIn">
              <Sparkles size={14} className="animate-pulse" /> Pakistan's Premier Service Ecosystem
            </div>
            
            <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-6xl lg:text-7xl leading-[1.08]">
              <span className="block overflow-hidden pb-[0.12em]">
                <span className="block animate-lineUp" style={{ animationDelay: '.15s' }}>Expert Services,</span>
              </span>
              <span className="block overflow-hidden pb-[0.15em]">
                <span className="block animate-lineUp" style={{ animationDelay: '.35s' }}>
                  <span className="gradient-text">Delivered Instantly.</span>
                </span>
              </span>
            </h1>
            
            <p className="max-w-xl text-lg text-muted leading-relaxed animate-fadeUp" style={{ animationDelay: '.55s' }}>
              Seamlessly connect with verified local professionals for AC repair, tutoring, plumbing, and health care with real-time tracking and digital wallet protection.
            </p>
            
            <div className="flex flex-wrap gap-4 pt-4 animate-fadeUp" style={{ animationDelay: '.7s' }}>
              <Link to={user ? '/app/services' : '/signup'} className="btn-primary group !px-8 !py-4 text-base shadow-xl shadow-brand/25">
                Explore Services <ArrowRight size={18} className="transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
              <Link to="/signup" state={{ role: 'provider' }} className="btn-ghost !px-8 !py-4 text-base">
                Become a Provider
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-6 text-xs text-muted font-semibold">
              <span className="flex items-center gap-1.5 animate-slideIn" style={{ animationDelay: '0.90s' }}><CheckCircle2 size={16} className="text-accent" /> 100% Verified Experts</span>
              <span className="flex items-center gap-1.5 animate-slideIn" style={{ animationDelay: '1.05s' }}><CheckCircle2 size={16} className="text-accent" /> Secure Wallet Escrow</span>
              <span className="flex items-center gap-1.5 animate-slideIn" style={{ animationDelay: '1.20s' }}><CheckCircle2 size={16} className="text-accent" /> Live QR Tracking</span>
            </div>
          </div>

          <div className="min-w-0 space-y-5">
          <div className="grid grid-cols-2 gap-3">
            {CATS.map((c, i) => (
              <div key={c} className="group relative animate-fadeUp" style={{ animationDelay: `${0.3 + i * 0.12}s` }}>
                <div className="animate-float-slow" style={{ animationDelay: `${-i * 1.4}s` }}>
                <Photo src={CATEGORY_IMG[c]} alt={t(`cat.${c}`)}
                  className={`h-32 sm:h-44 rounded-3xl transition-transform duration-500 group-hover:scale-[1.03] ${i === 0 || i === 3 ? 'rounded-tl-[4rem] rounded-br-[4rem]' : ''}`} />
                <span className="absolute bottom-2 start-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-surface/90 px-3 py-1 text-xs font-bold backdrop-blur">
                  {t(`cat.${c}`)}
                </span>
                </div>
              </div>
            ))}
          </div>
          {/* Interactive Live Tracking Card */}
          <div className="card relative animate-fadeUp p-6 sm:p-8 shadow-2xl border border-brand/20 bg-surface/80 backdrop-blur-2xl" style={{ animationDelay: '.8s' }} dir="ltr">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
              <div>
                <p className="text-xs font-semibold text-muted uppercase tracking-wider">Live Booking ID</p>
                <p className="font-display text-2xl font-extrabold tracking-wide text-ink">PRX-2026-0981</p>
              </div>
              <span className="rounded-full bg-accent/15 px-3.5 py-1.5 text-xs font-bold text-accent border border-accent/30 animate-pulse">
                ⚡ Active Job · DHA Phase 6
              </span>
            </div>

            <ol className="mt-6 space-y-4">
              {STATUS_FLOW.map((s, i) => (
                <li key={s} className="flex items-center gap-3.5 animate-slideIn" style={{ animationDelay: `${1.1 + i * 0.35}s` }}>
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-accent text-xs font-black text-white shadow-md shadow-accent/30 animate-popIn" style={{ animationDelay: `${1.25 + i * 0.35}s` }}>
                    ✓
                  </span>
                  <div>
                    <p className="text-sm font-bold">{STATUS_META[s].label}</p>
                    <p className="text-[11px] text-muted">Completed successfully</p>
                  </div>
                  <span className="ms-auto text-xs font-bold text-muted bg-surface/50 px-2 py-1 rounded-lg">
                    {['09:30 AM', '09:45 AM', '10:15 AM', '11:00 AM', '11:45 AM'][i]}
                  </span>
                </li>
              ))}
            </ol>

            <div className="mt-6 flex items-center justify-between rounded-xl bg-brand-soft/60 p-4 border border-brand/20">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand text-white font-bold">Rs</span>
                <div>
                  <p className="text-xs font-bold text-muted">Paid Securely via Profix Wallet</p>
                  <p className="font-display text-base font-extrabold text-ink">Rs 3,500 · QR Receipt Ready</p>
                </div>
              </div>
              <Star className="fill-amber-400 text-amber-400" size={22} />
            </div>
          </div>
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="mx-auto max-w-7xl px-4 py-16">
        <Reveal className="flex items-center justify-between mb-8">
          <div>
            <h2 className="font-display text-3xl font-extrabold">Top Professional Categories</h2>
            <p className="text-sm text-muted mt-1">Tap any category to instantly book certified experts.</p>
          </div>
        </Reveal>
        
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {CATS.map((c, i) => (
            <Reveal as={Link} key={c} delay={i * 0.1} to={user ? `/app/services?category=${c}` : '/signup'} className="card group overflow-hidden p-6 hover:border-brand/60 hover:shadow-2xl hover:shadow-brand/20">
              <Photo src={CATEGORY_IMG[c]} alt={t(`cat.${c}`)} className="-mx-6 -mt-6 h-44" />
              <p className="mt-5 font-display text-xl font-bold">{t(`cat.${c}`)}</p>
              <p className="mt-2 text-sm text-muted line-clamp-2">{t(`cat.${c}.d`)}</p>
              <div className="mt-5 flex items-center gap-1.5 text-xs font-bold text-brand">
                Browse Experts <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Interactive Feature Cards (Clickable) */}
      <section className="mx-auto max-w-7xl px-4 py-16 border-t border-line">
        <Reveal className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="font-display text-3xl font-extrabold">Built for Speed & Security</h2>
          <p className="text-sm text-muted mt-2">Explore our powerful core modules designed for zero glitches.</p>
        </Reveal>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <Reveal as={Link} delay={0.0} to="/app/notifications" className="card group p-6 hover:border-brand/50">
            <span className="grid h-12 w-12 place-items-center rounded-xl bg-brand-soft text-brand mb-4 group-hover:bg-brand group-hover:text-white group-hover:scale-110 group-hover:-rotate-6 transition-all duration-300">
              <BellRing size={24} />
            </span>
            <h3 className="font-display text-lg font-bold">Live updates</h3>
            <p className="mt-2 text-sm text-muted">Status changes reach you the moment a provider taps them in real time.</p>
          </Reveal>

          <Reveal as={Link} delay={0.1} to="/app/wallet" className="card group p-6 hover:border-brand/50">
            <span className="grid h-12 w-12 place-items-center rounded-xl bg-brand-soft text-brand mb-4 group-hover:bg-brand group-hover:text-white group-hover:scale-110 group-hover:-rotate-6 transition-all duration-300">
              <Wallet size={24} />
            </span>
            <h3 className="font-display text-lg font-bold">Wallet payments</h3>
            <p className="mt-2 text-sm text-muted">Top up once, pay for any booking securely with instant atomic deductions.</p>
          </Reveal>

          <Reveal as={Link} delay={0.2} to="/app/bookings" className="card group p-6 hover:border-brand/50">
            <span className="grid h-12 w-12 place-items-center rounded-xl bg-brand-soft text-brand mb-4 group-hover:bg-brand group-hover:text-white group-hover:scale-110 group-hover:-rotate-6 transition-all duration-300">
              <QrCode size={24} />
            </span>
            <h3 className="font-display text-lg font-bold">QR receipts</h3>
            <p className="mt-2 text-sm text-muted">Scan any receipt QR code to instantly open a public verification tracking page.</p>
          </Reveal>

          <Reveal as="button" delay={0.3} onClick={() => setLang(lang === 'en' ? 'ur' : 'en')} className="card text-start group p-6 hover:border-brand/50 w-full">
            <span className="grid h-12 w-12 place-items-center rounded-xl bg-brand-soft text-brand mb-4 group-hover:bg-brand group-hover:text-white group-hover:scale-110 group-hover:-rotate-6 transition-all duration-300">
              <Languages size={24} />
            </span>
            <h3 className="font-display text-lg font-bold">English & Urdu</h3>
            <p className="mt-2 text-sm text-muted">Full right-to-left layout support in Urdu with native font styling.</p>
          </Reveal>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-line py-10 text-center text-sm text-muted bg-surface/40">
        <div className="mx-auto max-w-7xl px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 Profix · Pakistan’s Ultimate Service Ecosystem</p>
          <div className="flex gap-6 font-semibold text-xs">
            <Link to="/login" className="hover:text-brand">Sign In</Link>
            <Link to="/signup" className="hover:text-brand">Create Account</Link>
            <Link to="/app/services" className="hover:text-brand">All Services</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}