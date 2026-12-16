import { getCart } from './cart.service';
import { validateCoupon, recordUsage } from './coupon.service';
import { getPaymentProvider } from './payment.service';
import { startSession } from '@/lib/db';
import Order from '@/models/Order';
import Payment from '@/models/Payment';
import { inventoryService } from './inventory.service';
import { AppError } from '@/lib/errors';
import { generateOrderId } from '@/lib/nanoid';
import {
  COD_FEE_PAISE,
  CURRENCY_SUBUNIT,
  FREE_SHIPPING_THRESHOLD_PAISE,
  STANDARD_SHIPPING_FEE_PAISE,
  PaymentGateway,
} from '@/config/constants';
import { recordAndSendOrderNotification } from './order.service';
import { sendOrderConfirmation } from '@/lib/email';
import { getPaymentMethodSettings } from './settings.service';
import User from '@/models/User';
import { addressService } from './address.service';

async function syncPostCheckoutAccountAndAddress(
  authenticatedUserId: string | undefined,
  email: string,
  shippingAddress: any,
  orderId: string
): Promise<boolean> {
  try {
    const normalizedEmail = (email || '').trim().toLowerCase();
    let targetUserId = authenticatedUserId;
    let guestAccountCreated = false;

    if (!targetUserId && normalizedEmail && normalizedEmail !== 'customer@kashmirstag.com') {
      let account = await User.findOne({ email: normalizedEmail });
      if (!account) {
        try {
          account = await User.create({
            name: (shippingAddress?.name || '').trim() || normalizedEmail.split('@')[0],
            email: normalizedEmail,
            phone: shippingAddress?.phone,
            role: 'customer',
            status: 'active',
            emailVerified: false,
            mustSetPassword: true,
          });
          guestAccountCreated = true;
        } catch (dupErr: any) {
          if (dupErr?.code === 11000) {
            account = await User.findOne({ email: normalizedEmail });
          } else {
            throw dupErr;
          }
        }
      }

      if (account) {
        targetUserId = account._id.toString();
        await Order.updateOne(
          { orderId, userId: null },
          { $set: { userId: account._id } }
        );
      }
    }

    if (targetUserId && shippingAddress) {
      await addressService.saveCheckoutAddressIfNew(targetUserId, shippingAddress);
    }

    return guestAccountCreated;
  } catch (err: any) {
    console.warn(`[Checkout] Post-checkout account/address sync warning for ${orderId}:`, err?.message || err);
    return false;
  }
}

