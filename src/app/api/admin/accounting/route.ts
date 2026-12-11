import { NextRequest } from 'next/server';
import { connectDB } from '@/lib/db';
import { handleApiError, successResponse } from '@/lib/api-helpers';
import { requireAdmin } from '@/lib/auth';
import { getAccountingSnapshot } from '@/services/accounting.service';
import { getIndianFinancialYear } from '@/lib/accounting/tax-engine';
import { BUSINESS_LEGAL_INFO } from '@/config/constants';

export async function GET(request: NextRequest) {
  try {
    await connectDB();
    requireAdmin(request);

    const sp = request.nextUrl.searchParams;
    const filter = {
      fy: sp.get('fy') || getIndianFinancialYear(new Date()).fy,
      quarter: sp.get('quarter') || undefined,
      month: sp.get('month') || undefined,
      from: sp.get('from') || undefined,
      to: sp.get('to') || undefined,
    };

    const snapshot = await getAccountingSnapshot(filter);

    return successResponse({
      business: BUSINESS_LEGAL_INFO,
      ...snapshot,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
