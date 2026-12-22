import Link from 'next/link';
import ConfirmSubmit from '@/components/ConfirmSubmit';
import SessionForm from '@/components/SessionForm';
import { clearAllAction } from '@/lib/actions/admin';
import { CLASS_NAMES } from '@/lib/constants';
import { fmt, formatNumber, t } from '@/lib/i18n';
import { getLang } from '@/lib/lang-server';
import { readStore } from '@/lib/store';

export const dynamic = 'force-dynamic';

export default async function AdminSessionsPage() {
  const lang = await getLang();
  const d = t(lang);
  const store = await readStore();
  const sessions = [...store.sessions].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-900">{d.sessionsTitle}</h1>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card p-5">
          <h2 className="text-lg font-bold text-slate-900">{d.createSessionTitle}</h2>
          <SessionForm lang={lang} />
        </section>

        <section className="card p-5">
          <h2 className="text-lg font-bold text-slate-900">{d.samplesTitle}</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            <a href="/api/samples/wheelers" download className="btn-secondary">
              {d.sampleWheelers}
            </a>
            <a href="/api/samples/juniors" download className="btn-secondary">
              {d.sampleJuniors}
            </a>
          </div>
          <p className="mt-3 text-sm text-slate-600">{d.uploadDesc}</p>
        </section>
      </div>

      <section className="card p-5">
        <h2 className="text-lg font-bold text-slate-900">{d.sessionsListTitle}</h2>
        {sessions.length === 0 ? (
          <p className="mt-3 text-sm text-slate-600">{d.noSessionsAdmin}</p>
        ) : (
          <ul className="mt-3 space-y-3">
            {sessions.map((session) => {
              const count = store.results.filter((r) => r.sessionId === session.id).length;
              return (
                <li key={session.id} className="rounded-xl border border-slate-200 p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="badge">{CLASS_NAMES[session.classKey][lang]}</span>
                    <span className="font-bold text-slate-900">
                      {session.term} — {session.examName}
                    </span>
                    <span className="ms-auto text-xs font-semibold text-slate-500">
                      {fmt(d.sessionResultsCount, { n: formatNumber(count, lang) })}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-slate-700">
                    <span className="font-semibold">{d.fieldLabelAr}:</span> {session.labelAr}
                  </p>
                  <p className="mt-1 text-sm text-slate-700">
                    <span className="font-semibold">{d.fieldLabelEn}:</span> {session.labelEn}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Link href={`/admin/results?session=${encodeURIComponent(session.id)}`} className="btn-secondary px-3 py-1.5 text-xs">
                      {d.navResults}
                    </Link>
                    <Link href={`/admin/upload?session=${encodeURIComponent(session.id)}`} className="btn-secondary px-3 py-1.5 text-xs">
                      {d.navUpload}
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="card border-red-200 p-5">
        <h2 className="text-lg font-bold text-red-800">{d.clearAllTitle}</h2>
        <p className="mt-1 text-sm text-slate-600">{d.clearAllDesc}</p>
        <form action={clearAllAction} className="mt-3">
          <ConfirmSubmit
            label={d.clearAllButton}
            title={d.clearAllConfirmTitle}
            message={d.clearAllConfirmMessage}
            confirmLabel={d.confirmWord}
            cancelLabel={d.cancelWord}
          />
        </form>
      </section>
    </div>
  );
}
