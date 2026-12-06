import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import AuthLayout from '../../components/AuthLayout';
import { Field } from '../../components/ui';
import { useApp } from '../../context/AppContext';
import { api, errMsg } from '../../lib/api';
import { MailCheck } from 'lucide-react';

export default function ForgotPassword() {
  const { t } = useApp();
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm();
  const onSubmit = async (v) => {
    setBusy(true);
    try { await api.post('/auth/forgot-password', v); setSent(true); } catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  };
  return (
    <AuthLayout title={t('auth.resetTitle')} footer={<Link className="font-semibold text-brand" to="/login">{t('common.back')}</Link>}>
      {sent ? (
        <div className="card flex items-start gap-3 p-5"><MailCheck className="mt-0.5 text-accent" /><p className="text-sm">{t('auth.sent')}</p></div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <Field label={t('auth.email')} type="email" error={errors.email?.message}
            {...register('email', { required: 'Email is required', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email address' } })} />
          <button className="btn-primary w-full" disabled={busy}>{busy ? t('common.loading') : t('auth.sendLink')}</button>
        </form>
      )}
    </AuthLayout>
  );
}
