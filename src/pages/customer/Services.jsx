import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Wrench, Sparkles } from 'lucide-react';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import { useApi } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import { CATEGORY_EMOJI, pkr } from '../../lib/utils';
import { EmptyState, ErrorBox, PageHeader, Pagination, Skeleton, Tabs } from '../../components/ui';

const MySwal = withReactContent(Swal);

// Service name ke mutabiq specific emoji return karne wala helper
const getServiceEmoji = (service) => {
  const title = (service.name || service.title || '').toLowerCase();
  if (title.includes('ac') || title.includes('cooling')) return '❄️';
  if (title.includes('tutor') || title.includes('level') || title.includes('teach')) return '📚';
  if (title.includes('plumb') || title.includes('leak') || title.includes('pipe')) return '🚰';
  if (title.includes('nurs') || title.includes('health') || title.includes('doctor')) return '🩺';
  if (title.includes('ups') || title.includes('inverter') || title.includes('electric')) return '⚡';
  return CATEGORY_EMOJI[service.category] || '🛠️';
};

export default function Services() {
  const { t } = useApp();
  const [sp, setSp] = useSearchParams();
  const category = sp.get('category') || '';
  const [q, setQ] = useState(sp.get('q') || '');
  const [debounced, setDebounced] = useState(q);
  const [page, setPage] = useState(1);

  useEffect(() => { 
    const id = setTimeout(() => { setDebounced(q); setPage(1); }, 300); 
    return () => clearTimeout(id); 
  }, [q]);

  const { data, loading, error, reload } = useApi('/services', { category: category || undefined, q: debounced || undefined, page, limit: 12 });

  const setCat = (v) => { 
    const n = new URLSearchParams(sp); 
    v ? n.set('category', v) : n.delete('category'); 
    setSp(n); 
    setPage(1); 
  };

  const tabs = [{ value: '', label: t('svc.all') }, ...['home', 'health', 'bills', 'tutoring'].map((c) => ({ value: c, label: t(`cat.${c}`) }))];

  return (
    <div className="animate-fadeUp">
      <PageHeader 
        title={t('svc.title')} 
        subtitle="Explore top-rated verified professionals ready at your doorstep." 
      />

      <div className="mb-6 space-y-4">
        <div className="relative max-w-md">
          <Search size={18} className="absolute start-3.5 top-1/2 -translate-y-1/2 text-muted" />
          <input 
            className="input !ps-10 shadow-sm" 
            value={q} 
            onChange={(e) => setQ(e.target.value)} 
            placeholder="Search AC repair, plumber, home tutor..." 
          />
        </div>
        <Tabs items={tabs} value={category} onChange={setCat} />
      </div>

      {error ? (
        <ErrorBox message={error} onRetry={reload} />
      ) : loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-64 rounded-2xl" />)}
        </div>
      ) : !data?.data?.length ? (
        <div className="card py-12">
          <EmptyState icon={Wrench} title="No services found" text="Try searching with a different keyword or category." />
        </div>
      ) : (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {data.data.map((s) => (
              <Link 
                key={s._id} 
                to={`/app/services/${s._id}`} 
                className="card group overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-1.5 hover:border-brand/40 shadow-card"
              >
                {/* Emoji Banner Header */}
                <div className="relative flex h-40 w-full items-center justify-center bg-gradient-to-br from-emerald-500/15 via-slate-900/60 to-slate-950 border-b border-line">
                  <span className="text-6xl transition-transform duration-300 group-hover:scale-125 drop-shadow-lg select-none">
                    {getServiceEmoji(s)}
                  </span>

                  <span className="absolute top-3 start-3 inline-flex items-center gap-1.5 rounded-full bg-surface/80 backdrop-blur-md px-3 py-1 text-xs font-semibold shadow-sm border border-line">
                    <span>{CATEGORY_EMOJI[s.category] || '🛠️'}</span>
                    <span className="capitalize">{s.category}</span>
                  </span>

                  <span className="absolute bottom-3 end-3 rounded-lg bg-surface/90 backdrop-blur-md px-2.5 py-1 font-display text-sm font-bold text-brand border border-brand/20">
                    {pkr(s.basePrice || s.price)}
                  </span>
                </div>

                {/* Content */}
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="font-display text-lg font-bold transition-colors group-hover:text-brand">
                    {s.name || s.title}
                  </h3>
                  
                  <p className="mt-2 line-clamp-2 flex-1 text-sm text-muted">
                    {s.description}
                  </p>
                  
                  <div className="mt-4 flex items-center justify-between border-t border-line pt-4 text-xs font-semibold text-brand">
                    <span className="inline-flex items-center gap-1">
                      <Sparkles size={14} /> Verified Expert
                    </span>
                    <span className="transition-transform group-hover:translate-x-1">Book Now →</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          <div className="card mt-6">
            <Pagination page={data.page} pages={data.pages} onChange={setPage} />
          </div>
        </>
      )}
    </div>
  );
}