import type { Metadata } from 'next';
import './globals.css';
import { APP_NAME } from '@/lib/constants';
import { getLang } from '@/lib/lang-server';

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return {
    title: `${APP_NAME[lang]} — ${lang === 'ar' ? 'نتائج الطلاب' : 'Student Results'}`,
    description: lang === 'ar' ? 'بوابة نتائج الطلاب' : 'Student results portal',
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  return (
    <html lang={lang} dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
