'use server';

import { LOOKUP_LIMIT, LOOKUP_WINDOW_MS } from '@/lib/constants';
import { normalizeDigits } from '@/lib/i18n';
import { getLang } from '@/lib/lang-server';
import { consumeRateLimit, getClientIp } from '@/lib/rate-limit';
import { buildResultView } from '@/lib/results';
import { readStore } from '@/lib/store';
import type { LookupState } from '@/lib/action-types';

export async function lookupAction(_prev: LookupState, formData: FormData): Promise<LookupState> {
  const lang = await getLang();
  const sessionId = String(formData.get('sessionId') ?? '').trim();
  const nationalId = normalizeDigits(String(formData.get('nationalId') ?? ''));
  const seatNumber = normalizeDigits(String(formData.get('seatNumber') ?? ''));

  if (!sessionId || !nationalId || !seatNumber) {
    return { status: 'error', code: 'required' };
  }
  if (!/^\d{14}$/.test(nationalId)) {
    return { status: 'error', code: 'national_id_format' };
  }

  try {
    const ip = await getClientIp();
    const limit = consumeRateLimit(
      [`lookup:ip:${ip}`, `lookup:id:${nationalId}`],
      LOOKUP_LIMIT,
      LOOKUP_WINDOW_MS,
    );
    if (!limit.allowed) return { status: 'error', code: 'rate_limited' };

    const store = await readStore();
    const session = store.sessions.find((s) => s.id === sessionId);
    if (!session) return { status: 'error', code: 'not_found' };

    const matches = store.results.filter(
      (r) => r.sessionId === sessionId && r.nationalId === nationalId && r.seatNumber === seatNumber,
    );
    if (matches.length !== 1) return { status: 'error', code: 'not_found' };

    return {
      status: 'ok',
      result: buildResultView(store, matches[0], lang),
      stamp: Date.now(),
    };
  } catch {
    return { status: 'error', code: 'generic' };
  }
}
