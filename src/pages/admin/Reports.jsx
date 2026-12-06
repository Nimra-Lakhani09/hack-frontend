import { useState } from 'react';
import { Download, FileSpreadsheet, FileText } from 'lucide-react';
import { toast } from 'sonner';
import { api, errMsg } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import { PageHeader } from '../../components/ui';

const REPORTS = [
  ['bookings', 'Booking report', 'Every booking with status, service, area and amount.'],
  ['revenue', 'Revenue report', 'Paid bookings and simulated revenue by day.'],
  ['providers', 'Provider report', 'Applications, verification status, jobs and ratings.'],
  ['customers', 'Customer report', 'Registered customers and their booking counts.'],
];

export default function Reports() {
  const { t } = useApp();
  const [busy, setBusy] = useState('');
  const download = async (type, format) => {
    setBusy(`${type}-${format}`);
    try {
      const res = await api.get(`/admin/export/${type}`, { params: { format }, responseType: 'blob' });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a'); a.href = url; a.download = `sahulat-${type}-report.${format}`; a.click(); URL.revokeObjectURL(url);
      toast.success('Report downloaded');
    } catch (e) { toast.error(typeof e?.response?.data === 'object' && !(e.response.data instanceof Blob) ? errMsg(e) : 'Could not generate the report'); } finally { setBusy(''); }
  };
  return (
    <>
      <PageHeader title={t('reports.title')} subtitle="Download reports as CSV for spreadsheets or PDF for sharing." />
      <div className="grid gap-4 md:grid-cols-2">
        {REPORTS.map(([type, title, desc]) => (
          <div key={type} className="card p-5">
            <p className="font-display text-lg font-bold">{title}</p><p className="mt-1 text-sm text-muted">{desc}</p>
            <div className="mt-4 flex gap-2">
              <button className="btn-ghost" disabled={!!busy} onClick={() => download(type, 'csv')}><FileSpreadsheet size={16} />{busy === `${type}-csv` ? '…' : 'CSV'}</button>
              <button className="btn-ghost" disabled={!!busy} onClick={() => download(type, 'pdf')}><FileText size={16} />{busy === `${type}-pdf` ? '…' : 'PDF'}</button>
            </div>
          </div>))}
      </div>
    </>
  );
}
