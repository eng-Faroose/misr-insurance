export type ClassKey = 'wheelers' | 'juniors';

export type Marks = Record<string, number | null>;

export interface Subject {
  id: string;
  classKey: ClassKey;
  key: string | null;
  nameAr: string;
  nameEn: string;
  maxMark: number;
  countsTowardTotal: boolean;
  sortOrder: number;
}

export interface ExamSession {
  id: string;
  classKey: ClassKey;
  term: string;
  examName: string;
  labelAr: string;
  labelEn: string;
  createdAt: string;
}

export interface StudentResult {
  id: string;
  sessionId: string;
  classKey: ClassKey;
  batchId: string;
  nationalId: string;
  seatNumber: string;
  name: string;
  section: string;
  marks: Marks;
  createdAt: string;
}

export interface UploadBatch {
  id: string;
  sessionId: string;
  classKey: ClassKey;
  filename: string;
  fileRef: string | null;
  uploadedAt: string;
  createdCount: number;
  skippedCount: number;
}

export interface StoreData {
  version: 1;
  subjects: Subject[];
  sessions: ExamSession[];
  batches: UploadBatch[];
  results: StudentResult[];
}
