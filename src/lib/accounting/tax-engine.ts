import { BUSINESS_LEGAL_INFO, OrderStatus, PaymentGateway, PaymentStatus } from '@/config/constants';

export interface IndianStateInfo {
  code: string;
  name: string;
  aliases: string[];
}

export const INDIAN_STATES: IndianStateInfo[] = [
  { code: '01', name: 'Jammu and Kashmir', aliases: ['jammu and kashmir', 'jammu & kashmir', 'jammu kashmir', 'j&k', 'jk'] },
  { code: '02', name: 'Himachal Pradesh', aliases: ['himachal pradesh', 'hp'] },
  { code: '03', name: 'Punjab', aliases: ['punjab', 'pb'] },
  { code: '04', name: 'Chandigarh', aliases: ['chandigarh', 'ch'] },
  { code: '05', name: 'Uttarakhand', aliases: ['uttarakhand', 'uttaranchal', 'uk', 'ua'] },
  { code: '06', name: 'Haryana', aliases: ['haryana', 'hr'] },
  { code: '07', name: 'Delhi', aliases: ['delhi', 'new delhi', 'nct of delhi', 'delhi ncr', 'dl'] },
  { code: '08', name: 'Rajasthan', aliases: ['rajasthan', 'rj'] },
  { code: '09', name: 'Uttar Pradesh', aliases: ['uttar pradesh', 'up'] },
  { code: '10', name: 'Bihar', aliases: ['bihar', 'br'] },
  { code: '11', name: 'Sikkim', aliases: ['sikkim', 'sk'] },
  { code: '12', name: 'Arunachal Pradesh', aliases: ['arunachal pradesh', 'ar'] },
  { code: '13', name: 'Nagaland', aliases: ['nagaland', 'nl'] },
  { code: '14', name: 'Manipur', aliases: ['manipur', 'mn'] },
  { code: '15', name: 'Mizoram', aliases: ['mizoram', 'mz'] },
  { code: '16', name: 'Tripura', aliases: ['tripura', 'tr'] },
  { code: '17', name: 'Meghalaya', aliases: ['meghalaya', 'ml'] },
  { code: '18', name: 'Assam', aliases: ['assam', 'as'] },
  { code: '19', name: 'West Bengal', aliases: ['west bengal', 'wb'] },
  { code: '20', name: 'Jharkhand', aliases: ['jharkhand', 'jh'] },
  { code: '21', name: 'Odisha', aliases: ['odisha', 'orissa', 'od', 'or'] },
  { code: '22', name: 'Chhattisgarh', aliases: ['chhattisgarh', 'chattisgarh', 'cg', 'ct'] },
  { code: '23', name: 'Madhya Pradesh', aliases: ['madhya pradesh', 'mp'] },
  { code: '24', name: 'Gujarat', aliases: ['gujarat', 'gj'] },
  { code: '26', name: 'Dadra and Nagar Haveli and Daman and Diu', aliases: ['dadra and nagar haveli', 'daman and diu', 'dadra & nagar haveli', 'dnhdd', 'dd', 'dn'] },
  { code: '27', name: 'Maharashtra', aliases: ['maharashtra', 'mh', 'mumbai'] },
  { code: '29', name: 'Karnataka', aliases: ['karnataka', 'ka', 'bengaluru', 'bangalore'] },
  { code: '30', name: 'Goa', aliases: ['goa', 'ga'] },
  { code: '31', name: 'Lakshadweep', aliases: ['lakshadweep', 'ld'] },
  { code: '32', name: 'Kerala', aliases: ['kerala', 'kl'] },
  { code: '33', name: 'Tamil Nadu', aliases: ['tamil nadu', 'tamilnadu', 'tn', 'chennai'] },
  { code: '34', name: 'Puducherry', aliases: ['puducherry', 'pondicherry', 'py'] },
  { code: '35', name: 'Andaman and Nicobar Islands', aliases: ['andaman and nicobar', 'andaman & nicobar', 'an'] },
  { code: '36', name: 'Telangana', aliases: ['telangana', 'ts', 'tg', 'hyderabad'] },
  { code: '37', name: 'Andhra Pradesh', aliases: ['andhra pradesh', 'ap'] },
  { code: '38', name: 'Ladakh', aliases: ['ladakh', 'la'] },
];

export interface TaxConfig {
  sellerGstin: string;
  sellerStateName: string;
  sellerStateCode: string;
  /** Ex-GST per-unit threshold in paise (CBIC apparel slab effective Sep 22, 2025: Rs 2,500 = 250000 paise). */
  apparelThresholdExGstPaise: number;
  lowerApparelGstRate: number;
  higherApparelGstRate: number;
}

export const DEFAULT_TAX_CONFIG: TaxConfig = {
  sellerGstin: BUSINESS_LEGAL_INFO.gstin,
  sellerStateName: BUSINESS_LEGAL_INFO.stateName,
  sellerStateCode: BUSINESS_LEGAL_INFO.stateCode,
  apparelThresholdExGstPaise: 250000, // Rs 2,500.00 ex-GST
  lowerApparelGstRate: 5,
  higherApparelGstRate: 18,
};

export function resolveIndianState(rawState?: string | null): { code: string; name: string } {
  const cleaned = (rawState || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/[^a-z0-9&\s]/g, '');

  if (!cleaned) {
    return { code: '99', name: 'Other / Unspecified' };
  }

  for (const state of INDIAN_STATES) {
    if (cleaned === state.code || state.aliases.includes(cleaned) || state.name.toLowerCase() === cleaned) {
      return { code: state.code, name: state.name };
    }
  }

  for (const state of INDIAN_STATES) {
    if (state.aliases.some((alias) => alias.length > 2 && cleaned.includes(alias))) {
      return { code: state.code, name: state.name };
    }
  }

  return { code: '99', name: (rawState || 'Unknown').trim() || 'Unknown' };
}

