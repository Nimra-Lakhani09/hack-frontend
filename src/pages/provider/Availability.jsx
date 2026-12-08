import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { api, errMsg, useApi } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import { fmtDay } from '../../lib/utils';
import { EmptyState, PageHeader, Skeleton } from '../../components/ui';

const PRESETS = [['09:00', '11:00'], ['11:00', '13:00'], ['14:00', '16:00'], ['16:00', '18:00'], ['18:00', '20:00']];

export default function Availability() {
  const { t, lang } = useApp();
  const today = new Date().toISOString().slice(0, 10);
  const [date, setDate] = useState(today);
  const [slots, setSlots] = useState([]);
  const [busy, setBusy] = useState(false);
  const upcoming = useApi('/providers/me/availability');
  const day = useApi('/providers/me/availability', { date });
  useEffect(() => { setSlots(day.data?.data?.[0]?.slots?.map(({ start, end }) => ({ start, end })) || []); }, [day.data]);

  const add = (s) => { if (slots.some((x) => x.start < s[1] && s[0] < x.end)) return toast.error('That slot overlaps one you already added'); setSlots([...slots, { start: s[0], end: s[1] }].sort((a, b) => a.start.localeCompare(b.start))); };
  const addCustom = (e) => {
    e.preventDefault(); const f = new FormData(e.target); const start = f.get('start'); const end = f.get('end');
    if (!start || !end || start >= end) return toast.error('End time must be after start time');
    add([start, end]); e.target.reset();
  };
  const save = async () => {
    setBusy(true);
    try { await api.put('/providers/me/availability', { date, slots }); toast.success('Availability saved'); upcoming.reload(); } catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  };

  return (
    <>
      <PageHeader title={t('nav.availability')} subtitle="Customers can only book the slots you list. Booked slots stay locked." />
      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <div className="card space-y-5 p-6">
          <div><label className="label">{t('book.date')}</label><input type="date" className="input max-w-xs" min={today} value={date} onChange={(e) => setDate(e.target.value)} /></div>
          <div><p className="label">Quick add</p><div className="flex flex-wrap gap-2">{PRESETS.map((p) => <button key={p[0]} type="button" className="btn-ghost !py-1.5 tabular-nums" onClick={() => add(p)}><Plus size={14} />{p[0]}–{p[1]}</button>)}</div></div>
          <form onSubmit={addCustom} className="flex flex-wrap items-end gap-2">
            <div><label className="label">From</label><input name="start" type="time" className="input" /></div>
            <div><label className="label">To</label><input name="end" type="time" className="input" /></div>
            <button className="btn-ghost">Add slot</button>
          </form>
          <div>
            <p className="label">Slots for {fmtDay(date, lang)}</p>
            {day.loading ? <Skeleton className="h-10" /> : slots.length === 0 ? <p className="text-sm text-muted">No slots yet for this day.</p> : (
              <div className="flex flex-wrap gap-2">{slots.map((s) => (
                <span key={s.start} className="inline-flex items-center gap-2 rounded-xl bg-brand-soft px-3 py-2 text-sm font-medium tabular-nums">{s.start}–{s.end}
                  <button aria-label="Remove slot" onClick={() => setSlots(slots.filter((x) => x.start !== s.start))}><Trash2 size={14} className="text-red-600" /></button></span>))}</div>)}
          </div>
          <button className="btn-primary" disabled={busy} onClick={save}>{t('common.save')}</button>
        </div>
        <div className="card p-6">
          <p className="font-display text-lg font-bold">Upcoming days</p>
          {upcoming.loading ? <Skeleton className="mt-3 h-24" /> : !upcoming.data?.data?.length ? <EmptyState title="Nothing scheduled" text="Add slots so customers can book you." /> : (
            <ul className="mt-3 space-y-2 text-sm">{upcoming.data.data.map((d) => (
              <li key={d._id} className="flex justify-between rounded-xl border border-line px-3 py-2"><button className="font-medium" onClick={() => setDate(d.date)}>{fmtDay(d.date, lang)}</button>
                <span className="text-muted">{d.slots.filter((s) => !s.booked).length} free · {d.slots.filter((s) => s.booked).length} booked</span></li>))}</ul>)}
        </div>
      </div>
    </>
  );
}
