import type { ImportIssue } from './import-types';

export type Lang = 'ar' | 'en';

export function normalizeLang(value: string | undefined | null): Lang {
  return value === 'en' ? 'en' : 'ar';
}

const ar = {
  homeTitle: 'نتائج الطلاب',
  homeSubtitle: 'أدخل الرقم القومي ورقم الجلوس لعرض النتيجة',
  langSwitchLabel: 'الإنجليزية',
  logoAlt1: 'الشعار الرئيسي',
  logoAlt2: 'شعار الوزارة',
  nationalIdLabel: 'الرقم القومي',
  nationalIdPlaceholder: '14 رقمًا',
  seatNumberLabel: 'رقم الجلوس',
  seatNumberPlaceholder: 'مثال: 1001',
  examSelectLabel: 'الترم والاختبار',
  examSelectPlaceholder: 'اختر الترم والاختبار',
  viewResultBtn: 'عرض النتيجة',
  searching: 'جارٍ البحث...',
  noSessions: 'لا توجد اختبارات متاحة حاليًا.',
  errRequired: 'يرجى إدخال الرقم القومي ورقم الجلوس واختيار الاختبار.',
  errNationalIdFormat: 'الرقم القومي يجب أن يكون 14 رقمًا.',
  errNotFound: 'لا توجد نتيجة مطابقة لهذه البيانات في هذا الاختبار.',
  errRateLimited: 'محاولات كثيرة. يرجى المحاولة مرة أخرى بعد قليل.',
  errGeneric: 'حدث خطأ. يرجى المحاولة مرة أخرى.',
  resultTitle: 'النتيجة',
  studentNameLabel: 'الاسم',
  classLabel: 'الفصل',
  coreTitle: 'المواد الأساسية',
  totalLabel: 'المجموع',
  percentageLabel: 'النسبة المئوية',
  nonAddedTitle: 'مواد غير محسوبة في المجموع',
  nonAddedNote: 'هذه المواد لا تدخل في المجموع أو النسبة المئوية.',
  markNotRecorded: 'لم تُسجل هذه الدرجة بعد، ولا تدخل في المجموع.',
  percentSign: '٪',

  adminLoginTitle: 'دخول المسؤول',
  adminPasswordLabel: 'كلمة مرور المسؤول',
  signIn: 'تسجيل الدخول',
  signingIn: 'جارٍ تسجيل الدخول...',
  loginInvalid: 'كلمة المرور غير صحيحة.',
  loginRateLimited: 'محاولات كثيرة. حاول لاحقًا.',
  adminNotConfigured: 'إعدادات المسؤول غير مكتملة. اضبط ADMIN_PASSWORD و SESSION_SECRET.',

  adminHeading: 'لوحة المسؤول',
  navSessions: 'الاختبارات',
  navUpload: 'رفع النتائج',
  navResults: 'إدارة النتائج',
  navSubjects: 'المواد والدرجات',
  logout: 'تسجيل الخروج',
  confirmWord: 'تأكيد',
  cancelWord: 'إلغاء',
  fieldClass: 'الفصل',
  fieldTerm: 'الترم',
  fieldExamName: 'اسم الاختبار',
  fieldLabelAr: 'اسم يظهر للطلاب (عربي)',
  fieldLabelEn: 'اسم يظهر للطلاب (إنجليزي)',

  sessionsTitle: 'الاختبارات',
  createSessionTitle: 'إنشاء اختبار',
  createSessionBtn: 'إنشاء',
  creating: 'جارٍ الإنشاء...',
  sessionCreated: 'تم إنشاء الاختبار.',
  sessionErrRequired: 'يرجى ملء جميع الحقول.',
  sessionErrExists: 'يوجد اختبار بنفس الفصل والترم والاسم.',
  sessionErrGeneric: 'تعذر إنشاء الاختبار.',
  sessionsListTitle: 'الاختبارات الحالية',
  sessionResultsCount: '{n} نتيجة',
  noSessionsAdmin: 'لا توجد اختبارات بعد.',
  samplesTitle: 'نماذج Excel',
  sampleWheelers: 'نموذج الويلرز',
  sampleJuniors: 'نموذج الجونيورز',
  clearAllTitle: 'مسح جميع البيانات',
  clearAllDesc: 'يحذف كل النتائج والملفات المرفوعة والاختبارات، ويبقي المواد والدرجات العظمى.',
  clearAllButton: 'مسح الكل',
  clearAllConfirmTitle: 'تأكيد مسح الكل',
  clearAllConfirmMessage: 'سيتم حذف جميع النتائج والملفات والاختبارات نهائيًا. هل أنت متأكد؟',

  uploadTitle: 'رفع ملف Excel',
  uploadDesc: 'اختر الاختبار ثم ملف .xlsx. تُعرض معاينة قبل أي حفظ.',
  uploadSessionLabel: 'الاختبار',
  uploadFileLabel: 'ملف Excel (.xlsx)',
  previewBtn: 'معاينة',
  previewing: 'جارٍ فحص الملف...',
  previewTitle: 'معاينة الاستيراد',
  previewSummary: 'صفوف صالحة: {valid} — صفوف مستبعدة: {skipped} — الإجمالي: {total}',
  previewTableTitle: 'عرض أول {shown} من {total} صفًا',
  previewColRow: 'صف',
  previewColName: 'الاسم',
  previewColId: 'الرقم القومي',
  previewColSeat: 'رقم الجلوس',
  previewColMarks: 'الدرجات',
  previewColTotal: 'المجموع المحسوب',
  previewColSheetTotal: 'مجموع الملف',
  previewColStatus: 'الحالة',
  previewStatusOk: 'صالح',
  previewStatusSkip: 'مستبعد',
  problemsTitle: 'المشكلات والتنبيهات',
  noProblems: 'لا توجد مشكلات.',
  confirmImportBtn: 'تأكيد الاستيراد',
  importing: 'جارٍ الاستيراد...',
  importDoneSummary: 'تمت الإضافة: {added} — تم التخطي: {skipped}',
  importNothingValid: 'لا توجد صفوف صالحة للاستيراد.',
  goToResults: 'عرض النتائج',
  noSessionOption: 'أنشئ اختبارًا أولًا من صفحة الاختبارات.',
  fileTooLarge: 'حجم الملف يتجاوز 5 ميجابايت.',
  fileNotXlsx: 'يرجى اختيار ملف .xlsx.',
  fileRequired: 'يرجى اختيار ملف.',
  skippedRowsTitle: 'صفوف مستبعدة',

  issue_missing_headers: 'أعمدة مفقودة: {list}',
  issue_unknown_headers: 'أعمدة غير معروفة لهذا الفصل: {list}',
  issue_duplicate_headers: 'أعمدة مكررة: {list}',
  issue_parse_failed: 'تعذر قراءة ملف Excel.',
  issue_empty_file: 'الملف فارغ.',
  issue_no_rows: 'لا توجد صفوف بيانات في الملف.',
  issue_invalid_national_id: 'الرقم القومي يجب أن يكون 14 رقمًا.',
  issue_missing_seat: 'رقم الجلوس فارغ.',
  issue_missing_name: 'الاسم فارغ.',
  issue_missing_class: 'خانة الفصل (Class) فارغة.',
  issue_invalid_class: 'الفصل "{value}" غير صالح؛ المسموح: {allowed}.',
  issue_duplicate_id_row: 'الرقم القومي مكرر داخل الملف (أول ظهور في صف {row}).',
  issue_duplicate_id_existing: 'الرقم القومي موجود بالفعل في هذا الاختبار.',
  issue_mark_invalid: 'درجة غير صالحة في {subject}.',
  issue_mark_negative: 'درجة سالبة في {subject}.',
  issue_mark_above_max: 'درجة {subject} أكبر من العظمى ({mark} / {max}).',
  issue_total_mismatch: 'المجموع في الملف ({sheet}) لا يساوي المحسوب ({computed})؛ سيُستخدم المحسوب.',
  issue_total_missing: 'المجموع غير موجود في الملف؛ سيُستخدم المحسوب.',
  issue_no_session: 'الاختبار المحدد غير موجود.',
  issue_generic: 'حدث خطأ. حاول مرة أخرى.',
  issue_no_valid_rows: 'لا توجد صفوف صالحة للاستيراد.',
  issue_file_required: 'يرجى اختيار ملف.',
  issue_file_too_large: 'حجم الملف يتجاوز 5 ميجابايت.',
  issue_file_not_xlsx: 'يرجى اختيار ملف .xlsx.',

  resultsTitle: 'إدارة النتائج',
  resultsSessionLabel: 'الاختبار',
  resultsShowBtn: 'عرض',
  searchLabel: 'بحث',
  searchPlaceholder: 'الاسم أو الرقم القومي أو رقم الجلوس',
  noResultsSession: 'لا توجد نتائج في هذا الاختبار.',
  noSearchMatches: 'لا توجد نتائج مطابقة للبحث.',
  colName: 'الاسم',
  colNationalId: 'الرقم القومي',
  colSeat: 'رقم الجلوس',
  colMarks: 'الدرجات',
  colTotal: 'المجموع',
  colBatch: 'الملف',
  colActions: 'إجراءات',
  deleteRowBtn: 'حذف',
  deleteRowConfirmTitle: 'تأكيد حذف الطالب',
  deleteRowConfirmMsg: 'سيتم حذف نتيجة هذا الطالب نهائيًا.',
  batchesTitle: 'الملفات المرفوعة',
  noBatches: 'لا توجد ملفات مرفوعة لهذا الاختبار.',
  batchInfo: 'الملف: {file} — الصفوف: {n} — التاريخ: {date}',
  deleteBatchBtn: 'حذف الملف وبياناته',
  deleteBatchConfirmTitle: 'تأكيد حذف الملف',
  deleteBatchConfirmMsg: 'سيتم حذف الملف و{n} نتيجة تابعة له فقط. هل أنت متأكد؟',
  seedBatchNoFile: 'دفعة بيانات تجريبية (بدون ملف محفوظ)',

  subjectsTitle: 'المواد والدرجات العظمى',
  subjectsDesc: 'لكل فصل قائمة مواده المستقلة. تعديل الدرجة العظمى ينعكس فورًا على صفحة النتيجة.',
  colSubjectAr: 'الاسم بالعربية',
  colSubjectEn: 'الاسم بالإنجليزية',
  colMax: 'الدرجة العظمى',
  colCounts: 'تُحسب في المجموع',
  saveBtn: 'حفظ',
  saving: 'جارٍ الحفظ...',
  savedMsg: 'تم الحفظ.',
  addSubjectTitle: 'إضافة مادة',
  addSubjectBtn: 'إضافة',
  adding: 'جارٍ الإضافة...',
  deleteSubjectBtn: 'حذف',
  deleteSubjectConfirmTitle: 'تأكيد حذف المادة',
  deleteSubjectConfirmMsg: 'سيتم حذف المادة «{name}».',
  subjectInUseNote: 'لا يمكن حذف المادة لوجود درجات مسجلة لها.',
  subjectErrInvalid: 'يرجى إدخال اسم المادة ودرجة عظمى صحيحة أكبر من صفر.',
  countedMaxSum: 'مجموع الدرجات العظمى للمواد المحسوبة: {n}',
} as const;

