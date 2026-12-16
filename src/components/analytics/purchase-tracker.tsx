'use client';

import { useEffect } from 'react';
import { trackPurchase, GaItemInput } from '@/lib/analytics';

interface PurchaseTrackerProps {
  orderId: string;
  totalPaise: number;
  shippingPaise?: number;
  coupon?: string | null;
  items: GaItemInput[];
}

export function PurchaseTracker({
  orderId,
  totalPaise,
  shippingPaise,
  coupon,
  items,
}: PurchaseTrackerProps) {
  useEffect(() => {
    trackPurchase({
      orderId,
      totalPaise,
      shippingPaise,
      coupon,
      items,
    });
  }, [orderId, totalPaise, shippingPaise, coupon, items]);

  return null;
}