export function getIndianFinancialYear(dateInput: Date | string): {
  fy: string;
  shortFy: string;
  startDate: Date;
  endDate: Date;
  quarter: 'Q1' | 'Q2' | 'Q3' | 'Q4';
  monthKey: string;
  monthLabel: string;
} {
  const d = new Date(dateInput);
  // Compute calendar components in IST (UTC+5:30) to avoid midnight UTC boundary drift for Indian tax periods
  const istMs = d.getTime() + 330 * 60 * 1000;
  const istDate = new Date(istMs);
  const year = istDate.getUTCFullYear();
  const month = istDate.getUTCMonth(); // 0 = Jan, 3 = Apr

  const fyStartYear = month >= 3 ? year : year - 1;
  const fyEndYear = fyStartYear + 1;
  const shortStart = String(fyStartYear).slice(-2);
  const shortEnd = String(fyEndYear).slice(-2);
  const fy = `${fyStartYear}-${shortEnd}`;
  const shortFy = `${shortStart}-${shortEnd}`;

  let quarter: 'Q1' | 'Q2' | 'Q3' | 'Q4' = 'Q1';
  if (month >= 3 && month <= 5) quarter = 'Q1';
  else if (month >= 6 && month <= 8) quarter = 'Q2';
  else if (month >= 9 && month <= 11) quarter = 'Q3';
  else quarter = 'Q4';

  const startDate = new Date(Date.UTC(fyStartYear, 3, 1, 0, 0, 0) - 330 * 60 * 1000);
  const endDate = new Date(Date.UTC(fyEndYear, 3, 1, 0, 0, 0) - 330 * 60 * 1000 - 1);

  const mm = String(month + 1).padStart(2, '0');
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  return {
    fy,
    shortFy,
    startDate,
    endDate,
    quarter,
    monthKey: `${year}-${mm}`,
    monthLabel: `${monthNames[month]} ${year}`,
  };
}

export function resolveHsnForItem(title: string, sku?: string, explicitHsn?: string): { hsn: string; description: string } {
  if (explicitHsn && /^\d{4,8}$/.test(explicitHsn.trim())) {
    return { hsn: explicitHsn.trim(), description: 'Apparel / Merchandise' };
  }

  const hay = `${title} ${sku || ''}`.toLowerCase();
  if (hay.includes('sweater') || hay.includes('cardigan') || hay.includes('pullover') || hay.includes('knit') || hay.includes('hoodie')) {
    return { hsn: '6110', description: 'Knitted Jerseys, Pullovers & Cardigans' };
  }
  if (hay.includes('shawl') || hay.includes('scarf') || hay.includes('pashmina') || hay.includes('stole')) {
    return { hsn: '6214', description: 'Shawls, Scarves & Wraps' };
  }
  if (hay.includes('shoe') || hay.includes('boot') || hay.includes('footwear')) {
    return { hsn: '6405', description: 'Footwear' };
  }
  if (hay.includes('tee') || hay.includes('t-shirt') || hay.includes('tshirt')) {
    return { hsn: '6109', description: 'T-Shirts & Knitted Tops' };
  }
  return { hsn: '6204', description: 'Apparel Suits, Co-ord Sets & Ensembles' };
}

/**
 * Determines applicable GST slab rate (%) for an apparel unit given its net tax-inclusive price in paise.
 * Checks against the ex-GST transaction threshold (Rs 2,500 => inclusive threshold Rs 2,625 at 5%).
 */
export function resolveApparelGstRate(
  netInclusivePerUnitPaise: number,
  config: TaxConfig = DEFAULT_TAX_CONFIG
): number {
  const maxInclusiveForLowerSlab = Math.round(
    (config.apparelThresholdExGstPaise * (100 + config.lowerApparelGstRate)) / 100
  );
  if (netInclusivePerUnitPaise <= maxInclusiveForLowerSlab) {
    return config.lowerApparelGstRate;
  }
  return config.higherApparelGstRate;
}

/**
 * Distributes `total` integer paise proportionally across `weights` using the
 * Largest-Remainder (Hamilton) method so sum(result) === total with zero rounding drift.
 */
export function allocateProportionally(total: number, weights: number[]): number[] {
  if (weights.length === 0) return [];
  if (total === 0) return weights.map(() => 0);

  const safeWeights = weights.map((w) => Math.max(0, w));
  const weightSum = safeWeights.reduce((acc, w) => acc + w, 0);
  if (weightSum <= 0) {
    const base = Math.floor(total / weights.length);
    let rem = total - base * weights.length;
    return weights.map(() => {
      const add = rem > 0 ? 1 : 0;
      if (rem > 0) rem--;
      return base + add;
    });
  }

  const exactShares = safeWeights.map((w) => (total * w) / weightSum);
  const floors = exactShares.map((s) => Math.floor(s));
  let remainder = total - floors.reduce((acc, f) => acc + f, 0);

  const rankedIndices = exactShares
    .map((s, idx) => ({ idx, frac: s - Math.floor(s) }))
    .sort((a, b) => b.frac - a.frac || a.idx - b.idx);

  for (let i = 0; i < rankedIndices.length && remainder > 0; i++) {
    floors[rankedIndices[i].idx] += 1;
    remainder -= 1;
  }

  return floors;
}

export function splitInclusiveTax(
  grossInclusivePaise: number,
  gstRatePercent: number,
  supplyType: 'intra_state' | 'inter_state',
  oddCentToCgst: boolean = false
): {
  taxableValue: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  totalTaxAmount: number;
  grossInclusive: number;
} {
  if (grossInclusivePaise <= 0 || gstRatePercent <= 0) {
    return {
      taxableValue: Math.max(0, grossInclusivePaise),
      cgstAmount: 0,
      sgstAmount: 0,
      igstAmount: 0,
      totalTaxAmount: 0,
      grossInclusive: Math.max(0, grossInclusivePaise),
    };
  }

  const taxableValue = Math.round((grossInclusivePaise * 100) / (100 + gstRatePercent));
  const totalTaxAmount = grossInclusivePaise - taxableValue;

  if (supplyType === 'intra_state') {
    const halfFloor = Math.floor(totalTaxAmount / 2);
    const rem = totalTaxAmount - halfFloor * 2;
    const cgstAmount = halfFloor + (rem > 0 && oddCentToCgst ? 1 : 0);
    const sgstAmount = totalTaxAmount - cgstAmount;
    return {
      taxableValue,
      cgstAmount,
      sgstAmount,
      igstAmount: 0,
      totalTaxAmount,
      grossInclusive: grossInclusivePaise,
    };
  }

  return {
    taxableValue,
    cgstAmount: 0,
    sgstAmount: 0,
    igstAmount: totalTaxAmount,
    totalTaxAmount,
    grossInclusive: grossInclusivePaise,
  };
}

