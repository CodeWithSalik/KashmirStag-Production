import { NextRequest } from 'next/server';
import { connectDB } from '@/lib/db';
import { handleApiError, successResponse } from '@/lib/api-helpers';
import { requireAdmin } from '@/lib/auth';
import { markCodOrderPaid } from '@/services/order.service';

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await connectDB();
    const admin = requireAdmin(request);

    const updatedOrder = await markCodOrderPaid(id, admin.sub);
    return successResponse(updatedOrder, 'COD payment marked as collected and GST Tax Invoice issued');
  } catch (error) {
    return handleApiError(error);
  }
}
