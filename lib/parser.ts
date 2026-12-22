import * as XLSX from 'xlsx';
import {
  CLASS_SECTIONS,
  COMMON_HEADER_ALIASES,
  COMMON_HEADER_FIELDS,
  COMMON_HEADER_LABELS,
  NON_SHEET_SUBJECT_KEYS,
  SHEET_SUBJECT_KEYS,
  SUBJECT_HEADER_ALIASES,
  SUBJECT_HEADER_LABELS,
} from './constants';
import { formatNumber, normalizeDigits, type Lang } from './i18n';
import { computeTotal, sortSubjects, subjectName, subjectsForClass } from './results';
import type { ClassKey, Marks, StoreData, Subject } from './types';
import type { ImportIssue, ImportPreviewRow, ImportRowProblems } from './import-types';

export interface ParsedRow {
  rowNumber: number;
  nationalId: string;
  seatNumber: string;
  name: string;
  section: string;
  marks: Marks;
  computedTotal: number;
  sheetTotal: number | null;
  errors: ImportIssue[];
  warnings: ImportIssue[];
}

export interface ParseResult {
  fatal?: ImportIssue;
  rows: ParsedRow[];
}

function normHeader(value: unknown): string {
  return String(value ?? '')
    .replace(/\u0640/g, '')
    .replace(/[\u064B-\u0652]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/\s+/g, ' ')
    .replace(/\s*([&()/:])\s*/g, '$1')
    .trim()
    .toLowerCase();
}

function cellToText(value: unknown): string {
  if (value === null || value === undefined) return '';
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) return '';
    return Number.isInteger(value) ? value.toFixed(0) : String(value);
  }
  if (value instanceof Date) return value.toISOString();
  return String(value).trim();
}

function parseNumberCell(value: unknown): number | null | 'invalid' {
  const text = cellToText(value);
  if (text === '') return null;
  const normalized = normalizeDigits(text).replace(/,/g, '').replace(/\s+/g, '');
  if (normalized === '') return null;
  const num = Number(normalized);
  return Number.isFinite(num) ? num : 'invalid';
}

interface ClassSpec {
  aliasToField: Map<string, string>;
  requiredLabels: Map<string, string>;
}

function buildClassSpec(store: StoreData, classKey: ClassKey): ClassSpec {
  const subjects = subjectsForClass(store, classKey);
  const byKey = new Map<string, Subject>();
  for (const s of subjects) if (s.key) byKey.set(s.key, s);
  const aliasToField = new Map<string, string>();
  const requiredLabels = new Map<string, string>();

  const add = (fieldId: string, label: string, aliases: string[], required: boolean) => {
    if (required) requiredLabels.set(fieldId, label);
    for (const alias of aliases) {
      const norm = normHeader(alias);
      if (norm && !aliasToField.has(norm)) aliasToField.set(norm, fieldId);
    }
  };

  for (const field of COMMON_HEADER_FIELDS) {
    add(field, COMMON_HEADER_LABELS[field], COMMON_HEADER_ALIASES[field], true);
  }

  for (const key of SHEET_SUBJECT_KEYS[classKey]) {
    const subject = byKey.get(key);
    const label = SUBJECT_HEADER_LABELS[key] ?? key;
    const aliases = [...(SUBJECT_HEADER_ALIASES[key] ?? [label])];
    if (subject) {
      aliases.push(subject.nameAr, subject.nameEn);
      add(`subj:${subject.id}`, label, aliases, true);
    } else {
      // Column stays valid for the class template even if the admin deleted that subject.
      add(`ignored:${key}`, label, aliases, true);
    }
  }

  for (const subject of subjects) {
    if (subject.key === null) {
      add(`subj:${subject.id}`, subjectName(subject, 'en'), [subject.nameAr, subject.nameEn], false);
    } else if (NON_SHEET_SUBJECT_KEYS.includes(subject.key)) {
      const aliases = [...(SUBJECT_HEADER_ALIASES[subject.key] ?? [subject.nameAr, subject.nameEn])];
      aliases.push(subject.nameAr, subject.nameEn);
      add(`subj:${subject.id}`, SUBJECT_HEADER_LABELS[subject.key] ?? subject.nameEn, aliases, false);
    }
  }

  return { aliasToField, requiredLabels };
}