type Dict = Record<keyof typeof ar, string>;

const en: Dict = {
  homeTitle: 'Student Results',
  homeSubtitle: 'Enter your national ID and seat number to view your result',
  langSwitchLabel: 'العربية',
  logoAlt1: 'Main logo',
  logoAlt2: 'Ministry logo',
  nationalIdLabel: 'National ID',
  nationalIdPlaceholder: '14 digits',
  seatNumberLabel: 'Seat number',
  seatNumberPlaceholder: 'Example: 1001',
  examSelectLabel: 'Term / exam',
  examSelectPlaceholder: 'Select term / exam',
  viewResultBtn: 'View result',
  searching: 'Searching...',
  noSessions: 'No exams are available yet.',
  errRequired: 'Enter the national ID, seat number and select an exam.',
  errNationalIdFormat: 'National ID must be 14 digits.',
  errNotFound: 'No result found for these details in this exam.',
  errRateLimited: 'Too many attempts. Please try again later.',
  errGeneric: 'Something went wrong. Please try again.',
  resultTitle: 'Result',
  studentNameLabel: 'Name',
  classLabel: 'Class',
  coreTitle: 'Core subjects',
  totalLabel: 'Total',
  percentageLabel: 'Percentage',
  nonAddedTitle: 'Subjects not counted in the total',
  nonAddedNote: 'These subjects are not counted in the total or percentage.',
  markNotRecorded: 'This mark is not recorded yet and is excluded from the total.',
  percentSign: '%',

  adminLoginTitle: 'Admin sign in',
  adminPasswordLabel: 'Admin password',
  signIn: 'Sign in',
  signingIn: 'Signing in...',
  loginInvalid: 'Incorrect password.',
  loginRateLimited: 'Too many attempts. Try again later.',
  adminNotConfigured: 'Admin is not configured. Set ADMIN_PASSWORD and SESSION_SECRET.',

  adminHeading: 'Admin',
  navSessions: 'Exams',
  navUpload: 'Upload results',
  navResults: 'Manage results',
  navSubjects: 'Subjects & maxima',
  logout: 'Sign out',
  confirmWord: 'Confirm',
  cancelWord: 'Cancel',
  fieldClass: 'Class',
  fieldTerm: 'Term',
  fieldExamName: 'Exam name',
  fieldLabelAr: 'Student-visible label (Arabic)',
  fieldLabelEn: 'Student-visible label (English)',

  sessionsTitle: 'Exam sessions',
  createSessionTitle: 'Create exam session',
  createSessionBtn: 'Create',
  creating: 'Creating...',
  sessionCreated: 'Exam session created.',
  sessionErrRequired: 'Fill in all fields.',
  sessionErrExists: 'A session with this class, term and exam name already exists.',
  sessionErrGeneric: 'Could not create the session.',
  sessionsListTitle: 'Existing sessions',
  sessionResultsCount: '{n} results',
  noSessionsAdmin: 'No sessions yet.',
  samplesTitle: 'Excel samples',
  sampleWheelers: 'Wheelers sample',
  sampleJuniors: 'Juniors sample',
  clearAllTitle: 'Clear all data',
  clearAllDesc: 'Deletes all results, uploaded files and exam sessions; keeps subjects and maxima.',
  clearAllButton: 'Clear all',
  clearAllConfirmTitle: 'Confirm clear all',
  clearAllConfirmMessage: 'All results, files and sessions will be permanently deleted. Are you sure?',

  uploadTitle: 'Upload Excel file',
  uploadDesc: 'Choose a session, then an .xlsx file. A preview is shown before anything is saved.',
  uploadSessionLabel: 'Exam session',
  uploadFileLabel: 'Excel file (.xlsx)',
  previewBtn: 'Preview',
  previewing: 'Checking file...',
  previewTitle: 'Import preview',
  previewSummary: 'Valid rows: {valid} — Skipped rows: {skipped} — Total: {total}',
  previewTableTitle: 'Showing first {shown} of {total} rows',
  previewColRow: 'Row',
  previewColName: 'Name',
  previewColId: 'National ID',
  previewColSeat: 'Seat number',
  previewColMarks: 'Marks',
  previewColTotal: 'Computed total',
  previewColSheetTotal: 'Sheet total',
  previewColStatus: 'Status',
  previewStatusOk: 'Valid',
  previewStatusSkip: 'Skipped',
  problemsTitle: 'Problems and warnings',
  noProblems: 'No problems.',
  confirmImportBtn: 'Confirm import',
  importing: 'Importing...',
  importDoneSummary: 'Added: {added} — Skipped: {skipped}',
  importNothingValid: 'No valid rows to import.',
  goToResults: 'View results',
  noSessionOption: 'Create an exam session first from the Exams page.',
  fileTooLarge: 'The file is larger than 5 MB.',
  fileNotXlsx: 'Choose an .xlsx file.',
  fileRequired: 'Choose a file.',
  skippedRowsTitle: 'Skipped rows',

  issue_missing_headers: 'Missing headers: {list}',
  issue_unknown_headers: 'Unknown headers for this class: {list}',
  issue_duplicate_headers: 'Duplicate headers: {list}',
  issue_parse_failed: 'Could not read the Excel file.',
  issue_empty_file: 'The file is empty.',
  issue_no_rows: 'No data rows in the file.',
  issue_invalid_national_id: 'National ID must be 14 digits.',
  issue_missing_seat: 'Seat number is empty.',
  issue_missing_name: 'Name is empty.',
  issue_missing_class: 'Class cell is empty.',
  issue_invalid_class: 'Class "{value}" is not valid. Allowed: {allowed}.',
  issue_duplicate_id_row: 'Duplicate national ID inside the file (first seen at row {row}).',
  issue_duplicate_id_existing: 'National ID already exists in this exam session.',
  issue_mark_invalid: 'Invalid mark in {subject}.',
  issue_mark_negative: 'Negative mark in {subject}.',
  issue_mark_above_max: 'Mark in {subject} is above the maximum ({mark} / {max}).',
  issue_total_mismatch: 'Sheet total ({sheet}) differs from computed total ({computed}); computed value used.',
  issue_total_missing: 'Sheet total is missing; computed value used.',
  issue_no_session: 'Selected exam session does not exist.',
  issue_generic: 'Something went wrong. Try again.',
  issue_no_valid_rows: 'No valid rows to import.',
  issue_file_required: 'Choose a file.',
  issue_file_too_large: 'The file is larger than 5 MB.',
  issue_file_not_xlsx: 'Choose an .xlsx file.',

  resultsTitle: 'Manage results',
  resultsSessionLabel: 'Exam session',
  resultsShowBtn: 'Show',
  searchLabel: 'Search',
  searchPlaceholder: 'Name, national ID or seat number',
  noResultsSession: 'No results in this session.',
  noSearchMatches: 'No results match the search.',
  colName: 'Name',
  colNationalId: 'National ID',
  colSeat: 'Seat number',
  colMarks: 'Marks',
  colTotal: 'Total',
  colBatch: 'Batch',
  colActions: 'Actions',
  deleteRowBtn: 'Delete',
  deleteRowConfirmTitle: 'Confirm deleting student',
  deleteRowConfirmMsg: 'This student result will be permanently deleted.',
  batchesTitle: 'Uploaded batches',
  noBatches: 'No uploaded batches for this session.',
  batchInfo: 'File: {file} — Rows: {n} — Date: {date}',
  deleteBatchBtn: 'Delete batch and data',
  deleteBatchConfirmTitle: 'Confirm deleting batch',
  deleteBatchConfirmMsg: 'This deletes the file and its {n} results only. Are you sure?',
  seedBatchNoFile: 'Seed data batch (no stored file)',

  subjectsTitle: 'Subjects and maxima',
  subjectsDesc: 'Each class has its own subject list. Changing a maximum updates the result page immediately.',
  colSubjectAr: 'Arabic name',
  colSubjectEn: 'English name',
  colMax: 'Maximum mark',
  colCounts: 'Counts toward total',
  saveBtn: 'Save',
  saving: 'Saving...',
  savedMsg: 'Saved.',
  addSubjectTitle: 'Add subject',
  addSubjectBtn: 'Add',
  adding: 'Adding...',
  deleteSubjectBtn: 'Delete',
  deleteSubjectConfirmTitle: 'Confirm deleting subject',
  deleteSubjectConfirmMsg: 'Subject "{name}" will be deleted.',
  subjectInUseNote: 'Cannot delete: recorded marks reference this subject.',
  subjectErrInvalid: 'Enter a subject name and a maximum mark greater than zero.',
  countedMaxSum: 'Sum of counted maxima: {n}',
};

