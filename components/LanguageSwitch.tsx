'use client';

import type { Lang } from '@/lib/i18n';

export default function LanguageSwitch({ lang, label }: { lang: Lang; label: string }) {
  const target = lang === 'ar' ? 'en' : 'ar';
  const href = `/api/lang?lang=${target}&next=${encodeURIComponent('/')}`;
  return (
    <a
      href={href}
      lang={target}
      className="shrink-0 rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-bold text-slate-700 hover:bg-slate-100"
    >
      {label}
    </a>
  );
}
