import mongoose from 'mongoose';
import Order, { IOrder } from '@/models/Order';
import Payment from '@/models/Payment';
import Product from '@/models/Product';
import ProductVariant from '@/models/ProductVariant';
import Setting from '@/models/Setting';
import { AppError, NotFoundError } from '@/lib/errors';
import { BUSINESS_LEGAL_INFO } from '@/config/constants';
import {
  ComputedOrderInvoice,
  OrderInputForTax,
  calculateOrderInvoice,
  getIndianFinancialYear,
  isOrderEligibleForInvoice,
} from '@/lib/accounting/tax-engine';
import { generateInvoicePdfBuffer } from '@/lib/accounting/invoice-pdf';

async function allocateSequence(keyPrefix: string, fy: string, shortFy: string): Promise<string> {
  const counterKey = `${keyPrefix}_${fy}`;
  const updatedCounter = await Setting.findOneAndUpdate(
    { key: counterKey },
    { $inc: { value: 1 } },
    { upsert: true, new: true }
  ).lean();

  const seq = typeof updatedCounter?.value === 'number' ? updatedCounter.value : 1;
  const prefix = keyPrefix === 'credit_note_seq' ? 'CN' : 'KS';
  return `${prefix}/${shortFy}/${String(seq).padStart(4, '0')}`;
}

export async function buildVariantCostMapForOrders(orders: OrderInputForTax[]): Promise<Map<string, number>> {
  const variantIds = new Set<string>();
  const productIds = new Set<string>();

  for (const order of orders) {
    for (const item of order.items || []) {
      if (item.variantId && mongoose.Types.ObjectId.isValid(item.variantId.toString())) {
        variantIds.add(item.variantId.toString());
      }
      if (item.productId && mongoose.Types.ObjectId.isValid(item.productId.toString())) {
        productIds.add(item.productId.toString());
      }
    }
  }

  const [variants, products] = await Promise.all([
    variantIds.size
      ? ProductVariant.find({ _id: { $in: Array.from(variantIds) } })
          .select('costPrice productId')
          .lean()
      : Promise.resolve([]),
    productIds.size
      ? Product.find({ _id: { $in: Array.from(productIds) } })
          .select('costPrice')
          .lean()
      : Promise.resolve([]),
  ]);

  const productCostMap = new Map<string, number>();
  for (const p of products as any[]) {
    if (typeof p.costPrice === 'number' && p.costPrice >= 0) {
      productCostMap.set(p._id.toString(), p.costPrice);
    }
  }

  const costMap = new Map<string, number>();
  for (const v of variants as any[]) {
    const cost =
      typeof v.costPrice === 'number' && v.costPrice >= 0
        ? v.costPrice
        : productCostMap.get(v.productId?.toString()) ?? 0;
    costMap.set(v._id.toString(), cost);
  }
  return costMap;
}

export async function findOrderByIdentifier(orderIdOrObjectId: string, userId?: string): Promise<IOrder> {
  const isObjectId =
    mongoose.Types.ObjectId.isValid(orderIdOrObjectId) && /^[0-9a-fA-F]{24}$/.test(orderIdOrObjectId);

  const order = await Order.findOne({
    $or: [{ orderId: orderIdOrObjectId }, ...(isObjectId ? [{ _id: orderIdOrObjectId }] : [])],
  });

  if (!order) throw new NotFoundError('Order');
  if (userId && order.userId?.toString() !== userId) {
    throw new AppError('Unauthorized access to order', 403);
  }
  return order;
}

/**
 * Idempotently assigns an official GST Tax Invoice number and snapshot on a paid Order.
 * Rejects unpaid/failed orders because GST Tax Invoices are issued strictly after payment.
 */
