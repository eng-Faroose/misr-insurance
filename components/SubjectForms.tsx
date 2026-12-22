'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import ConfirmSubmit from './ConfirmSubmit';
import {
  addSubjectAction,
  deleteSubjectAction,
  saveSubjectAction,
} from '@/lib/actions/admin';
import type { SubjectState } from '@/lib/action-types';
import { fmt, t, type Lang } from '@/lib/i18n';
import type { ClassKey, Subject } from '@/lib/types';

export function SubjectRowForm({
  lang,
  subject,
  inUse,
}: {
  lang: Lang;
  subject: Subject;
  inUse: boolean;
}) {
  const d = t(lang);
  const router = useRouter();
  const [state, setState] = useState<SubjectState>({ status: 'idle' });
  const [pending, setPending] = useState(false);
  const prefix = `subject-${subject.id}`;

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const formData = new FormData(event.currentTarget);
    setPending(true);
    try {
      const next = await saveSubjectAction(state, formData);
      setState(next);
      if (next.status === 'ok') router.refresh();
    } catch {
      setState({ status: 'error', code: 'generic' });
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="rounded-xl border border-slate-200 p-3">
      <form onSubmit={onSubmit} className="grid gap-3 sm:grid-cols-12 sm:items-end" noValidate>
        <input type="hidden" name="id" value={subject.id} />
        <div className="sm:col-span-3">
          <label htmlFor={`${prefix}-ar`} className="label">
            {d.colSubjectAr}
          </label>
          <input
            id={`${prefix}-ar`}
            name="nameAr"
            type="text"
            defaultValue={subject.nameAr}
            dir="rtl"
            className="input"
          />
        </div>
        <div className="sm:col-span-3">
          <label htmlFor={`${prefix}-en`} className="label">
            {d.colSubjectEn}
          </label>
          <input
            id={`${prefix}-en`}
            name="nameEn"
            type="text"
            defaultValue={subject.nameEn}
            dir="ltr"
            className="input"
          />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor={`${prefix}-max`} className="label">
            {d.colMax}
          </label>
          <input
            id={`${prefix}-max`}
            name="maxMark"
            type="number"
            step="0.01"
            min="0.01"
            defaultValue={subject.maxMark}
            dir="ltr"
            className="input"
          />
        </div>
        <div className="flex items-center gap-2 pb-2 sm:col-span-2">
          <input
            id={`${prefix}-counts`}
            name="countsTowardTotal"
            type="checkbox"
            defaultChecked={subject.countsTowardTotal}
            className="h-4 w-4 accent-red-700"
          />
          <label htmlFor={`${prefix}-counts`} className="text-xs font-semibold text-slate-700">
            {d.colCounts}
          </label>
        </div>
        <div className="sm:col-span-2">
          <button type="submit" disabled={pending} className="btn-primary w-full px-3 py-2 text-xs">
            {pending ? d.saving : d.saveBtn}
          </button>
        </div>
      </form>

      {state.status === 'ok' && (
        <p role="status" className="mt-2 text-xs font-semibold text-emerald-700">
          {d.savedMsg}
        </p>
      )}
      {state.status === 'error' && (
        <p role="alert" className="mt-2 text-xs font-semibold text-red-700">
          {state.code === 'invalid' ? d.subjectErrInvalid : d.issue_generic}
        </p>
      )}

      {inUse ? (
        <p className="mt-2 text-xs font-semibold text-amber-700">{d.subjectInUseNote}</p>
      ) : (
        <form action={deleteSubjectAction} className="mt-2">
          <input type="hidden" name="id" value={subject.id} />
          <ConfirmSubmit
            label={d.deleteSubjectBtn}
            title={d.deleteSubjectConfirmTitle}
            message={fmt(d.deleteSubjectConfirmMsg, {
              name: lang === 'ar' ? subject.nameAr : subject.nameEn,
            })}
            confirmLabel={d.confirmWord}
            cancelLabel={d.cancelWord}
            className="btn-danger px-3 py-1.5 text-xs"
          />
        </form>
      )}
    </div>
  );
}

export function AddSubjectForm({ lang, classKey }: { lang: Lang; classKey: ClassKey }) {
  const d = t(lang);
  const router = useRouter();
  const [state, setState] = useState<SubjectState>({ status: 'idle' });
  const [pending, setPending] = useState(false);
  const prefix = `add-${classKey}`;

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    const formData = new FormData(form);
    setPending(true);
    try {
      const next = await addSubjectAction(state, formData);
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

  return (
    <form onSubmit={onSubmit} className="mt-3 grid gap-3 sm:grid-cols-12 sm:items-end" noValidate>
      <input type="hidden" name="classKey" value={classKey} />
      <div className="sm:col-span-3">
        <label htmlFor={`${prefix}-ar`} className="label">
          {d.colSubjectAr}
        </label>
        <input id={`${prefix}-ar`} name="nameAr" type="text" dir="rtl" className="input" />
      </div>
      <div className="sm:col-span-3">
        <label htmlFor={`${prefix}-en`} className="label">
          {d.colSubjectEn}
        </label>
        <input id={`${prefix}-en`} name="nameEn" type="text" dir="ltr" className="input" />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor={`${prefix}-max`} className="label">
          {d.colMax}
        </label>
        <input
          id={`${prefix}-max`}
          name="maxMark"
          type="number"
          step="0.01"
          min="0.01"
          dir="ltr"
          className="input"
        />
      </div>
      <div className="flex items-center gap-2 pb-2 sm:col-span-2">
        <input
          id={`${prefix}-counts`}
          name="countsTowardTotal"
          type="checkbox"
          className="h-4 w-4 accent-red-700"
        />
        <label htmlFor={`${prefix}-counts`} className="text-xs font-semibold text-slate-700">
          {d.colCounts}
        </label>
      </div>
      <div className="sm:col-span-2">
        <button type="submit" disabled={pending} className="btn-secondary w-full px-3 py-2 text-xs">
          {pending ? d.adding : d.addSubjectBtn}
        </button>
      </div>
      {state.status === 'error' && (
        <p role="alert" className="text-xs font-semibold text-red-700 sm:col-span-12">
          {state.code === 'invalid' ? d.subjectErrInvalid : d.issue_generic}
        </p>
      )}
      {state.status === 'ok' && (
        <p role="status" className="text-xs font-semibold text-emerald-700 sm:col-span-12">
          {d.savedMsg}
        </p>
      )}
    </form>
  );
}
