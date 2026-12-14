import Setting from '@/models/Setting';

export const DEFAULT_STORE_SETTINGS: Record<string, any> = {
  storeName: 'Kashmir Stag',
  supportEmail: 'pirzadasalik116@gmail.com',
  supportPhone: '+91 9906000000',
  freeShippingThreshold: 999,
  standardShippingRate: 49,
  codFee: 49,
  enableRazorpay: true,
  enableCod: true,
  maintenanceMode: false,
  orderPrefix: 'KS',
  announcementBarText: 'Season’s Finest Drop is Live — Enjoy 30% Off (Code: KASHMIR30)',
  announcementBarActive: true,
};

export interface PaymentMethodSettings {
  enableRazorpay: boolean;
  enableCod: boolean;
}

export async function getPaymentMethodSettings(): Promise<PaymentMethodSettings> {
  const docs = await Setting.find({
    key: { $in: ['enableRazorpay', 'enableCod'] },
  })
    .select('key value')
    .lean();

  let enableRazorpay = Boolean(DEFAULT_STORE_SETTINGS.enableRazorpay);
  let enableCod = Boolean(DEFAULT_STORE_SETTINGS.enableCod);

  for (const doc of docs) {
    if (doc.key === 'enableRazorpay') enableRazorpay = Boolean(doc.value);
    if (doc.key === 'enableCod') enableCod = Boolean(doc.value);
  }

  return { enableRazorpay, enableCod };
}
