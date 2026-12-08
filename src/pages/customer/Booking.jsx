import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { api, errMsg, idemKey, useApi } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import { AREAS, cn, pkr } from '../../lib/utils';
import { ErrorBox, Field, PageHeader, Skeleton } from '../../components/ui';

export default function Booking() {
  const { serviceId } = useParams();
  const [sp] = useSearchParams();
  const nav = useNavigate();
  const { t } = useApp();
  const svc = useApi(`/services/${serviceId}`);
  const [providerId, setProviderId] = useState(sp.get('provider') || '');
  const [slot, setSlot] = useState(null);
  const [busy, setBusy] = useState(false);
  const [key] = useState(idemKey); // same key on retry => server will not create a duplicate booking/charge
  const today = new Date().toISOString().slice(0, 10);
  const { register, handleSubmit, watch, formState: { errors } } = useForm({ defaultValues: { date: today, payNow: true } });
  const date = watch('date');
  const avail = useApi(providerId && date ? `/providers/${providerId}/availability` : null, { date });
  useEffect(() => setSlot(null), [providerId, date]);

  if (svc.error) return <ErrorBox message={svc.error} onRetry={svc.reload} />;
  if (svc.loading) return <Skeleton className="h-64" />;
  const { service, providers = [] } = svc.data;
  const slots = avail.data?.slots || [];

  const onSubmit = async (v) => {
    if (!providerId) return toast.error('Choose a provider');
    if (!slot) return toast.error('Choose a time slot');
    setBusy(true);
    try {
      const { data } = await api.post('/bookings', {
        serviceId, providerId, date: v.date, slot: { start: slot.start, end: slot.end }, address: v.address, area: v.area, notes: v.notes,
      }, { headers: { 'Idempotency-Key': key } });
      if (v.payNow) {
        try { await api.post('/wallet/pay', { bookingId: data.booking._id }, { headers: { 'Idempotency-Key': `${key}-pay` } }); toast.success('Booking confirmed and paid'); }
        catch (e) { toast.warning(`Booking created, payment not completed: ${errMsg(e)}`); }
      } else toast.success('Booking confirmed');
      nav(`/app/bookings/${data.booking._id}`);
    } catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  };

  return (
    <>
      <PageHeader title={t('book.title')} subtitle={`${service.name} · ${pkr(service.basePrice)}`} />
      <form onSubmit={handleSubmit(onSubmit)} className="grid gap-6 lg:grid-cols-[1.4fr_1fr]" noValidate>
        <div className="card space-y-5 p-5">
          <div>
            <p className="label">{t('book.provider')}</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {providers.map((p) => (
                <button type="button" key={p._id} onClick={() => setProviderId(p._id)}
                  className={cn('rounded-xl border p-3 text-start transition', providerId === p._id ? 'border-brand bg-brand-soft' : 'border-line')}>
                  <p className="font-semibold">{p.name}</p><p className="text-xs text-muted">★ {p.avgRating?.toFixed?.(1) || '0.0'} · {p.experienceYears} yrs</p>
                </button>
              ))}
            </div>
          </div>
          <Field label={t('book.date')} type="date" min={today} error={errors.date?.message} {...register('date', { required: 'Pick a date', validate: (d) => d >= today || 'Date cannot be in the past' })} />
          <div>
            <p className="label">{t('book.slot')}</p>
            {!providerId ? <p className="text-sm text-muted">Choose a provider to see free slots.</p>
              : avail.loading ? <Skeleton className="h-10" />
              : slots.filter((s) => s.available).length === 0 ? <p className="text-sm text-muted">{t('book.noSlots')}</p> : (
                <div className="flex flex-wrap gap-2">
                  {slots.map((s) => (
                    <button type="button" key={s.start} disabled={!s.available} onClick={() => setSlot(s)}
                      className={cn('rounded-xl border px-3 py-2 text-sm font-medium tabular-nums', slot?.start === s.start ? 'border-brand bg-brand text-white dark:text-navy' : 'border-line', !s.available && 'cursor-not-allowed line-through opacity-40')}>
                      {s.start}–{s.end}
                    </button>
                  ))}
                </div>)}
          </div>
          <Field label={t('book.area')} error={errors.area?.message}>
            <select className="input" {...register('area', { required: 'Choose your area' })}><option value="">—</option>{AREAS.map((a) => <option key={a}>{a}</option>)}</select>
          </Field>
          <Field label={t('book.address')} error={errors.address?.message} {...register('address', { required: 'Enter the full address', minLength: { value: 10, message: 'Add house number, street and landmark' } })} />
          <Field label={t('book.notes')} error={errors.notes?.message}>
            <textarea rows={3} className="input" {...register('notes', { maxLength: { value: 500, message: 'Keep it under 500 characters' } })} />
          </Field>
        </div>

        <div className="card h-fit space-y-4 p-5 lg:sticky lg:top-24">
          <p className="font-display text-lg font-bold">{service.name}</p>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between"><dt className="text-muted">{t('book.date')}</dt><dd>{date}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">{t('book.slot')}</dt><dd>{slot ? `${slot.start}–${slot.end}` : '—'}</dd></div>
            <div className="flex justify-between border-t border-line pt-3 text-base font-bold"><dt>Total</dt><dd>{pkr(service.basePrice)}</dd></div>
          </dl>
          <label className="flex items-start gap-2 text-sm"><input type="checkbox" className="mt-1" {...register('payNow')} />{t('book.payNow')}</label>
          <p className="text-xs text-muted">{t('wallet.sim')}</p>
          <button className="btn-primary w-full" disabled={busy}>{busy ? t('common.loading') : t('book.confirm')}</button>
        </div>
      </form>
    </>
  );
}
