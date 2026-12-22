import { NextRequest, NextResponse } from 'next/server';
import { CLASS_KEYS } from '@/lib/constants';
import { buildSampleWorkbook } from '@/lib/sample';
import type { ClassKey } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function GET(_req: NextRequest, { params }: { params: Promise<{ class: string }> }) {
  const { class: classParam } = await params;
  const classKey = classParam as ClassKey;
  if (!CLASS_KEYS.includes(classKey)) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
  const buffer = buildSampleWorkbook(classKey);
  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="${classKey}-sample.xlsx"`,
      'Cache-Control': 'no-store',
    },
  });
}
