import { useEffect, useState } from 'react';
import { Users } from 'lucide-react';
import { useApi } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import { fmtDay } from '../../lib/utils';
import { EmptyState, ErrorBox, PageHeader, Pagination, SkeletonRows } from '../../components/ui';

export default function AdminCustomers() {
  const { t, lang } = useApp();
  const [q, setQ] = useState(''); const [dq, setDq] = useState(''); const [page, setPage] = useState(1);
  useEffect(() => { const id = setTimeout(() => { setDq(q); setPage(1); }, 300); return () => clearTimeout(id); }, [q]);
  const { data, loading, error, reload } = useApi('/admin/customers', { q: dq || undefined, page, limit: 10 });
  return (
    <>
      <PageHeader title={t('nav.customers')} />
      <input className="input mb-4 max-w-sm" placeholder="Search by name, email or phone" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="card overflow-hidden">
        {error ? <ErrorBox message={error} onRetry={reload} /> : loading ? <SkeletonRows rows={6} /> : !data?.data?.length ? <EmptyState icon={Users} title="No customers found" /> : (
          <div className="overflow-x-auto"><table className="w-full min-w-[640px]"><thead className="border-b border-line bg-brand-soft/50"><tr>
            <th className="th">Name</th><th className="th">Email</th><th className="th">Phone</th><th className="th">Bookings</th><th className="th">Joined</th></tr></thead>
            <tbody>{data.data.map((c) => (<tr key={c._id} className="border-b border-line last:border-0"><td className="td font-semibold">{c.name}</td><td className="td text-muted">{c.email}</td>
              <td className="td text-muted">{c.phone}</td><td className="td tabular-nums">{c.bookingCount ?? 0}</td><td className="td text-muted">{fmtDay(c.createdAt, lang)}</td></tr>))}</tbody></table></div>)}
        <Pagination page={data?.page} pages={data?.pages} onChange={setPage} />
      </div>
    </>
  );
}
