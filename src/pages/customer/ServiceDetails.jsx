import { Link, useParams } from 'react-router-dom';
import { BadgeCheck } from 'lucide-react';
import { useApi } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import { pkr } from '../../lib/utils';
import { EmptyState, ErrorBox, Skeleton, Stars } from '../../components/ui';
import Photo from '../../components/Photo';
import { serviceImg } from '../../lib/images';

export default function ServiceDetails() {
  const { id } = useParams();
  const { t } = useApp();
  const { data, loading, error, reload } = useApi(`/services/${id}`);
  if (error) return <ErrorBox message={error} onRetry={reload} />;
  if (loading) return <Skeleton className="h-64" />;
  const { service: s, providers = [] } = data;
  return (
    <>
      <Link to="/app/services" className="mb-4 inline-block text-sm text-muted hover:text-ink">{t('common.back')}</Link>
      <div className="card group overflow-hidden p-6">
        <Photo src={serviceImg(s)} alt={s.name} className="-mx-6 -mt-6 mb-6 h-48 sm:h-64" />
        <div className="flex flex-wrap items-start gap-4">
          <div className="min-w-0 flex-1"><h1 className="font-display text-3xl font-extrabold">{s.name}</h1><p className="mt-2 max-w-2xl text-muted">{s.description}</p></div>
          <div className="text-end"><p className="text-sm text-muted">{t('svc.from')}</p><p className="font-display text-3xl font-extrabold">{pkr(s.basePrice)}</p></div>
        </div>
      </div>

      <h2 className="mb-3 mt-8 font-display text-xl font-bold">{t('svc.providers')}</h2>
      {providers.length === 0 ? <div className="card"><EmptyState title="No verified providers yet" text="Check back soon or try another service." /></div> : (
        <div className="grid gap-4 md:grid-cols-2">
          {providers.map((p) => (
            <div key={p._id} className="card flex items-center gap-4 p-5">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand text-lg font-bold text-white dark:text-navy">{p.name[0]}</span>
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1 font-semibold">{p.name}<BadgeCheck size={16} className="text-accent" aria-label="Verified" /></p>
                <div className="flex items-center gap-2 text-xs text-muted"><Stars value={p.avgRating} size={14} />{p.avgRating?.toFixed?.(1) || '0.0'} ({p.reviewCount})</div>
                <p className="mt-1 truncate text-xs text-muted">{p.experienceYears} yrs · {p.areas?.join(', ')}</p>
              </div>
              <Link to={`/app/book/${s._id}?provider=${p._id}`} className="btn-primary">{t('svc.book')}</Link>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
