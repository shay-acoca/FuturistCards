import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Field, Notice, Spinner } from '../components/ui';
import { useI18n } from '../i18n';
import { api } from '../lib/api';
import { validateAccount } from '../lib/validate';
import { useDocumentTitle } from '../lib/hooks';
import { useSession } from '../store/session';

export default function Auth({ mode }) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const setSession = useSession((s) => s.setSession);
  const startDemo = useSession((s) => s.startDemo);
  const isRegister = mode === 'register';
  useDocumentTitle(isRegister ? t('auth.registerTitle') : t('auth.loginTitle'));
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState(null);
  const [busy, setBusy] = useState(false);

  const change = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    const found = validateAccount(form, mode);
    setErrors(found);
    if (Object.keys(found).length) return;
    setBusy(true);
    setMessage(null);
    try {
      const body = isRegister ? form : { email: form.email, password: form.password };
      const session = await api(`/auth/${mode}`, { method: 'POST', body, timeout: 60000 });
      setSession(session);
      navigate('/cards');
    } catch (error) {
      setMessage(error.offline ? t('errors.network') : error.message);
    } finally {
      setBusy(false);
    }
  };

  const demo = async () => {
    setBusy(true);
    setMessage(null);
    try {
      const session = await startDemo();
      navigate(`/studio/${session.starterCardId}`);
    } catch {
      setMessage(t('demo.failed'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-5 pt-14">
      <div className="glass p-7 sm:p-8">
        <h1 className="h-display text-3xl">{isRegister ? t('auth.registerTitle') : t('auth.loginTitle')}</h1>
        <p className="mt-2 text-sm text-white/55">{t('auth.lead')}</p>
        <form noValidate onSubmit={submit} className="mt-7 space-y-4">
          {isRegister && <Field label={t('auth.name')} autoComplete="name" value={form.name} onChange={change('name')} error={errors.name} />}
          <Field label={t('auth.email')} type="email" autoComplete="email" dir="ltr" value={form.email} onChange={change('email')} error={errors.email} />
          <Field
            label={t('auth.password')}
            type="password"
            autoComplete={isRegister ? 'new-password' : 'current-password'}
            value={form.password}
            onChange={change('password')}
            error={errors.password}
            hint={isRegister ? t('auth.passwordHint') : undefined}
          />
          {message && <Notice tone="warn">{message}</Notice>}
          <button type="submit" className="btn-primary w-full" disabled={busy}>
            {busy ? <Spinner /> : isRegister ? t('auth.submitRegister') : t('auth.submitLogin')}
          </button>
        </form>
        <div className="mt-6 space-y-3 text-center text-sm">
          <Link to={isRegister ? '/login' : '/register'} className="block text-accent hover:text-accent-strong">
            {isRegister ? t('auth.toLogin') : t('auth.toRegister')}
          </Link>
          <button type="button" onClick={demo} disabled={busy} className="text-white/60 underline-offset-4 hover:text-white hover:underline">
            {t('auth.orDemo')}
          </button>
        </div>
      </div>
    </div>
  );
}
