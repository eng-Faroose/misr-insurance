'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { loginAction } from '@/lib/actions/admin';
import { loginErrorText, t, type Lang } from '@/lib/i18n';
import type { LoginState } from '@/lib/action-types';

export default function AdminLoginForm({ lang }: { lang: Lang }) {
  const d = t(lang);
  const router = useRouter();
  const [state, setState] = useState<LoginState>({ status: 'idle' });
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const formData = new FormData(event.currentTarget);
    setPending(true);
    try {
      const next = await loginAction(state, formData);
      if (next.status === 'ok') {
        router.replace('/admin');
        router.refresh();
        return;
      }
      setState(next);
    } catch {
      setState({ status: 'error', code: 'generic' });
    } finally {
      setPending(false);
    }
  }

  const errorText = state.status === 'error' ? loginErrorText(lang, state.code) : null;

  return (
    <form onSubmit={onSubmit} className="mt-4 space-y-4" noValidate>
      <div>
        <label htmlFor="admin-password" className="label">
          {d.adminPasswordLabel}
        </label>
        <input
          id="admin-password"
          name="password"
          type="password"
          autoComplete="current-password"
          className="input"
          aria-describedby={errorText ? 'login-error' : undefined}
        />
      </div>
      {errorText && (
        <p
          id="login-error"
          role="alert"
          className="rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-800"
        >
          {errorText}
        </p>
      )}
      <button type="submit" disabled={pending} className="btn-primary w-full">
        {pending ? d.signingIn : d.signIn}
      </button>
    </form>
  );
}
