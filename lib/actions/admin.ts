'use server';

import { randomUUID } from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import type {
  CreateSessionState,
  LoginState,
  SubjectState,
} from '@/lib/action-types';
import {
  authConfigured,
  checkPassword,
  clearAdminSession,
  createAdminSession,
  requireAdmin,
} from '@/lib/auth';
import {
  CLASS_KEYS,
  LOGIN_LIMIT,
  LOGIN_WINDOW_MS,
  MAX_UPLOAD_BYTES,
} from '@/lib/constants';
import { normalizeDigits } from '@/lib/i18n';
import { getLang } from '@/lib/lang-server';
import { buildPreview, parseClassWorkbook } from '@/lib/parser';
import { consumeRateLimit, getClientIp } from '@/lib/rate-limit';
import { subjectsForClass } from '@/lib/results';
import {
  deleteUploadFile,
  readStore,
  saveUploadFile,
  updateStore,
} from '@/lib/store';
import type { ClassKey, ExamSession, StudentResult, Subject, UploadBatch } from '@/lib/types';
import type {
  ImportConfirmState,
  ImportPreviewState,
} from '@/lib/import-types';

function revalidateAll(): void {
  revalidatePath('/');
  revalidatePath('/admin');
  revalidatePath('/admin/upload');
  revalidatePath('/admin/results');
  revalidatePath('/admin/subjects');
}

export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  try {
    if (!authConfigured()) return { status: 'error', code: 'not_configured' };
    const ip = await getClientIp();
    const rate = consumeRateLimit([`login:ip:${ip}`], LOGIN_LIMIT, LOGIN_WINDOW_MS);
    if (!rate.allowed) return { status: 'error', code: 'rate_limited' };
    const password = String(formData.get('password') ?? '');
    if (!checkPassword(password)) return { status: 'error', code: 'invalid' };
    await createAdminSession();
    return { status: 'ok' };
  } catch {
    return { status: 'error', code: 'generic' };
  }
}

export async function logoutAction(): Promise<void> {
  await clearAdminSession();
  redirect('/admin/login');
}

export async function createSessionAction(
  _prev: CreateSessionState,
  formData: FormData,
): Promise<CreateSessionState> {
  await requireAdmin();
  try {
    const classKey = String(formData.get('classKey') ?? '') as ClassKey;
    const term = String(formData.get('term') ?? '').trim();
    const examName = String(formData.get('examName') ?? '').trim();
    const labelAr = String(formData.get('labelAr') ?? '').trim();
    const labelEn = String(formData.get('labelEn') ?? '').trim();

    if (!CLASS_KEYS.includes(classKey) || !term || !examName || !labelAr || !labelEn) {
      return { status: 'error', code: 'required' };
    }

    const outcome = await updateStore((store) => {
      const exists = store.sessions.some(
        (s) =>
          s.classKey === classKey &&
          s.term.trim().toLowerCase() === term.toLowerCase() &&
          s.examName.trim().toLowerCase() === examName.toLowerCase(),
      );
      if (exists) return 'exists' as const;
      const session: ExamSession = {
        id: randomUUID(),
        classKey,
        term: term.slice(0, 80),
        examName: examName.slice(0, 80),
        labelAr: labelAr.slice(0, 160),
        labelEn: labelEn.slice(0, 160),
        createdAt: new Date().toISOString(),
      };
      store.sessions.push(session);
      return 'ok' as const;
    });

    if (outcome === 'exists') return { status: 'error', code: 'exists' };
    revalidateAll();
    return { status: 'ok' };
  } catch {
    return { status: 'error', code: 'generic' };
  }
}

