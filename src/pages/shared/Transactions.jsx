import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ReceiptText } from 'lucide-react';
import { useApi } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import { fmtDate, pkr } from '../../lib/utils';
import { Badge, EmptyState, ErrorBox, PageHeader, Pagination, SkeletonRows, Tabs } from '../../components/ui';

export default function Transactions() {
  const { t, lang } = useApp();
  const [type, setType] = useState('');
  const [page, setPage] = useState(1);
  const { data, loading, error, reload } = useApi('/wallet/transactions', { type: type || undefined, page, limit: 10 }, { live: true });
  const tabs = [['', t('common.all')], ['topup', 'Top-ups'], ['payment', 'Payments'], ['refund', 'Refunds'], ['payout', 'Earnings']].map(([value, label]) => ({ value, label }));
  return (
    <>
      <PageHeader title={t('nav.transactions')} subtitle={t('wallet.sim')} />
      <div className="mb-4"><Tabs items={tabs} value={type} onChange={(v) => { setType(v); setPage(1); }} /></div>
      <div className="card overflow-hidden">
        {error ? <ErrorBox message={error} onRetry={reload} /> : loading ? <SkeletonRows rows={6} /> : !data?.data?.length ? <EmptyState icon={ReceiptText} title="No transactions" text="Nothing matches this filter yet." /> : (
          <div className="overflow-x-auto"><table className="w-full min-w-[640px]">
            <thead className="border-b border-line bg-brand-soft/50"><tr><th className="th">Reference</th><th className="th">Type</th><th className="th">{t('common.date')}</th><th className="th">{t('common.amount')}</th><th className="th">{t('common.status')}</th><th className="th" /></tr></thead>
            <tbody>{data.data.map((x) => (
              <tr key={x._id} className="border-b border-line last:border-0">
                <td className="td font-mono text-xs">{x.reference}</td><td className="td capitalize">{x.type.replace('_', ' ')}</td>
                <td className="td text-muted">{fmtDate(x.createdAt, lang)}</td>
                <td className={`td font-semibold tabular-nums ${x.direction === 'credit' ? 'text-accent' : ''}`}>{x.direction === 'credit' ? '+' : '−'}{pkr(x.amount)}</td>
                <td className="td"><Badge tone={x.status === 'success' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-300' : 'bg-red-100 text-red-800'}>{x.status}</Badge></td>
                <td className="td text-end">{x.booking && <Link className="font-semibold text-brand" to={`/app/receipt/${x.booking}`}>Receipt</Link>}</td>
              </tr>))}</tbody></table></div>)}
        <Pagination page={data?.page} pages={data?.pages} onChange={setPage} />
      </div>
    </>
  );
}
