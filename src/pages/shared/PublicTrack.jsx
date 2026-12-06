import { Link, useParams } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { useApi } from '../../lib/api';
import StatusTimeline from '../../components/StatusTimeline';
import { EmptyState, SkeletonRows, StatusBadge } from '../../components/ui';

// Public page opened from a receipt QR. The API returns limited, non-private fields only.
export default function PublicTrack() {
  const { trackingNumber } = useParams();
  const { data, loading, error } = useApi(`/public/track/${trackingNumber}`, null, { live: false });
  const b = data?.booking;
  return (
    <div className="mx-auto max-w-lg p-4 py-10">
      <Link to="/" className="mb-6 flex items-center gap-2 font-display text-xl font-extrabold"><ShieldCheck className="text-brand" />Sahulat</Link>
      <div className="card">
        {loading ? <SkeletonRows /> : error || !b ? <EmptyState title="Tracking number not found" text="Check the number on your receipt and try again." /> : (
          <div className="p-6">
            <p className="text-xs text-muted">Tracking number</p>
            <p className="font-display text-2xl font-extrabold">{b.trackingNumber}</p>
            <div className="mt-3 flex items-center gap-2"><StatusBadge status={b.status} /><span className="text-sm text-muted">{b.serviceName}{b.area ? ` · ${b.area}` : ''}</span></div>
            <div className="mt-6"><StatusTimeline history={b.history} current={b.status} compact /></div>
            <p className="mt-6 border-t border-line pt-4 text-xs text-muted">For privacy, customer and address details are not shown on this page.</p>
          </div>
        )}
      </div>
    </div>
  );
}