export async function previewUploadAction(
  _prev: ImportPreviewState,
  formData: FormData,
): Promise<ImportPreviewState> {
  await requireAdmin();
  const lang = await getLang();
  try {
    const sessionId = String(formData.get('sessionId') ?? '').trim();
    const file = formData.get('file');
    if (!sessionId) return { status: 'error', issue: { code: 'no_session' } };
    if (!file || typeof file === 'string' || typeof (file as File).arrayBuffer !== 'function') {
      return { status: 'error', issue: { code: 'file_required' } };
    }
    const uploaded = file as File;
    if (uploaded.size === 0) return { status: 'error', issue: { code: 'file_required' } };
    if (uploaded.size > MAX_UPLOAD_BYTES) return { status: 'error', issue: { code: 'file_too_large' } };
    if (!/\.xlsx$/i.test(uploaded.name)) return { status: 'error', issue: { code: 'file_not_xlsx' } };

    const buffer = Buffer.from(await uploaded.arrayBuffer());
    const store = await readStore();
    const session = store.sessions.find((s) => s.id === sessionId);
    if (!session) return { status: 'error', issue: { code: 'no_session' } };

    const existingNationalIds = new Set(
      store.results.filter((r) => r.sessionId === sessionId).map((r) => r.nationalId),
    );
    const parsed = parseClassWorkbook(buffer, session.classKey, store, {
      lang,
      existingNationalIds,
    });
    if (parsed.fatal) return { status: 'error', issue: parsed.fatal };

    const subjects = subjectsForClass(store, session.classKey);
    const preview = buildPreview(parsed.rows, subjects, lang, 10);
    return {
      status: 'ok',
      sessionId,
      fileName: uploaded.name.replace(/[\\/\r\n]/g, '_').slice(0, 160) || 'upload.xlsx',
      fileBase64: buffer.toString('base64'),
      validCount: preview.validCount,
      skippedCount: preview.skippedCount,
      totalCount: preview.totalCount,
      rows: preview.previewRows,
      problems: preview.problems,
    };
  } catch {
    return { status: 'error', issue: { code: 'generic' } };
  }
}

export async function confirmUploadAction(
  _prev: ImportConfirmState,
  formData: FormData,
): Promise<ImportConfirmState> {
  await requireAdmin();
  const lang = await getLang();
  try {
    const sessionId = String(formData.get('sessionId') ?? '').trim();
    const fileBase64 = String(formData.get('fileBase64') ?? '');
    const fileName = (
      String(formData.get('fileName') ?? 'upload.xlsx').replace(/[\\/\r\n]/g, '_').slice(0, 160) ||
      'upload.xlsx'
    );
    if (!sessionId) return { status: 'error', issue: { code: 'no_session' } };
    if (!fileBase64) return { status: 'error', issue: { code: 'file_required' } };

    const buffer = Buffer.from(fileBase64, 'base64');
    if (buffer.length === 0) return { status: 'error', issue: { code: 'file_required' } };
    if (buffer.length > MAX_UPLOAD_BYTES) return { status: 'error', issue: { code: 'file_too_large' } };

    const result = await updateStore(async (store): Promise<ImportConfirmState> => {
      const session = store.sessions.find((s) => s.id === sessionId);
      if (!session) return { status: 'error', issue: { code: 'no_session' } };

      const existingNationalIds = new Set(
        store.results.filter((r) => r.sessionId === sessionId).map((r) => r.nationalId),
      );
      const parsed = parseClassWorkbook(buffer, session.classKey, store, {
        lang,
        existingNationalIds,
      });
      if (parsed.fatal) return { status: 'error', issue: parsed.fatal };

      const validRows = parsed.rows.filter((r) => r.errors.length === 0);
      if (validRows.length === 0) {
        return { status: 'error', issue: { code: 'no_valid_rows' } };
      }

      const batchId = randomUUID();
      const now = new Date().toISOString();
      const fileRef = await saveUploadFile(batchId, fileName, buffer);
      const batch: UploadBatch = {
        id: batchId,
        sessionId,
        classKey: session.classKey,
        filename: fileName,
        fileRef,
        uploadedAt: now,
        createdCount: validRows.length,
        skippedCount: parsed.rows.length - validRows.length,
      };
      store.batches.push(batch);

      for (const row of validRows) {
        const result: StudentResult = {
          id: randomUUID(),
          sessionId,
          classKey: session.classKey,
          batchId,
          nationalId: row.nationalId,
          seatNumber: row.seatNumber,
          name: row.name,
          section: row.section,
          marks: row.marks,
          createdAt: now,
        };
        store.results.push(result);
      }

      return {
        status: 'done',
        added: validRows.length,
        skipped: parsed.rows.length - validRows.length,
        skippedRows: parsed.rows
          .filter((r) => r.errors.length > 0)
          .map((r) => ({ rowNumber: r.rowNumber, errors: r.errors })),
        sessionId,
      };
    });

    if (result.status === 'done') {
      revalidatePath('/');
      revalidatePath('/admin');
      revalidatePath('/admin/upload');
      revalidatePath('/admin/results');
    }
    return result;
  } catch {
    return { status: 'error', issue: { code: 'generic' } };
  }
}