export async function issueInvoiceForOrder(
  orderOrId: string | IOrder,
  options?: { userId?: string; issuedAt?: Date }
): Promise<{ order: any; computed: ComputedOrderInvoice }> {
  const orderDoc =
    typeof orderOrId === 'string' ? await findOrderByIdentifier(orderOrId, options?.userId) : orderOrId;

  if (!isOrderEligibleForInvoice(orderDoc.paymentStatus)) {
    throw new AppError(
      `Invoice unavailable: payment status is '${orderDoc.paymentStatus}'. Invoices are generated only after payment confirmation.`,
      400
    );
  }

  const rawOrder = (typeof (orderDoc as any).toObject === 'function'
    ? (orderDoc as any).toObject()
    : orderDoc) as OrderInputForTax;

  const costMap = await buildVariantCostMapForOrders([rawOrder]);

  // If invoice is already recorded, reuse existing number (and ensure credit note if refunded)
  if (rawOrder.invoice?.invoiceNumber) {
    if (
      (rawOrder.paymentStatus === 'refunded' || rawOrder.paymentStatus === 'partially_refunded') &&
      !rawOrder.invoice.creditNoteNumber
    ) {
      const refDate = new Date();
      const { fy, shortFy } = getIndianFinancialYear(refDate);
      const cnNum = await allocateSequence('credit_note_seq', fy, shortFy);
      const updatedWithCn = await Order.findOneAndUpdate(
        { _id: orderDoc._id, 'invoice.creditNoteNumber': { $exists: false } },
        {
          $set: {
            'invoice.creditNoteNumber': cnNum,
            'invoice.creditNoteIssuedAt': refDate,
          },
        },
        { new: true }
      ).lean();

      const finalOrder = (updatedWithCn || (await Order.findById(orderDoc._id).lean())) as unknown as OrderInputForTax;
      return {
        order: finalOrder,
        computed: calculateOrderInvoice(finalOrder, costMap),
      };
    }

    return {
      order: rawOrder,
      computed: calculateOrderInvoice(rawOrder, costMap),
    };
  }

  // Resolve payment timestamp if available for accurate GST invoice issuance date
  let issuedAt = options?.issuedAt;
  if (!issuedAt) {
    const paymentDoc = await Payment.findOne({ orderId: orderDoc._id }).select('paidAt updatedAt').lean();
    issuedAt = paymentDoc?.paidAt || orderDoc.createdAt || new Date();
  }

  const { fy, shortFy } = getIndianFinancialYear(issuedAt);
  const invoiceNumber = await allocateSequence('invoice_seq', fy, shortFy);

  const previewComputed = calculateOrderInvoice(
    {
      ...rawOrder,
      invoice: {
        ...rawOrder.invoice,
        invoiceNumber,
        financialYear: fy,
        issuedAt,
      },
    },
    costMap
  );

  let creditNoteNumber: string | undefined;
  let creditNoteIssuedAt: Date | undefined;
  if (rawOrder.paymentStatus === 'refunded' || rawOrder.paymentStatus === 'partially_refunded') {
    const cnFy = getIndianFinancialYear(new Date());
    creditNoteNumber = await allocateSequence('credit_note_seq', cnFy.fy, cnFy.shortFy);
    creditNoteIssuedAt = new Date();
  }

  const invoicePayload = {
    invoiceNumber,
    financialYear: fy,
    issuedAt,
    placeOfSupply: previewComputed.placeOfSupply,
    placeOfSupplyCode: previewComputed.placeOfSupplyCode,
    supplyType: previewComputed.supplyType,
    sellerGstin: BUSINESS_LEGAL_INFO.gstin,
    taxableValue: previewComputed.taxableValue,
    cgstAmount: previewComputed.cgstAmount,
    sgstAmount: previewComputed.sgstAmount,
    igstAmount: previewComputed.igstAmount,
    totalTaxAmount: previewComputed.totalTaxAmount,
    grandTotal: previewComputed.grandTotal,
    ...(creditNoteNumber ? { creditNoteNumber, creditNoteIssuedAt } : {}),
  };

  // Atomic CAS write so concurrent calls never assign two invoice numbers to one order
  const updatedOrder = await Order.findOneAndUpdate(
    {
      _id: orderDoc._id,
      $or: [{ 'invoice.invoiceNumber': { $exists: false } }, { 'invoice.invoiceNumber': null }, { 'invoice.invoiceNumber': '' }],
    },
    { $set: { invoice: invoicePayload } },
    { new: true }
  ).lean();

  const persistedOrder = (updatedOrder || (await Order.findById(orderDoc._id).lean())) as unknown as OrderInputForTax;
  return {
    order: persistedOrder,
    computed: calculateOrderInvoice(persistedOrder, costMap),
  };
}

export async function generateOrderInvoicePdf(orderIdOrObjectId: string, userId?: string): Promise<{
  pdfBytes: Uint8Array;
  invoiceNumber: string;
  orderId: string;
}> {
  const { order, computed } = await issueInvoiceForOrder(orderIdOrObjectId, { userId });
  const payment = await Payment.findOne({ orderId: order._id }).select('gatewayPaymentId').lean();
  const pdfBytes = await generateInvoicePdfBuffer(computed, order, {
    paymentId: payment?.gatewayPaymentId || undefined,
  });

  return {
    pdfBytes,
    invoiceNumber: computed.invoiceNumber,
    orderId: computed.orderId,
  };
}

export async function backfillPaidOrderInvoices(): Promise<{ issuedCount: number }> {
  const missingOrders = await Order.find({
    paymentStatus: { $in: ['paid', 'partially_refunded', 'refunded'] },
    $or: [
      { 'invoice.invoiceNumber': { $exists: false } },
      { 'invoice.invoiceNumber': null },
      { 'invoice.invoiceNumber': '' },
    ],
  }).sort({ createdAt: 1 });

  let issuedCount = 0;
  for (const ord of missingOrders) {
    await issueInvoiceForOrder(ord);
    issuedCount++;
  }
  return { issuedCount };
}
