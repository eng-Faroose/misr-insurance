import { redirect } from 'next/navigation';
import AdminLoginForm from '@/components/AdminLoginForm';
import Header from '@/components/Header';
import { authConfigured, isAdmin } from '@/lib/auth';
import { t } from '@/lib/i18n';
import { getLang } from '@/lib/lang-server';

export const dynamic = 'force-dynamic';

export default async function AdminLoginPage() {
  if (await isAdmin()) redirect('/admin');
  const lang = await getLang();
  const d = t(lang);

  return (
    <div className="min-h-screen">
      <Header lang={lang} />
      <main className="mx-auto w-full max-w-md px-4 py-10">
        <div className="card p-6">
          <h1 className="text-xl font-extrabold text-slate-900">{d.adminLoginTitle}</h1>
          {authConfigured() ? (
            <AdminLoginForm lang={lang} />
          ) : (
            <p
              role="alert"
              className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-900"
            >
              {d.adminNotConfigured}
            </p>
          )}
        </div>
      </main>
    </div>
  );
}
