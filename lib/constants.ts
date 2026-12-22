import type { ClassKey } from './types';

export const APP_NAME: Record<'ar' | 'en', string> = {
  ar: 'مصر التأمين',
  en: 'Misr Insurance',
};

export const CLASS_KEYS: ClassKey[] = ['wheelers', 'juniors'];

export const CLASS_NAMES: Record<ClassKey, { ar: string; en: string }> = {
  wheelers: { ar: 'الويلرز', en: 'Wheelers' },
  juniors: { ar: 'الجونيورز', en: 'Juniors' },
};

/** Allowed student section codes per track (the Excel `Class` column). */
export const CLASS_SECTIONS: Record<ClassKey, string[]> = {
  wheelers: ['W1', 'W2', 'W3', 'W4'],
  juniors: ['J1', 'J2', 'J3', 'J4'],
};

export interface SeedSubject {
  key: string;
  nameAr: string;
  nameEn: string;
  maxMark: number;
  countsTowardTotal: boolean;
}

export const SUBJECT_SEEDS: Record<ClassKey, SeedSubject[]> = {
  wheelers: [
    { key: 'arabic', nameAr: 'اللغة العربية', nameEn: 'Arabic', maxMark: 5, countsTowardTotal: true },
    { key: 'english', nameAr: 'اللغة الإنجليزية', nameEn: 'English', maxMark: 5, countsTowardTotal: true },
    { key: 'math', nameAr: 'الرياضيات', nameEn: 'Math', maxMark: 5, countsTowardTotal: true },
    { key: 'investment', nameAr: 'الاستثمار', nameEn: 'Investment', maxMark: 4, countsTowardTotal: true },
    { key: 'studies', nameAr: 'الدراسات', nameEn: 'Studies', maxMark: 2, countsTowardTotal: true },
    { key: 'religion', nameAr: 'التربية الدينية', nameEn: 'Religion', maxMark: 2, countsTowardTotal: false },
    { key: 'ict', nameAr: 'تكنولوجيا المعلومات والاتصالات', nameEn: 'ICT', maxMark: 10, countsTowardTotal: false },
  ],
  juniors: [
    { key: 'arabic', nameAr: 'اللغة العربية', nameEn: 'Arabic', maxMark: 10, countsTowardTotal: true },
    { key: 'english', nameAr: 'اللغة الإنجليزية', nameEn: 'English', maxMark: 10, countsTowardTotal: true },
    { key: 'math', nameAr: 'الرياضيات', nameEn: 'Math', maxMark: 10, countsTowardTotal: true },
    { key: 'financial', nameAr: 'المالية', nameEn: 'Financial', maxMark: 8, countsTowardTotal: true },
    { key: 'religion', nameAr: 'التربية الدينية', nameEn: 'Religion', maxMark: 4, countsTowardTotal: false },
    { key: 'pro_ai', nameAr: 'البرمجة والذكاء الاصطناعي', nameEn: 'Pro & AI', maxMark: 20, countsTowardTotal: false },
    { key: 'national_education', nameAr: 'التربية الوطنية', nameEn: 'National Education', maxMark: 4, countsTowardTotal: false },
  ],
};

/** Subject columns that are NOT part of the class sheet. */
export const NON_SHEET_SUBJECT_KEYS: string[] = ['ict'];

export const COMMON_HEADER_FIELDS = ['index', 'nationalId', 'seatNumber', 'name', 'classCell', 'total', 'percentage'] as const;
export type CommonHeaderField = (typeof COMMON_HEADER_FIELDS)[number];

export const COMMON_HEADER_LABELS: Record<CommonHeaderField, string> = {
  index: 'م',
  nationalId: 'الرقم القومي',
  seatNumber: 'رقم الجلوس',
  name: 'الاسم',
  classCell: 'Class',
  total: 'المجموع',
  percentage: 'النسبة المئوية',
};

export const COMMON_HEADER_ALIASES: Record<CommonHeaderField, string[]> = {
  index: ['م', '#', 'No', 'No.', 'م.'],
  nationalId: ['الرقم القومي', 'National ID', 'National ID (الرقم القومي)'],
  seatNumber: ['رقم الجلوس', 'Seat Number', 'Seat No', 'Seat No.'],
  name: ['الاسم', 'Name', 'Student Name'],
  classCell: ['Class', 'الفصل', 'الصف'],
  total: ['المجموع', 'Total'],
  percentage: ['النسبة المئوية', 'Percentage', 'النسبة المئوية %'],
};

export const SUBJECT_HEADER_LABELS: Record<string, string> = {
  arabic: 'اللغة العربية',
  english: 'English',
  math: 'Math',
  investment: 'Investment',
  studies: 'الدراسات',
  financial: 'Financial',
  religion: 'التربية الدينية',
  pro_ai: 'Pro & AI',
  national_education: 'التربية الوطنية',
  ict: 'ICT',
};

export const SUBJECT_HEADER_ALIASES: Record<string, string[]> = {
  arabic: ['اللغة العربية', 'العربية', 'Arabic', 'Arabic (اللغة العربية)'],
  english: ['English', 'اللغة الإنجليزية', 'اللغة الانجليزية', 'الإنجليزية'],
  math: ['Math', 'Maths', 'Mathematics', 'الرياضيات'],
  investment: ['Investment', 'الاستثمار'],
  studies: ['الدراسات', 'Studies', 'Studies (الدراسات)', 'الدراسات (Studies)'],
  financial: ['Financial', 'المالية'],
  religion: ['التربية الدينية', 'Religion', 'Religion (التربية الدينية)', 'التربية الدينية (Religion)'],
  pro_ai: ['Pro & AI', 'Pro &AI', 'البرمجة والذكاء الاصطناعي', 'Pro & AI (البرمجة والذكاء الاصطناعي)'],
  national_education: ['التربية الوطنية', 'التربية الوطنيه', 'National Education', 'National Education (التربية الوطنية)', 'التربية الوطنية (National Education)'],
  ict: ['ICT', 'تكنولوجيا المعلومات والاتصالات'],
};

/** Exact sheet header order sent by the owner (RTL sheets, م first). */
export const SAMPLE_HEADERS: Record<ClassKey, string[]> = {
  wheelers: [
    'م', 'الرقم القومي', 'رقم الجلوس', 'الاسم', 'Class', 'اللغة العربية', 'English', 'Math',
    'Investment', 'الدراسات', 'المجموع', 'النسبة المئوية', 'التربية الدينية',
  ],
  juniors: [
    'م', 'الرقم القومي', 'رقم الجلوس', 'الاسم', 'Class', 'اللغة العربية', 'English', 'Math',
    'Financial', 'المجموع', 'النسبة المئوية', 'التربية الدينية', 'Pro & AI', 'التربية الوطنية',
  ],
};

/** Subject keys present as columns in the class sheet, in sheet order. */
export const SHEET_SUBJECT_KEYS: Record<ClassKey, string[]> = {
  wheelers: ['arabic', 'english', 'math', 'investment', 'studies', 'religion'],
  juniors: ['arabic', 'english', 'math', 'financial', 'religion', 'pro_ai', 'national_education'],
};

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
export const LOOKUP_LIMIT = 10;
export const LOOKUP_WINDOW_MS = 10 * 60 * 1000;
export const LOGIN_LIMIT = 5;
export const LOGIN_WINDOW_MS = 10 * 60 * 1000;
