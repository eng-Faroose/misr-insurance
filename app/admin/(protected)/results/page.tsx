import Link from 'next/link';
import ConfirmSubmit from '@/components/ConfirmSubmit';
import ResultsTable, { type ResultsTableRow } from '@/components/ResultsTable';
import { deleteBatchAction } from '@/lib/actions/admin';
import { CLASS_KEYS, CLASS_NAMES } from '@/lib/constants';
import { fmt, formatDate, formatNumber, t } from '@/lib/i18n';
import { getLang } from '@/lib/lang-server';
import { computeMaxTotal, computeTotal, subjectName, subjectsForClass } from '@/lib/results';
import { readStore } from '@/lib/store';

export const dynamic = 'force-dynamic';

export default async function ResultsPage({
  searchParams,
}: {
  searchParams: Promise<{ session?: string }>;
}) {
  const lang = await getLang();
  const query = await searchParams;
  const d = t(lang);
  const store = await readStore();
  const sessions = [...store.sessions].sort(
    (a, b) =>
      CLASS_KEYS.indexOf(a.classKey) - CLASS_KEYS.indexOf(b.classKey) ||
      a.createdAt.localeCompare(b.createdAt),
  );
  const selected = sessions.find((s) => s.id === query.session) ?? sessions[0] ?? null;

  let rows: ResultsTableRow[] = [];
  let batches: { id: string; label: string; count: number; hasFile: boolean }[] = [];

  if (selected) {
    const subjects = subjectsForClass(store, selected.classKey);
    const maxTotal = formatNumber(computeMaxTotal(subjects), lang);
    const batchName = new Map(store.batches.map((b) => [b.id, b.filename]));
    rows = store.results
      .filter((r) => r.sessionId === selected.id)
      .map((r) => {
        const total = computeTotal(r.marks, subjects);
        const marks = subjects.flatMap((subject) => {
          const mark = r.marks[subject.id];
          if (typeof mark === 'number' && Number.isFinite(mark)) {
            return [
              {
                label: subjectName(subject, lang),
                value: `${formatNumber(mark, lang)}/${formatNumber(subject.maxMark, lang)}`,
              },
            ];
          }
          if (subject.countsTowardTotal) {
            return [
              {
                label: subjectName(subject, lang),
                value: `-/${formatNumber(subject.maxMark, lang)}`,
              },
            ];
          }
          return [];
        });
        return {
          id: r.id,
          name: r.name,
          section: r.section,
          nationalId: r.nationalId,
          seatNumber: r.seatNumber,
          totalText: `${formatNumber(total, lang)}/${maxTotal}`,
          marks,
          batchName: batchName.get(r.batchId) ?? '-',
        };
      })
      .sort((a, b) => a.name.localeCompare(b.name, lang === 'ar' ? 'ar' : 'en'));

    batches = store.batches
      .filter((b) => b.sessionId === selected.id)
      .map((b) => ({
        id: b.id,
        label: fmt(d.batchInfo, {
          file: b.filename,
          n: formatNumber(store.results.filter((r) => r.batchId === b.id).length, lang),
          date: formatDate(b.uploadedAt, lang),
        }),
        count: store.results.filter((r) => r.batchId === b.id).length,
        hasFile: Boolean(b.fileRef),
      }));
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-900">{d.resultsTitle}</h1>

      {sessions.length === 0 ? (
        <div className="card p-5">
          <p className="text-sm text-slate-700">{d.noSessionsAdmin}</p>
          <Link href="/admin" className="btn-secondary mt-3">
            {d.navSessions}
          </Link>
        </div>
      ) : (
        <>
          <section className="card p-5">
            <form method="get" className="flex flex-wrap items-end gap-2">
              <div className="min-w-[240px] flex-1">
                <label htmlFor="results-session" className="label">
                  {d.resultsSessionLabel}
                </label>
                <select
                  id="results-session"
                  name="session"
                  defaultValue={selected?.id ?? ''}
                  className="input"
                >
                  {sessions.map((session) => (
                    <option key={session.id} value={session.id}>
                      {CLASS_NAMES[session.classKey][lang]} —{' '}
                      {lang === 'ar' ? session.labelAr : session.labelEn}
                    </option>
                  ))}
                </select>
              </div>
              <button type="submit" className="btn-primary">
                {d.resultsShowBtn}
              </button>
            </form>
          </section>

          {selected && (
            <>
              <section className="card p-5">
                {rows.length === 0 ? (
                  <p className="text-sm text-slate-600">{d.noResultsSession}</p>
                ) : (
                  <ResultsTable lang={lang} rows={rows} />
                )}
              </section>

              <section className="card p-5">
                <h2 className="text-lg font-bold text-slate-900">{d.batchesTitle}</h2>
                {batches.length === 0 ? (
                  <p className="mt-2 text-sm text-slate-600">{d.noBatches}</p>
                ) : (
                  <ul className="mt-3 space-y-3">
                    {batches.map((batch) => (
                      <li key={batch.id} className="rounded-xl border border-slate-200 p-4">
                        <p className="break-all text-sm font-semibold text-slate-800">
                          {batch.label}
                        </p>
                        {!batch.hasFile && (
                          <p className="mt-1 text-xs font-semibold text-amber-700">
                            {d.seedBatchNoFile}
                          </p>
                        )}
                        <form action={deleteBatchAction} className="mt-3">
                          <input type="hidden" name="batchId" value={batch.id} />
                          <ConfirmSubmit
                            label={d.deleteBatchBtn}
                            title={d.deleteBatchConfirmTitle}
                            message={fmt(d.deleteBatchConfirmMsg, {
                              n: formatNumber(batch.count, lang),
                            })}
                            confirmLabel={d.confirmWord}
                            cancelLabel={d.cancelWord}
                            className="btn-danger px-3 py-1.5 text-xs"
                          />
                        </form>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </>
          )}
        </>
      )}
    </div>
  );
}
