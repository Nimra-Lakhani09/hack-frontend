import { Link, useParams } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { Printer } from 'lucide-react';
import { useApi } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import { fmtDate, pkr } from '../../lib/utils';
import { ErrorBox, Skeleton } from '../../components/ui';

export default function Receipt() {
  const { id } = useParams();
  const { lang } = useApp();
  const { data, loading, error, reload } = useApi(`/bookings/${id}/receipt`);
  if (error) return <ErrorBox message={error} onRetry={reload} />;
  if (loading) return <Skeleton className="h-96" />;
  const { booking: b, transaction: tx } = data;
  const url = `${window.location.origin}/track/${b.trackingNumber}`;
  return (
    <div className="mx-auto max-w-xl">
      <div className="no-print mb-4 flex justify-between"><Link to={`/app/bookings/${id}`} className="text-sm text-muted">Back to booking</Link>
        <button onClick={() => window.print()} className="btn-ghost"><Printer size={16} />Print</button></div>
      <div className="card p-8">
        <div className="flex items-start justify-between">
          <div><p className="font-display text-2xl font-extrabold">Sahulat</p><p className="text-sm text-muted">Payment receipt · simulated wallet payment</p></div>
          <span className="rounded-full bg-accent/10 px-3 py-1 text-xs font-semibold text-accent">{tx?.status || b.paymentStatus}</span>
        </div>
        <dl className="mt-8 space-y-3 border-y border-dashed border-line py-6 text-sm">
          {[['Tracking number', b.trackingNumber], ['Service', b.service?.name], ['Provider', b.provider?.name], ['Scheduled', fmtDate(b.scheduledDate, lang).split(',')[0] + ` · ${b.slot?.start}–${b.slot?.end}`],
            ['Transaction ref', tx?.reference], ['Paid on', tx ? fmtDate(tx.createdAt, lang) : '—']].map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4"><dt className="text-muted">{k}</dt><dd className="font-medium">{v}</dd></div>))}
        </dl>
        <div className="mt-6 flex items-end justify-between gap-4">
          <div><p className="text-sm text-muted">Total paid</p><p className="font-display text-4xl font-extrabold">{pkr(tx?.amount ?? b.price)}</p></div>
          <div className="text-center"><QRCodeSVG value={url} size={104} bgColor="#ffffff" fgColor="#14123a" className="rounded-lg bg-white p-1.5" /><p className="mt-1 text-[11px] text-muted">Scan to track</p></div>
        </div>
      </div>
    </div>
  );
}
