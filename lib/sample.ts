import * as XLSX from 'xlsx';
import { SAMPLE_HEADERS, SHEET_SUBJECT_KEYS, SUBJECT_HEADER_LABELS } from './constants';
import { computePercentage, computeTotal, subjectsForClass } from './results';
import { createSeedData } from './seed';
import type { ClassKey } from './types';

export function buildSampleWorkbook(classKey: ClassKey): Buffer {
  const seed = createSeedData();
  const session = seed.sessions.find((s) => s.classKey === classKey);
  if (!session) throw new Error('Seed session missing');
  const results = seed.results.filter((r) => r.sessionId === session.id);
  const subjects = subjectsForClass(seed, classKey);
  const byKey = new Map(subjects.filter((s) => s.key).map((s) => [s.key as string, s]));
  const headers = SAMPLE_HEADERS[classKey];
  const sheetKeys = SHEET_SUBJECT_KEYS[classKey];

  const aoa: (string | number | null)[][] = [headers];
  results.forEach((result, index) => {
    const cells: Record<string, string | number | null> = {
      'م': index + 1,
      'الرقم القومي': result.nationalId,
      'رقم الجلوس': result.seatNumber,
      'الاسم': result.name,
      'Class': result.section,
    };
    for (const key of sheetKeys) {
      const subject = byKey.get(key);
      const value = subject ? result.marks[subject.id] : null;
      cells[SUBJECT_HEADER_LABELS[key] ?? key] =
        typeof value === 'number' ? value : null;
    }
    const total = computeTotal(result.marks, subjects);
    cells['المجموع'] = total;
    cells['النسبة المئوية'] = Number(computePercentage(total, subjects).toFixed(2));
    aoa.push(headers.map((header) => (header in cells ? cells[header] : null)));
  });

  const sheet = XLSX.utils.aoa_to_sheet(aoa);
  sheet['!cols'] = headers.map((header) => ({ wch: Math.max(12, header.length + 4) }));
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, sheet, classKey);
  workbook.Workbook = { Views: [{ RTL: true }] };
  return XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' }) as Buffer;
}
