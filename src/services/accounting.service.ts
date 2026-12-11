import mongoose from 'mongoose';
import Order from '@/models/Order';
import Product from '@/models/Product';
import ProductVariant from '@/models/ProductVariant';
import Expense, { EXPENSE_CATEGORIES, ExpenseCategory } from '@/models/Expense';
import {
  AccountingPeriodReport,
  ComputedOrderInvoice,
  ExpenseInputForAccounting,
  InventoryValuationItem,
  OrderInputForTax,
  aggregateAccountingPeriod,
  calculateOrderInvoice,
  getIndianFinancialYear,
} from '@/lib/accounting/tax-engine';
import {
  backfillPaidOrderInvoices,
  buildVariantCostMapForOrders,
} from './invoice.service';
import { generateAccountingExcelBuffer } from '@/lib/accounting/excel-export';

export interface AccountingQueryFilter {
  fy?: string;
  quarter?: string;
  month?: string;
  from?: string;
  to?: string;
}

export function resolveAccountingDateRange(filter: AccountingQueryFilter): {
  startDate: Date;
  endDate: Date;
  periodLabel: string;
} {
  if (filter.from || filter.to) {
    const start = filter.from ? new Date(`${filter.from}T00:00:00+05:30`) : new Date('2020-01-01T00:00:00Z');
    const end = filter.to ? new Date(`${filter.to}T23:59:59.999+05:30`) : new Date();
    return {
      startDate: start,
      endDate: end,
      periodLabel: `${filter.from || 'Start'} to ${filter.to || 'Today'}`,
    };
  }

  if (filter.month && /^\d{4}-\d{2}$/.test(filter.month)) {
    const [yr, mo] = filter.month.split('-').map(Number);
    const startDate = new Date(Date.UTC(yr, mo - 1, 1, 0, 0, 0) - 330 * 60 * 1000);
    const endDate = new Date(Date.UTC(yr, mo, 1, 0, 0, 0) - 330 * 60 * 1000 - 1);
    return {
      startDate,
      endDate,
      periodLabel: filter.month,
    };
  }

  const targetFy = filter.fy && /^\d{4}-\d{2}$/.test(filter.fy)
    ? filter.fy
    : getIndianFinancialYear(new Date()).fy;
  const startYear = Number(targetFy.split('-')[0]);

  if (filter.quarter && ['Q1', 'Q2', 'Q3', 'Q4'].includes(filter.quarter)) {
    const q = filter.quarter;
    const ranges: Record<string, [number, number, number, number]> = {
      Q1: [startYear, 3, startYear, 6],
      Q2: [startYear, 6, startYear, 9],
      Q3: [startYear, 9, startYear, 12],
      Q4: [startYear + 1, 0, startYear + 1, 3],
    };
    const [y1, m1, y2, m2] = ranges[q];
    return {
      startDate: new Date(Date.UTC(y1, m1, 1, 0, 0, 0) - 330 * 60 * 1000),
      endDate: new Date(Date.UTC(y2, m2, 1, 0, 0, 0) - 330 * 60 * 1000 - 1),
      periodLabel: `FY ${targetFy} (${q})`,
    };
  }

  return {
    startDate: new Date(Date.UTC(startYear, 3, 1, 0, 0, 0) - 330 * 60 * 1000),
    endDate: new Date(Date.UTC(startYear + 1, 3, 1, 0, 0, 0) - 330 * 60 * 1000 - 1),
    periodLabel: `FY ${targetFy}`,
  };
}

