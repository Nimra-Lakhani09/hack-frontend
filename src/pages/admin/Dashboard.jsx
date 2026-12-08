import { Link } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { BadgeCheck, CalendarCheck, CheckCircle2, Clock, Users, Wallet, Wrench, XCircle } from 'lucide-react';
import { useApi } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import { fmtDate, pkr, STATUS_META } from '../../lib/utils';
import { EmptyState, ErrorBox, PageHeader, Skeleton, SkeletonRows, StatCard, StatusBadge } from '../../components/ui';

const COLORS = { requested: '#F59E0B', accepted: '#38BDF8', on_the_way: '#818CF8', in_progress: '#A78BFA', completed: '#10B981', cancelled: '#EF4444' };
const Chart = ({ title, children, empty }) => (
  <div className="card p-5"><p className="mb-4 font-display font-bold">{title}</p>
    <div className="h-64">{empty ? <EmptyState title="No data yet" text="Charts fill in as bookings arrive." /> : <ResponsiveContainer width="100%" height="100%">{children}</ResponsiveContainer>}</div></div>);

export default function AdminDashboard() {
  const { t, lang } = useApp();
  const stats = useApi('/admin/stats', null, { live: true });
  const an = useApi('/admin/analytics', null, { live: true });
  const recent = useApi('/admin/recent', null, { live: true });
  if (stats.error) return <ErrorBox message={stats.error} onRetry={stats.reload} />;
  const s = stats.data; const a = an.data;
  const grid = 'rgb(var(--line))'; const axis = { fontSize: 12, fill: 'rgb(var(--muted))' };
  const tip = { contentStyle: { background: 'rgb(var(--surface))', border: '1px solid rgb(var(--line))', borderRadius: 12 } };

  return (
    <>
      <PageHeader title={t('nav.dashboard')} subtitle="Live marketplace overview. All figures come from the database." />
      {!s ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-28" />)}</div> : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard icon={Users} label="Customers" value={s.customers} />
          <StatCard icon={Wrench} label="Providers" value={s.providers} hint={`${s.verifiedProviders} verified`} tone="accent" />
          <StatCard icon={Clock} label="Pending applications" value={s.pendingApplications} tone="amber" />
          <StatCard icon={Wallet} label="Revenue (simulated)" value={pkr(s.revenue)} tone="accent" />
          <StatCard icon={CalendarCheck} label="Total bookings" value={s.bookings.total} />
          <StatCard icon={Clock} label="Requested" value={s.bookings.requested} tone="amber" />
          <StatCard icon={CheckCircle2} label="Completed" value={s.bookings.completed} tone="accent" />
          <StatCard icon={XCircle} label="Cancelled" value={s.bookings.cancelled} tone="red" />
        </div>)}

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Chart title="Bookings by status" empty={a && !a.byStatus?.some((x) => x.count)}>
          <PieChart><Pie data={(a?.byStatus || []).map((x) => ({ ...x, name: STATUS_META[x.status]?.label }))} dataKey="count" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={2}>
            {(a?.byStatus || []).map((x) => <Cell key={x.status} fill={COLORS[x.status]} />)}</Pie><Tooltip {...tip} /><Legend /></PieChart>
        </Chart>
        <Chart title="Revenue, last 14 days" empty={a && !a.revenueByDay?.length}>
          <LineChart data={a?.revenueByDay || []}><CartesianGrid stroke={grid} strokeDasharray="3 3" /><XAxis dataKey="date" tick={axis} /><YAxis tick={axis} /><Tooltip {...tip} formatter={(v) => pkr(v)} />
            <Line type="monotone" dataKey="revenue" stroke="#6246E0" strokeWidth={3} dot={false} /></LineChart>
        </Chart>
        <Chart title="Bookings by category" empty={a && !a.byCategory?.length}>
          <BarChart data={a?.byCategory || []}><CartesianGrid stroke={grid} strokeDasharray="3 3" /><XAxis dataKey="category" tick={axis} /><YAxis tick={axis} allowDecimals={false} /><Tooltip {...tip} />
            <Bar dataKey="count" fill="#10B981" radius={[8, 8, 0, 0]} /></BarChart>
        </Chart>
        <Chart title="Bookings by area" empty={a && !a.byArea?.length}>
          <BarChart data={a?.byArea || []} layout="vertical"><CartesianGrid stroke={grid} strokeDasharray="3 3" /><XAxis type="number" tick={axis} allowDecimals={false} /><YAxis type="category" dataKey="area" tick={axis} width={110} /><Tooltip {...tip} />
            <Bar dataKey="count" fill="#8B7CF6" radius={[0, 8, 8, 0]} /></BarChart>
        </Chart>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="card overflow-hidden"><div className="flex justify-between border-b border-line px-4 py-3"><p className="font-display font-bold">Recent bookings</p><Link to="/app/bookings" className="text-sm font-semibold text-brand">{t('common.view')}</Link></div>
          {recent.loading ? <SkeletonRows rows={4} /> : !recent.data?.bookings?.length ? <EmptyState title="No bookings yet" /> : recent.data.bookings.map((b) => (
            <Link key={b._id} to={`/app/bookings/${b._id}`} className="flex items-center gap-3 border-b border-line px-4 py-3 last:border-0 hover:bg-brand-soft">
              <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{b.service?.name}</p><p className="text-xs text-muted">{b.trackingNumber} · {b.customer?.name}</p></div><StatusBadge status={b.status} /></Link>))}</div>
        <div className="card overflow-hidden"><div className="flex justify-between border-b border-line px-4 py-3"><p className="font-display font-bold">Recent transactions</p></div>
          {recent.loading ? <SkeletonRows rows={4} /> : !recent.data?.transactions?.length ? <EmptyState title="No transactions yet" /> : recent.data.transactions.map((x) => (
            <div key={x._id} className="flex items-center gap-3 border-b border-line px-4 py-3 last:border-0">
              <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold capitalize">{x.type.replace('_', ' ')}</p><p className="font-mono text-xs text-muted">{x.reference} · {fmtDate(x.createdAt, lang)}</p></div>
              <p className="text-sm font-semibold tabular-nums">{pkr(x.amount)}</p></div>))}</div>
      </div>
    </>
  );
}
