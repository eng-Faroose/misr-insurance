export type LookupErrorCode =
  | 'required'
  | 'national_id_format'
  | 'not_found'
  | 'rate_limited'
  | 'generic';

export interface LookupSessionOption {
  id: string;
  label: string;
}

export interface ResultSubjectView {
  name: string;
  mark: string | null;
  max: string;
}

export interface ResultView {
  name: string;
  classLabel: string;
  core: ResultSubjectView[];
  total: string;
  maxTotal: string;
  percentage: string;
  nonAdded: ResultSubjectView[];
}

export type LookupState =
  | { status: 'idle' }
  | { status: 'error'; code: LookupErrorCode }
  | { status: 'ok'; result: ResultView; stamp: number };

export type LoginState =
  | { status: 'idle' }
  | { status: 'ok' }
  | { status: 'error'; code: 'invalid' | 'rate_limited' | 'not_configured' | 'generic' };

export type CreateSessionState =
  | { status: 'idle' }
  | { status: 'ok' }
  | { status: 'error'; code: 'required' | 'exists' | 'generic' };

export type SubjectState =
  | { status: 'idle' }
  | { status: 'ok' }
  | { status: 'error'; code: 'invalid' | 'generic' };
