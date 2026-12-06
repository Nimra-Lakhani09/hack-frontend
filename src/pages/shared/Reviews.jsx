import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MessageSquareOff } from 'lucide-react';
import { toast } from 'sonner';
import { api, errMsg, useApi } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { fmtDay } from '../../lib/utils';
import { Badge, EmptyState, PageHeader, Pagination, SkeletonRows, Stars } from '../../components/ui';

function ReviewForm({ booking, onDone }) {
  const { t } = useApp();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    if (!rating) return toast.error('Choose a star rating');
    if (comment.trim().length < 5) return toast.error('Write at least a few words');
    setBusy(true);
    try { await api.post('/reviews', { bookingId: booking._id, rating, comment }); toast.success('Review submitted'); onDone(); }
    catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };
  return (
    <form onSubmit={submit} className="card space-y-3 p-5">
      <p className="font-semibold">{booking.service?.name} <span className="text-sm font-normal text-muted">· {booking.provider?.name} · {booking.trackingNumber}</span></p>
      <Stars value={rating} onChange={setRating} size={26} />
      <textarea className="input" rows={3} maxLength={500} placeholder={t('rev.comment')} value={comment} onChange={(e) => setComment(e.target.value)} />
      <button className="btn-primary" disabled={busy}>{t('rev.submit')}</button>
    </form>
  );
}

export default function Reviews() {
  const { t, lang } = useApp();
  const { user } = useAuth();
  const [sp] = useSearchParams();
  const [page, setPage] = useState(1);
  const list = useApi('/reviews', { page, limit: 10, mine: user.role === 'admin' ? undefined : 1 }, { live: true });
  const pending = useApi(user.role === 'customer' ? '/reviews/pending' : null);
  const moderate = async (id, status) => { try { await api.patch(`/reviews/${id}/moderate`, { status }); toast.success(status === 'hidden' ? 'Review hidden' : 'Review approved'); list.reload(); } catch (e) { toast.error(errMsg(e)); } };
  const todo = (pending.data?.data || []).filter((b) => !sp.get('booking') || b._id === sp.get('booking'));

  return (
    <>
      <PageHeader title={t('rev.title')} subtitle={user.role === 'admin' ? 'Moderate reviews posted by customers.' : undefined} />
      {user.role === 'customer' && todo.length > 0 && (
        <div className="mb-8 space-y-3"><h2 className="font-display text-xl font-bold">{t('rev.write')}</h2>
          {todo.map((b) => <ReviewForm key={b._id} booking={b} onDone={() => { pending.reload(); list.reload(); }} />)}</div>)}
      <div className="card overflow-hidden">
        {list.loading ? <SkeletonRows /> : !list.data?.data?.length ? <EmptyState icon={MessageSquareOff} title="No reviews yet" text={user.role === 'provider' ? 'Reviews from your customers will show up here.' : 'Completed jobs can be reviewed once.'} /> :
          list.data.data.map((r) => (
            <div key={r._id} className="border-b border-line p-4 last:border-0">
              <div className="flex flex-wrap items-center gap-2"><Stars value={r.rating} size={16} /><span className="text-sm font-semibold">{r.customer?.name}</span>
                <span className="text-xs text-muted">for {r.provider?.name} · {r.booking?.trackingNumber} · {fmtDay(r.createdAt, lang)}</span>
                {user.role === 'admin' && <Badge tone={r.status === 'hidden' ? 'bg-red-100 text-red-800' : 'bg-emerald-100 text-emerald-800'}>{r.status}</Badge>}</div>
              <p className="mt-2 text-sm">{r.comment}</p>
              {user.role === 'admin' && <div className="mt-3 flex gap-2">
                {r.status !== 'approved' && <button className="btn-ghost !py-1.5" onClick={() => moderate(r._id, 'approved')}>{t('admin.approve')}</button>}
                {r.status !== 'hidden' && <button className="btn-ghost !py-1.5 text-red-600" onClick={() => moderate(r._id, 'hidden')}>Hide</button>}</div>}
            </div>))}
        <Pagination page={list.data?.page} pages={list.data?.pages} onChange={setPage} />
      </div>
    </>
  );
}
