import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import AuthLayout from '../../components/AuthLayout';
import { Field } from '../../components/ui';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { errMsg } from '../../lib/api';

export default function Login() {
  const { t } = useApp();
  const { login } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const [busy, setBusy] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = async (v) => {
    setBusy(true);
    try { await login(v); nav(loc.state?.from || '/app/dashboard', { replace: true }); }
    catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  };
  return (
    <AuthLayout title={t('auth.welcome')} footer={<>{t('auth.noAccount')} <Link className="font-semibold text-brand" to="/signup">{t('common.signup')}</Link></>}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Field label={t('auth.email')} type="email" autoComplete="email" error={errors.email?.message}
          {...register('email', { required: 'Email is required', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email address' } })} />
        <Field label={t('auth.password')} type="password" autoComplete="current-password" error={errors.password?.message}
          {...register('password', { required: 'Password is required' })} />
        <div className="text-end"><Link to="/forgot-password" className="text-sm font-medium text-brand">{t('auth.forgot')}</Link></div>
        <button className="btn-primary w-full" disabled={busy}>{busy ? t('common.loading') : t('common.login')}</button>
      </form>
    </AuthLayout>
  );
}
