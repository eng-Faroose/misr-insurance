import Link from 'next/link';
import { redirect } from 'next/navigation';
import Header from '@/components/Header';
import { logoutAction } from '@/lib/actions/admin';
import { isAdmin } from '@/lib/auth';
import { t } from '@/lib/i18n';
import { getLang } from '@/lib/lang-server';

export const dynamic = 'force-dynamic';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!(await isAdmin())) redirect('/admin/login');
  const lang = await getLang();
  const d = t(lang);
  const nav = [
    { href: '/admin', label: d.navSessions },
    { href: '/admin/upload', label: d.navUpload },
    { href: '/admin/results', label: d.navResults },
    { href: '/admin/subjects', label: d.navSubjects },
  ];

  return (
    <div className="min-h-screen">
      <Header lang={lang} />
      <div className="mx-auto w-full max-w-5xl px-4 pt-5">
        <nav aria-label={d.adminHeading} className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-lg px-3 py-1.5 text-sm font-bold text-slate-700 hover:bg-slate-100"
            >
              {item.label}
            </Link>
          ))}
          <form action={logoutAction} className="ms-auto">
            <button type="submit" className="btn-secondary px-3 py-1.5 text-xs">
              {d.logout}
            </button>
          </form>
        </nav>
      </div>
      <main className="mx-auto w-full max-w-5xl px-4 py-6">{children}</main>
    </div>
  );
}