export interface OrderInputForTax {
  _id?: unknown;
  orderId: string;
  createdAt: Date | string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod?: PaymentGateway | string;
  fulfillment?: {
    carrier?: string;
    trackingNumber?: string;
  };
  email: string;
  items: {
    productId?: string;
    variantId?: string;
    title: string;
    variant?: string;
    sku?: string;
    unitPrice: number;
    quantity: number;
    lineTotal?: number;
    hsnCode?: string;
    costPrice?: number;
  }[];
  shippingAddress: {
    name?: string;
    phone?: string;
    line1?: string;
    line2?: string;
    city?: string;
    state?: string;
    pincode?: string;
    country?: string;
  };
  billingAddress?: {
    name?: string;
    phone?: string;
    line1?: string;
    line2?: string;
    city?: string;
    state?: string;
    pincode?: string;
    country?: string;
  };
  pricing: {
    subtotal: number;
    shippingFee: number;
    codFee?: number;
    taxAmount?: number;
    discountAmount: number;
    total: number;
  };
  discount?: {
    couponCode?: string;
  };
  cancellation?: {
    reason?: string;
    refundId?: string;
    refundAmount?: number;
  };
  invoice?: {
    invoiceNumber?: string;
    financialYear?: string;
    issuedAt?: Date | string;
    creditNoteNumber?: string;
    creditNoteIssuedAt?: Date | string;
    customerGstin?: string;
  };
}

export interface ComputedInvoiceLine {
  title: string;
  variant: string;
  sku: string;
  hsn: string;
  hsnDescription: string;
  quantity: number;
  unitPriceInclusive: number;
  grossInclusive: number;
  discountAllocated: number;
  netInclusive: number;
  gstRate: number;
  taxableValue: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  totalTaxAmount: number;
  unitCostPrice: number;
  lineCogs: number;
  isShipping?: boolean;
}

export interface HsnBucketSummary {
  hsn: string;
  description: string;
  uqc: string;
  totalQuantity: number;
  taxRate: number;
  taxableValue: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  totalTaxAmount: number;
  totalValue: number;
}

export interface ComputedOrderInvoice {
  orderId: string;
  invoiceNumber: string;
  financialYear: string;
  quarter: 'Q1' | 'Q2' | 'Q3' | 'Q4';
  monthKey: string;
  monthLabel: string;
  issuedAt: Date;
  orderDate: Date;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerGstin: string;
  placeOfSupply: string;
  placeOfSupplyCode: string;
  supplyType: 'intra_state' | 'inter_state';
  sellerGstin: string;
  lines: ComputedInvoiceLine[];
  hsnSummary: HsnBucketSummary[];
  grossMrpSubtotal: number;
  discountAmount: number;
  shippingFee: number;
  taxableValue: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  totalTaxAmount: number;
  grandTotal: number;
  /** Refund / Credit note fields (in paise) */
  isRefunded: boolean;
  creditNoteNumber?: string;
  refundAmount: number;
  refundTaxableValue: number;
  refundCgstAmount: number;
  refundSgstAmount: number;
  refundIgstAmount: number;
  refundTotalTaxAmount: number;
  /** Net figures after Credit Note / Refund adjustments */
  netTaxableValue: number;
  netCgstAmount: number;
  netSgstAmount: number;
  netIgstAmount: number;
  netTotalTaxAmount: number;
  netRevenueInclusive: number;
  grossCogs: number;
  restockedCogs: number;
  netCogs: number;
  grossProfit: number;
}

export const PAID_INVOICE_PAYMENT_STATUSES: readonly PaymentStatus[] = [
  'paid',
  'partially_refunded',
  'refunded',
] as const;

export function isOrderEligibleForInvoice(paymentStatus: PaymentStatus): boolean {
  return PAID_INVOICE_PAYMENT_STATUSES.includes(paymentStatus);
}

