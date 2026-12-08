import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import AuthLayout from '../../components/AuthLayout';
import { Field } from '../../components/ui';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { errMsg } from '../../lib/api';
import { cn } from '../../lib/utils';

export default function Signup() {
  const { t } = useApp();
  const { register: signUp } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const [busy, setBusy] = useState(false);
  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm({ defaultValues: { role: loc.state?.role || 'customer' } });
  const role = watch('role');

  const onSubmit = async (v) => {
    setBusy(true);
    try {
      const u = await signUp(v);
      toast.success('Account created');
      nav(u.role === 'provider' ? '/app/provider/apply' : '/app/dashboard', { replace: true });
    } catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  };

  return (
    <AuthLayout title={t('auth.createTitle')} footer={<>{t('auth.haveAccount')} <Link className="font-semibold text-brand" to="/login">{t('common.login')}</Link></>}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div>
          <p className="label">{t('auth.role')}</p>
          <div className="grid grid-cols-3 gap-2">
            {['customer', 'provider', 'admin'].map((r) => (
              <button key={r} type="button" onClick={() => setValue('role', r)}
                className={cn('rounded-xl border px-3 py-2.5 text-sm font-semibold transition', role === r ? 'border-brand bg-brand-soft text-brand' : 'border-line bg-surface')}>
                {t(`auth.${r}`)}
              </button>
            ))}
          </div>
          <input type="hidden" {...register('role')} />
        </div>
        <Field label={t('auth.name')} error={errors.name?.message} {...register('name', { required: 'Name is required', minLength: { value: 3, message: 'At least 3 characters' } })} />
        <Field label={t('auth.email')} type="email" error={errors.email?.message}
          {...register('email', { required: 'Email is required', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email address' } })} />
        <Field label={t('auth.phone')} inputMode="tel" error={errors.phone?.message}
          {...register('phone', { required: 'Phone is required', pattern: { value: /^03\d{9}$/, message: 'Use a Pakistani mobile number like 03001234567' } })} />
        <Field label={t('auth.password')} type="password" autoComplete="new-password" error={errors.password?.message}
          {...register('password', { required: 'Password is required', minLength: { value: 8, message: 'At least 8 characters' }, pattern: { value: /^(?=.*[A-Za-z])(?=.*\d).+$/, message: 'Use letters and at least one number' } })} />
        {role === 'admin' && (
          <Field label={t('auth.invite')} error={errors.inviteCode?.message}
            {...register('inviteCode', { required: 'An invite code is required to register as admin' })} />
        )}
        <button className="btn-primary w-full" disabled={busy}>{busy ? t('common.loading') : t('common.signup')}</button>
      </form>
    </AuthLayout>
  );
}