export interface ParseOptions {
  lang: Lang;
  existingNationalIds: Set<string>;
}

export function parseClassWorkbook(
  buffer: Buffer,
  classKey: ClassKey,
  store: StoreData,
  options: ParseOptions,
): ParseResult {
  const { lang, existingNationalIds } = options;
  let workbook: XLSX.WorkBook;
  try {
    workbook = XLSX.read(buffer, { type: 'buffer', cellDates: false });
  } catch {
    return { fatal: { code: 'parse_failed' }, rows: [] };
  }
  const sheetName = workbook.SheetNames[0];
  if (!sheetName) return { fatal: { code: 'empty_file' }, rows: [] };
  const sheet = workbook.Sheets[sheetName];
  let aoa: unknown[][];
  try {
    aoa = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
      header: 1,
      raw: true,
      defval: null,
      blankrows: true,
    });
  } catch {
    return { fatal: { code: 'parse_failed' }, rows: [] };
  }
  if (!aoa || aoa.length === 0) return { fatal: { code: 'empty_file' }, rows: [] };

  const headerRow = Array.isArray(aoa[0]) ? aoa[0] : [];
  const spec = buildClassSpec(store, classKey);
  const colByField = new Map<string, number>();
  const unknown: string[] = [];
  const duplicates: string[] = [];

  for (let col = 0; col < headerRow.length; col++) {
    const raw = cellToText(headerRow[col]);
    if (!raw) continue;
    const fieldId = spec.aliasToField.get(normHeader(raw));
    if (!fieldId) {
      unknown.push(raw);
    } else if (colByField.has(fieldId)) {
      duplicates.push(raw);
    } else {
      colByField.set(fieldId, col);
    }
  }

  const missing = [...spec.requiredLabels.entries()]
    .filter(([fieldId]) => !colByField.has(fieldId))
    .map(([, label]) => label);

  if (missing.length > 0) {
    return { fatal: { code: 'missing_headers', params: { list: missing.join(' · ') } }, rows: [] };
  }
  if (unknown.length > 0) {
    return { fatal: { code: 'unknown_headers', params: { list: unknown.join(' · ') } }, rows: [] };
  }
  if (duplicates.length > 0) {
    return { fatal: { code: 'duplicate_headers', params: { list: duplicates.join(' · ') } }, rows: [] };
  }

  const subjects = sortSubjects(subjectsForClass(store, classKey));
  const rows: ParsedRow[] = [];
  const seen = new Map<string, number>();

  for (let i = 1; i < aoa.length; i++) {
    const rawRow = aoa[i];
    if (!Array.isArray(rawRow)) continue;
    if (!rawRow.some((cell) => cellToText(cell) !== '')) continue;
    const rowNumber = i + 1;
    const cell = (fieldId: string): unknown => {
      const col = colByField.get(fieldId);
      return col === undefined ? null : (rawRow[col] ?? null);
    };

    const nationalId = normalizeDigits(cellToText(cell('nationalId')));
    const seatNumber = normalizeDigits(cellToText(cell('seatNumber')));
    const name = cellToText(cell('name'));
    const section = normalizeDigits(cellToText(cell('classCell'))).replace(/\s+/g, '').toUpperCase();
    const errors: ImportIssue[] = [];
    const warnings: ImportIssue[] = [];

    if (!/^\d{14}$/.test(nationalId)) errors.push({ code: 'invalid_national_id' });
    if (!seatNumber) errors.push({ code: 'missing_seat' });
    if (!name) errors.push({ code: 'missing_name' });
    const allowedSections = CLASS_SECTIONS[classKey];
    if (!section) {
      errors.push({ code: 'missing_class' });
    } else if (!allowedSections.includes(section)) {
      errors.push({
        code: 'invalid_class',
        params: { value: section, allowed: allowedSections.join(' · ') },
      });
    }

    const marks: Marks = {};
    for (const subject of subjects) {
      marks[subject.id] = null;
      const fieldId = `subj:${subject.id}`;
      if (!colByField.has(fieldId)) continue;
      const parsed = parseNumberCell(cell(fieldId));
      if (parsed === null) continue;
      if (parsed === 'invalid') {
        errors.push({ code: 'mark_invalid', params: { subject: subjectName(subject, lang) } });
        continue;
      }
      marks[subject.id] = parsed;
      if (parsed < 0) {
        errors.push({ code: 'mark_negative', params: { subject: subjectName(subject, lang) } });
      } else if (parsed > subject.maxMark + 1e-9) {
        errors.push({
          code: 'mark_above_max',
          params: {
            subject: subjectName(subject, lang),
            mark: formatNumber(parsed, lang),
            max: formatNumber(subject.maxMark, lang),
          },
        });
      }
    }

    const computedTotal = computeTotal(marks, subjects);
    const sheetTotalParsed = parseNumberCell(cell('total'));
    let sheetTotal: number | null = null;
    if (sheetTotalParsed === null || sheetTotalParsed === 'invalid') {
      warnings.push({ code: 'total_missing' });
    } else {
      sheetTotal = sheetTotalParsed;
      if (Math.abs(sheetTotal - computedTotal) > 0.005) {
        warnings.push({
          code: 'total_mismatch',
          params: {
            sheet: formatNumber(sheetTotal, lang),
            computed: formatNumber(computedTotal, lang),
          },
        });
      }
    }

    if (/^\d{14}$/.test(nationalId)) {
      if (existingNationalIds.has(nationalId)) {
        errors.push({ code: 'duplicate_id_existing' });
      } else if (seen.has(nationalId)) {
        errors.push({
          code: 'duplicate_id_row',
          params: { row: formatNumber(seen.get(nationalId) as number, lang) },
        });
      } else {
        seen.set(nationalId, rowNumber);
      }
    }

    rows.push({
      rowNumber,
      nationalId,
      seatNumber,
      name,
      section,
      marks,
      computedTotal,
      sheetTotal,
      errors,
      warnings,
    });
  }

  if (rows.length === 0) return { fatal: { code: 'no_rows' }, rows: [] };
  return { rows };
}

