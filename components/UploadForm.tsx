'use client';

import { useState } from 'react';
import Link from 'next/link';
import { confirmUploadAction, previewUploadAction } from '@/lib/actions/admin';
import type { LookupSessionOption } from '@/lib/action-types';
import { fmt, formatNumber, issueText, t, type Lang } from '@/lib/i18n';
import type {
  ImportConfirmState,
  ImportIssue,
  ImportPreviewState,
} from '@/lib/import-types';

function IssueLine({ lang, issue, tone }: { lang: Lang; issue: ImportIssue; tone: 'error' | 'warning' }) {
  return (
    <span
      className={
        tone === 'error'
          ? 'rounded bg-red-50 px-1.5 py-0.5 text-red-800'
          : 'rounded bg-amber-50 px-1.5 py-0.5 text-amber-800'
      }
    >
      {issueText(lang, issue)}
    </span>
  );
}

export default function UploadForm({
  lang,
  sessions,
  defaultSessionId,
}: {
  lang: Lang;
  sessions: LookupSessionOption[];
  defaultSessionId?: string;
}) {
  const d = t(lang);
  const [preview, setPreview] = useState<ImportPreviewState>({ status: 'idle' });
  const [confirm, setConfirm] = useState<ImportConfirmState>({ status: 'idle' });
  const [pendingPreview, setPendingPreview] = useState(false);
  const [pendingConfirm, setPendingConfirm] = useState(false);

  async function onPreview(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pendingPreview) return;
    const formData = new FormData(event.currentTarget);
    setPendingPreview(true);
    setConfirm({ status: 'idle' });
    try {
      const next = await previewUploadAction({ status: 'idle' }, formData);
      setPreview(next);
    } catch {
      setPreview({ status: 'error', issue: { code: 'generic' } });
    } finally {
      setPendingPreview(false);
    }
  }

  async function onConfirm(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pendingConfirm) return;
    const formData = new FormData(event.currentTarget);
    setPendingConfirm(true);
    try {
      const next = await confirmUploadAction({ status: 'idle' }, formData);
      setConfirm(next);
      if (next.status === 'done') setPreview({ status: 'idle' });
    } catch {
      setConfirm({ status: 'error', issue: { code: 'generic' } });
    } finally {
      setPendingConfirm(false);
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={onPreview} className="card space-y-4 p-5" noValidate>
        <div>
          <label htmlFor="upload-session" className="label">
            {d.uploadSessionLabel}
          </label>
          <select
            id="upload-session"
            name="sessionId"
            defaultValue={defaultSessionId ?? sessions[0]?.id}
            className="input"
            disabled={sessions.length === 0}
          >
            {sessions.map((session) => (
              <option key={session.id} value={session.id}>
                {session.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="upload-file" className="label">
            {d.uploadFileLabel}
          </label>
          <input
            id="upload-file"
            name="file"
            type="file"
            accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            className="block w-full rounded-lg border border-slate-300 bg-white text-sm text-slate-700 file:me-3 file:border-0 file:bg-slate-100 file:px-3 file:py-2.5 file:text-sm file:font-bold file:text-slate-700 hover:file:bg-slate-200"
          />
        </div>

        {preview.status === 'error' && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-800">
            {issueText(lang, preview.issue)}
          </p>
        )}

        <button type="submit" disabled={pendingPreview} className="btn-primary">
          {pendingPreview ? d.previewing : d.previewBtn}
        </button>
      </form>

      {preview.status === 'ok' && (
        <section className="card space-y-4 p-5" aria-live="polite">
          <div>
            <h2 className="text-lg font-bold text-slate-900">{d.previewTitle}</h2>
            <p className="mt-1 text-sm font-semibold text-slate-700">
              {fmt(d.previewSummary, {
                valid: formatNumber(preview.validCount, lang),
                skipped: formatNumber(preview.skippedCount, lang),
                total: formatNumber(preview.totalCount, lang),
              })}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {fmt(d.previewTableTitle, {
                shown: formatNumber(preview.rows.length, lang),
                total: formatNumber(preview.totalCount, lang),
              })}
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] border-collapse text-start text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-slate-600">
                  <th className="px-2 py-2 text-start font-bold">{d.previewColRow}</th>
                  <th className="px-2 py-2 text-start font-bold">{d.previewColName}</th>
                  <th className="px-2 py-2 text-start font-bold">{d.previewColId}</th>
                  <th className="px-2 py-2 text-start font-bold">{d.previewColSeat}</th>
                  <th className="px-2 py-2 text-start font-bold">{d.previewColMarks}</th>
                  <th className="px-2 py-2 text-start font-bold">{d.previewColTotal}</th>
                  <th className="px-2 py-2 text-start font-bold">{d.previewColSheetTotal}</th>
                  <th className="px-2 py-2 text-start font-bold">{d.previewColStatus}</th>
                </tr>
              </thead>
              <tbody>
                {preview.rows.map((row) => (
                  <tr key={row.rowNumber} className="border-b border-slate-100 align-top">
                    <td className="px-2 py-2 tabular-nums">{formatNumber(row.rowNumber, lang)}</td>
                    <td className="px-2 py-2 font-semibold text-slate-800">{row.name || '-'}</td>
                    <td className="px-2 py-2 tabular-nums" dir="ltr">{row.nationalId || '-'}</td>
                    <td className="px-2 py-2 tabular-nums" dir="ltr">{row.seatNumber || '-'}</td>
                    <td className="px-2 py-2 text-slate-700">{row.marksText || '-'}</td>
                    <td className="px-2 py-2 font-bold tabular-nums">{row.computedTotal}</td>
                    <td className="px-2 py-2 tabular-nums">{row.sheetTotal}</td>
                    <td className="px-2 py-2">
                      <span
                        className={
                          row.status === 'ok'
                            ? 'rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-800'
                            : 'rounded-full bg-red-50 px-2 py-0.5 text-xs font-bold text-red-800'
                        }
                      >
                        {row.status === 'ok' ? d.previewStatusOk : d.previewStatusSkip}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div>
            <h3 className="text-sm font-bold text-slate-900">{d.problemsTitle}</h3>
            {preview.problems.length === 0 ? (
              <p className="mt-1 text-sm text-slate-600">{d.noProblems}</p>
            ) : (
              <ul className="mt-2 space-y-2">
                {preview.problems.map((problem) => (
                  <li key={problem.rowNumber} className="rounded-lg border border-slate-200 p-2 text-xs">
                    <span className="me-2 font-bold text-slate-700">
                      {d.previewColRow} {formatNumber(problem.rowNumber, lang)}:
                    </span>
                    <span className="inline-flex flex-wrap gap-1">
                      {problem.errors.map((issue, i) => (
                        <IssueLine key={`e-${i}`} lang={lang} issue={issue} tone="error" />
                      ))}
                      {problem.warnings.map((issue, i) => (
                        <IssueLine key={`w-${i}`} lang={lang} issue={issue} tone="warning" />
                      ))}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {preview.validCount > 0 ? (
            <form onSubmit={onConfirm} className="space-y-3 border-t border-slate-200 pt-4">
              <input type="hidden" name="sessionId" value={preview.sessionId} />
              <input type="hidden" name="fileName" value={preview.fileName} />
              <input type="hidden" name="fileBase64" value={preview.fileBase64} />
              <button type="submit" disabled={pendingConfirm} className="btn-primary">
                {pendingConfirm ? d.importing : d.confirmImportBtn}
              </button>
            </form>
          ) : (
            <p role="alert" className="rounded-lg bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-900">
              {d.importNothingValid}
            </p>
          )}
        </section>
      )}

      {confirm.status === 'error' && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-800">
          {issueText(lang, confirm.issue)}
        </p>
      )}

      {confirm.status === 'done' && (
        <section className="card space-y-3 p-5" aria-live="polite">
          <p role="status" className="rounded-lg bg-emerald-50 px-3 py-2 text-sm font-bold text-emerald-800">
            {fmt(d.importDoneSummary, {
              added: formatNumber(confirm.added, lang),
              skipped: formatNumber(confirm.skipped, lang),
            })}
          </p>
          {confirm.skippedRows.length > 0 && (
            <div>
              <h3 className="text-sm font-bold text-slate-900">{d.skippedRowsTitle}</h3>
              <ul className="mt-2 space-y-2">
                {confirm.skippedRows.map((row) => (
                  <li key={row.rowNumber} className="rounded-lg border border-slate-200 p-2 text-xs">
                    <span className="me-2 font-bold text-slate-700">
                      {d.previewColRow} {formatNumber(row.rowNumber, lang)}:
                    </span>
                    <span className="inline-flex flex-wrap gap-1">
                      {row.errors.map((issue, i) => (
                        <IssueLine key={i} lang={lang} issue={issue} tone="error" />
                      ))}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <Link
            href={`/admin/results?session=${encodeURIComponent(confirm.sessionId)}`}
            className="btn-primary"
          >
            {d.goToResults}
          </Link>
        </section>
      )}
    </div>
  );
}
