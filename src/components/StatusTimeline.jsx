import { Check, Circle, XCircle } from 'lucide-react';
import { STATUS_FLOW, STATUS_META, cn, fmtDate } from '../lib/utils';
import { useApp } from '../context/AppContext';

/** history: [{ status, at|createdAt, note }] (append-only on the server) */
export default function StatusTimeline({ history = [], current, compact = false }) {
  const { lang } = useApp();
  const at = (s) => history.find((h) => h.status === s);
  const cancelled = current === 'cancelled';
  const steps = cancelled ? [...STATUS_FLOW.filter((s) => at(s)), 'cancelled'] : STATUS_FLOW;
  const currentIdx = steps.indexOf(current);
  return (
    <ol className="relative space-y-5">
      {steps.map((s, i) => {
        const h = at(s);
        const done = !!h;
        const isNow = s === current;
        const bad = s === 'cancelled';
        return (
          <li key={s} className="relative flex gap-4">
            {i < steps.length - 1 && <span className={cn('absolute start-[15px] top-8 h-[calc(100%-8px)] w-0.5', i < currentIdx ? 'bg-accent' : 'bg-line')} />}
            <span className={cn('z-10 grid h-8 w-8 shrink-0 place-items-center rounded-full border-2',
              bad ? 'border-red-500 bg-red-500 text-white' : done ? 'border-accent bg-accent text-white dark:text-navy' : 'border-line bg-surface text-muted',
              isNow && !bad && 'ring-4 ring-accent/20')}>
              {bad ? <XCircle size={16} /> : done ? <Check size={16} /> : <Circle size={10} />}
            </span>
            <div className="pb-1">
              <p className={cn('font-semibold', !done && 'text-muted')}>{STATUS_META[s].label}</p>
              {h && <p className="text-xs text-muted">{fmtDate(h.at || h.createdAt, lang)}</p>}
              {h?.note && !compact && <p className="mt-1 text-sm text-muted">{h.note}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