export function rowMarksText(row: ParsedRow, subjects: Subject[], lang: Lang): string {
  const parts: string[] = [];
  for (const subject of sortSubjects(subjects)) {
    const mark = row.marks[subject.id];
    if (typeof mark === 'number' && Number.isFinite(mark)) {
      parts.push(
        `${subjectName(subject, lang)} ${formatNumber(mark, lang)}/${formatNumber(subject.maxMark, lang)}`,
      );
    } else if (subject.countsTowardTotal) {
      parts.push(`${subjectName(subject, lang)} -/${formatNumber(subject.maxMark, lang)}`);
    }
  }
  return parts.join(' · ');
}

export function buildPreview(
  rows: ParsedRow[],
  subjects: Subject[],
  lang: Lang,
  maxRows = 10,
): {
  previewRows: ImportPreviewRow[];
  problems: ImportRowProblems[];
  validCount: number;
  skippedCount: number;
  totalCount: number;
} {
  let validCount = 0;
  for (const row of rows) if (row.errors.length === 0) validCount++;
  const previewRows = rows.slice(0, maxRows).map((row) => ({
    rowNumber: row.rowNumber,
    name: row.name,
    nationalId: row.nationalId,
    seatNumber: row.seatNumber,
    marksText: rowMarksText(row, subjects, lang),
    computedTotal: formatNumber(row.computedTotal, lang),
    sheetTotal: row.sheetTotal === null ? '-' : formatNumber(row.sheetTotal, lang),
    status: row.errors.length === 0 ? ('ok' as const) : ('skip' as const),
    issues: [...row.errors, ...row.warnings],
  }));
  const problems = rows
    .filter((row) => row.errors.length > 0 || row.warnings.length > 0)
    .map((row) => ({ rowNumber: row.rowNumber, errors: row.errors, warnings: row.warnings }));
  return {
    previewRows,
    problems,
    validCount,
    skippedCount: rows.length - validCount,
    totalCount: rows.length,
  };
}
