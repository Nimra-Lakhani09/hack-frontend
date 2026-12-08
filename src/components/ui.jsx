import { forwardRef } from 'react';
import { ChevronLeft, ChevronRight, Inbox, Star } from 'lucide-react';
import { cn, STATUS_META } from '../lib/utils';
import { useApp } from '../context/AppContext';

export const Skeleton = ({ className }) => <div className={cn('skeleton h-4 w-full', className)} aria-hidden />;
export const SkeletonRows = ({ rows = 4 }) => (
  <div className="space-y-3 p-4">{Array.from({ length: rows }).map((_, i) => <Skeleton key={i} className="h-12" />)}</div>
);

export function PageHeader({ title, subtitle, action }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="font-display text-2xl font-bold sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function StatCard({ icon: Icon, label, value, hint, tone = 'brand' }) {
  const tones = { brand: 'bg-brand-soft text-brand', accent: 'bg-accent/10 text-accent', amber: 'bg-amber-100 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300', red: 'bg-red-100 text-red-700 dark:bg-red-400/15 dark:text-red-300' };
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted">{label}</p>
        {Icon && <span className={cn('grid h-9 w-9 place-items-center rounded-xl', tones[tone])}><Icon size={18} /></span>}
      </div>
      <p className="mt-3 font-display text-3xl font-bold tabular-nums">{value ?? '—'}</p>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}

export const StatusBadge = ({ status }) => {
  const m = STATUS_META[status] || { label: status, tone: 'bg-line text-ink' };
  return <span className={cn('inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold', m.tone)}>{m.label}</span>;
};

export const Badge = ({ children, tone = 'bg-brand-soft text-brand' }) => (
  <span className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold', tone)}>{children}</span>
);

export function EmptyState({ title, text, action, icon: Icon = Inbox }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
      <span className="mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-brand-soft text-brand"><Icon size={26} /></span>
      <p className="font-display text-lg font-bold">{title}</p>
      {text && <p className="mt-1 max-w-sm text-sm text-muted">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export const ErrorBox = ({ message, onRetry }) => (
  <div className="card m-4 border-red-200 p-5 text-sm">
    <p className="font-semibold text-red-600">Could not load this page</p>
    <p className="mt-1 text-muted">{message}</p>
    {onRetry && <button onClick={onRetry} className="btn-ghost mt-3">Try again</button>}
  </div>
);

export const Field = forwardRef(function Field({ label, error, children, className, ...props }, ref) {
  return (
    <div className={className}>
      {label && <label className="label">{label}</label>}
      {children || <input ref={ref} className="input" {...props} />}
      {error && <p className="err" role="alert">{error}</p>}
    </div>
  );
});

export function Pagination({ page, pages, onChange }) {
  const { t } = useApp();
  if (!pages || pages <= 1) return null;
  return (
    <div className="flex items-center justify-between border-t border-line px-4 py-3 text-sm">
      <span className="text-muted">{page} / {pages}</span>
      <div className="flex gap-2">
        <button className="btn-ghost !px-3 !py-1.5" disabled={page <= 1} onClick={() => onChange(page - 1)}><ChevronLeft size={16} className="rtl:rotate-180" />{t('common.prev')}</button>
        <button className="btn-ghost !px-3 !py-1.5" disabled={page >= pages} onClick={() => onChange(page + 1)}>{t('common.next')}<ChevronRight size={16} className="rtl:rotate-180" /></button>
      </div>
    </div>
  );
}

export function Stars({ value = 0, onChange, size = 18 }) {
  return (
    <div className="inline-flex gap-0.5" role={onChange ? 'radiogroup' : 'img'} aria-label={`${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} type="button" disabled={!onChange} onClick={() => onChange?.(n)} aria-label={`${n} star`}
          className={cn(onChange ? 'cursor-pointer' : 'cursor-default')}>
          <Star size={size} className={n <= Math.round(value) ? 'fill-amber-400 text-amber-400' : 'text-line'} />
        </button>
      ))}
    </div>
  );
}

export const Tabs = ({ items, value, onChange }) => (
  <div className="flex flex-wrap gap-2">
    {items.map((i) => (
      <button key={i.value} onClick={() => onChange(i.value)}
        className={cn('rounded-full px-3.5 py-1.5 text-sm font-medium transition', value === i.value ? 'bg-brand text-white dark:text-navy' : 'border border-line bg-surface hover:bg-brand-soft')}>
        {i.label}
      </button>
    ))}
  </div>
);
