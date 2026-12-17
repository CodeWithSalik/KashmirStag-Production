'use client';

import { useCart } from '@/providers/cart-provider';
import { useAuth } from '@/providers/auth-provider';
import { formatPrice } from '@/lib/money';
import { trackBeginCheckout } from '@/lib/analytics';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Script from 'next/script';
import Image from 'next/image';
import { ShieldCheck, Lock, AlertCircle, CheckCircle2, ChevronRight, Banknote, CreditCard, Check, Tag, X } from 'lucide-react';
import {
  COD_FEE_PAISE,
  FREE_SHIPPING_THRESHOLD_PAISE,
  STANDARD_SHIPPING_FEE_PAISE,
  PaymentGateway,
} from '@/config/constants';

export default function CheckoutPage() {
  const { items, subtotal, isLoading, couponCode, applyCoupon, removeCoupon, refreshCart } = useCart();
  const { user } = useAuth();
  const router = useRouter();

  const [address, setAddress] = useState({
    name: user?.name || '',
    phone: '',
    line1: '',
    line2: '',
    city: '',
    state: '',
    pincode: '',
    country: 'IN',
  });

  const [email, setEmail] = useState(user?.email || '');
  const [discount, setDiscount] = useState(0);
  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');
  const [applyingCoupon, setApplyingCoupon] = useState(false);
  const [paymentOptions, setPaymentOptions] = useState({ enableRazorpay: true, enableCod: true });
  const [paymentMethod, setPaymentMethod] = useState<PaymentGateway>('cod');
  const [isProcessing, setIsProcessing] = useState(false);
  const [completedOrderId, setCompletedOrderId] = useState<string | null>(null);
  const isOrderCompletedRef = useRef(false);
  const trackedCheckoutRef = useRef(false);
  const [error, setError] = useState('');

  const [savedAddresses, setSavedAddresses] = useState<any[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>('');
  const [isCustomAddress, setIsCustomAddress] = useState(false);

  useEffect(() => {
    if (user?.email && !email) {
      setEmail(user.email);
    }
  }, [user, email]);

  useEffect(() => {
    if (user) {
      fetch('/api/addresses')
        .then((res) => res.json())
        .then((json) => {
          if (json.success && Array.isArray(json.data) && json.data.length > 0) {
            setSavedAddresses(json.data);
            const defaultAddr = json.data.find((a: any) => a.isDefault) || json.data[0];
            setSelectedAddressId(defaultAddr._id);
            setAddress({
              name: defaultAddr.name || '',
              phone: defaultAddr.phone || '',
              line1: defaultAddr.line1 || '',
              line2: defaultAddr.line2 || '',
              city: defaultAddr.city || '',
              state: defaultAddr.state || '',
              pincode: defaultAddr.pincode || '',
              country: defaultAddr.country || 'IN',
            });
            setIsCustomAddress(false);
          } else {
            setIsCustomAddress(true);
          }
        })
        .catch(() => setIsCustomAddress(true));
    } else {
      setIsCustomAddress(true);
    }
  }, [user]);

  const handleSelectSavedAddress = (addr: any) => {
    setSelectedAddressId(addr._id);
    setIsCustomAddress(false);
    setAddress({
      name: addr.name || '',
      phone: addr.phone || '',
      line1: addr.line1 || '',
      line2: addr.line2 || '',
      city: addr.city || '',
      state: addr.state || '',
      pincode: addr.pincode || '',
      country: addr.country || 'IN',
    });
  };

  useEffect(() => {
    fetch('/api/settings/payment-methods')
      .then((res) => res.json())
      .then((json) => {
        if (json?.success && json.data) {
          const enableRazorpay = json.data.enableRazorpay !== false;
          const enableCod = json.data.enableCod !== false;
          setPaymentOptions({ enableRazorpay, enableCod });
          setPaymentMethod((prev) => {
            if (prev === 'cod' && !enableCod && enableRazorpay) return 'razorpay';
            if (prev === 'razorpay' && !enableRazorpay && enableCod) return 'cod';
            if (!enableCod && enableRazorpay) return 'razorpay';
            if (!enableRazorpay && enableCod) return 'cod';
            return prev;
          });
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (couponCode) {
      setCouponInput(couponCode);
      fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: couponCode }),
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.data?.valid) {
            setDiscount(data.data.discount);
            setCouponError('');
          } else {
            setDiscount(0);
            setCouponError(data.data?.error || '');
          }
        })
        .catch(() => {});
    } else {
      setDiscount(0);
    }
  }, [couponCode, subtotal]);

  const handleApplyCoupon = async () => {
    setCouponError('');
    const code = couponInput.trim().toUpperCase();
    if (!code) {
      setCouponError('Enter a promo code (e.g. KASHMIR30)');
      return;
    }
    setApplyingCoupon(true);
    try {
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to validate coupon');
      if (!data.data?.valid) throw new Error(data.data?.error || 'Coupon is not valid for this order');

      await applyCoupon(code);
      setDiscount(data.data.discount);
    } catch (err: any) {
      setCouponError(err.message || 'Check coupon spelling and minimum order requirement.');
    } finally {
      setApplyingCoupon(false);
    }
  };

  const handleRemoveCoupon = async () => {
    setCouponError('');
    setDiscount(0);
    setCouponInput('');
    await removeCoupon();
  };

  useEffect(() => {
    if (!isLoading && items.length > 0 && !trackedCheckoutRef.current) {
      trackedCheckoutRef.current = true;
      trackBeginCheckout({
        valuePaise: subtotal,
        coupon: couponCode,
        items: items.map((item: any) => ({
          id: String(item.productId || item.variantId),
          title: item.title || 'Kashmir Stag Item',
          pricePaise: Number(item.price || item.unitPrice || 0),
          quantity: Number(item.quantity || 1),
          variant: item.variant || item.color || item.size,
        })),
      });
    }
  }, [isLoading, items, subtotal, couponCode]);

  useEffect(() => {
    if (!isLoading && items.length === 0 && !isOrderCompletedRef.current && !completedOrderId) {
      router.replace('/cart');
    }
  }, [isLoading, items.length, completedOrderId, router]);

  if (completedOrderId || isOrderCompletedRef.current) {
    return (
      <div className="container-page py-20 text-center space-y-3">
        <div className="w-8 h-8 border-2 border-brand-700 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-sm font-medium text-text">Order placed! Redirecting to order confirmation...</p>
      </div>
    );
  }

  if (isLoading) return <div className="p-8 text-center">Loading...</div>;
  if (items.length === 0) return null;

  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD_PAISE ? 0 : STANDARD_SHIPPING_FEE_PAISE;
  const codFee = paymentMethod === 'cod' ? COD_FEE_PAISE : 0;
  const total = Math.max(0, subtotal - discount + shipping + codFee);

  const handlePayment = async () => {
    setIsProcessing(true);
    setError('');
    
    try {
      const cleanedPhone = address.phone.replace(/\D/g, '').replace(/^(?:91|0)/, '');
      const cleanedPincode = address.pincode.replace(/\s+/g, '');

      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          shippingAddress: {
            ...address,
            name: address.name.trim(),
            phone: cleanedPhone || address.phone.trim(),
            line1: address.line1.trim(),
            line2: address.line2?.trim() || undefined,
            city: address.city.trim(),
            state: address.state.trim(),
            pincode: cleanedPincode || address.pincode.trim(),
          },
          couponCode: couponCode || undefined,
          email: (user?.email || email || '').trim() || undefined,
          paymentMethod,
        }),
      });
      const data = await res.json();
      
      if (!res.ok) {
        const errorMsg = data.errors && data.errors.length > 0
          ? data.errors.map((e: any) => e.message || `${e.path?.join('.')}: ${e.message}`).join(', ')
          : (data.error || 'Checkout failed');
        throw new Error(errorMsg);
      }

      const { orderId, paymentMethod: confirmedMethod, razorpayOrderId, amount, currency, keyId } = data.data;

      if (confirmedMethod === 'cod') {
        isOrderCompletedRef.current = true;
        setCompletedOrderId(orderId);
        await refreshCart();
        router.replace(`/order-confirmation/${orderId}`);
        return;
      }

      if (typeof window !== 'undefined' && !(window as any).Razorpay) {
        throw new Error(`Payment gateway failed to initialize. You can use Cash on Delivery (+${formatPrice(COD_FEE_PAISE)}) or disable ad-blockers.`);
      }

      const options = {
        key: keyId || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: amount,
        currency: currency,
        name: 'Kashmir Stag',
        description: `Order ${orderId}`,
        order_id: razorpayOrderId,
        handler: async function (response: any) {
          setIsProcessing(true);
          try {
            const verifyRes = await fetch('/api/checkout/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });
            if (verifyRes.ok) {
              isOrderCompletedRef.current = true;
              setCompletedOrderId(orderId);
              await refreshCart();
              router.replace(`/order-confirmation/${orderId}`);
            } else {
              const verifyData = await verifyRes.json().catch(() => ({}));
              setError(verifyData.error || 'Payment verification failed');
              setIsProcessing(false);
            }
          } catch {
            setError('Payment verification error');
            setIsProcessing(false);
          }
        },
        modal: {
          ondismiss: function () {
            if (!isOrderCompletedRef.current) {
              setIsProcessing(false);
            }
          },
        },
        prefill: {
          name: address.name,
          email: user?.email || email || '',
          contact: cleanedPhone || address.phone,
        },
        theme: { color: '#0F3D2E' },
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.on('payment.failed', function (response: any) {
        setError(response.error?.description || 'Payment was declined or cancelled');
        setIsProcessing(false);
      });
      rzp.open();
    } catch (err: any) {
      setError(err.message);
      setIsProcessing(false);
    }
  };

  const isEmailValid = user ? true : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const cleanedPhoneDigits = address.phone.replace(/\D/g, '').replace(/^(?:91|0)/, '');
  const isPhoneValid = cleanedPhoneDigits.length === 10;
  const isPincodeValid = /^\d{6}$/.test(address.pincode.replace(/\s+/g, ''));

  const missingFields: string[] = [];
  if (!user && !isEmailValid) missingFields.push('valid email address');
  if (!address.name.trim()) missingFields.push('full name');
  if (!isPhoneValid) missingFields.push('10-digit phone number');
  if (!address.line1.trim()) missingFields.push('street address');
  if (!address.city.trim()) missingFields.push('city');
  if (!address.state.trim()) missingFields.push('state');
  if (!isPincodeValid) missingFields.push('6-digit PIN code');

  const isShippingComplete = missingFields.length === 0;
  const currentStep = !isShippingComplete ? 1 : isProcessing ? 3 : 2;
  const progressPct = currentStep === 1 ? 33 : currentStep === 2 ? 72 : 100;

  return (
    <div className="container-page py-8 lg:py-12">
      {paymentOptions.enableRazorpay && <Script src="https://checkout.razorpay.com/v1/checkout.js" />}

      {/* Multi-step checkout progress indicator */}
      <div className="mb-6 bg-surface border border-border rounded-xl p-4 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-2.5">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-brand-700">Step {currentStep} of 3</span>
            <span className="text-text-tertiary">&bull;</span>
            <span className="font-medium text-text">
              {currentStep === 1
                ? 'Contact & Delivery Address'
                : currentStep === 2
                ? 'Choose Payment & Review'
                : 'Completing Order'}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-text-secondary">
            <span className={isShippingComplete ? 'text-success font-semibold' : 'text-brand-700 font-semibold'}>
              1. Address
            </span>
            <ChevronRight className="w-3 h-3 text-text-muted" />
            <span className={currentStep >= 2 ? 'text-brand-700 font-semibold' : 'text-text-muted'}>
              2. Payment
            </span>
            <ChevronRight className="w-3 h-3 text-text-muted" />
            <span className={currentStep === 3 ? 'text-brand-700 font-semibold' : 'text-text-muted'}>
              3. Confirm
            </span>
          </div>
        </div>
        <div
          role="progressbar"
          aria-valuenow={progressPct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Checkout completion progress"
          className="h-1.5 w-full rounded-full bg-surface-secondary overflow-hidden"
        >
          <div
            className="h-full rounded-full bg-brand-700 transition-all duration-300 ease-out"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      <h1 className="font-serif text-2xl sm:text-3xl font-bold text-text mb-8">Secure Checkout</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 bg-surface border border-border p-6 sm:p-7 rounded-xl shadow-xs">
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-border">
            <div>
              <h2 className="text-lg font-bold text-text">Shipping Address</h2>
              <p className="text-xs text-text-secondary mt-0.5">Enter the destination for your order delivery</p>
            </div>
            {savedAddresses.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setIsCustomAddress(!isCustomAddress);
                  if (isCustomAddress && savedAddresses.length > 0) {
                    const defaultAddr = savedAddresses.find((a: any) => a.isDefault) || savedAddresses[0];
                    handleSelectSavedAddress(defaultAddr);
                  } else {
                    setAddress({
                      name: user?.name || '',
                      phone: '',
                      line1: '',
                      line2: '',
                      city: '',
                      state: '',
                      pincode: '',
                      country: 'IN',
                    });
                  }
                }}
                className="text-xs text-brand-700 font-semibold hover:text-brand-800 transition-colors"
              >
                {isCustomAddress ? '← Choose Saved Address' : '+ Add New Address'}
              </button>
            )}
          </div>

          {savedAddresses.length > 0 && !isCustomAddress ? (
            <div className="space-y-3 mb-6">
              <p className="text-xs font-medium text-text-secondary mb-2">Select a delivery address:</p>
              {savedAddresses.map((addr) => {
                const isSelected = selectedAddressId === addr._id;
                return (
                  <div
                    key={addr._id}
                    onClick={() => handleSelectSavedAddress(addr)}
                    className={`cursor-pointer border rounded-xl p-4 transition-all ${
                      isSelected
                        ? 'border-brand-600 bg-brand-50/30 ring-1 ring-brand-500/20 shadow-xs'
                        : 'border-border bg-surface hover:border-brand-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm text-text">{addr.name}</span>
                        {addr.isDefault && (
                          <span className="bg-brand-100 text-brand-800 text-[10px] px-2 py-0.5 rounded-full font-medium">
                            Default
                          </span>
                        )}
                      </div>
                      <span
                        className={`w-5 h-5 rounded-full border flex items-center justify-center transition-colors ${
                          isSelected
                            ? 'border-brand-700 bg-brand-700 text-white'
                            : 'border-border-strong bg-surface'
                        }`}
                        aria-hidden="true"
                      >
                        {isSelected && <Check className="w-3 h-3" strokeWidth={2.5} />}
                      </span>
                    </div>
                    <div className="text-xs text-text-secondary space-y-0.5 mt-1">
                      <p>{addr.line1} {addr.line2 ? `, ${addr.line2}` : ''}</p>
                      <p>{addr.city}, {addr.state} - {addr.pincode}</p>
                      <p className="text-text font-medium mt-1">Phone: {addr.phone}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="space-y-4">
              {!user && (
                <Input
                  type="email"
                  label="Email Address"
                  placeholder="name@example.com"
                  autoComplete="email"
                  isValid={Boolean(email.trim() && isEmailValid)}
                  error={
                    email.trim().length > 3 && !isEmailValid
                      ? 'Enter a valid email address, like name@domain.com'
                      : undefined
                  }
                  hint="For order updates and 6-digit Email OTP access to view your orders anytime."
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              )}
              <Input 
                label="Full Name" 
                placeholder="Recipient's full name" 
                autoComplete="name"
                isValid={address.name.trim().length >= 2}
                required 
                value={address.name} 
                onChange={(e) => setAddress({ ...address, name: e.target.value })} 
              />
              <Input 
                type="tel"
                inputMode="tel"
                label="Phone Number" 
                placeholder="10-digit mobile number" 
                autoComplete="tel"
                isValid={isPhoneValid}
                error={
                  address.phone.trim().length >= 6 && !isPhoneValid
                    ? 'Enter a 10-digit Indian mobile number (e.g. 9876543210)'
                    : undefined
                }
                hint="Required for courier delivery coordination"
                required 
                value={address.phone} 
                onChange={(e) => setAddress({ ...address, phone: e.target.value })} 
              />
              <Input 
                label="Street Address / House No." 
                placeholder="House, Flat or Apartment No., Street Name" 
                autoComplete="street-address"
                required 
                value={address.line1} 
                onChange={(e) => setAddress({ ...address, line1: e.target.value })} 
              />
              <Input 
                label="Landmark / Area (Optional)" 
                placeholder="Near prominent landmark, Colony or Sector" 
                value={address.line2} 
                onChange={(e) => setAddress({ ...address, line2: e.target.value })} 
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input 
                  label="City / Town" 
                  placeholder="City" 
                  autoComplete="address-level2"
                  required 
                  value={address.city} 
                  onChange={(e) => setAddress({ ...address, city: e.target.value })} 
                />
                <Input 
                  label="State / Province" 
                  placeholder="State" 
                  autoComplete="address-level1"
                  required 
                  value={address.state} 
                  onChange={(e) => setAddress({ ...address, state: e.target.value })} 
                />
              </div>
              <Input 
                type="text"
                inputMode="numeric"
                maxLength={6}
                label="PIN Code" 
                placeholder="6-digit postal code (e.g. 190001)" 
                autoComplete="postal-code"
                isValid={isPincodeValid}
                error={
                  address.pincode.length > 0 && address.pincode.length < 6
                    ? 'Enter all 6 digits of your delivery PIN code'
                    : undefined
                }
                required 
                value={address.pincode} 
                onChange={(e) => setAddress({ ...address, pincode: e.target.value.replace(/\D/g, '').slice(0, 6) })} 
              />
              <p className="text-[11px] text-text-secondary flex items-center gap-1.5 pt-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-brand-700 shrink-0" />
                <span>Your delivery address is saved automatically for faster checkout next time.</span>
              </p>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 bg-surface border border-border p-6 sm:p-7 rounded-xl shadow-xs sticky top-24">
          <h2 className="text-lg font-bold text-text mb-4 pb-3 border-b border-border">Order Review</h2>
          
          <div className="space-y-3.5 mb-6 max-h-72 overflow-y-auto pr-1">
            {items.map((item) => (
              <div key={item.variantId} className="flex items-center gap-3">
                <div className="w-12 h-12 bg-surface-secondary rounded-lg flex-shrink-0 relative overflow-hidden border border-border">
                  {item.image ? (
                    <Image src={item.image} alt={item.title} fill className="object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-text-muted text-[10px]">No Img</div>
                  )}
                </div>
                <div className="flex-grow min-w-0">
                  <p className="text-sm font-medium text-text truncate">{item.title}</p>
                  <p className="text-xs text-text-secondary">{item.variant} &times; {item.quantity}</p>
                </div>
                <span className="text-sm font-semibold text-text whitespace-nowrap">
                  {formatPrice(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          {/* Payment Method Selector */}
          <div className="mt-5 pt-4 border-t border-border space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
              Select Payment Method
            </h3>
            <div className="grid grid-cols-1 gap-2.5">
              {paymentOptions.enableCod && (
                <button
                  type="button"
                  onClick={() => {
                    setPaymentMethod('cod');
                    setError('');
                  }}
                  aria-pressed={paymentMethod === 'cod'}
                  className={`text-left rounded-xl border p-3.5 transition-all flex items-start justify-between gap-3 min-h-[56px] ${
                    paymentMethod === 'cod'
                      ? 'border-brand-700 bg-brand-50/70 ring-1 ring-brand-700/40'
                      : 'border-border bg-surface hover:border-border-strong'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <span
                      className={`w-5 h-5 mt-0.5 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                        paymentMethod === 'cod'
                          ? 'border-brand-700 bg-brand-700 text-white'
                          : 'border-border-strong bg-surface'
                      }`}
                      aria-hidden="true"
                    >
                      {paymentMethod === 'cod' && <Check className="w-3 h-3" strokeWidth={2.5} />}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-text">Cash on Delivery (COD)</p>
                      <p className="text-xs text-text-secondary">
                        Pay cash or UPI on doorstep delivery (+{formatPrice(COD_FEE_PAISE)} COD fee)
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-brand-700 shrink-0 tabular-nums">
                    +{formatPrice(COD_FEE_PAISE)}
                  </span>
                </button>
              )}

              {paymentOptions.enableRazorpay && (
                <button
                  type="button"
                  onClick={() => {
                    setPaymentMethod('razorpay');
                    setError('');
                  }}
                  aria-pressed={paymentMethod === 'razorpay'}
                  className={`text-left rounded-xl border p-3.5 transition-all flex items-start justify-between gap-3 min-h-[56px] ${
                    paymentMethod === 'razorpay'
                      ? 'border-brand-700 bg-brand-50/70 ring-1 ring-brand-700/40'
                      : 'border-border bg-surface hover:border-border-strong'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <span
                      className={`w-5 h-5 mt-0.5 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                        paymentMethod === 'razorpay'
                          ? 'border-brand-700 bg-brand-700 text-white'
                          : 'border-border-strong bg-surface'
                      }`}
                      aria-hidden="true"
                    >
                      {paymentMethod === 'razorpay' && <Check className="w-3 h-3" strokeWidth={2.5} />}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-text">Pay Online (UPI / Cards / NetBanking)</p>
                      <p className="text-xs text-text-secondary">Powered by Razorpay &middot; Instant GST invoice</p>
                    </div>
                  </div>
                  <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded shrink-0 whitespace-nowrap">
                    No Fee
                  </span>
                </button>
              )}
            </div>
          </div>

          {/* Promo / Coupon Code (Essential for Direct "Buy Now" Flow) */}
          <div className="border-t border-border mt-4 pt-4">
            <label
              htmlFor="checkout-coupon-input"
              className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-text-secondary mb-2"
            >
              <span className="inline-flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-brand-700" strokeWidth={1.75} />
                Promo Code
              </span>
              {!couponCode && (
                <span className="normal-case font-medium text-text-tertiary">
                  Try <span className="code-token font-semibold text-brand-700">KASHMIR30</span>
                </span>
              )}
            </label>

            {couponCode && discount > 0 ? (
              <div className="flex items-center justify-between gap-2 rounded-lg bg-brand-50 border border-brand-200 px-3 py-2 text-xs">
                <div className="flex items-center gap-2 text-brand-800 font-medium">
                  <CheckCircle2 className="w-4 h-4 text-brand-700 shrink-0" />
                  <span>
                    <strong className="code-token">{couponCode}</strong> applied (&minus;{formatPrice(discount)})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleRemoveCoupon}
                  className="inline-flex items-center gap-1 text-text-secondary hover:text-crimson-600 font-medium transition-colors"
                  aria-label="Remove promo code"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Remove</span>
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <Input
                  id="checkout-coupon-input"
                  placeholder="Enter KASHMIR30"
                  value={couponInput}
                  onChange={(e) => {
                    setCouponInput(e.target.value.toUpperCase());
                    if (couponError) setCouponError('');
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleApplyCoupon();
                    }
                  }}
                  disabled={applyingCoupon || isProcessing}
                  className="text-xs code-token uppercase"
                />
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={handleApplyCoupon}
                  isLoading={applyingCoupon}
                  loadingLabel="Applying..."
                  disabled={isProcessing}
                  className="whitespace-nowrap min-h-[44px] px-4 shrink-0"
                >
                  Apply
                </Button>
              </div>
            )}

            {couponError && (
              <p className="text-crimson-600 text-xs mt-1.5" role="alert">
                {couponError}
              </p>
            )}
          </div>

          <div className="border-t border-border mt-4 pt-4 space-y-2.5 text-sm tabular-nums">
            <div className="flex justify-between text-text-secondary">
              <span>Subtotal</span>
              <span className="font-semibold text-text">{formatPrice(subtotal)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between items-center text-brand-800 bg-brand-50 px-2.5 py-1.5 rounded text-xs border border-brand-200">
                <span>Discount applied (<span className="code-token font-semibold">{couponCode}</span>)</span>
                <span className="font-bold">-{formatPrice(discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-text-secondary">
              <span>Shipping</span>
              <span className={shipping === 0 ? 'text-brand-700 font-semibold' : 'font-semibold text-text'}>
                {shipping === 0 ? 'Free Express' : formatPrice(shipping)}
              </span>
            </div>
            {codFee > 0 && (
              <div className="flex justify-between text-text-secondary">
                <span>COD Handling Fee</span>
                <span className="font-semibold text-text">{formatPrice(codFee)}</span>
              </div>
            )}
            <div className="flex justify-between items-baseline font-bold text-lg pt-3 border-t border-border mt-3 text-text">
              <span>{paymentMethod === 'cod' ? 'Payable on Delivery' : 'Total Amount'}</span>
              <span className="text-xl text-brand-700">{formatPrice(total)}</span>
            </div>
            <p className="text-[11px] text-text-muted text-right">All inclusive of taxes</p>
          </div>

          {error && (
            <div className="mt-4 p-3.5 rounded-lg bg-danger-50 border border-danger-200 text-danger-800 text-xs space-y-2">
              <div className="flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-danger-600 flex-shrink-0 mt-0.5" />
                <span className="leading-relaxed">{error}</span>
              </div>
              {paymentMethod === 'razorpay' && paymentOptions.enableCod && (
                <button
                  type="button"
                  onClick={() => {
                    setPaymentMethod('cod');
                    setError('');
                  }}
                  className="text-xs font-semibold text-brand-700 underline underline-offset-2"
                >
                  Switch to Cash on Delivery (+{formatPrice(COD_FEE_PAISE)}) instead &rarr;
                </button>
              )}
            </div>
          )}

          <div className="sticky bottom-2 z-30 bg-surface/95 backdrop-blur-sm pt-2 sm:static sm:bg-transparent sm:backdrop-blur-none sm:pt-0">
            <Button
              size="lg"
              magnetic
              isLoading={isProcessing}
              loadingLabel={paymentMethod === 'cod' ? 'Confirming COD Order...' : 'Opening Secure Payment...'}
              className="w-full mt-4 sm:mt-6"
              onClick={handlePayment}
              disabled={!isShippingComplete}
            >
              {paymentMethod === 'cod' ? <Banknote className="w-4 h-4 shrink-0" /> : <Lock className="w-4 h-4 shrink-0" />}
              <span>
                {paymentMethod === 'cod'
                  ? `Place COD Order (${formatPrice(total)})`
                  : `Pay ${formatPrice(total)}`}
              </span>
            </Button>

            {missingFields.length > 0 && (
              <p className="text-[11px] text-text-secondary text-center mt-2">
                To continue, complete: <strong className="text-text font-medium">{missingFields.slice(0, 3).join(', ')}{missingFields.length > 3 ? ` +${missingFields.length - 3} more` : ''}</strong>.
              </p>
            )}
          </div>

          <div className="mt-6 pt-5 border-t border-border space-y-2.5">
            <div className="flex items-center gap-2 text-xs text-text-secondary">
              <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <span>Verified secure checkout &amp; doorstep COD available pan-India</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-text-secondary">
              <CheckCircle2 className="w-4 h-4 text-brand-700 flex-shrink-0" />
              <span>Supports Cash on Delivery (+{formatPrice(COD_FEE_PAISE)}), UPI, Cards &amp; NetBanking</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
