import { useEffect, useState } from 'react';
import { BadgeCheck, ExternalLink, UserX } from 'lucide-react';
import { toast } from 'sonner';
import { api, errMsg, useApi } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import { fmtDay } from '../../lib/utils';
import { Badge, EmptyState, PageHeader, Pagination, SkeletonRows, Tabs } from '../../components/ui';

const TONE = { pending: 'bg-amber-100 text-amber-800', approved: 'bg-emerald-100 text-emerald-800', rejected: 'bg-red-100 text-red-800', suspended: 'bg-red-100 text-red-800' };

export default function AdminProviders() {
  const { t, lang } = useApp();
  const [status, setStatus] = useState('pending');
  const [q, setQ] = useState(''); const [dq, setDq] = useState('');
  const [page, setPage] = useState(1);
  const [notes, setNotes] = useState({});
  const [busy, setBusy] = useState(null);
  useEffect(() => { const id = setTimeout(() => { setDq(q); setPage(1); }, 300); return () => clearTimeout(id); }, [q]);
  const { data, loading, reload } = useApi('/admin/providers', { status: status || undefined, q: dq || undefined, page, limit: 6 }, { live: true });

  const act = async (id, action) => {
    if (action !== 'approve' && !(notes[id] || '').trim()) return toast.error('Add a note so the provider knows why');
    setBusy(id);
    try { await api.patch(`/admin/providers/${id}/verify`, { action, note: notes[id] }); toast.success(`Provider ${action}d`); reload(); } catch (e) { toast.error(errMsg(e)); } finally { setBusy(null); }
  };
  const tabs = ['pending', 'approved', 'rejected', 'suspended', ''].map((v) => ({ value: v, label: v ? v[0].toUpperCase() + v.slice(1) : t('common.all') }));

  return (
    <>
      <PageHeader title={t('admin.verify')} subtitle="Review documents, then approve, reject or suspend." />
      <div className="mb-4 space-y-3"><input className="input max-w-sm" placeholder="Search by name or email" value={q} onChange={(e) => setQ(e.target.value)} /><Tabs items={tabs} value={status} onChange={(v) => { setStatus(v); setPage(1); }} /></div>
      {loading ? <div className="card"><SkeletonRows rows={3} /></div> : !data?.data?.length ? <div className="card"><EmptyState icon={UserX} title="No providers here" text="Applications that match this filter will appear here." /></div> : (
        <div className="space-y-4">{data.data.map((p) => (
          <div key={p._id} className="card p-5">
            <div className="flex flex-wrap items-start gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-brand font-bold text-white dark:text-navy">{p.user?.name?.[0]}</span>
              <div className="min-w-0 flex-1"><p className="flex items-center gap-1 font-semibold">{p.user?.name}{p.applicationStatus === 'approved' && <BadgeCheck size={16} className="text-accent" />}</p>
                <p className="text-sm text-muted">{p.user?.email} · {p.user?.phone}</p></div>
              <Badge tone={TONE[p.applicationStatus]}>{p.applicationStatus}</Badge>
            </div>
            <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
              <div><dt className="text-muted">Categories</dt><dd className="font-medium">{p.categories?.join(', ')}</dd></div>
              <div><dt className="text-muted">Areas</dt><dd className="font-medium">{p.areas?.join(', ')}</dd></div>
              <div><dt className="text-muted">Applied</dt><dd className="font-medium">{fmtDay(p.createdAt, lang)} · {p.experienceYears} yrs</dd></div>
            </dl>
            {p.bio && <p className="mt-3 text-sm text-muted">{p.bio}</p>}
            <div className="mt-3 flex flex-wrap gap-2">{p.documents?.map((d) => (
              <a key={d.url} href={d.url} target="_blank" rel="noreferrer" className="btn-ghost !py-1.5 text-xs"><ExternalLink size={13} />{d.label}</a>))}</div>
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-4">
              <input className="input min-w-48 flex-1" placeholder="Note for the provider (required to reject or suspend)" value={notes[p._id] || ''} onChange={(e) => setNotes({ ...notes, [p._id]: e.target.value })} />
              {p.applicationStatus !== 'approved' && <button disabled={busy === p._id} className="btn-accent" onClick={() => act(p._id, 'approve')}>{t('admin.approve')}</button>}
              {p.applicationStatus === 'pending' && <button disabled={busy === p._id} className="btn-ghost text-red-600" onClick={() => act(p._id, 'reject')}>{t('admin.reject')}</button>}
              {p.applicationStatus === 'approved' && <button disabled={busy === p._id} className="btn-danger" onClick={() => act(p._id, 'suspend')}>{t('admin.suspend')}</button>}
            </div>
          </div>))}
          <div className="card"><Pagination page={data.page} pages={data.pages} onChange={setPage} /></div>
        </div>)}
    </>
  );
}