export async function deleteResultAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const resultId = String(formData.get('resultId') ?? '');
  if (!resultId) return;
  await updateStore((store) => {
    store.results = store.results.filter((r) => r.id !== resultId);
  });
  revalidatePath('/admin/results');
  revalidatePath('/admin');
  revalidatePath('/');
}

export async function deleteBatchAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const batchId = String(formData.get('batchId') ?? '');
  if (!batchId) return;
  const fileRef = await updateStore((store) => {
    const batch = store.batches.find((b) => b.id === batchId);
    if (!batch) return null;
    store.results = store.results.filter((r) => r.batchId !== batchId);
    store.batches = store.batches.filter((b) => b.id !== batchId);
    return batch.fileRef;
  });
  if (fileRef) await deleteUploadFile(fileRef).catch(() => undefined);
  revalidatePath('/admin');
  revalidatePath('/admin/results');
  revalidatePath('/');
}

export async function clearAllAction(_formData: FormData): Promise<void> {
  await requireAdmin();
  const fileRefs = await updateStore((store) => {
    const refs = store.batches
      .map((b) => b.fileRef)
      .filter((ref): ref is string => Boolean(ref));
    store.results = [];
    store.batches = [];
    store.sessions = [];
    return refs;
  });
  for (const ref of fileRefs) {
    await deleteUploadFile(ref).catch(() => undefined);
  }
  revalidateAll();
}

function parseSubjectFields(formData: FormData): {
  nameAr: string;
  nameEn: string;
  maxMark: number;
  countsTowardTotal: boolean;
} | null {
  const nameAr = String(formData.get('nameAr') ?? '').trim().slice(0, 100);
  const nameEn = String(formData.get('nameEn') ?? '').trim().slice(0, 100);
  const maxRaw = normalizeDigits(String(formData.get('maxMark') ?? ''));
  const maxMark = Math.round(Number(maxRaw) * 100) / 100;
  const countsTowardTotal = formData.get('countsTowardTotal') === 'on';
  if (!nameAr || !nameEn || !Number.isFinite(maxMark) || maxMark <= 0 || maxMark > 100000) {
    return null;
  }
  return { nameAr, nameEn, maxMark, countsTowardTotal };
}

export async function saveSubjectAction(
  _prev: SubjectState,
  formData: FormData,
): Promise<SubjectState> {
  await requireAdmin();
  try {
    const id = String(formData.get('id') ?? '');
    const fields = parseSubjectFields(formData);
    if (!id || !fields) return { status: 'error', code: 'invalid' };

    const found = await updateStore((store) => {
      const subject = store.subjects.find((s) => s.id === id);
      if (!subject) return false;
      subject.nameAr = fields.nameAr;
      subject.nameEn = fields.nameEn;
      subject.maxMark = fields.maxMark;
      subject.countsTowardTotal = fields.countsTowardTotal;
      return true;
    });
    if (!found) return { status: 'error', code: 'invalid' };
    revalidateAll();
    return { status: 'ok' };
  } catch {
    return { status: 'error', code: 'generic' };
  }
}

export async function addSubjectAction(
  _prev: SubjectState,
  formData: FormData,
): Promise<SubjectState> {
  await requireAdmin();
  try {
    const classKey = String(formData.get('classKey') ?? '') as ClassKey;
    const fields = parseSubjectFields(formData);
    if (!CLASS_KEYS.includes(classKey) || !fields) return { status: 'error', code: 'invalid' };

    await updateStore((store) => {
      const siblings = store.subjects.filter((s) => s.classKey === classKey);
      const nextOrder = siblings.reduce((max, s) => Math.max(max, s.sortOrder), -1) + 1;
      const subject: Subject = {
        id: randomUUID(),
        classKey,
        key: null,
        nameAr: fields.nameAr,
        nameEn: fields.nameEn,
        maxMark: fields.maxMark,
        countsTowardTotal: fields.countsTowardTotal,
        sortOrder: nextOrder,
      };
      store.subjects.push(subject);
    });
    revalidateAll();
    return { status: 'ok' };
  } catch {
    return { status: 'error', code: 'generic' };
  }
}

export async function deleteSubjectAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = String(formData.get('id') ?? '');
  if (!id) return;
  await updateStore((store) => {
    const subject = store.subjects.find((s) => s.id === id);
    if (!subject) return;
    const inUse = store.results.some((r) => {
      const mark = r.marks[subject.id];
      return typeof mark === 'number' && Number.isFinite(mark);
    });
    if (inUse) return;
    store.subjects = store.subjects.filter((s) => s.id !== id);
  });
  revalidateAll();
}
