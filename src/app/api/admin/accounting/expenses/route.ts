import { NextRequest } from 'next/server';
import { z } from 'zod';
import { connectDB } from '@/lib/db';
import { handleApiError, parseBody, successResponse } from '@/lib/api-helpers';
import { requireAdmin } from '@/lib/auth';
import { createAccountingExpense } from '@/services/accounting.service';
import { EXPENSE_CATEGORIES } from '@/models/Expense';
import AuditLog from '@/models/AuditLog';

const createExpenseSchema = z.object({
  date: z.string().min(1),
  category: z.enum(EXPENSE_CATEGORIES),
  description: z.string().min(2).max(200),
  vendorName: z.string().max(120).optional(),
  vendorGstin: z.string().max(20).optional(),
  invoiceReference: z.string().max(80).optional(),
  baseAmountRupees: z.number().min(0),
  gstRate: z.number().min(0).max(28).default(0),
  isInterState: z.boolean().default(false),
  itcEligible: z.boolean().default(false),
});

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    const admin = requireAdmin(request);
    const data = await parseBody(request, createExpenseSchema);

    const created = await createAccountingExpense({
      date: data.date,
      category: data.category,
      description: data.description,
      vendorName: data.vendorName,
      vendorGstin: data.vendorGstin,
      invoiceReference: data.invoiceReference,
      baseAmountPaise: Math.round(data.baseAmountRupees * 100),
      gstRate: data.gstRate ?? 0,
      isInterState: data.isInterState ?? false,
      itcEligible: data.itcEligible ?? false,
      actorId: admin.sub,
    });

    await AuditLog.create({
      actorId: admin.sub,
      action: 'CREATE_EXPENSE',
      entity: 'expense',
      entityId: created._id?.toString(),
      changes: { category: data.category, baseAmountRupees: data.baseAmountRupees, gstRate: data.gstRate },
    }).catch(() => {});

    return successResponse(created, 'Expense recorded successfully', 201);
  } catch (error) {
    return handleApiError(error);
  }
}
