import { connectDB } from '@/lib/db';
import { handleApiError, successResponse } from '@/lib/api-helpers';
import { getPaymentMethodSettings } from '@/services/settings.service';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await connectDB();
    const paymentMethods = await getPaymentMethodSettings();
    const res = successResponse(paymentMethods);
    res.headers.set('Cache-Control', 'no-store');
    return res;
  } catch (error) {
    return handleApiError(error);
  }
}
