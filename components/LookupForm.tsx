'use client';

import { useState } from 'react';
import { lookupAction } from '@/lib/actions/lookup';
import { lookupErrorText, t, type Lang } from '@/lib/i18n';
import type { LookupSessionOption, LookupState, ResultView } from '@/lib/action-types';

export default function LookupForm({
  lang,
  sessions,
}: {
  lang: Lang;
  sessions: LookupSessionOption[];
}) {
  const d = t(lang);
  const [state, setState] = useState<LookupState>({ status: 'idle' });
  const [pending, setPending] = useState(false);
  const errorText = state.status === 'error' ? lookupErrorText(lang, state.code) : null;

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const formData = new FormData(event.currentTarget);
    setPending(true);
    try {
      const next = await lookupAction(state, formData);
      setState(next);
    } catch {
      setState({ status: 'error', code: 'generic' });
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mt-6 space-y-6">
      <form onSubmit={onSubmit} noValidate className="card space-y-4 p-5 sm:p-7">
        <div>
          <label htmlFor="nationalId" className="label">
            {d.nationalIdLabel}
          </label>
          <input
            id="nationalId"
            name="nationalId"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            dir="ltr"
            className="input text-start"
            placeholder={d.nationalIdPlaceholder}
            aria-describedby={errorText ? 'lookup-error' : undefined}
          />
        </div>

        <div>
          <label htmlFor="seatNumber" className="label">
            {d.seatNumberLabel}
          </label>
          <input
            id="seatNumber"
            name="seatNumber"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            dir="ltr"
            className="input text-start"
            placeholder={d.seatNumberPlaceholder}
            aria-describedby={errorText ? 'lookup-error' : undefined}
          />
        </div>

        <div>
          <label htmlFor="sessionId" className="label">
            {d.examSelectLabel}
          </label>
          <select
            id="sessionId"
            name="sessionId"
            defaultValue=""
            className="input"
            disabled={sessions.length === 0}
          >
            <option value="">{sessions.length === 0 ? d.noSessions : d.examSelectPlaceholder}</option>
            {sessions.map((session) => (
              <option key={session.id} value={session.id}>
                {session.label}
              </option>
            ))}
          </select>
        </div>

        {errorText && (
          <p
            id="lookup-error"
            role="alert"
            className="rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-800"
          >
            {errorText}
          </p>
        )}

        <button
          type="submit"
          disabled={pending || sessions.length === 0}
          aria-busy={pending}
          className="btn-primary w-full"
        >
          {pending ? d.searching : d.viewResultBtn}
        </button>
      </form>

      {state.status === 'ok' && <ResultCard lang={lang} result={state.result} />}
    </div>
  );
}

function ResultCard({ lang, result }: { lang: Lang; result: ResultView }) {
  const d = t(lang);
  return (
    <section className="card overflow-hidden" aria-live="polite">
      <div className="border-t-4 border-red-700 p-5 sm:p-6">
        <h2 className="text-lg font-extrabold text-slate-900">{d.resultTitle}</h2>
        <dl className="mt-3 grid gap-2 sm:grid-cols-2">
          <div className="flex items-baseline justify-between gap-3 rounded-lg bg-slate-50 px-3 py-2 sm:flex-col sm:items-start">
            <dt className="text-xs font-semibold text-slate-500">{d.studentNameLabel}</dt>
            <dd className="font-bold text-slate-900">{result.name}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-3 rounded-lg bg-slate-50 px-3 py-2 sm:flex-col sm:items-start">
            <dt className="text-xs font-semibold text-slate-500">{d.classLabel}</dt>
            <dd className="font-bold text-slate-900">{result.classLabel}</dd>
          </div>
        </dl>
      </div>

      <div className="space-y-5 border-t border-slate-200 p-5 sm:p-6">
        <section aria-labelledby="core-heading">
          <h3 id="core-heading" className="mb-2 text-base font-bold text-slate-900">
            {d.coreTitle}
          </h3>
          <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
            {result.core.map((subject, index) => (
              <li
                key={`${subject.name}-${index}`}
                className="flex items-center justify-between gap-3 px-3 py-2.5"
              >
                <div>
                  <div className="font-semibold text-slate-800">{subject.name}</div>
                  {subject.mark === null && (
                    <div className="mt-0.5 text-xs text-amber-700">{d.markNotRecorded}</div>
                  )}
                </div>
                <div dir="ltr" className="shrink-0 font-bold tabular-nums text-slate-900">
                  {subject.mark === null ? `- / ${subject.max}` : `${subject.mark} / ${subject.max}`}
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="grid grid-cols-2 gap-3 rounded-xl bg-red-50 p-4">
          <div>
            <div className="text-xs font-semibold text-red-900/70">{d.totalLabel}</div>
            <div className="mt-1 text-2xl font-extrabold tabular-nums text-red-800">
              {result.total}/{result.maxTotal}
            </div>
          </div>
          <div>
            <div className="text-xs font-semibold text-red-900/70">{d.percentageLabel}</div>
            <div className="mt-1 text-2xl font-extrabold tabular-nums text-red-800">
              {result.percentage}
              {d.percentSign}
            </div>
          </div>
        </section>

        {result.nonAdded.length > 0 && (
          <section aria-labelledby="non-added-heading">
            <h3 id="non-added-heading" className="text-base font-bold text-slate-900">
              {d.nonAddedTitle}
            </h3>
            <p className="mb-2 mt-1 text-xs text-slate-500">{d.nonAddedNote}</p>
            <ul className="divide-y divide-slate-100 rounded-xl border border-dashed border-slate-300 bg-slate-50/60">
              {result.nonAdded.map((subject, index) => (
                <li
                  key={`${subject.name}-${index}`}
                  className="flex items-center justify-between gap-3 px-3 py-2"
                >
                  <span className="text-sm font-medium text-slate-700">{subject.name}</span>
                  <span dir="ltr" className="shrink-0 text-sm font-semibold tabular-nums text-slate-700">
                    {subject.mark} / {subject.max}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </section>
  );
}