export function t(lang: Lang): Dict {
  return lang === 'ar' ? (ar as unknown as Dict) : en;
}

export function fmt(template: string, params: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    Object.prototype.hasOwnProperty.call(params, key) ? params[key] : match,
  );
}

const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';

export function toArabicDigits(s: string): string {
  return s.replace(/[0-9]/g, (d) => AR_DIGITS[Number(d)]);
}

/** Converts Arabic-Indic / Persian digits (and Arabic decimal separator) to Western digits. */
export function normalizeDigits(input: string): string {
  return input
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/٫/g, '.')
    .trim();
}

export function localizeDigits(s: string, lang: Lang): string {
  return lang === 'ar' ? toArabicDigits(s) : s;
}

export function formatNumber(n: number, lang: Lang): string {
  const s = Number.isInteger(n) ? String(n) : String(Number(n.toFixed(2)));
  return localizeDigits(s, lang);
}

export function formatPercent(n: number, lang: Lang): string {
  return localizeDigits(n.toFixed(2), lang);
}

export function formatDate(iso: string, lang: Lang): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return localizeDigits(iso, lang);
  try {
    return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG-u-nu-arab' : 'en-GB', {
      dateStyle: 'medium',
      timeStyle: 'short',
      timeZone: 'Africa/Cairo',
    }).format(date);
  } catch {
    return localizeDigits(iso.slice(0, 16).replace('T', ' '), lang);
  }
}

export function issueText(lang: Lang, issue: ImportIssue): string {
  const d = t(lang);
  const key = `issue_${issue.code}` as keyof Dict;
  const template = d[key] ?? d.issue_generic;
  return fmt(template, issue.params ?? {});
}

export function lookupErrorText(lang: Lang, code: string): string {
  const d = t(lang);
  switch (code) {
    case 'required':
      return d.errRequired;
    case 'national_id_format':
      return d.errNationalIdFormat;
    case 'not_found':
      return d.errNotFound;
    case 'rate_limited':
      return d.errRateLimited;
    default:
      return d.errGeneric;
  }
}

export function loginErrorText(lang: Lang, code: string | undefined): string {
  const d = t(lang);
  switch (code) {
    case 'invalid':
      return d.loginInvalid;
    case 'rate_limited':
      return d.loginRateLimited;
    case 'not_configured':
      return d.adminNotConfigured;
    default:
      return d.adminNotConfigured;
  }
}
