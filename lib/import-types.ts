export interface ImportIssue {
  code: string;
  params?: Record<string, string>;
}

export interface ImportPreviewRow {
  rowNumber: number;
  name: string;
  nationalId: string;
  seatNumber: string;
  marksText: string;
  computedTotal: string;
  sheetTotal: string;
  status: 'ok' | 'skip';
  issues: ImportIssue[];
}

export interface ImportRowProblems {
  rowNumber: number;
  errors: ImportIssue[];
  warnings: ImportIssue[];
}

export type ImportPreviewState =
  | { status: 'idle' }
  | { status: 'error'; issue: ImportIssue }
  | {
      status: 'ok';
      sessionId: string;
      fileName: string;
      fileBase64: string;
      validCount: number;
      skippedCount: number;
      totalCount: number;
      rows: ImportPreviewRow[];
      problems: ImportRowProblems[];
    };

export type ImportConfirmState =
  | { status: 'idle' }
  | { status: 'error'; issue: ImportIssue }
  | {
      status: 'done';
      added: number;
      skipped: number;
      skippedRows: { rowNumber: number; errors: ImportIssue[] }[];
      sessionId: string;
    };
