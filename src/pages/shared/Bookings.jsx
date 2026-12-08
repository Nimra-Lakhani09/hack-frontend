import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CalendarX2 } from 'lucide-react';
import { useApi } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { STATUS_META, fmtDate, pkr } from '../../lib/utils';
import { EmptyState, ErrorBox, PageHeader, Pagination, SkeletonRows, StatusBadge, Tabs } from '../../components/ui';

export default function Bookings() {
  const { t, lang } = useApp();
  const { user } = useAuth();
  const [sp] = useSearchParams();
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [q, setQ] = useState(sp.get('q') || '');
  const { data, loading, error, reload } = useApi('/bookings', { status: status || undefined, q: q || undefined, page, limit: 10 }, { live: true });
  const tabs = [{ value: '', label: t('common.all') }, ...Object.entries(STATUS_META).map(([value, m]) => ({ value, label: m.label }))];
  const showPeople = user.role !== 'customer';

  return (
    <>
      <PageHeader title={user.role === 'provider' ? t('nav.jobs') : t('nav.bookings')} />
      <div className="mb-4 space-y-3">
        <input className="input max-w-sm" placeholder="SH-2026-0001" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} aria-label="Search by tracking number" />
        <Tabs items={tabs} value={status} onChange={(v) => { setStatus(v); setPage(1); }} />
      </div>
      <div className="card overflow-hidden">
        {error ? <ErrorBox message={error} onRetry={reload} /> : loading ? <SkeletonRows rows={5} /> : !data?.data?.length ? (
          <EmptyState icon={CalendarX2} title="No bookings found" text="When bookings match this filter they will appear here." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px]">
              <thead className="border-b border-line bg-brand-soft/50"><tr>
                <th className="th">Tracking</th><th className="th">Service</th>{showPeople && <th className="th">{user.role === 'admin' ? 'Customer / Provider' : 'Customer'}</th>}
                <th className="th">{t('common.date')}</th><th className="th">{t('common.amount')}</th><th className="th">{t('common.status')}</th><th className="th" />
              </tr></thead>
              <tbody>{data.data.map((b) => (
                <tr key={b._id} className="border-b border-line last:border-0 hover:bg-brand-soft/40">
                  <td className="td font-semibold tabular-nums">{b.trackingNumber}</td>
                  <td className="td">{b.service?.name}</td>
                  {showPeople && <td className="td text-muted">{b.customer?.name}{user.role === 'admin' && <> / {b.provider?.name}</>}</td>}
                  <td className="td text-muted">{fmtDate(b.scheduledDate, lang)}</td>
                  <td className="td tabular-nums">{pkr(b.price)}</td>
                  <td className="td"><StatusBadge status={b.status} /></td>
                  <td className="td text-end"><Link className="font-semibold text-brand" to={`/app/bookings/${b._id}`}>{t('common.view')}</Link></td>
                </tr>))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination page={data?.page} pages={data?.pages} onChange={setPage} />
      </div>
    </>
  );
}
