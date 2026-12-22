import Link from 'next/link';
import { APP_NAME } from '@/lib/constants';
import { t, type Lang } from '@/lib/i18n';
import LanguageSwitch from './LanguageSwitch';

export default function Header({ lang }: { lang: Lang }) {
  const d = t(lang);
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="flex min-w-0 items-center gap-2 sm:gap-3">
          <img src="/mainlogo.jpeg" alt={d.logoAlt1} className="h-10 w-auto shrink-0 object-contain sm:h-12" />
          <img src="/wezara.jpeg" alt={d.logoAlt2} className="h-10 w-auto shrink-0 object-contain sm:h-12" />
          <span className="truncate text-lg font-extrabold text-slate-900 sm:text-xl">
            {APP_NAME[lang]}
          </span>
        </Link>
        <LanguageSwitch lang={lang} label={d.langSwitchLabel} />
      </div>
    </header>
  );
}
