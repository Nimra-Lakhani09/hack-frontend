import { Link } from 'react-router-dom';
import { BadgeCheck, Briefcase, CheckCircle2, Star, Wallet } from 'lucide-react';
import { toast } from 'sonner';
import { api, errMsg, useApi } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { fmtDate, pkr } from '../../lib/utils';
import { Badge, EmptyState, PageHeader, SkeletonRows, StatCard } from '../../components/ui';

export default function ProviderDashboard() {
  const { t, lang } = useApp();
  const { user } = useAuth();
  const me = useApi('/providers/me', null, { live: true });
  const stats = useApi('/providers/me/stats', null, { live: true });
  const jobs = useApi('/bookings', { status: 'requested', limit: 5 }, { live: true });
  const profile = me.data?.profile;
  const approved = profile?.applicationStatus === 'approved';

  const respond = async (id, status) => {
    try { await api.patch(`/bookings/${id}/status`, { status }); toast.success(status === 'accepted' ? 'Job accepted' : 'Job declined'); jobs.reload(); stats.reload(); } catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <>
      <PageHeader title={`${t('dash.welcome')}, ${user.name.split(' ')[0]}`} action={approved && <Badge tone="bg-emerald-100 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-300"><BadgeCheck size={14} />{t('prov.verified')}</Badge>} />
      {!me.loading && !approved && (
        <div className="card mb-6 flex flex-wrap items-center justify-between gap-3 border-amber-300 p-5">
          <div><p className="font-semibold">{profile ? `Application ${profile.applicationStatus}` : 'Complete your provider application'}</p>
            <p className="text-sm text-muted">You can accept jobs once an admin has verified your documents.</p></div>
          <Link to="/app/provider/apply" className="btn-primary">{t('nav.apply')}</Link>
        </div>)}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Briefcase} label="New requests" value={stats.data?.requested} tone="amber" />
        <StatCard icon={CheckCircle2} label="Completed jobs" value={stats.data?.completed} tone="accent" />
        <StatCard icon={Wallet} label="Total earnings" value={stats.data ? pkr(stats.data.earnings) : null} tone="brand" />
        <StatCard icon={Star} label="Average rating" value={stats.data?.avgRating?.toFixed(1)} hint={`${stats.data?.reviewCount ?? 0} reviews`} tone="amber" />
      </div>
      <h2 className="mb-3 mt-8 font-display text-xl font-bold">New job requests</h2>
      <div className="card overflow-hidden">
        {jobs.loading ? <SkeletonRows /> : !jobs.data?.data?.length ? <EmptyState title="No new requests" text="New bookings appear here instantly. Keep your availability up to date to get more jobs." action={<Link to="/app/provider/availability" className="btn-ghost">{t('nav.availability')}</Link>} /> :
          jobs.data.data.map((b) => (
            <div key={b._id} className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-4 last:border-0">
              <div className="min-w-0 flex-1"><Link to={`/app/bookings/${b._id}`} className="font-semibold hover:text-brand">{b.service?.name} · {b.trackingNumber}</Link>
                <p className="text-sm text-muted">{b.area} · {fmtDate(b.scheduledDate, lang).split(',')[0]} · {b.slot?.start}–{b.slot?.end} · {pkr(b.price)}</p></div>
              <button className="btn-accent !py-2" disabled={!approved} onClick={() => respond(b._id, 'accepted')}>Accept</button>
              <button className="btn-ghost !py-2 text-red-600" disabled={!approved} onClick={() => respond(b._id, 'cancelled')}>Decline</button>
            </div>))}
      </div>
    </>
  );
}
