import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { FileCheck2, ShieldAlert } from 'lucide-react';
import { toast } from 'sonner';
import { api, errMsg, useApi } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import { AREAS, cn } from '../../lib/utils';
import { Badge, Field, PageHeader, Skeleton } from '../../components/ui';

const OK_TYPES = ['image/jpeg', 'image/png', 'application/pdf'];
const MAX = 5 * 1024 * 1024;
const checkFile = (fl) => {
  const f = fl?.[0];
  if (!f) return 'This document is required';
  if (!OK_TYPES.includes(f.type)) return 'Upload a JPG, PNG or PDF';
  if (f.size > MAX) return 'File must be 5 MB or smaller';
  return true;
};
const TONE = { pending: 'bg-amber-100 text-amber-800', approved: 'bg-emerald-100 text-emerald-800', rejected: 'bg-red-100 text-red-800', suspended: 'bg-red-100 text-red-800', draft: 'bg-line text-ink' };

export default function ProviderApply() {
  const { t } = useApp();
  const me = useApi('/providers/me');
  const cats = useApi('/services/categories');
  const [busy, setBusy] = useState(false);
  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm({ defaultValues: { categories: [], areas: [] } });
  const picked = watch('categories'); const areas = watch('areas');
  const toggle = (name, v, cur) => setValue(name, cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v], { shouldValidate: true });
  const profile = me.data?.profile;

  const onSubmit = async (v) => {
    const fd = new FormData();
    fd.append('bio', v.bio); fd.append('experienceYears', v.experienceYears);
    v.categories.forEach((c) => fd.append('categories', c)); v.areas.forEach((a) => fd.append('areas', a));
    fd.append('cnic', v.cnic[0]); fd.append('certificate', v.certificate[0]);
    setBusy(true);
    try { await api.post('/providers/apply', fd); toast.success('Application submitted'); me.reload(); } catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  };
  if (me.loading) return <Skeleton className="h-80" />;

  if (profile && profile.applicationStatus !== 'draft') return (
    <>
      <PageHeader title={t('prov.title')} />
      <div className="card space-y-4 p-6">
        <div className="flex items-center gap-3"><Badge tone={TONE[profile.applicationStatus]}>{profile.applicationStatus}</Badge>
          {profile.applicationStatus === 'approved' && <span className="text-sm text-accent">You are verified and can accept jobs.</span>}</div>
        {profile.reviewNote && <div className="flex gap-2 rounded-xl bg-brand-soft p-3 text-sm"><ShieldAlert size={18} className="shrink-0 text-brand" /><p><b>Admin note:</b> {profile.reviewNote}</p></div>}
        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <div><dt className="text-muted">Categories</dt><dd className="font-medium">{profile.categories?.join(', ')}</dd></div>
          <div><dt className="text-muted">Areas</dt><dd className="font-medium">{profile.areas?.join(', ')}</dd></div>
          <div><dt className="text-muted">Experience</dt><dd className="font-medium">{profile.experienceYears} years</dd></div>
          <div><dt className="text-muted">Documents</dt><dd className="flex items-center gap-1 font-medium"><FileCheck2 size={15} />{profile.documents?.length || 0} uploaded</dd></div>
        </dl>
        {profile.applicationStatus === 'rejected' && <p className="text-sm text-muted">Fix the issue in the note above and contact support to reopen your application.</p>}
      </div>
    </>);

  return (
    <>
      <PageHeader title={t('prov.title')} subtitle="Admins review every application before you can accept jobs." />
      <form onSubmit={handleSubmit(onSubmit)} className="card max-w-2xl space-y-5 p-6" noValidate>
        <div>
          <p className="label">{t('prov.cats')}</p>
          <div className="flex flex-wrap gap-2">{(cats.data?.data || []).map((c) => (
            <button type="button" key={c.key} onClick={() => toggle('categories', c.key, picked)}
              className={cn('rounded-full border px-3.5 py-1.5 text-sm font-medium', picked.includes(c.key) ? 'border-brand bg-brand-soft text-brand' : 'border-line')}>{c.name}</button>))}</div>
          <input type="hidden" {...register('categories', { validate: (v) => v.length > 0 || 'Choose at least one category' })} />
          {errors.categories && <p className="err">{errors.categories.message}</p>}
        </div>
        <div>
          <p className="label">Areas you serve</p>
          <div className="flex flex-wrap gap-2">{AREAS.map((a) => (
            <button type="button" key={a} onClick={() => toggle('areas', a, areas)} className={cn('rounded-full border px-3 py-1 text-sm', areas.includes(a) ? 'border-brand bg-brand-soft text-brand' : 'border-line')}>{a}</button>))}</div>
          <input type="hidden" {...register('areas', { validate: (v) => v.length > 0 || 'Choose at least one area' })} />
          {errors.areas && <p className="err">{errors.areas.message}</p>}
        </div>
        <Field label={t('prov.exp')} type="number" min="0" max="50" error={errors.experienceYears?.message} {...register('experienceYears', { required: 'Enter years of experience', min: { value: 0, message: 'Cannot be negative' }, max: { value: 50, message: 'Maximum is 50' } })} />
        <Field label={t('prov.bio')} error={errors.bio?.message}><textarea rows={4} className="input" {...register('bio', { required: 'Tell customers about your work', minLength: { value: 30, message: 'Write at least 30 characters' } })} /></Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="CNIC (front and back)" type="file" accept=".jpg,.jpeg,.png,.pdf" error={errors.cnic?.message} {...register('cnic', { validate: checkFile })} />
          <Field label="Certificate or work proof" type="file" accept=".jpg,.jpeg,.png,.pdf" error={errors.certificate?.message} {...register('certificate', { validate: checkFile })} />
        </div>
        <p className="text-xs text-muted">JPG, PNG or PDF. Maximum 5 MB each.</p>
        <button className="btn-primary" disabled={busy}>{busy ? t('common.loading') : t('prov.submit')}</button>
      </form>
    </>
  );
}
