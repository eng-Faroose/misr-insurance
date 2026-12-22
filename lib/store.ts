import fs from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { del, get, list, put } from '@vercel/blob';
import { createSeedData } from './seed';
import type { StoreData } from './types';

const DATA_DIR = path.join(process.cwd(), 'data');
const STORE_FILE = path.join(DATA_DIR, 'store.json');
const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
const BLOB_STORE_PREFIX = 'school-results-store-';
const BLOB_UPLOAD_PREFIX = 'school-results-uploads/';

function useBlob(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
}

function normalizeStore(raw: unknown): StoreData {
  const r = (raw ?? {}) as Partial<StoreData>;
  return {
    version: 1,
    subjects: Array.isArray(r.subjects) ? r.subjects : [],
    sessions: Array.isArray(r.sessions) ? r.sessions : [],
    batches: Array.isArray(r.batches) ? r.batches : [],
    results: Array.isArray(r.results) ? r.results : [],
  };
}

type StoreQueue = { tail: Promise<unknown> };
const g = globalThis as unknown as { __schoolStoreQueue?: StoreQueue };

function enqueue<T>(fn: () => Promise<T>): Promise<T> {
  if (!g.__schoolStoreQueue) g.__schoolStoreQueue = { tail: Promise.resolve() };
  const q = g.__schoolStoreQueue;
  const run = q.tail.catch(() => undefined).then(fn);
  q.tail = run.catch(() => undefined);
  return run;
}

async function readLocalStore(): Promise<StoreData> {
  try {
    const raw = await fs.readFile(STORE_FILE, 'utf8');
    return normalizeStore(JSON.parse(raw));
  } catch (err) {
    if ((err as NodeJS.ErrnoException)?.code === 'ENOENT') return createSeedData();
    throw err;
  }
}

async function writeLocalStore(data: StoreData): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(STORE_FILE, JSON.stringify(data, null, 2), 'utf8');
}

function blobTime(value: unknown): number {
  if (value instanceof Date) return value.getTime();
  return new Date(String(value)).getTime();
}

async function readBlobStore(): Promise<StoreData> {
  const { blobs } = await list({ prefix: BLOB_STORE_PREFIX, limit: 100 });
  if (blobs.length === 0) return createSeedData();
  const latest = [...blobs].sort(
    (a, b) => blobTime(b.uploadedAt) - blobTime(a.uploadedAt),
  )[0];
  const result = await get(latest.pathname, { access: 'private' });
  if (!result || result.statusCode !== 200) {
    throw new Error('Failed to read store from Vercel Blob');
  }
  return normalizeStore(await new Response(result.stream).json());
}

async function writeBlobStore(data: StoreData): Promise<void> {
  const { blobs: old } = await list({ prefix: BLOB_STORE_PREFIX, limit: 100 });
  const name = `${BLOB_STORE_PREFIX}${Date.now()}-${randomUUID()}.json`;
  await put(name, JSON.stringify(data), {
    access: 'private',
    addRandomSuffix: false,
    contentType: 'application/json',
  });
  if (old.length > 0) {
    await del(old.map((b) => b.url)).catch(() => undefined);
  }
}

export async function readStore(): Promise<StoreData> {
  if (useBlob()) return readBlobStore();
  return enqueue(() => readLocalStore());
}

/**
 * Read, mutate and persist. Local mode serializes writers in-process.
 * shortcut: Vercel Blob mode has no cross-instance lock; single admin assumed, upgrade to a DB/KV if concurrent writes matter.
 */
export async function updateStore<T>(mutator: (data: StoreData) => T | Promise<T>): Promise<T> {
  if (useBlob()) {
    const data = await readBlobStore();
    const result = await mutator(data);
    await writeBlobStore(data);
    return result;
  }
  return enqueue(async () => {
    const data = await readLocalStore();
    const result = await mutator(data);
    await writeLocalStore(data);
    return result;
  });
}

function sanitizeFilename(filename: string): string {
  const base = filename.replace(/[\\/]/g, '_').replace(/[^\w.\-\u0600-\u06FF ]+/g, '_').trim();
  return (base || 'upload.xlsx').slice(-80);
}

export async function saveUploadFile(batchId: string, filename: string, data: Buffer): Promise<string> {
  const safe = sanitizeFilename(filename);
  if (useBlob()) {
    const blob = await put(`${BLOB_UPLOAD_PREFIX}${batchId}-${safe}`, data, {
      access: 'private',
      addRandomSuffix: false,
      contentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });
    return blob.url;
  }
  await fs.mkdir(UPLOADS_DIR, { recursive: true });
  const rel = `uploads/${batchId}-${safe}`;
  await fs.writeFile(path.join(DATA_DIR, rel), data);
  return rel;
}

export async function deleteUploadFile(fileRef: string | null): Promise<void> {
  if (!fileRef) return;
  if (/^https?:\/\//.test(fileRef)) {
    if (useBlob()) await del(fileRef).catch(() => undefined);
    return;
  }
  const full = path.resolve(DATA_DIR, fileRef);
  if (!full.startsWith(path.resolve(DATA_DIR) + path.sep)) return;
  try {
    await fs.unlink(full);
  } catch (err) {
    if ((err as NodeJS.ErrnoException)?.code !== 'ENOENT') throw err;
  }
}
