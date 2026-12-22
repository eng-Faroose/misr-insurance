import type { Metadata } from 'next';
import Header from '@/components/Header';
import LookupForm from '@/components/LookupForm';
import type { LookupSessionOption } from '@/lib/action-types';
import { CLASS_KEYS } from '@/lib/constants';
import { t } from '@/lib/i18n';
import { getLang } from '@/lib/lang-server';
import { readStore } from '@/lib/store';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function HomePage() {
  const lang = await getLang();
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
      label: (lang === 'ar' ? session.labelAr : session.labelEn) || `${session.term} — ${session.examName}`,
    }));

  return (
    <div className="min-h-screen">
      <Header lang={lang} />
      <main className="mx-auto w-full max-w-xl px-4 py-8 sm:py-12">
        <div className="text-center">
          <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">{d.homeTitle}</h1>
          <p className="mt-2 text-sm text-slate-600 sm:text-base">{d.homeSubtitle}</p>
        </div>
        <LookupForm lang={lang} sessions={sessions} />
      </main>
    </div>
  );
}