export async function processCheckout(userId: string | undefined, sessionId: string | undefined, data: any, email: string) {
  const paymentMethod: PaymentGateway = data.paymentMethod === 'cod' ? 'cod' : 'razorpay';
  const { enableRazorpay, enableCod } = await getPaymentMethodSettings();

  if (paymentMethod === 'cod' && !enableCod) {
    throw new AppError('Cash on Delivery is currently disabled. Please select Online Payment.', 400);
  }
  if (paymentMethod === 'razorpay' && !enableRazorpay) {
    throw new AppError('Online payment (Razorpay) is currently unavailable. Please select Cash on Delivery.', 400);
  }

  const { cart, items, subtotal } = await getCart(userId, sessionId);
  if (!items.length) {
    throw new AppError('Cart is empty', 400);
  }

  let discountAmount = 0;
  if (data.couponCode) {
    const { valid, discount, error } = await validateCoupon(data.couponCode, userId, subtotal, items);
    if (!valid) {
      throw new AppError(`Invalid coupon: ${error}`, 400);
    }
    discountAmount = Math.min(discount || 0, subtotal);
  }

  const shippingFee = subtotal >= FREE_SHIPPING_THRESHOLD_PAISE ? 0 : STANDARD_SHIPPING_FEE_PAISE;
  const codFee = paymentMethod === 'cod' ? COD_FEE_PAISE : 0;
  const total = Math.max(0, subtotal - discountAmount + shippingFee + codFee);

  const session = await startSession();
  try {
    let orderIdVal = '';
    let razorpayOrderIdVal = '';
    let createdCodOrder: any = null;
    const amountVal = total;
    const currencyVal = 'INR';

    const executeCheckout = async (activeSession?: any) => {
      const newOrderId = generateOrderId();
      orderIdVal = newOrderId;

      const reserveItems = items.map((item) => ({
        variantId: item.variantId.toString(),
        quantity: item.quantity,
      }));
      await inventoryService.reserveStock(reserveItems, newOrderId, activeSession);

      if (paymentMethod === 'cod') {
        // COD orders are confirmed immediately and committed as SALE (exempt from unpaid 30m timeout cleanup)
        await inventoryService.commitReservation(reserveItems, newOrderId, activeSession);
      }

      const initialStatus = paymentMethod === 'cod' ? 'confirmed' : 'pending';
      const initialComment =
        paymentMethod === 'cod'
          ? `Cash on Delivery (COD) order confirmed (+Rs. ${COD_FEE_PAISE / CURRENCY_SUBUNIT} COD handling fee)`
          : 'Order placed';

      const orderData: any = {
        orderId: newOrderId,
        userId: userId || null,
        email,
        items: items.map((item: any) => ({
          productId: item.productId,
          variantId: item.variantId,
          title: item.title,
          variant: item.variant,
          sku: item.sku || 'SKU',
          image: item.image,
          unitPrice: item.price,
          quantity: item.quantity,
          lineTotal: item.price * item.quantity,
        })),
        shippingAddress: data.shippingAddress,
        billingAddress: data.billingAddress || data.shippingAddress,
        pricing: {
          subtotal,
          shippingFee,
          codFee,
          taxAmount: 0,
          discountAmount,
          total,
        },
        status: initialStatus,
        paymentStatus: 'unpaid',
        paymentMethod,
        timeline: [{ status: initialStatus, comment: initialComment, createdAt: new Date() }],
      };

      if (data.couponCode) {
        orderData.discount = { couponCode: data.couponCode, amount: discountAmount, discountType: 'coupon' };
      }

      const [order] = await Order.create([orderData], activeSession ? { session: activeSession } : undefined);

      if (paymentMethod === 'cod') {
        createdCodOrder = order;
        await Payment.create(
          [
            {
              orderId: order._id,
              gateway: 'cod',
              gatewayOrderId: `COD-${newOrderId}`,
              amount: total,
              currency: 'INR',
              status: 'created',
            },
          ],
          activeSession ? { session: activeSession } : undefined
        );
      } else {
        const paymentProvider = getPaymentProvider();
        const gatewayOrder = await paymentProvider.createOrder(total, 'INR', newOrderId);
        razorpayOrderIdVal = gatewayOrder.id;

        await Payment.create(
          [
            {
              orderId: order._id,
              gateway: 'razorpay',
              gatewayOrderId: gatewayOrder.id,
              amount: total,
              currency: 'INR',
              status: 'created',
            },
          ],
          activeSession ? { session: activeSession } : undefined
        );
      }

      if (data.couponCode && userId) {
        await recordUsage(orderData.discount.couponCode, userId, order._id.toString());
      }

      cart.items = [];
      cart.couponCode = undefined;
      await cart.save(activeSession ? { session: activeSession } : undefined);
    };

    let usedSession = false;
    try {
      await session.withTransaction(async () => {
        usedSession = true;
        await executeCheckout(session);
      });
    } catch (err: any) {
      if (
        !usedSession &&
        (err?.message?.includes('Transaction numbers are only allowed') ||
          err?.message?.includes('replica set'))
      ) {
        await executeCheckout(undefined);
      } else {
        throw err;
      }
    }

    const guestAccountCreated = await syncPostCheckoutAccountAndAddress(
      userId,
      email,
      data.shippingAddress,
      orderIdVal
    );

    if (paymentMethod === 'cod' && createdCodOrder) {
      await recordAndSendOrderNotification(createdCodOrder, 'confirmed', () =>
        sendOrderConfirmation(createdCodOrder.email, {
          orderId: createdCodOrder.orderId,
          items: createdCodOrder.items,
          pricing: createdCodOrder.pricing,
          total: createdCodOrder.pricing?.total,
          paymentMethod: 'cod',
          shippingAddress: createdCodOrder.shippingAddress,
          createdAt: createdCodOrder.createdAt,
        })
      );

      return {
        orderId: orderIdVal,
        paymentMethod: 'cod' as const,
        amount: amountVal,
        currency: currencyVal,
        guestAccountCreated,
      };
    }

    const keyId = (process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID || '')
      .replace(/['"]/g, '')
      .trim();
    return {
      orderId: orderIdVal,
      paymentMethod: 'razorpay' as const,
      razorpayOrderId: razorpayOrderIdVal,
      amount: amountVal,
      currency: currencyVal,
      keyId,
      guestAccountCreated,
    };
  } finally {
    await session.endSession();
  }
}
