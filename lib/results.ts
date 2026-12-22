import { CLASS_NAMES } from './constants';
import { formatNumber, localizeDigits, type Lang } from './i18n';
import type { ResultView } from './action-types';
import type { ClassKey, Marks, StoreData, StudentResult, Subject } from './types';

export function sortSubjects(subjects: Subject[]): Subject[] {
  return [...subjects].sort((a, b) => a.sortOrder - b.sortOrder || a.id.localeCompare(b.id));
}

export function subjectsForClass(store: StoreData, classKey: ClassKey): Subject[] {
  return sortSubjects(store.subjects.filter((s) => s.classKey === classKey));
}

export function subjectName(subject: Subject, lang: Lang): string {
  return lang === 'ar' ? subject.nameAr : subject.nameEn;
}

export function computeTotal(marks: Marks, subjects: Subject[]): number {
  let total = 0;
  for (const subject of subjects) {
    if (!subject.countsTowardTotal) continue;
    const mark = marks[subject.id];
    if (typeof mark === 'number' && Number.isFinite(mark)) total += mark;
  }
  return Math.round((total + Number.EPSILON) * 100) / 100;
}

export function computeMaxTotal(subjects: Subject[]): number {
  let maxSum = 0;
  for (const subject of subjects) {
    if (subject.countsTowardTotal) maxSum += subject.maxMark;
  }
  return Math.round((maxSum + Number.EPSILON) * 100) / 100;
}

export function computePercentage(total: number, subjects: Subject[]): number {
  const maxSum = computeMaxTotal(subjects);
  if (maxSum <= 0) return 0;
  return (total / maxSum) * 100;
}

export function buildResultView(store: StoreData, result: StudentResult, lang: Lang): ResultView {
  const subjects = subjectsForClass(store, result.classKey);
  const marks = result.marks ?? {};
  const core = subjects.filter((s) => s.countsTowardTotal);
  const nonAdded = subjects.filter((s) => !s.countsTowardTotal);
  const total = computeTotal(marks, subjects);
  const maxTotal = computeMaxTotal(subjects);
  const percentage = computePercentage(total, subjects);

  const trackLabel = CLASS_NAMES[result.classKey][lang];
  return {
    name: result.name,
    classLabel: result.section ? `${trackLabel} — ${result.section}` : trackLabel,
    core: core.map((subject) => {
      const mark = marks[subject.id];
      return {
        name: subjectName(subject, lang),
        mark: typeof mark === 'number' && Number.isFinite(mark) ? formatNumber(mark, lang) : null,
        max: formatNumber(subject.maxMark, lang),
      };
    }),
    total: formatNumber(total, lang),
    maxTotal: formatNumber(maxTotal, lang),
    percentage: localizeDigits(percentage.toFixed(2), lang),
    nonAdded: nonAdded
      .filter((subject) => typeof marks[subject.id] === 'number' && Number.isFinite(marks[subject.id] as number))
      .map((subject) => ({
        name: subjectName(subject, lang),
        mark: formatNumber(marks[subject.id] as number, lang),
        max: formatNumber(subject.maxMark, lang),
      })),
  };
}