export function calculateOrderInvoice(
  order: OrderInputForTax,
  variantCostMap: Map<string, number> = new Map(),
  config: TaxConfig = DEFAULT_TAX_CONFIG
): ComputedOrderInvoice {
  const posStateRaw = order.billingAddress?.state || order.shippingAddress?.state;
  const pos = resolveIndianState(posStateRaw);
  const supplyType: 'intra_state' | 'inter_state' =
    pos.code === config.sellerStateCode ? 'intra_state' : 'inter_state';

  const issuedAt = new Date(order.invoice?.issuedAt || order.createdAt);
  const orderDate = new Date(order.createdAt);
  const fyInfo = getIndianFinancialYear(issuedAt);

  const rawItems = order.items || [];
  const lineGrosses = rawItems.map((item) => {
    const computed = (item.unitPrice || 0) * Math.max(1, item.quantity || 1);
    return typeof item.lineTotal === 'number' && item.lineTotal >= 0 ? item.lineTotal : computed;
  });

  const computedSubtotal = lineGrosses.reduce((a, b) => a + b, 0);
  const pricingSubtotal = order.pricing?.subtotal ?? computedSubtotal;
  const shippingFee = Math.max(0, order.pricing?.shippingFee || 0);
  const codFee = Math.max(0, order.pricing?.codFee || 0);
  const rawDiscount = Math.max(0, order.pricing?.discountAmount || 0);
  const effectiveTargetItemsNet = Math.max(0, (order.pricing?.total ?? 0) - shippingFee - codFee);
  // Clamp discount so items net + shippingFee + codFee strictly reconciles with order.pricing.total
  const effectiveDiscount = Math.max(0, computedSubtotal - effectiveTargetItemsNet);
  const discountToAllocate =
    computedSubtotal > 0
      ? Math.min(computedSubtotal, effectiveDiscount)
      : Math.min(pricingSubtotal, rawDiscount);

  const allocatedDiscounts = allocateProportionally(discountToAllocate, lineGrosses);

  const lines: ComputedInvoiceLine[] = [];
  const taxableWeightsByRate = new Map<number, number>();
  let totalGrossCogs = 0;
  let runningIntraCgstMinusSgst = 0;

  rawItems.forEach((item, index) => {
    const qty = Math.max(1, item.quantity || 1);
    const grossInclusive = lineGrosses[index];
    const discountAllocated = allocatedDiscounts[index] || 0;
    const netInclusive = Math.max(0, grossInclusive - discountAllocated);

    const netPerUnit = netInclusive / qty;
    const gstRate = resolveApparelGstRate(netPerUnit, config);
    const split = splitInclusiveTax(netInclusive, gstRate, supplyType, runningIntraCgstMinusSgst <= 0);
    runningIntraCgstMinusSgst += split.cgstAmount - split.sgstAmount;
    const { hsn, description } = resolveHsnForItem(item.title, item.sku, item.hsnCode);

    const vKey = item.variantId?.toString() || '';
    const unitCost =
      typeof item.costPrice === 'number'
        ? item.costPrice
        : variantCostMap.get(vKey) ?? 0;
    const lineCogs = unitCost * qty;
    totalGrossCogs += lineCogs;

    taxableWeightsByRate.set(gstRate, (taxableWeightsByRate.get(gstRate) || 0) + split.taxableValue);

    lines.push({
      title: item.title,
      variant: item.variant || 'Standard',
      sku: item.sku || 'SKU',
      hsn,
      hsnDescription: description,
      quantity: qty,
      unitPriceInclusive: item.unitPrice,
      grossInclusive,
      discountAllocated,
      netInclusive,
      gstRate,
      taxableValue: split.taxableValue,
      cgstAmount: split.cgstAmount,
      sgstAmount: split.sgstAmount,
      igstAmount: split.igstAmount,
      totalTaxAmount: split.totalTaxAmount,
      unitCostPrice: unitCost,
      lineCogs,
    });
  });

  // Composite supply shipping & COD handling charges: carry dominant item GST rate
  let dominantRate = config.lowerApparelGstRate;
  let maxWeight = -1;
  for (const [rate, weight] of taxableWeightsByRate.entries()) {
    if (weight > maxWeight) {
      maxWeight = weight;
      dominantRate = rate;
    }
  }

  if (shippingFee > 0) {
    const shipSplit = splitInclusiveTax(shippingFee, dominantRate, supplyType, runningIntraCgstMinusSgst <= 0);
    runningIntraCgstMinusSgst += shipSplit.cgstAmount - shipSplit.sgstAmount;
    lines.push({
      title: 'Express Shipping & Handling Charges',
      variant: 'Delivery Service',
      sku: 'SAC-9965',
      hsn: '9965',
      hsnDescription: 'Courier & Goods Transport Services (Composite Supply)',
      quantity: 1,
      unitPriceInclusive: shippingFee,
      grossInclusive: shippingFee,
      discountAllocated: 0,
      netInclusive: shippingFee,
      gstRate: dominantRate,
      taxableValue: shipSplit.taxableValue,
      cgstAmount: shipSplit.cgstAmount,
      sgstAmount: shipSplit.sgstAmount,
      igstAmount: shipSplit.igstAmount,
      totalTaxAmount: shipSplit.totalTaxAmount,
      unitCostPrice: 0,
      lineCogs: 0,
      isShipping: true,
    });
  }

  if (codFee > 0) {
    const codSplit = splitInclusiveTax(codFee, dominantRate, supplyType, runningIntraCgstMinusSgst <= 0);
    lines.push({
      title: 'Cash on Delivery (COD) Handling Fee',
      variant: 'COD Service',
      sku: 'SAC-9965-COD',
      hsn: '9965',
      hsnDescription: 'Courier & Goods Transport Services (Composite Supply)',
      quantity: 1,
      unitPriceInclusive: codFee,
      grossInclusive: codFee,
      discountAllocated: 0,
      netInclusive: codFee,
      gstRate: dominantRate,
      taxableValue: codSplit.taxableValue,
      cgstAmount: codSplit.cgstAmount,
      sgstAmount: codSplit.sgstAmount,
      igstAmount: codSplit.igstAmount,
      totalTaxAmount: codSplit.totalTaxAmount,
      unitCostPrice: 0,
      lineCogs: 0,
      isShipping: true,
    });
  }

  // Group into HSN summary buckets
  const hsnMap = new Map<string, HsnBucketSummary>();
  for (const line of lines) {
    const key = `${line.hsn}:${line.gstRate}`;
    const existing = hsnMap.get(key) || {
      hsn: line.hsn,
      description: line.hsnDescription,
      uqc: line.isShipping ? 'OTH' : 'PCS',
      totalQuantity: 0,
      taxRate: line.gstRate,
      taxableValue: 0,
      cgstAmount: 0,
      sgstAmount: 0,
      igstAmount: 0,
      totalTaxAmount: 0,
      totalValue: 0,
    };
    existing.totalQuantity += line.isShipping ? 1 : line.quantity;
    existing.taxableValue += line.taxableValue;
    existing.cgstAmount += line.cgstAmount;
    existing.sgstAmount += line.sgstAmount;
    existing.igstAmount += line.igstAmount;
    existing.totalTaxAmount += line.totalTaxAmount;
    existing.totalValue += line.netInclusive;
    hsnMap.set(key, existing);
  }

  const taxableValue = lines.reduce((s, l) => s + l.taxableValue, 0);
  const cgstAmount = lines.reduce((s, l) => s + l.cgstAmount, 0);
  const sgstAmount = lines.reduce((s, l) => s + l.sgstAmount, 0);
  const igstAmount = lines.reduce((s, l) => s + l.igstAmount, 0);
  const totalTaxAmount = cgstAmount + sgstAmount + igstAmount;
  const grandTotal = taxableValue + totalTaxAmount;

  // Credit Note / Refund adjustments for paid orders later refunded or cancelled/returned
  let refundAmount = 0;
  if (order.paymentStatus === 'refunded') {
    refundAmount =
      typeof order.cancellation?.refundAmount === 'number' && order.cancellation.refundAmount > 0
        ? Math.min(grandTotal, order.cancellation.refundAmount)
        : grandTotal;
  } else if (order.paymentStatus === 'partially_refunded') {
    refundAmount = Math.min(grandTotal, Math.max(0, order.cancellation?.refundAmount || 0));
  }

  const isRefunded = refundAmount > 0;
  let refundTaxableValue = 0;
  let refundCgstAmount = 0;
  let refundSgstAmount = 0;
  let refundIgstAmount = 0;

  if (refundAmount > 0 && grandTotal > 0) {
    if (refundAmount === grandTotal) {
      refundTaxableValue = taxableValue;
      refundCgstAmount = cgstAmount;
      refundSgstAmount = sgstAmount;
      refundIgstAmount = igstAmount;
    } else {
      const ratio = refundAmount / grandTotal;
      refundTaxableValue = Math.round(taxableValue * ratio);
      const refundTaxTotal = refundAmount - refundTaxableValue;
      if (supplyType === 'intra_state') {
        refundCgstAmount = Math.floor(refundTaxTotal / 2);
        refundSgstAmount = refundTaxTotal - refundCgstAmount;
      } else {
        refundIgstAmount = refundTaxTotal;
      }
    }
  }

  const refundTotalTaxAmount = refundCgstAmount + refundSgstAmount + refundIgstAmount;

  // If cancelled/returned/refunded and inventory was restocked, net COGS becomes 0
  const inventoryRestocked =
    order.status === 'cancelled' || order.status === 'returned' || order.paymentStatus === 'refunded';
  const restockedCogs = inventoryRestocked ? totalGrossCogs : 0;
  const netCogs = Math.max(0, totalGrossCogs - restockedCogs);

  const netTaxableValue = taxableValue - refundTaxableValue;
  const netCgstAmount = cgstAmount - refundCgstAmount;
  const netSgstAmount = sgstAmount - refundSgstAmount;
  const netIgstAmount = igstAmount - refundIgstAmount;
  const netTotalTaxAmount = totalTaxAmount - refundTotalTaxAmount;
  const netRevenueInclusive = grandTotal - refundAmount;

  return {
    orderId: order.orderId,
    invoiceNumber: order.invoice?.invoiceNumber || `DRAFT-${order.orderId}`,
    financialYear: order.invoice?.financialYear || fyInfo.fy,
    quarter: fyInfo.quarter,
    monthKey: fyInfo.monthKey,
    monthLabel: fyInfo.monthLabel,
    issuedAt,
    orderDate,
    status: order.status,
    paymentStatus: order.paymentStatus,
    customerName: order.billingAddress?.name || order.shippingAddress?.name || 'Customer',
    customerEmail: order.email,
    customerPhone: order.billingAddress?.phone || order.shippingAddress?.phone || '',
    customerGstin: order.invoice?.customerGstin || '',
    placeOfSupply: pos.name,
    placeOfSupplyCode: pos.code,
    supplyType,
    sellerGstin: config.sellerGstin,
    lines,
    hsnSummary: Array.from(hsnMap.values()),
    grossMrpSubtotal: computedSubtotal,
    discountAmount: discountToAllocate,
    shippingFee,
    taxableValue,
    cgstAmount,
    sgstAmount,
    igstAmount,
    totalTaxAmount,
    grandTotal,
    isRefunded,
    creditNoteNumber: order.invoice?.creditNoteNumber,
    refundAmount,
    refundTaxableValue,
    refundCgstAmount,
    refundSgstAmount,
    refundIgstAmount,
    refundTotalTaxAmount,
    netTaxableValue,
    netCgstAmount,
    netSgstAmount,
    netIgstAmount,
    netTotalTaxAmount,
    netRevenueInclusive,
    grossCogs: totalGrossCogs,
    restockedCogs,
    netCogs,
    grossProfit: netTaxableValue - netCogs,
  };
}

