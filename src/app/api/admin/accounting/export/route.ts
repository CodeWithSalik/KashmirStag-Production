import { NextRequest } from 'next/server';
import { connectDB } from '@/lib/db';
import { handleApiError } from '@/lib/errors';
import { requireAdmin } from '@/lib/auth';
import { exportAccountingWorkbook } from '@/services/accounting.service';
import { getIndianFinancialYear } from '@/lib/accounting/tax-engine';

export async function GET(request: NextRequest) {
  try {
    await connectDB();
    requireAdmin(request);

    const sp = request.nextUrl.searchParams;
    const rawType = sp.get('type') || 'full';
    const exportType = (['full', 'gstr1', 'itr', 'sales'].includes(rawType) ? rawType : 'full') as
      | 'full'
      | 'gstr1'
      | 'itr'
      | 'sales';

    const { buffer, filename } = await exportAccountingWorkbook(
      {
        fy: sp.get('fy') || getIndianFinancialYear(new Date()).fy,
        quarter: sp.get('quarter') || undefined,
        month: sp.get('month') || undefined,
        from: sp.get('from') || undefined,
        to: sp.get('to') || undefined,
      },
      exportType
    );

    return new Response(new Uint8Array(buffer), {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Content-Length': String(buffer.byteLength),
        'Cache-Control': 'no-store',
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
