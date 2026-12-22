'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createSessionAction } from '@/lib/actions/admin';
import { CLASS_KEYS, CLASS_NAMES } from '@/lib/constants';
import { t, type Lang } from '@/lib/i18n';
import type { CreateSessionState } from '@/lib/action-types';

export default function SessionForm({ lang }: { lang: Lang }) {
  const d = t(lang);
  const router = useRouter();
  const [state, setState] = useState<CreateSessionState>({ status: 'idle' });
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    const formData = new FormData(form);
    setPending(true);
    try {
      const next = await createSessionAction(state, formData);
      setState(next);
      if (next.status === 'ok') {
        form.reset();
        router.refresh();
      }
    } catch {
      setState({ status: 'error', code: 'generic' });
    } finally {
      setPending(false);
    }
  }

  const errorText =
    state.status === 'error'
      ? state.code === 'required'
        ? d.sessionErrRequired
        : state.code === 'exists'
          ? d.sessionErrExists
          : d.sessionErrGeneric
      : null;

  return (
    <form onSubmit={onSubmit} className="mt-3 space-y-3" noValidate>
      <div>
        <label htmlFor="session-class" className="label">
          {d.fieldClass}
        </label>
        <select id="session-class" name="classKey" defaultValue={CLASS_KEYS[0]} className="input">
          {CLASS_KEYS.map((key) => (
            <option key={key} value={key}>
              {CLASS_NAMES[key][lang]}
            </option>
          ))}
        </select>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="session-term" className="label">
            {d.fieldTerm}
          </label>
          <input id="session-term" name="term" type="text" className="input" autoComplete="off" />
        </div>
        <div>
          <label htmlFor="session-exam" className="label">
            {d.fieldExamName}
          </label>
          <input id="session-exam" name="examName" type="text" className="input" autoComplete="off" />
        </div>
      </div>
      <div>
        <label htmlFor="session-label-ar" className="label">
          {d.fieldLabelAr}
        </label>
        <input id="session-label-ar" name="labelAr" type="text" dir="rtl" className="input" autoComplete="off" />
      </div>
      <div>
        <label htmlFor="session-label-en" className="label">
          {d.fieldLabelEn}
        </label>
        <input id="session-label-en" name="labelEn" type="text" dir="ltr" className="input" autoComplete="off" />
      </div>
      {errorText && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-800">
          {errorText}
        </p>
      )}
      {state.status === 'ok' && (
        <p role="status" className="rounded-lg bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-800">
          {d.sessionCreated}
        </p>
      )}
      <button type="submit" disabled={pending} className="btn-primary w-full sm:w-auto">
        {pending ? d.creating : d.createSessionBtn}
      </button>
    </form>
  );
}
