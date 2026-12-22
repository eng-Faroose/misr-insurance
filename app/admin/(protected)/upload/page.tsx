import Link from 'next/link';
import UploadForm from '@/components/UploadForm';
import type { LookupSessionOption } from '@/lib/action-types';
import { CLASS_KEYS, CLASS_NAMES } from '@/lib/constants';
import { t } from '@/lib/i18n';
import { getLang } from '@/lib/lang-server';
import { readStore } from '@/lib/store';

export const dynamic = 'force-dynamic';

export default async function UploadPage({
  searchParams,
}: {
  searchParams: Promise<{ session?: string }>;
}) {
  const lang = await getLang();
  const query = await searchParams;
  const d = t(lang);
  const store = await readStore();
  const sessions: LookupSessionOption[] = [...store.sessions]
    .sort(
      (a, b) =>
        CLASS_KEYS.indexOf(a.classKey) - CLASS_KEYS.indexOf(b.classKey) ||
        a.createdAt.localeCompare(b.createdAt),
    )
    .map((session) => ({
      id: session.id,
      label: `${CLASS_NAMES[session.classKey][lang]} — ${lang === 'ar' ? session.labelAr : session.labelEn}`,
    }));
  const defaultSessionId =
    sessions.find((s) => s.id === query.session)?.id ?? sessions[0]?.id;

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">{d.uploadTitle}</h1>
        <p className="mt-1 text-sm text-slate-600">{d.uploadDesc}</p>
      </div>

      {sessions.length === 0 ? (
        <div className="card p-5">
          <p className="text-sm text-slate-700">{d.noSessionOption}</p>
          <Link href="/admin" className="btn-secondary mt-3">
            {d.navSessions}
          </Link>
        </div>
      ) : (
        <UploadForm lang={lang} sessions={sessions} defaultSessionId={defaultSessionId} />
      )}
    </div>
  );
}
