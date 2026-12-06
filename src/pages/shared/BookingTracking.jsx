import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { api, errMsg, idemKey, useApi } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { NEXT_PROVIDER_STATUS, STATUS_META, fmtDate, pkr } from '../../lib/utils';
import StatusTimeline from '../../components/StatusTimeline';
import { Badge, ErrorBox, Skeleton, StatusBadge } from '../../components/ui';

export default function BookingTracking() {
  const { id } = useParams();
  const { t, lang } = useApp();
  const { user } = useAuth();
  const { data, loading, error, reload } = useApi(`/bookings/${id}`, null, { live: true });
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const [payKey] = useState(idemKey);

  if (error) return <ErrorBox message={error} onRetry={reload} />;
  if (loading) return <Skeleton className="h-96" />;
  const b = data.booking;
  const act = async (fn, ok) => { setBusy(true); try { await fn(); toast.success(ok); reload(); } catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); } };
  const setStatus = (status) => act(() => api.patch(`/bookings/${id}/status`, { status, note: note || undefined }).then(() => setNote('')), `Marked as ${STATUS_META[status].label}`);
  const cancel = () => act(() => api.post(`/bookings/${id}/cancel`, { reason: note || undefined }), 'Booking cancelled');
  const pay = () => act(() => api.post('/wallet/pay', { bookingId: id }, { headers: { 'Idempotency-Key': payKey } }), 'Payment successful');

  const isCustomer = user.role === 'customer';
  const isProvider = user.role === 'provider';
  const next = NEXT_PROVIDER_STATUS[b.status];
  const canCancel = (isCustomer && ['requested', 'accepted'].includes(b.status)) || (isProvider && ['requested', 'accepted'].includes(b.status));

  return (
    <>
      <Link to="/app/bookings" className="mb-4 inline-block text-sm text-muted hover:text-ink">{t('common.back')}</Link>
      <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
        <div className="card p-6">
          <p className="text-xs text-muted">{t('track.title')}</p>
          <p className="font-display text-3xl font-extrabold tabular-nums">{b.trackingNumber}</p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <StatusBadge status={b.status} />
            <Badge tone={b.paymentStatus === 'paid' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-300' : b.paymentStatus === 'refunded' ? 'bg-sky-100 text-sky-800' : 'bg-amber-100 text-amber-800'}>{b.paymentStatus}</Badge>
          </div>
          <dl className="mt-6 space-y-3 text-sm">
            {[['Service', b.service?.name], ['When', `${fmtDate(b.scheduledDate, lang).split(',')[0]} · ${b.slot?.start}–${b.slot?.end}`],
              ['Address', `${b.address}, ${b.area}`], ['Provider', b.provider?.name], !isCustomer && ['Customer', b.customer?.name],
              ['Notes', b.notes || '—'], ['Amount', pkr(b.price)]].filter(Boolean).map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4"><dt className="text-muted">{k}</dt><dd className="text-end font-medium">{v}</dd></div>))}
          </dl>

          <div className="mt-6 space-y-3 border-t border-line pt-5">
            {(isProvider || canCancel) && ['requested', 'accepted', 'on_the_way', 'in_progress'].includes(b.status) && (
              <input className="input" placeholder="Add a note (optional)" value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} />)}
            <div className="flex flex-wrap gap-2">
              {isProvider && next && <button disabled={busy} onClick={() => setStatus(next)} className="btn-primary">Mark as {STATUS_META[next].label}</button>}
              {canCancel && <button disabled={busy} onClick={cancel} className="btn-danger">{isProvider && b.status === 'requested' ? t('admin.reject') : t('track.cancel')}</button>}
              {isCustomer && b.paymentStatus === 'unpaid' && b.status !== 'cancelled' && <button disabled={busy} onClick={pay} className="btn-accent">{t('track.pay')}</button>}
              {b.paymentStatus !== 'unpaid' && <Link to={`/app/receipt/${b._id}`} className="btn-ghost">{t('track.receipt')}</Link>}
              {isCustomer && b.status === 'completed' && !b.reviewed && <Link to={`/app/reviews?booking=${b._id}`} className="btn-ghost">{t('track.review')}</Link>}
            </div>
          </div>
        </div>
        <div className="card p-6"><StatusTimeline history={b.statusHistory} current={b.status} /></div>
      </div>
    </>
  );
}
