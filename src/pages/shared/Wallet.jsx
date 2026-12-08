import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDownLeft, ArrowUpRight, FlaskConical } from 'lucide-react';
import { toast } from 'sonner';
import { api, errMsg, idemKey, useApi } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { fmtDate, pkr } from '../../lib/utils';
import { EmptyState, PageHeader, Skeleton, SkeletonRows } from '../../components/ui';

export default function Wallet() {
  const { t, lang } = useApp();
  const { user } = useAuth();
  const wallet = useApi('/wallet', null, { live: true });
  const txs = useApi('/wallet/transactions', { limit: 6 }, { live: true });
  const [amount, setAmount] = useState('');
  const [busy, setBusy] = useState(false);
  const [key, setKey] = useState(idemKey);

  const topup = async (e) => {
    e.preventDefault();
    const n = Number(amount);
    if (!Number.isInteger(n) || n < 100 || n > 100000) return toast.error('Enter a whole amount between Rs 100 and Rs 100,000');
    setBusy(true);
    try {
      await api.post('/wallet/topup', { amount: n }, { headers: { 'Idempotency-Key': key } });
      toast.success(`${pkr(n)} added`); setAmount(''); setKey(idemKey()); wallet.reload(); txs.reload();
    } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };

  return (
    <>
      <PageHeader title={t('wallet.title')} />
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card relative overflow-hidden bg-navy p-6 text-white">
          <p className="text-sm text-white/70">{t('dash.balance')}</p>
          {wallet.loading ? <Skeleton className="mt-3 h-10 w-40" /> : <p className="mt-2 font-display text-5xl font-extrabold tabular-nums">{pkr(wallet.data.wallet.balance)}</p>}
          <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs"><FlaskConical size={14} />{t('wallet.sim')}</p>
          <div className="pointer-events-none absolute -bottom-16 -end-10 h-52 w-52 rounded-full bg-brand/50 blur-3xl" />
        </div>
        {user.role === 'customer' ? (
          <form onSubmit={topup} className="card p-6">
            <p className="font-display text-lg font-bold">{t('wallet.topup')}</p>
            <div className="mt-3 flex flex-wrap gap-2">{[500, 1000, 2500, 5000].map((n) => (
              <button type="button" key={n} onClick={() => setAmount(String(n))} className="btn-ghost !py-1.5">{pkr(n)}</button>))}</div>
            <input className="input mt-4" inputMode="numeric" placeholder="Amount in PKR" value={amount} onChange={(e) => setAmount(e.target.value.replace(/\D/g, ''))} />
            <button className="btn-accent mt-4 w-full" disabled={busy}>{busy ? t('common.loading') : t('wallet.topup')}</button>
          </form>
        ) : <div className="card p-6"><p className="font-display text-lg font-bold">Earnings</p><p className="mt-2 text-sm text-muted">Payments for completed jobs are credited to this wallet automatically.</p></div>}
      </div>

      <div className="mb-3 mt-8 flex items-center justify-between"><h2 className="font-display text-xl font-bold">{t('wallet.history')}</h2><Link to="/app/transactions" className="text-sm font-semibold text-brand">{t('common.view')}</Link></div>
      <div className="card overflow-hidden">
        {txs.loading ? <SkeletonRows /> : !txs.data?.data?.length ? <EmptyState title="No transactions yet" text="Top-ups, payments and refunds will be listed here." /> : txs.data.data.map((x) => (
          <div key={x._id} className="flex items-center gap-3 border-b border-line px-4 py-3 last:border-0">
            <span className={`grid h-9 w-9 place-items-center rounded-xl ${x.direction === 'credit' ? 'bg-accent/10 text-accent' : 'bg-brand-soft text-brand'}`}>{x.direction === 'credit' ? <ArrowDownLeft size={18} /> : <ArrowUpRight size={18} />}</span>
            <div className="min-w-0 flex-1"><p className="truncate font-medium capitalize">{x.type.replace('_', ' ')}</p><p className="text-xs text-muted">{x.reference} · {fmtDate(x.createdAt, lang)}</p></div>
            <p className={`font-semibold tabular-nums ${x.direction === 'credit' ? 'text-accent' : ''}`}>{x.direction === 'credit' ? '+' : '−'}{pkr(x.amount)}</p>
          </div>))}
      </div>
    </>
  );
}
