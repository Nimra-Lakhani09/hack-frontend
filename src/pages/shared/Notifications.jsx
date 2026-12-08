import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import { toast } from 'sonner';
import { api, errMsg, useApi } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { cn, fmtDate } from '../../lib/utils';
import { EmptyState, ErrorBox, PageHeader, Pagination, SkeletonRows } from '../../components/ui';

export default function Notifications() {
  const { t, lang } = useApp();
  const { refreshUnread } = useAuth();
  const [page, setPage] = useState(1);
  const { data, loading, error, reload } = useApi('/notifications', { page, limit: 10 }, { live: true });
  const run = async (fn) => { try { await fn(); await reload(); refreshUnread(); } catch (e) { toast.error(errMsg(e)); } };
  return (
    <>
      <PageHeader title={t('notif.title')} action={<button className="btn-ghost" disabled={!data?.unreadCount} onClick={() => run(() => api.patch('/notifications/read-all'))}><CheckCheck size={16} />{t('notif.markAll')}</button>} />
      <div className="card overflow-hidden">
        {error ? <ErrorBox message={error} onRetry={reload} /> : loading ? <SkeletonRows /> : !data?.data?.length ? <EmptyState icon={Bell} title={t('notif.empty')} /> : data.data.map((n) => (
          <div key={n._id} className={cn('flex items-start gap-3 border-b border-line px-4 py-4 last:border-0', !n.read && 'bg-brand-soft/60')}>
            <span className={cn('mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full', n.read ? 'bg-line' : 'bg-accent')} />
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{n.title}</p><p className="text-sm text-muted">{n.message}</p>
              <p className="mt-1 text-xs text-muted">{fmtDate(n.createdAt, lang)}</p>
            </div>
            {n.link && <Link to={n.link} className="text-sm font-semibold text-brand" onClick={() => !n.read && run(() => api.patch(`/notifications/${n._id}/read`))}>{t('common.view')}</Link>}
            {!n.read && <button className="text-xs text-muted hover:text-ink" onClick={() => run(() => api.patch(`/notifications/${n._id}/read`))}>Mark read</button>}
          </div>))}
        <Pagination page={data?.page} pages={data?.pages} onChange={setPage} />
      </div>
    </>
  );
}
