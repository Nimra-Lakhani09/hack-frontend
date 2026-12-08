import { Link } from 'react-router-dom';
import { CalendarCheck, CheckCircle2, Wallet } from 'lucide-react';
import { useApi } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { CATEGORY_EMOJI, fmtDate, pkr } from '../../lib/utils';
import { EmptyState, PageHeader, SkeletonRows, StatCard, StatusBadge } from '../../components/ui';
import Photo from '../../components/Photo';
import { CATEGORY_IMG } from '../../lib/images';

export default function CustomerDashboard() {
  const { t, lang } = useApp();
  const { user } = useAuth();
  const bookings = useApi('/bookings', { limit: 5 }, { live: true });
  const wallet = useApi('/wallet', null, { live: true });
  const stats = useApi('/bookings/summary', null, { live: true });
  const list = bookings.data?.data || [];
  return (
    <>
      <PageHeader title={`${t('dash.welcome')}, ${user.name.split(' ')[0]}`} subtitle={t('tagline')}
        action={<Link to="/app/services" className="btn-primary">{t('landing.cta')}</Link>} />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={Wallet} label={t('dash.balance')} value={wallet.data ? pkr(wallet.data.wallet.balance) : null} hint={t('wallet.sim')} tone="accent" />
        <StatCard icon={CalendarCheck} label={t('dash.active')} value={stats.data?.active} tone="brand" />
        <StatCard icon={CheckCircle2} label="Completed" value={stats.data?.completed} tone="accent" />
      </div>

      <h2 className="mb-3 mt-8 font-display text-xl font-bold">{t('nav.services')}</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {['home', 'health', 'bills', 'tutoring'].map((c) => (
          <Link key={c} to={`/app/services?category=${c}`} className="card group overflow-hidden text-center hover:border-brand">
            <Photo src={CATEGORY_IMG[c]} alt="" className="h-28" /><p className="p-3 text-sm font-semibold">{t(`cat.${c}`)}</p>
          </Link>
        ))}
      </div>

      <h2 className="mb-3 mt-8 font-display text-xl font-bold">{t('dash.recent')}</h2>
      <div className="card overflow-hidden">
        {bookings.loading ? <SkeletonRows /> : list.length === 0 ? (
          <EmptyState title="No bookings yet" text="Pick a service and your first booking will show up here with live tracking." action={<Link to="/app/services" className="btn-primary">{t('landing.cta')}</Link>} />
        ) : list.map((b) => (
          <Link key={b._id} to={`/app/bookings/${b._id}`} className="flex items-center gap-3 border-b border-line px-4 py-3 last:border-0 hover:bg-brand-soft">
            <span className="text-2xl">{CATEGORY_EMOJI[b.service?.category]}</span>
            <div className="min-w-0 flex-1"><p className="truncate font-semibold">{b.service?.name}</p><p className="text-xs text-muted">{b.trackingNumber} · {fmtDate(b.scheduledDate, lang)}</p></div>
            <StatusBadge status={b.status} />
          </Link>
        ))}
      </div>
    </>
  );
}
