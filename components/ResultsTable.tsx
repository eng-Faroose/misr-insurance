'use client';

import { useMemo, useState } from 'react';
import ConfirmSubmit from './ConfirmSubmit';
import { deleteResultAction } from '@/lib/actions/admin';
import { normalizeDigits, t, type Lang } from '@/lib/i18n';

export interface ResultsTableRow {
  id: string;
  name: string;
  section: string;
  nationalId: string;
  seatNumber: string;
  totalText: string;
  marks: { label: string; value: string }[];
  batchName: string;
}

export default function ResultsTable({ lang, rows }: { lang: Lang; rows: ResultsTableRow[] }) {
  const d = t(lang);
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    const qDigits = normalizeDigits(query);
    return rows.filter(
      (row) =>
        row.name.toLowerCase().includes(q) ||
        row.nationalId.includes(qDigits) ||
        row.seatNumber.includes(qDigits),
    );
  }, [query, rows]);

  return (
    <div className="space-y-3">
      <div>
        <label htmlFor="results-search" className="label">
          {d.searchLabel}
        </label>
        <input
          id="results-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={d.searchPlaceholder}
          className="input max-w-md"
          autoComplete="off"
        />
      </div>

      {filtered.length === 0 ? (
        <p role="status" className="text-sm text-slate-600">
          {d.noSearchMatches}
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] border-collapse text-start text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-600">
                <th className="px-2 py-2 text-start font-bold">{d.colName}</th>
                <th className="px-2 py-2 text-start font-bold">{d.classLabel}</th>
                <th className="px-2 py-2 text-start font-bold">{d.colNationalId}</th>
                <th className="px-2 py-2 text-start font-bold">{d.colSeat}</th>
                <th className="px-2 py-2 text-start font-bold">{d.colMarks}</th>
                <th className="px-2 py-2 text-start font-bold">{d.colTotal}</th>
                <th className="px-2 py-2 text-start font-bold">{d.colBatch}</th>
                <th className="px-2 py-2 text-start font-bold">{d.colActions}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((row) => (
                <tr key={row.id} className="border-b border-slate-100 align-top">
                  <td className="px-2 py-2 font-semibold text-slate-800">{row.name}</td>
                  <td className="px-2 py-2 font-bold tabular-nums">{row.section || '-'}</td>
                  <td className="px-2 py-2 tabular-nums" dir="ltr">
                    {row.nationalId}
                  </td>
                  <td className="px-2 py-2 tabular-nums" dir="ltr">
                    {row.seatNumber}
                  </td>
                  <td className="px-2 py-2">
                    <div className="flex flex-wrap gap-1">
                      {row.marks.map((mark, index) => (
                        <span
                          key={`${mark.label}-${index}`}
                          className="rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-700"
                        >
                          {mark.label}{' '}
                          <span dir="ltr" className="font-semibold tabular-nums">
                            {mark.value}
                          </span>
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-2 py-2 font-bold tabular-nums">{row.totalText}</td>
                  <td className="px-2 py-2 text-xs text-slate-600">{row.batchName}</td>
                  <td className="px-2 py-2">
                    <form action={deleteResultAction}>
                      <input type="hidden" name="resultId" value={row.id} />
                      <ConfirmSubmit
                        label={d.deleteRowBtn}
                        title={d.deleteRowConfirmTitle}
                        message={d.deleteRowConfirmMsg}
                        confirmLabel={d.confirmWord}
                        cancelLabel={d.cancelWord}
                        className="btn-danger px-3 py-1.5 text-xs"
                      />
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
