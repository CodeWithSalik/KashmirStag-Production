// ─── Application Constants ────────────────────────────────────────

export const APP_NAME = 'Kashmir Stag';
export const APP_DESCRIPTION = 'Authentic Kashmiri craftsmanship and quiet luxury — tailored velvet sets and heritage knitwear delivered across India.';
export const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://kashmir-stag.vercel.app';

// ─── Currency ────────────────────────────────────────────────────
export const CURRENCY = 'INR';
export const CURRENCY_SYMBOL = '₹';
/** All monetary values are stored and calculated in paise (1/100 of a rupee). */
export const CURRENCY_SUBUNIT = 100;
export const FREE_SHIPPING_THRESHOLD_PAISE = 99900;
export const STANDARD_SHIPPING_FEE_PAISE = 4900;
export const COD_FEE_PAISE = 4900;

// ─── Pagination ──────────────────────────────────────────────────
export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;

// ─── Inventory ───────────────────────────────────────────────────
export const DEFAULT_LOW_STOCK_THRESHOLD = 5;
export const RESERVATION_TIMEOUT_MINUTES = 10;

// ─── Auth ────────────────────────────────────────────────────────
export const JWT_EXPIRY = '7d';
export const BCRYPT_ROUNDS = 12;
export const MAX_LOGIN_ATTEMPTS = 5;
export const LOCK_DURATION_MINUTES = 30;
export const PASSWORD_RESET_EXPIRY_HOURS = 1;

// ─── Order ───────────────────────────────────────────────────────
export const ORDER_STATUSES = [
  'pending',
  'confirmed',
  'processing',
  'packed',
  'shipped',
  'out_for_delivery',
  'delivered',
  'cancelled',
  'return_requested',
  'returned',
  'refunded',
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

/** Valid transitions: { from: [allowed next statuses] } */
export const ORDER_STATUS_TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['processing', 'cancelled'],
  processing: ['packed', 'cancelled'],
  packed: ['shipped', 'cancelled'],
  shipped: ['out_for_delivery', 'delivered'],
  out_for_delivery: ['delivered', 'shipped'],
  delivered: ['return_requested'],
  cancelled: ['refunded'],
  return_requested: ['returned', 'delivered'],
  returned: ['refunded'],
  refunded: [],
};

/** Statuses from which an order may be directly cancelled */
export const CANCELLABLE_ORDER_STATUSES: readonly OrderStatus[] = [
  'pending',
  'confirmed',
  'processing',
  'packed',
] as const;

export function isCancellableStatus(status: OrderStatus): boolean {
  return CANCELLABLE_ORDER_STATUSES.includes(status);
}

/**
 * Returns allowed next statuses from current status, optionally filtered by payment state.
 */
export function getAvailableTransitions(
  currentStatus: OrderStatus,
  paymentStatus?: PaymentStatus
): OrderStatus[] {
  const transitions = [...(ORDER_STATUS_TRANSITIONS[currentStatus] || [])];

  // If order is cancelled, it can only transition to 'refunded' if payment was actually collected
  if (currentStatus === 'cancelled') {
    if (paymentStatus === 'paid' || paymentStatus === 'partially_refunded') {
      return ['refunded'];
    }
    return [];
  }

  // If order was returned, it can only transition to 'refunded' if payment was collected
  if (currentStatus === 'returned') {
    if (paymentStatus === 'paid' || paymentStatus === 'partially_refunded') {
      return ['refunded'];
    }
    return [];
  }

  return transitions;
}

/**
 * Validates whether transitioning from -> to is legal in the state machine.
 */
export function isValidTransition(
  from: OrderStatus,
  to: OrderStatus,
  paymentStatus?: PaymentStatus
): boolean {
  const allowed = getAvailableTransitions(from, paymentStatus);
  return allowed.includes(to);
}


export const PAYMENT_STATUSES = [
  'unpaid',
  'paid',
  'partially_refunded',
  'refunded',
  'failed',
] as const;

export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

// ─── Product ─────────────────────────────────────────────────────
export const PRODUCT_STATUSES = ['draft', 'active', 'archived'] as const;
export type ProductStatus = (typeof PRODUCT_STATUSES)[number];

// ─── Inventory Transactions ──────────────────────────────────────
export const INVENTORY_TX_TYPES = [
  'PURCHASE',
  'RESTOCK',
  'SALE',
  'RESERVATION',
  'RELEASE',
  'RETURN',
  'DAMAGE',
  'CORRECTION',
  'MANUAL_ADJUSTMENT',
] as const;

export type InventoryTxType = (typeof INVENTORY_TX_TYPES)[number];

// ─── User Roles ──────────────────────────────────────────────────
export const USER_ROLES = ['customer', 'admin', 'manager'] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const USER_STATUSES = ['active', 'suspended', 'deleted'] as const;
export type UserStatus = (typeof USER_STATUSES)[number];

// ─── Coupon ──────────────────────────────────────────────────────
export const COUPON_TYPES = ['percentage', 'fixed'] as const;
export type CouponType = (typeof COUPON_TYPES)[number];

// ─── Review ──────────────────────────────────────────────────────
export const REVIEW_STATUSES = ['pending', 'approved', 'rejected'] as const;
export type ReviewStatus = (typeof REVIEW_STATUSES)[number];

// ─── Notification Channels ───────────────────────────────────────
export const NOTIFICATION_CHANNELS = ['in_app', 'email', 'sms'] as const;
export type NotificationChannel = (typeof NOTIFICATION_CHANNELS)[number];

// ─── Payment Gateways ───────────────────────────────────────────
export const PAYMENT_GATEWAYS = ['razorpay', 'cod'] as const;
export type PaymentGateway = (typeof PAYMENT_GATEWAYS)[number];

// ─── Business Legal & Tax Identity ──────────────────────────────
export const BUSINESS_LEGAL_INFO = {
  tradeName: 'Kashmir Stag',
  legalName: 'Pirzada Salik Hilal',
  gstin: '01PVMPS4360B1ZG',
  authorisedSignatory: 'Pirzada Salik Hilal',
  signatureText: 'SALIK',
  stateName: 'Jammu and Kashmir',
  stateCode: '01',
  addressLine1: 'House No. 33, Baba Mohalla, Awoora',
  addressLine2: 'Kupwara, Jammu & Kashmir - 193224, India',
  phone: '+91 7051186634',
  website: 'kashmir-stag.vercel.app',
  email: 'pirzadasalik116@gmail.com',
} as const;

// ─── Accounting Expense Categories ──────────────────────────────
export const EXPENSE_CATEGORIES = [
  'inventory_purchase',
  'packaging',
  'shipping_logistics',
  'payment_gateway',
  'marketing_ads',
  'rent_utilities',
  'software_hosting',
  'professional_fees',
  'other',
] as const;

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];
