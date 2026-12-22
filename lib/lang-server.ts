import { cookies } from 'next/headers';
import { normalizeLang, type Lang } from './i18n';

export async function getLang(): Promise<Lang> {
  const cookieStore = await cookies();
  return normalizeLang(cookieStore.get('lang')?.value);
}