export interface ExpenseInputForAccounting {
  _id?: string;
  date: Date | string;
  category:
    | 'inventory_purchase'
    | 'packaging'
    | 'shipping_logistics'
    | 'payment_gateway'
    | 'marketing_ads'
    | 'rent_utilities'
    | 'software_hosting'
    | 'professional_fees'
    | 'other';
  description: string;
  vendorName?: string;
  vendorGstin?: string;
  invoiceReference?: string;
  baseAmount: number;
  gstRate: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  totalAmount: number;
  itcEligible: boolean;
}

export interface InventoryValuationItem {
  sku: string;
  productTitle: string;
  variantLabel: string;
  availableQty: number;
  reservedQty: number;
  onHandQty: number;
  unitCostPrice: number;
  totalCostValue: number;
}

export interface AccountingPeriodReport {
  summary: {
    invoiceCount: number;
    refundedInvoiceCount: number;
    grossSalesExGst: number;
    grossOutputGst: number;
    grossSalesInclusive: number;
    discountsGranted: number;
    shippingCollectedInclusive: number;
    refundsExGst: number;
    refundsGstReversed: number;
    refundsInclusive: number;
    netSalesExGst: number;
    netOutputCgst: number;
    netOutputSgst: number;
    netOutputIgst: number;
    netOutputTotalGst: number;
    netRevenueInclusive: number;
    totalCogs: number;
    grossProfit: number;
    grossMarginPercent: number;
    operatingExpensesForPnl: number;
    inventoryPurchasesBase: number;
    netProfitBeforeTax: number;
    netProfitMarginPercent: number;
    itcCgst: number;
    itcSgst: number;
    itcIgst: number;
    totalEligibleItc: number;
    gstPayableIgst: number;
    gstPayableCgst: number;
    gstPayableSgst: number;
    totalNetGstPayable: number;
    closingStockUnits: number;
    closingStockValuationAtCost: number;
  };
  gstr1B2CS: {
    supplyType: 'Intra-State' | 'Inter-State';
    placeOfSupplyCode: string;
    placeOfSupply: string;
    taxRate: number;
    taxableValue: number;
    cgstAmount: number;
    sgstAmount: number;
    igstAmount: number;
    totalTaxAmount: number;
    totalInvoiceValue: number;
  }[];
  gstr1HsnSummary: HsnBucketSummary[];
  gstr3bTable32InterState: {
    placeOfSupplyCode: string;
    placeOfSupply: string;
    taxableValue: number;
    igstAmount: number;
  }[];
  monthlyBreakdown: {
    monthKey: string;
    monthLabel: string;
    invoices: number;
    netSalesExGst: number;
    outputGst: number;
    cogs: number;
    expenses: number;
    netProfit: number;
  }[];
  quarterlyBreakdown: {
    quarter: string;
    invoices: number;
    netSalesExGst: number;
    outputGst: number;
    cogs: number;
    expenses: number;
    netProfit: number;
  }[];
  expensesByCategory: {
    category: string;
    count: number;
    baseAmount: number;
    gstPaid: number;
    itcClaimed: number;
    pnlDeductibleAmount: number;
  }[];
  invariants: {
    passed: boolean;
    invoiceEqualityDriftPaise: number;
    b2csReconciliationDriftPaise: number;
    hsnReconciliationDriftPaise: number;
  };
}

/**
 * Computes Indian GST cross-utilization (Rule 88A / Section 49A CGST Act):
 * 1. IGST credit sets off IGST liability first, then remaining IGST credit sets off CGST/SGST.
 * 2. CGST credit sets off CGST liability only (cannot cross-utilize against SGST).
 * 3. SGST credit sets off SGST liability only (cannot cross-utilize against CGST).
 */
