import { NextRequest } from 'next/server';
import { connectDB } from '@/lib/db';
import { handleApiError, successResponse } from '@/lib/api-helpers';
import { requireAdmin } from '@/lib/auth';
import Expense from '@/models/Expense';
import { NotFoundError } from '@/lib/errors';

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await connectDB();
    requireAdmin(request);

    const deleted = await Expense.findByIdAndDelete(id);
    if (!deleted) throw new NotFoundError('Expense');

    return successResponse({ deleted: true }, 'Expense deleted');
  } catch (error) {
    return handleApiError(error);
  }
}