export async function getAccountingSnapshot(filter: AccountingQueryFilter) {
  // Ensure every paid order has an official sequential invoice before compiling returns/reports
  await backfillPaidOrderInvoices();

  const { startDate, endDate, periodLabel } = resolveAccountingDateRange(filter);

  const [paidOrders, expensesDocs, variantsDocs, productsDocs] = await Promise.all([
    Order.find({
      paymentStatus: { $in: ['paid', 'partially_refunded', 'refunded'] },
      $or: [
        { 'invoice.issuedAt': { $gte: startDate, $lte: endDate } },
        { 'invoice.issuedAt': { $exists: false }, createdAt: { $gte: startDate, $lte: endDate } },
      ],
    })
      .sort({ 'invoice.issuedAt': -1, createdAt: -1 })
      .lean(),
    Expense.find({ date: { $gte: startDate, $lte: endDate } })
      .sort({ date: -1 })
      .lean(),
    ProductVariant.find({ isActive: true })
      .select('productId sku size color availableQty reservedQty costPrice')
      .lean(),
    Product.find({ status: { $ne: 'archived' } })
      .select('title costPrice')
      .lean(),
  ]);

  const orders = paidOrders as unknown as OrderInputForTax[];
  const costMap = await buildVariantCostMapForOrders(orders);
  const invoices: ComputedOrderInvoice[] = orders.map((o) => calculateOrderInvoice(o, costMap));

  const prodMap = new Map<string, { title: string; costPrice: number }>();
  for (const p of productsDocs as any[]) {
    prodMap.set(p._id.toString(), {
      title: p.title,
      costPrice: typeof p.costPrice === 'number' ? p.costPrice : 0,
    });
  }

  const inventoryValuation: InventoryValuationItem[] = (variantsDocs as any[]).map((v) => {
    const prod = prodMap.get(v.productId?.toString());
    const availableQty = Math.max(0, v.availableQty || 0);
    const reservedQty = Math.max(0, v.reservedQty || 0);
    const onHandQty = availableQty + reservedQty;
    const unitCostPrice =
      typeof v.costPrice === 'number' && v.costPrice >= 0 ? v.costPrice : prod?.costPrice ?? 0;
    return {
      sku: v.sku,
      productTitle: prod?.title || 'Product',
      variantLabel: [v.color, v.size].filter(Boolean).join(' / ') || 'Standard',
      availableQty,
      reservedQty,
      onHandQty,
      unitCostPrice,
      totalCostValue: onHandQty * unitCostPrice,
    };
  });

  const expenses: ExpenseInputForAccounting[] = (expensesDocs as any[]).map((e) => ({
    _id: e._id.toString(),
    date: e.date,
    category: e.category,
    description: e.description,
    vendorName: e.vendorName,
    vendorGstin: e.vendorGstin,
    invoiceReference: e.invoiceReference,
    baseAmount: e.baseAmount,
    gstRate: e.gstRate || 0,
    cgstAmount: e.cgstAmount || 0,
    sgstAmount: e.sgstAmount || 0,
    igstAmount: e.igstAmount || 0,
    totalAmount: e.totalAmount,
    itcEligible: Boolean(e.itcEligible),
  }));

  const report: AccountingPeriodReport = aggregateAccountingPeriod(
    invoices,
    expenses,
    inventoryValuation
  );

  return {
    periodLabel,
    startDate,
    endDate,
    report,
    invoices,
    expenses,
    inventoryValuation,
  };
}

export async function exportAccountingWorkbook(
  filter: AccountingQueryFilter,
  exportType: 'full' | 'gstr1' | 'itr' | 'sales'
): Promise<{ buffer: Buffer; filename: string }> {
  const snapshot = await getAccountingSnapshot(filter);
  const buffer = await generateAccountingExcelBuffer({
    exportType,
    periodLabel: snapshot.periodLabel,
    report: snapshot.report,
    invoices: snapshot.invoices,
    expenses: snapshot.expenses,
    inventoryValuation: snapshot.inventoryValuation,
  });

  const safePeriod = snapshot.periodLabel.replace(/[^a-zA-Z0-9_-]+/g, '-');
  const filename = `KashmirStag-${exportType.toUpperCase()}-${safePeriod}.xlsx`;
  return { buffer, filename };
}

export async function createAccountingExpense(input: {
  date: string | Date;
  category: ExpenseCategory;
  description: string;
  vendorName?: string;
  vendorGstin?: string;
  invoiceReference?: string;
  baseAmountPaise: number;
  gstRate: number;
  isInterState: boolean;
  itcEligible: boolean;
  actorId?: string;
}) {
  if (!EXPENSE_CATEGORIES.includes(input.category)) {
    throw new Error('Invalid expense category');
  }
  const base = Math.max(0, Math.round(input.baseAmountPaise));
  const totalTax = Math.round((base * Math.max(0, input.gstRate)) / 100);
  const cgstAmount = input.isInterState ? 0 : Math.floor(totalTax / 2);
  const sgstAmount = input.isInterState ? 0 : totalTax - cgstAmount;
  const igstAmount = input.isInterState ? totalTax : 0;
  const totalAmount = base + totalTax;

  return Expense.create({
    date: new Date(input.date),
    category: input.category,
    description: input.description,
    vendorName: input.vendorName,
    vendorGstin: input.vendorGstin?.toUpperCase(),
    invoiceReference: input.invoiceReference,
    baseAmount: base,
    gstRate: input.gstRate,
    cgstAmount,
    sgstAmount,
    igstAmount,
    totalAmount,
    itcEligible: Boolean(input.itcEligible && totalTax > 0),
    createdBy:
      input.actorId && mongoose.Types.ObjectId.isValid(input.actorId)
        ? new mongoose.Types.ObjectId(input.actorId)
        : undefined,
  });
}