export function computeNetGstPayableAfterItc(
  output: { igst: number; cgst: number; sgst: number },
  itc: { igst: number; cgst: number; sgst: number }
): { igstPayable: number; cgstPayable: number; sgstPayable: number; totalPayable: number } {
  let remOutIgst = Math.max(0, output.igst);
  let remOutCgst = Math.max(0, output.cgst);
  let remOutSgst = Math.max(0, output.sgst);

  let remItcIgst = Math.max(0, itc.igst);
  const remItcCgst = Math.max(0, itc.cgst);
  const remItcSgst = Math.max(0, itc.sgst);

  // Step 1: IGST ITC -> IGST Output
  const igstUsedForIgst = Math.min(remOutIgst, remItcIgst);
  remOutIgst -= igstUsedForIgst;
  remItcIgst -= igstUsedForIgst;

  // Step 2: Remaining IGST ITC -> CGST then SGST
  const igstUsedForCgst = Math.min(remOutCgst, remItcIgst);
  remOutCgst -= igstUsedForCgst;
  remItcIgst -= igstUsedForCgst;

  const igstUsedForSgst = Math.min(remOutSgst, remItcIgst);
  remOutSgst -= igstUsedForSgst;
  remItcIgst -= igstUsedForSgst;

  // Step 3: CGST ITC -> CGST Output (then remaining against IGST Output)
  const cgstUsedForCgst = Math.min(remOutCgst, remItcCgst);
  remOutCgst -= cgstUsedForCgst;
  const remItcCgstAfterCgst = remItcCgst - cgstUsedForCgst;
  remOutIgst = Math.max(0, remOutIgst - remItcCgstAfterCgst);

  // Step 4: SGST ITC -> SGST Output (then remaining against IGST Output)
  const sgstUsedForSgst = Math.min(remOutSgst, remItcSgst);
  remOutSgst -= sgstUsedForSgst;
  const remItcSgstAfterSgst = remItcSgst - sgstUsedForSgst;
  remOutIgst = Math.max(0, remOutIgst - remItcSgstAfterSgst);

  const totalPayable = remOutIgst + remOutCgst + remOutSgst;
  return {
    igstPayable: remOutIgst,
    cgstPayable: remOutCgst,
    sgstPayable: remOutSgst,
    totalPayable,
  };
}

