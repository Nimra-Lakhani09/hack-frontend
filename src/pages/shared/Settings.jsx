import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { api, errMsg } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { AREAS, cn } from '../../lib/utils';
import { Field, PageHeader } from '../../components/ui';

export default function Settings() {
  const { t, lang, setLang, theme, setTheme } = useApp();
  const { user, setUser } = useAuth();
  const [busy, setBusy] = useState(false);
  const p = useForm({ defaultValues: { name: user.name, phone: user.phone, area: user.area || '' } });
  const pw = useForm();

  const saveProfile = async (v) => {
    setBusy(true);
    try { const { data } = await api.patch('/auth/profile', v); setUser(data.user); toast.success('Profile updated'); } catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  };
  const savePw = async (v) => {
    try { await api.patch('/auth/password', { currentPassword: v.currentPassword, newPassword: v.newPassword }); toast.success('Password changed'); pw.reset(); } catch (e) { toast.error(errMsg(e)); }
  };
  const Seg = ({ value, current, onClick, children }) => (
    <button type="button" onClick={onClick} className={cn('rounded-xl border px-4 py-2 text-sm font-semibold', current === value ? 'border-brand bg-brand-soft text-brand' : 'border-line bg-surface')}>{children}</button>);

  return (
    <>
      <PageHeader title={t('set.title')} />
      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={p.handleSubmit(saveProfile)} className="card space-y-4 p-6" noValidate>
          <Field label={t('auth.name')} error={p.formState.errors.name?.message} {...p.register('name', { required: 'Name is required', minLength: { value: 3, message: 'At least 3 characters' } })} />
          <Field label={t('auth.email')} value={user.email} disabled readOnly />
          <Field label={t('auth.phone')} error={p.formState.errors.phone?.message} {...p.register('phone', { required: 'Phone is required', pattern: { value: /^03\d{9}$/, message: 'Use a number like 03001234567' } })} />
          <Field label={t('book.area')}><select className="input" {...p.register('area')}><option value="">—</option>{AREAS.map((a) => <option key={a}>{a}</option>)}</select></Field>
          <button className="btn-primary" disabled={busy}>{t('common.save')}</button>
        </form>
        <div className="space-y-6">
          <div className="card space-y-4 p-6">
            <div><p className="label">{t('set.lang')}</p><div className="flex gap-2"><Seg value="en" current={lang} onClick={() => setLang('en')}>English</Seg><Seg value="ur" current={lang} onClick={() => setLang('ur')}>اردو</Seg></div></div>
            <div><p className="label">{t('set.theme')}</p><div className="flex gap-2"><Seg value="light" current={theme} onClick={() => setTheme('light')}>Light</Seg><Seg value="dark" current={theme} onClick={() => setTheme('dark')}>Dark</Seg></div></div>
          </div>
          <form onSubmit={pw.handleSubmit(savePw)} className="card space-y-4 p-6" noValidate>
            <p className="font-display text-lg font-bold">{t('set.pw')}</p>
            <Field label="Current password" type="password" error={pw.formState.errors.currentPassword?.message} {...pw.register('currentPassword', { required: 'Enter your current password' })} />
            <Field label="New password" type="password" error={pw.formState.errors.newPassword?.message} {...pw.register('newPassword', { required: 'Enter a new password', minLength: { value: 8, message: 'At least 8 characters' }, pattern: { value: /^(?=.*[A-Za-z])(?=.*\d).+$/, message: 'Use letters and at least one number' } })} />
            <button className="btn-ghost">{t('set.pw')}</button>
          </form>
        </div>
      </div>
    </>
  );
}
