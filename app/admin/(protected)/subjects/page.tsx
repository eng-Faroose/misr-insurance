import { AddSubjectForm, SubjectRowForm } from '@/components/SubjectForms';
import { CLASS_KEYS, CLASS_NAMES } from '@/lib/constants';
import { fmt, formatNumber, t } from '@/lib/i18n';
import { getLang } from '@/lib/lang-server';
import { subjectsForClass } from '@/lib/results';
import { readStore } from '@/lib/store';

export const dynamic = 'force-dynamic';

export default async function SubjectsPage() {
  const lang = await getLang();
  const d = t(lang);
  const store = await readStore();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">{d.subjectsTitle}</h1>
        <p className="mt-1 text-sm text-slate-600">{d.subjectsDesc}</p>
      </div>

      {CLASS_KEYS.map((classKey) => {
        const subjects = subjectsForClass(store, classKey);
        const maxSum = subjects
          .filter((subject) => subject.countsTowardTotal)
          .reduce((sum, subject) => sum + subject.maxMark, 0);
        return (
          <section key={classKey} className="card p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-extrabold text-slate-900">
                {CLASS_NAMES[classKey][lang]}
              </h2>
              <span className="text-xs font-semibold text-slate-600">
                {fmt(d.countedMaxSum, { n: formatNumber(maxSum, lang) })}
              </span>
            </div>

            <div className="mt-4 space-y-3">
              {subjects.map((subject) => {
                const inUse = store.results.some((result) => {
                  const mark = result.marks[subject.id];
                  return typeof mark === 'number' && Number.isFinite(mark);
                });
                return (
                  <SubjectRowForm key={subject.id} lang={lang} subject={subject} inUse={inUse} />
                );
              })}
            </div>

            <div className="mt-5 border-t border-slate-200 pt-4">
              <h3 className="text-sm font-bold text-slate-900">{d.addSubjectTitle}</h3>
              <AddSubjectForm lang={lang} classKey={classKey} />
            </div>
          </section>
        );
      })}
    </div>
  );
}