export function aggregateAccountingPeriod(
  invoices: ComputedOrderInvoice[],
  expenses: ExpenseInputForAccounting[] = [],
  inventoryValuation: InventoryValuationItem[] = []
): AccountingPeriodReport {
  let grossSalesExGst = 0;
  let grossOutputGst = 0;
  let grossSalesInclusive = 0;
  let discountsGranted = 0;
  let shippingCollectedInclusive = 0;
  let refundsExGst = 0;
  let refundsGstReversed = 0;
  let refundsInclusive = 0;
  let refundedInvoiceCount = 0;
  let netOutputCgst = 0;
  let netOutputSgst = 0;
  let netOutputIgst = 0;
  let totalCogs = 0;
  let invoiceEqualityDriftPaise = 0;

  const b2csMap = new Map<string, AccountingPeriodReport['gstr1B2CS'][number]>();
  const hsnAggMap = new Map<string, HsnBucketSummary>();
  const interStatePoSMap = new Map<string, AccountingPeriodReport['gstr3bTable32InterState'][number]>();
  const monthlyMap = new Map<string, AccountingPeriodReport['monthlyBreakdown'][number]>();
  const quarterlyMap = new Map<string, AccountingPeriodReport['quarterlyBreakdown'][number]>();

  for (const inv of invoices) {
    invoiceEqualityDriftPaise += Math.abs(inv.taxableValue + inv.totalTaxAmount - inv.grandTotal);

    grossSalesExGst += inv.taxableValue;
    grossOutputGst += inv.totalTaxAmount;
    grossSalesInclusive += inv.grandTotal;
    discountsGranted += inv.discountAmount;
    shippingCollectedInclusive += inv.shippingFee;

    if (inv.isRefunded) {
      refundedInvoiceCount += 1;
      refundsExGst += inv.refundTaxableValue;
      refundsGstReversed += inv.refundTotalTaxAmount;
      refundsInclusive += inv.refundAmount;
    }

    netOutputCgst += inv.netCgstAmount;
    netOutputSgst += inv.netSgstAmount;
    netOutputIgst += inv.netIgstAmount;
    totalCogs += inv.netCogs;

    const netRatio = inv.grandTotal > 0 ? inv.netRevenueInclusive / inv.grandTotal : 1;

    // Aggregate B2CS & HSN buckets (net of refunds so B2CS reconciles with Net Liability)
    // For full refund (netRatio === 0), skip positive B2CS contribution; for partial refund, scale proportionally
    if (netRatio > 0) {
      // Group per invoice lines by gstRate first, allocating net invoice value cleanly
      const lineRateGroups = new Map<number, { taxable: number; cgst: number; sgst: number; igst: number; total: number }>();
      for (const line of inv.lines) {
        const cur = lineRateGroups.get(line.gstRate) || { taxable: 0, cgst: 0, sgst: 0, igst: 0, total: 0 };
        cur.taxable += line.taxableValue;
        cur.cgst += line.cgstAmount;
        cur.sgst += line.sgstAmount;
        cur.igst += line.igstAmount;
        cur.total += line.netInclusive;
        lineRateGroups.set(line.gstRate, cur);
      }

      // Apply refund adjustment proportionally if partially refunded
      for (const [rate, grp] of lineRateGroups.entries()) {
        const adjTaxable = netRatio === 1 ? grp.taxable : Math.round(grp.taxable * netRatio);
        const adjCgst = netRatio === 1 ? grp.cgst : Math.round(grp.cgst * netRatio);
        const adjSgst = netRatio === 1 ? grp.sgst : Math.round(grp.sgst * netRatio);
        const adjIgst = netRatio === 1 ? grp.igst : Math.round(grp.igst * netRatio);
        const adjTaxTotal = adjCgst + adjSgst + adjIgst;
        const adjTotal = adjTaxable + adjTaxTotal;

        const b2csKey = `${inv.supplyType}:${inv.placeOfSupplyCode}:${rate}`;
        const existing = b2csMap.get(b2csKey) || {
          supplyType: inv.supplyType === 'intra_state' ? 'Intra-State' : 'Inter-State',
          placeOfSupplyCode: inv.placeOfSupplyCode,
          placeOfSupply: inv.placeOfSupply,
          taxRate: rate,
          taxableValue: 0,
          cgstAmount: 0,
          sgstAmount: 0,
          igstAmount: 0,
          totalTaxAmount: 0,
          totalInvoiceValue: 0,
        };
        existing.taxableValue += adjTaxable;
        existing.cgstAmount += adjCgst;
        existing.sgstAmount += adjSgst;
        existing.igstAmount += adjIgst;
        existing.totalTaxAmount += adjTaxTotal;
        existing.totalInvoiceValue += adjTotal;
        b2csMap.set(b2csKey, existing);

        if (inv.supplyType === 'inter_state') {
          const posKey = inv.placeOfSupplyCode;
          const posEntry = interStatePoSMap.get(posKey) || {
            placeOfSupplyCode: inv.placeOfSupplyCode,
            placeOfSupply: inv.placeOfSupply,
            taxableValue: 0,
            igstAmount: 0,
          };
          posEntry.taxableValue += adjTaxable;
          posEntry.igstAmount += adjIgst;
          interStatePoSMap.set(posKey, posEntry);
        }
      }

      for (const hb of inv.hsnSummary) {
        const adjTaxable = netRatio === 1 ? hb.taxableValue : Math.round(hb.taxableValue * netRatio);
        const adjCgst = netRatio === 1 ? hb.cgstAmount : Math.round(hb.cgstAmount * netRatio);
        const adjSgst = netRatio === 1 ? hb.sgstAmount : Math.round(hb.sgstAmount * netRatio);
        const adjIgst = netRatio === 1 ? hb.igstAmount : Math.round(hb.igstAmount * netRatio);
        const adjTaxTotal = adjCgst + adjSgst + adjIgst;

        const key = `${hb.hsn}:${hb.taxRate}`;
        const existing = hsnAggMap.get(key) || {
          hsn: hb.hsn,
          description: hb.description,
          uqc: hb.uqc,
          totalQuantity: 0,
          taxRate: hb.taxRate,
          taxableValue: 0,
          cgstAmount: 0,
          sgstAmount: 0,
          igstAmount: 0,
          totalTaxAmount: 0,
          totalValue: 0,
        };
        existing.totalQuantity += hb.totalQuantity;
        existing.taxableValue += adjTaxable;
        existing.cgstAmount += adjCgst;
        existing.sgstAmount += adjSgst;
        existing.igstAmount += adjIgst;
        existing.totalTaxAmount += adjTaxTotal;
        existing.totalValue += adjTaxable + adjTaxTotal;
        hsnAggMap.set(key, existing);
      }
    }

    // Monthly & Quarterly rollups
    const mEntry = monthlyMap.get(inv.monthKey) || {
      monthKey: inv.monthKey,
      monthLabel: inv.monthLabel,
      invoices: 0,
      netSalesExGst: 0,
      outputGst: 0,
      cogs: 0,
      expenses: 0,
      netProfit: 0,
    };
    mEntry.invoices += 1;
    mEntry.netSalesExGst += inv.netTaxableValue;
    mEntry.outputGst += inv.netTotalTaxAmount;
    mEntry.cogs += inv.netCogs;
    monthlyMap.set(inv.monthKey, mEntry);

    const qKey = `${inv.financialYear} ${inv.quarter}`;
    const qEntry = quarterlyMap.get(qKey) || {
      quarter: qKey,
      invoices: 0,
      netSalesExGst: 0,
      outputGst: 0,
      cogs: 0,
      expenses: 0,
      netProfit: 0,
    };
    qEntry.invoices += 1;
    qEntry.netSalesExGst += inv.netTaxableValue;
    qEntry.outputGst += inv.netTotalTaxAmount;
    qEntry.cogs += inv.netCogs;
    quarterlyMap.set(qKey, qEntry);
  }

  // Expenses & Input Tax Credit (ITC)
  let operatingExpensesForPnl = 0;
  let inventoryPurchasesBase = 0;
  let itcCgst = 0;
  let itcSgst = 0;
  let itcIgst = 0;
  const expCatMap = new Map<string, AccountingPeriodReport['expensesByCategory'][number]>();

  for (const exp of expenses) {
    const expTaxTotal = (exp.cgstAmount || 0) + (exp.sgstAmount || 0) + (exp.igstAmount || 0);
    const hasItc = Boolean(exp.itcEligible && expTaxTotal > 0);
    if (hasItc) {
      itcCgst += exp.cgstAmount || 0;
      itcSgst += exp.sgstAmount || 0;
      itcIgst += exp.igstAmount || 0;
    }

    // If ITC is claimed, GST is an asset/credit (not P&L expense); only baseAmount hits P&L.
    // If ITC is NOT claimed, full amount paid (including GST) is an allowable business expense.
    const pnlAmount =
      exp.category === 'inventory_purchase'
        ? 0 // Inventory purchases are tracked via SKU COGS on sales to prevent double counting in P&L
        : hasItc
        ? exp.baseAmount
        : exp.totalAmount;

    if (exp.category === 'inventory_purchase') {
      inventoryPurchasesBase += exp.baseAmount;
    } else {
      operatingExpensesForPnl += pnlAmount;
    }

    const catEntry = expCatMap.get(exp.category) || {
      category: exp.category,
      count: 0,
      baseAmount: 0,
      gstPaid: 0,
      itcClaimed: 0,
      pnlDeductibleAmount: 0,
    };
    catEntry.count += 1;
    catEntry.baseAmount += exp.baseAmount;
    catEntry.gstPaid += expTaxTotal;
    catEntry.itcClaimed += hasItc ? expTaxTotal : 0;
    catEntry.pnlDeductibleAmount += pnlAmount;
    expCatMap.set(exp.category, catEntry);

    const fyInfo = getIndianFinancialYear(exp.date);
    const mEntry = monthlyMap.get(fyInfo.monthKey) || {
      monthKey: fyInfo.monthKey,
      monthLabel: fyInfo.monthLabel,
      invoices: 0,
      netSalesExGst: 0,
      outputGst: 0,
      cogs: 0,
      expenses: 0,
      netProfit: 0,
    };
    mEntry.expenses += pnlAmount;
    monthlyMap.set(fyInfo.monthKey, mEntry);

    const qKey = `${fyInfo.fy} ${fyInfo.quarter}`;
    const qEntry = quarterlyMap.get(qKey) || {
      quarter: qKey,
      invoices: 0,
      netSalesExGst: 0,
      outputGst: 0,
      cogs: 0,
      expenses: 0,
      netProfit: 0,
    };
    qEntry.expenses += pnlAmount;
    quarterlyMap.set(qKey, qEntry);
  }

  for (const m of monthlyMap.values()) {
    m.netProfit = m.netSalesExGst - m.cogs - m.expenses;
  }
  for (const q of quarterlyMap.values()) {
    q.netProfit = q.netSalesExGst - q.cogs - q.expenses;
  }

  const netSalesExGst = grossSalesExGst - refundsExGst;
  const netOutputTotalGst = netOutputCgst + netOutputSgst + netOutputIgst;
  const netRevenueInclusive = grossSalesInclusive - refundsInclusive;
  const grossProfit = netSalesExGst - totalCogs;
  const grossMarginPercent = netSalesExGst > 0 ? Number(((grossProfit / netSalesExGst) * 100).toFixed(2)) : 0;
  const netProfitBeforeTax = grossProfit - operatingExpensesForPnl;
  const netProfitMarginPercent =
    netSalesExGst > 0 ? Number(((netProfitBeforeTax / netSalesExGst) * 100).toFixed(2)) : 0;

  const totalEligibleItc = itcCgst + itcSgst + itcIgst;
  const gstPayable = computeNetGstPayableAfterItc(
    { igst: netOutputIgst, cgst: netOutputCgst, sgst: netOutputSgst },
    { igst: itcIgst, cgst: itcCgst, sgst: itcSgst }
  );

  const gstr1B2CS = Array.from(b2csMap.values()).sort(
    (a, b) => a.placeOfSupplyCode.localeCompare(b.placeOfSupplyCode) || a.taxRate - b.taxRate
  );
  const gstr1HsnSummary = Array.from(hsnAggMap.values()).sort(
    (a, b) => a.hsn.localeCompare(b.hsn) || a.taxRate - b.taxRate
  );

  const b2csTotal = gstr1B2CS.reduce((s, r) => s + r.totalInvoiceValue, 0);
  const hsnTotal = gstr1HsnSummary.reduce((s, r) => s + r.totalValue, 0);

  // Reconcile against netRevenueInclusive (within partial refund rounding tolerance <= number of partial refunds)
  const b2csReconciliationDriftPaise = Math.abs(b2csTotal - netRevenueInclusive);
  const hsnReconciliationDriftPaise = Math.abs(hsnTotal - netRevenueInclusive);

  const closingStockUnits = inventoryValuation.reduce((s, i) => s + i.onHandQty, 0);
  const closingStockValuationAtCost = inventoryValuation.reduce((s, i) => s + i.totalCostValue, 0);

  return {
    summary: {
      invoiceCount: invoices.length,
      refundedInvoiceCount,
      grossSalesExGst,
      grossOutputGst,
      grossSalesInclusive,
      discountsGranted,
      shippingCollectedInclusive,
      refundsExGst,
      refundsGstReversed,
      refundsInclusive,
      netSalesExGst,
      netOutputCgst,
      netOutputSgst,
      netOutputIgst,
      netOutputTotalGst,
      netRevenueInclusive,
      totalCogs,
      grossProfit,
      grossMarginPercent,
      operatingExpensesForPnl,
      inventoryPurchasesBase,
      netProfitBeforeTax,
      netProfitMarginPercent,
      itcCgst,
      itcSgst,
      itcIgst,
      totalEligibleItc,
      gstPayableIgst: gstPayable.igstPayable,
      gstPayableCgst: gstPayable.cgstPayable,
      gstPayableSgst: gstPayable.sgstPayable,
      totalNetGstPayable: gstPayable.totalPayable,
      closingStockUnits,
      closingStockValuationAtCost,
    },
    gstr1B2CS,
    gstr1HsnSummary,
    gstr3bTable32InterState: Array.from(interStatePoSMap.values()).sort((a, b) =>
      a.placeOfSupplyCode.localeCompare(b.placeOfSupplyCode)
    ),
    monthlyBreakdown: Array.from(monthlyMap.values()).sort((a, b) => a.monthKey.localeCompare(b.monthKey)),
    quarterlyBreakdown: Array.from(quarterlyMap.values()).sort((a, b) => a.quarter.localeCompare(b.quarter)),
    expensesByCategory: Array.from(expCatMap.values()),
    invariants: {
      passed: invoiceEqualityDriftPaise === 0 && b2csReconciliationDriftPaise <= refundedInvoiceCount && hsnReconciliationDriftPaise <= refundedInvoiceCount,
      invoiceEqualityDriftPaise,
      b2csReconciliationDriftPaise,
      hsnReconciliationDriftPaise,
    },
  };
}

