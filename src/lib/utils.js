export const cn = (...a) => a.filter(Boolean).join(' ');
export const pkr = (n = 0) => `Rs ${Number(n).toLocaleString('en-PK')}`;
export const fmtDate = (d, lang = 'en') =>
  d ? new Date(d).toLocaleString(lang === 'ur' ? 'ur-PK' : 'en-PK', { dateStyle: 'medium', timeStyle: 'short' }) : '';
export const fmtDay = (d, lang = 'en') =>
  d ? new Date(d).toLocaleDateString(lang === 'ur' ? 'ur-PK' : 'en-PK', { dateStyle: 'medium' }) : '';

export const STATUS_FLOW = ['requested', 'accepted', 'on_the_way', 'in_progress', 'completed'];
export const STATUS_META = {
  requested:   { label: 'Requested',   tone: 'bg-amber-100 text-amber-800 dark:bg-amber-400/15 dark:text-amber-300' },
  accepted:    { label: 'Accepted',    tone: 'bg-sky-100 text-sky-800 dark:bg-sky-400/15 dark:text-sky-300' },
  on_the_way:  { label: 'On the way',  tone: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-400/15 dark:text-indigo-300' },
  in_progress: { label: 'In Progress', tone: 'bg-violet-100 text-violet-800 dark:bg-violet-400/15 dark:text-violet-300' },
  completed:   { label: 'Completed',   tone: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-300' },
  cancelled:   { label: 'Cancelled',   tone: 'bg-red-100 text-red-800 dark:bg-red-400/15 dark:text-red-300' },
};
// UI hint only. The backend is the source of truth for valid transitions.
export const NEXT_PROVIDER_STATUS = { requested: 'accepted', accepted: 'on_the_way', on_the_way: 'in_progress', in_progress: 'completed' };
export const CATEGORY_EMOJI = { home: '🛠️', health: '🩺', bills: '🧾', tutoring: '📚' };
export const AREAS = ['Gulshan-e-Iqbal', 'DHA', 'North Nazimabad', 'Clifton', 'Korangi', 'Saddar', 'Gulistan-e-Johar', 'Malir'];