const ONES = [
  '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
  'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen',
];
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

function twoDigitWords(n: number): string {
  if (n < 20) return ONES[n];
  const ten = Math.floor(n / 10);
  const one = n % 10;
  return one ? `${TENS[ten]} ${ONES[one]}` : TENS[ten];
}

function integerToIndianWords(num: number): string {
  if (num === 0) return 'Zero';
  const parts: string[] = [];
  const crores = Math.floor(num / 10000000);
  const lakhs = Math.floor((num % 10000000) / 100000);
  const thousands = Math.floor((num % 100000) / 1000);
  const hundreds = Math.floor((num % 1000) / 100);
  const rest = num % 100;

  if (crores > 0) parts.push(`${integerToIndianWords(crores)} Crore`);
  if (lakhs > 0) parts.push(`${twoDigitWords(lakhs)} Lakh`);
  if (thousands > 0) parts.push(`${twoDigitWords(thousands)} Thousand`);
  if (hundreds > 0) parts.push(`${ONES[hundreds]} Hundred`);
  if (rest > 0) parts.push(twoDigitWords(rest));

  return parts.join(' ').trim();
}

export function numberToIndianWords(paise: number): string {
  const safe = Math.max(0, Math.round(paise));
  const rupees = Math.floor(safe / 100);
  const remPaise = safe % 100;
  if (remPaise === 0) {
    return `INR ${integerToIndianWords(rupees)} Only`;
  }
  return `INR ${integerToIndianWords(rupees)} and ${twoDigitWords(remPaise)} Paise Only`;
}
