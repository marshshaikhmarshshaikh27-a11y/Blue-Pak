import { useEffect, useState } from 'react';
import {
  ShieldCheck,
  Truck,
  CreditCard,
  Banknote,
  CheckCircle2,
  ArrowLeft,
  Lock,
  Sparkles,
  PackageSearch,
  Copy,
  Check,
  MapPin,
  Smartphone,
  Building2,
} from 'lucide-react';
import { apiFetchJson } from '../lib/api';

const CITIES = [
  'Hyderabad',
  'Karachi',
  'Lahore',
  'Islamabad',
  'Rawalpindi',
  'Faisalabad',
  'Multan',
  'Sukkur',
  'Peshawar',
  'Quetta',
  'Other',
];

export default function CheckoutPage({
  items = [],
  settings = {},
  onBackToShop,
  onClearCart,
  onOrderPlaced,
  onTrackOrder,
}) {
  const [cityChoice, setCityChoice] = useState('Hyderabad');
  const [customCity, setCustomCity] = useState('');
  const [paymentMode, setPaymentMode] = useState('COD'); // 'COD' | 'Easypaisa' | 'JazzCash' | 'Bank Transfer'
  const [copied, setCopied] = useState(false);
  const [form, setForm] = useState({
    customer_name: '',
    customer_email: '',
    customer_phone: '',
    shipping_address: '',
    payment_reference: '',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [orderResult, setOrderResult] = useState(null);

  const effectiveCity = cityChoice === 'Other' ? customCity.trim() : cityChoice;
  const isHyderabad = effectiveCity.toLowerCase() === 'hyderabad';

  // If city changes away from Hyderabad and COD was selected, switch automatically to Easypaisa
  useEffect(() => {
    if (!isHyderabad && paymentMode === 'COD') {
      setPaymentMode('Easypaisa');
    }
  }, [isHyderabad, paymentMode]);

  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const deliveryFee = isHyderabad
    ? Number(settings.delivery_fee_hyderabad ?? 0)
    : Number(settings.delivery_fee_other ?? 250);
  const grandTotal = subtotal + deliveryFee;

  const isOnlinePay = paymentMode !== 'COD';

  const activeAccountText =
    paymentMode === 'Easypaisa'
      ? settings.easypaisa_number || '0333-2820530 (Blue-Pak Official)'
      : paymentMode === 'JazzCash'
        ? settings.jazzcash_number || '0333-2820530 (H.R Foods)'
        : settings.bank_title || 'H.R Foods / Blue-Pak Dairy — Meezan Bank (PK42 MEZN 0002 8101 0458 2911)';

  const copyAccount = () => {
    navigator.clipboard?.writeText(activeAccountText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!effectiveCity) {
      setError('Please enter your delivery city.');
      return;
    }
    if (!isHyderabad && paymentMode === 'COD') {
      setError('Cash on Delivery is available only in Hyderabad. Please pick Easypaisa, JazzCash, or Bank Transfer.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const data = await apiFetchJson('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          city: effectiveCity,
          payment_method: isOnlinePay ? 'Online Payment' : 'Cash on Delivery',
          payment_channel: isOnlinePay ? paymentMode : 'Doorstep COD',
          items: items.map((i) => ({
            product_id: i.product.id,
            weight: i.product.weight,
            quantity: i.quantity,
          })),
        }),
      });
      setOrderResult(data.order);
      onClearCart();
      if (onOrderPlaced) onOrderPlaced();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (orderResult) {
    return (
      <section className="mx-auto max-w-3xl px-4 pt-32 pb-20 sm:px-6">
        <div className="rounded-[2.25rem] border border-[#8B5A2B]/25 bg-gradient-to-b from-[#FFFDF9] to-[#F6EFE2] p-8 text-center shadow-2xl sm:p-12">
          <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 shadow-inner">
            <CheckCircle2 className="h-11 w-11" />
          </div>
          <span className="font-mono-tech text-xs font-bold tracking-widest text-[#1D4ED8] uppercase">
            Order Confirmed • Chilled Dispatch
          </span>
          <h1 className="mt-2 text-3xl font-bold text-[#2B1D14] sm:text-4xl">
            Thank You, {orderResult.customer_name}!
          </h1>
          <p className="mt-2 text-sm text-[#5C4033]">
            Your Blue-Pak order has been logged for {orderResult.city} ({orderResult.payment_method}).
          </p>

          <div className="mt-8 grid gap-4 rounded-2xl border border-[#8B5A2B]/20 bg-white p-6 text-left shadow-sm sm:grid-cols-3">
            <div>
              <div className="text-[11px] font-bold text-[#7A6252] uppercase">Order Number</div>
              <div className="font-mono-tech mt-1 text-lg font-extrabold text-[#1D4ED8]">
                {orderResult.order_number}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-bold text-[#7A6252] uppercase">Payment Method</div>
              <div className="mt-1 text-sm font-bold text-[#2B1D14]">{orderResult.payment_method}</div>
              {orderResult.payment_channel && (
                <div className="text-xs text-[#7A4B2A]">{orderResult.payment_channel}</div>
              )}
            </div>
            <div>
              <div className="text-[11px] font-bold text-[#7A6252] uppercase">Total Amount</div>
              <div className="mt-1 text-lg font-extrabold text-[#8B5A2B]">
                Rs. {orderResult.total_amount}
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => onTrackOrder(orderResult.order_number)}
              className="shimmer-btn inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#1E40AF] to-[#8B5A2B] px-7 py-3.5 text-xs font-bold tracking-wider text-white uppercase shadow-lg"
            >
              <PackageSearch className="h-4 w-4" /> Track This Order
            </button>
            <button
              type="button"
              onClick={onBackToShop}
              className="rounded-full border border-[#8B5A2B]/25 bg-white px-7 py-3.5 text-xs font-bold tracking-wider text-[#2B1D14] uppercase hover:bg-[#F5EFE2]"
            >
              Back to Storefront
            </button>
          </div>
        </div>
      </section>
    );
  }

  const paymentOptions = [
    {
      id: 'COD',
      title: 'Cash on Delivery',
      sub: isHyderabad ? 'Free in Hyderabad' : 'Hyderabad Only',
      icon: Banknote,
      disabled: !isHyderabad,
      badge: 'HYDERABAD',
      accent: 'emerald',
    },
    {
      id: 'Easypaisa',
      title: 'Easypaisa',
      sub: 'Mobile Wallet Transfer',
      icon: Smartphone,
      disabled: false,
      badge: 'INSTANT',
      accent: 'emerald',
    },
    {
      id: 'JazzCash',
      title: 'JazzCash',
      sub: 'Mobile Account Transfer',
      icon: CreditCard,
      disabled: false,
      badge: 'INSTANT',
      accent: 'amber',
    },
    {
      id: 'Bank Transfer',
      title: 'Bank Transfer',
      sub: 'Meezan Bank / IBAN',
      icon: Building2,
      disabled: false,
      badge: 'IBFT',
      accent: 'blue',
    },
  ];

  return (
    <section className="mx-auto max-w-7xl px-4 pt-28 pb-20 sm:px-6 lg:px-8">
      {/* Luxury Checkout Header */}
      <div className="mb-8 rounded-[2rem] border border-[#8B5A2B]/20 bg-gradient-to-r from-[#FFFDF9] via-[#EFF5FD] to-[#F7ECE0] p-6 shadow-md sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <button
              type="button"
              onClick={onBackToShop}
              className="mb-2 inline-flex items-center gap-1.5 text-xs font-bold text-[#1D4ED8] hover:text-[#8B5A2B]"
            >
              <ArrowLeft className="h-4 w-4" /> Continue Shopping
            </button>
            <h1 className="text-3xl font-bold text-[#2B1D14] sm:text-4xl">
              Blue-Pak Chilled Express Checkout
            </h1>
            <p className="mt-1 text-sm text-[#5C4033]">
              Cash on Delivery in Hyderabad • Easypaisa, JazzCash &amp; Bank Transfer nationwide
            </p>
          </div>

          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-300 bg-white px-4 py-2 text-xs font-bold text-emerald-700 shadow-sm">
            <Lock className="h-3.5 w-3.5" /> 256-Bit Secured Checkout
          </div>
        </div>

        <div className="mt-6 grid grid-cols-3 gap-3 border-t border-[#8B5A2B]/12 pt-5 text-xs font-bold">
          <div className="flex items-center gap-2 text-[#1D4ED8]">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#1D4ED8] text-white">1</span>
            <span>Delivery Address</span>
          </div>
          <div className="flex items-center gap-2 text-[#8B5A2B]">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#8B5A2B] text-white">2</span>
            <span>Payment Option</span>
          </div>
          <div className="flex items-center gap-2 text-[#2B1D14]">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#2B1D14] text-white">3</span>
            <span>Confirm &amp; Track</span>
          </div>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="rounded-3xl border border-[#8B5A2B]/20 bg-white/90 p-14 text-center shadow-lg">
          <p className="text-lg font-bold text-[#2B1D14]">Your dairy basket is currently empty.</p>
          <button
            type="button"
            onClick={onBackToShop}
            className="mt-5 rounded-full bg-gradient-to-r from-[#1E40AF] to-[#8B5A2B] px-7 py-3 text-xs font-bold text-white"
          >
            Browse Butters &amp; Creams
          </button>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left Form */}
          <form onSubmit={handleSubmit} className="space-y-6 lg:col-span-7">
            {error && (
              <div className="rounded-2xl border border-rose-300 bg-rose-50 p-4 text-xs font-semibold text-rose-700">
                {error}
              </div>
            )}

            {/* Quick City Mode Visual Cards */}
            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => {
                  setCityChoice('Hyderabad');
                  setPaymentMode('COD');
                }}
                className={`rounded-2xl border p-4 text-left transition ${
                  isHyderabad
                    ? 'border-emerald-500 bg-gradient-to-br from-emerald-50 to-[#FFFDF8] shadow-md'
                    : 'border-[#8B5A2B]/20 bg-white/80 opacity-80 hover:opacity-100'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#2B1D14]">
                    <MapPin className="h-4 w-4 text-emerald-600" /> Hyderabad
                  </span>
                  <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 text-[10px] font-bold text-white">
                    COD AVAILABLE
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-[#5C4033]">
                  Free Express Chilled Delivery • COD or Online Payment
                </p>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (cityChoice === 'Hyderabad') setCityChoice('Karachi');
                }}
                className={`rounded-2xl border p-4 text-left transition ${
                  !isHyderabad
                    ? 'border-[#1D4ED8] bg-gradient-to-br from-[#EFF6FF] to-[#FFFDF8] shadow-md'
                    : 'border-[#8B5A2B]/20 bg-white/80 opacity-80 hover:opacity-100'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#2B1D14]">
                    <Truck className="h-4 w-4 text-[#1D4ED8]" /> Other Cities
                  </span>
                  <span className="rounded-full bg-[#1D4ED8] px-2.5 py-0.5 text-[10px] font-bold text-white">
                    ONLINE PAY
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-[#5C4033]">
                  Easypaisa, JazzCash &amp; Bank Transfer • Rs. {settings.delivery_fee_other ?? 250} Delivery
                </p>
              </button>
            </div>

            {/* Step 1: Delivery Details */}
            <div className="rounded-3xl border border-[#8B5A2B]/20 bg-white/95 p-6 shadow-sm sm:p-8">
              <h2 className="mb-5 text-xl font-bold text-[#2B1D14]">Customer &amp; Delivery Details</h2>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#5C4033]">Full Name *</label>
                  <input
                    required
                    value={form.customer_name}
                    onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
                    placeholder="e.g. Ayesha Khan"
                    className="w-full rounded-xl border border-[#8B5A2B]/20 bg-[#FBF8F1] px-4 py-3 text-sm text-[#2B1D14] outline-none focus:border-[#1D4ED8]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#5C4033]">Phone / WhatsApp *</label>
                  <input
                    required
                    value={form.customer_phone}
                    onChange={(e) => setForm({ ...form, customer_phone: e.target.value })}
                    placeholder="03XX-XXXXXXX"
                    className="w-full rounded-xl border border-[#8B5A2B]/20 bg-[#FBF8F1] px-4 py-3 text-sm text-[#2B1D14] outline-none focus:border-[#1D4ED8]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#5C4033]">Email Address *</label>
                  <input
                    required
                    type="email"
                    value={form.customer_email}
                    onChange={(e) => setForm({ ...form, customer_email: e.target.value })}
                    placeholder="you@domain.com"
                    className="w-full rounded-xl border border-[#8B5A2B]/20 bg-[#FBF8F1] px-4 py-3 text-sm text-[#2B1D14] outline-none focus:border-[#1D4ED8]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#5C4033]">Delivery City *</label>
                  <select
                    value={cityChoice}
                    onChange={(e) => setCityChoice(e.target.value)}
                    className="w-full rounded-xl border border-[#8B5A2B]/20 bg-[#FBF8F1] px-4 py-3 text-sm font-semibold text-[#2B1D14] outline-none focus:border-[#1D4ED8]"
                  >
                    {CITIES.map((c) => (
                      <option key={c} value={c}>
                        {c === 'Hyderabad' ? 'Hyderabad (Cash on Delivery Available)' : c}
                      </option>
                    ))}
                  </select>
                </div>

                {cityChoice === 'Other' && (
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-bold text-[#5C4033]">Enter City Name *</label>
                    <input
                      required
                      value={customCity}
                      onChange={(e) => setCustomCity(e.target.value)}
                      placeholder="e.g. Jamshoro, Sialkot, Gujranwala..."
                      className="w-full rounded-xl border border-[#8B5A2B]/20 bg-[#FBF8F1] px-4 py-3 text-sm text-[#2B1D14] outline-none focus:border-[#1D4ED8]"
                    />
                  </div>
                )}

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-bold text-[#5C4033]">Complete Street Address *</label>
                  <textarea
                    required
                    rows={2}
                    value={form.shipping_address}
                    onChange={(e) => setForm({ ...form, shipping_address: e.target.value })}
                    placeholder="House / Flat #, Street, Area / Sector"
                    className="w-full rounded-xl border border-[#8B5A2B]/20 bg-[#FBF8F1] px-4 py-3 text-sm text-[#2B1D14] outline-none focus:border-[#1D4ED8]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-bold text-[#5C4033]">Delivery Instructions</label>
                  <input
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    placeholder="Optional morning/evening chilled delivery note"
                    className="w-full rounded-xl border border-[#8B5A2B]/20 bg-[#FBF8F1] px-4 py-3 text-sm text-[#2B1D14] outline-none focus:border-[#1D4ED8]"
                  />
                </div>
              </div>
            </div>

            {/* Step 2: Payment Options (Always displays Cash on Delivery, Easypaisa, JazzCash & Bank Transfer) */}
            <div className="rounded-3xl border border-[#8B5A2B]/20 bg-white/95 p-6 shadow-sm sm:p-8">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-xl font-bold text-[#2B1D14]">Select Payment Method</h2>
                  <p className="text-xs text-[#6B4423]">
                    Choose Cash on Delivery (Hyderabad), Easypaisa, JazzCash, or Bank Transfer
                  </p>
                </div>
                <span className="rounded-full bg-[#E7F0FB] px-3 py-1 text-[11px] font-bold text-[#1D4ED8]">
                  {effectiveCity || 'Select City'}
                </span>
              </div>

              {/* 4 Interactive Payment Option Cards */}
              <div className="grid gap-3 sm:grid-cols-2">
                {paymentOptions.map((opt) => {
                  const Icon = opt.icon;
                  const active = paymentMode === opt.id;
                  return (
                    <button
                      type="button"
                      key={opt.id}
                      disabled={opt.disabled}
                      onClick={() => setPaymentMode(opt.id)}
                      className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition ${
                        opt.disabled
                          ? 'cursor-not-allowed border-slate-200 bg-slate-50 opacity-50'
                          : active
                            ? 'border-[#1D4ED8] bg-gradient-to-br from-[#EFF6FF] to-[#FFFDF8] shadow-md ring-2 ring-[#1D4ED8]/20'
                            : 'border-[#8B5A2B]/20 bg-[#FBF8F1] hover:border-[#1D4ED8]'
                      }`}
                    >
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                          active
                            ? 'bg-gradient-to-br from-[#1E40AF] to-[#8B5A2B] text-white'
                            : 'bg-white text-[#5C4033] shadow-sm'
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-extrabold text-[#2B1D14]">{opt.title}</span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${
                              active
                                ? 'bg-[#1D4ED8] text-white'
                                : 'bg-[#8B5A2B]/12 text-[#6B4423]'
                            }`}
                          >
                            {opt.badge}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-[#5C4033]">{opt.sub}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Details Box Based on Selection */}
              {!isOnlinePay ? (
                <div className="mt-4 rounded-2xl border border-emerald-400/40 bg-emerald-50/70 p-4 text-xs text-[#2B1D14]">
                  <span className="font-bold text-emerald-800">Doorstep Cash on Delivery Selected:</span>{' '}
                  Pay Rs. {grandTotal} in cash to our chilled delivery rider in Hyderabad.
                </div>
              ) : (
                <div className="mt-5 space-y-4 rounded-2xl border border-[#1D4ED8]/20 bg-gradient-to-br from-[#EFF6FF]/80 to-[#FBF8F1] p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="text-[11px] font-bold tracking-wider text-[#6B4423] uppercase">
                        Official Blue-Pak {paymentMode} Account
                      </div>
                      <p className="mt-1 text-sm font-extrabold text-[#1E3A8A]">{activeAccountText}</p>
                    </div>
                    <button
                      type="button"
                      onClick={copyAccount}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#1D4ED8]/25 bg-white px-3.5 py-2 text-xs font-bold text-[#1D4ED8] shadow-sm hover:bg-[#1D4ED8] hover:text-white"
                    >
                      {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      <span>{copied ? 'Copied!' : 'Copy Details'}</span>
                    </button>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#5C4033]">
                      {paymentMode} Transaction ID / Reference Number *
                    </label>
                    <input
                      required={isOnlinePay}
                      value={form.payment_reference}
                      onChange={(e) => setForm({ ...form, payment_reference: e.target.value })}
                      placeholder={
                        paymentMode === 'Easypaisa'
                          ? 'e.g. EP-98431204'
                          : paymentMode === 'JazzCash'
                            ? 'e.g. JC-77412908'
                            : 'e.g. MZN-44109821'
                      }
                      className="font-mono-tech w-full rounded-xl border border-[#8B5A2B]/25 bg-white px-4 py-3 text-sm text-[#2B1D14] outline-none focus:border-[#1D4ED8]"
                    />
                  </div>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="shimmer-btn flex w-full items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-[#1E40AF] via-[#2563EB] to-[#8B5A2B] py-4 text-sm font-bold tracking-wider text-white uppercase shadow-xl transition hover:brightness-110 disabled:opacity-60"
            >
              <ShieldCheck className="h-5 w-5" />
              <span>
                {submitting
                  ? 'Confirming Your Order...'
                  : !isOnlinePay
                    ? `Confirm COD Order • Rs. ${grandTotal}`
                    : `Confirm ${paymentMode} Order • Rs. ${grandTotal}`}
              </span>
            </button>
          </form>

          {/* Right Luxury Order Summary */}
          <div className="lg:col-span-5">
            <div className="sticky top-28 overflow-hidden rounded-[2rem] border border-[#8B5A2B]/20 bg-gradient-to-b from-[#3E2723] via-[#2B1D14] to-[#1E3A8A] p-6 text-[#FFFDF8] shadow-2xl sm:p-8">
              <div className="mb-5 flex items-center justify-between border-b border-white/15 pb-4">
                <h3 className="text-xl font-bold text-white">Order Summary</h3>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-[#FDE68A]">
                  <Sparkles className="h-3.5 w-3.5" /> {items.length} items
                </span>
              </div>

              <div className="max-h-72 space-y-3 overflow-y-auto pr-1">
                {items.map(({ product, quantity }) => (
                  <div
                    key={`${product.id}-${product.weight}`}
                    className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/10 p-3 backdrop-blur-md"
                  >
                    <img
                      src={product.image_url}
                      alt={product.name}
                      className="h-14 w-14 rounded-xl object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <h4 className="truncate text-sm font-bold text-white">{product.name}</h4>
                      <p className="text-xs text-[#FDE68A]">
                        {quantity} × {product.weight}
                      </p>
                    </div>
                    <span className="text-sm font-extrabold text-white">
                      Rs. {product.price * quantity}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-6 space-y-3 border-t border-white/15 pt-5 text-sm">
                <div className="flex justify-between text-blue-100/85">
                  <span>Products Subtotal</span>
                  <span className="font-bold text-white">Rs. {subtotal}</span>
                </div>
                <div className="flex justify-between text-blue-100/85">
                  <span className="inline-flex items-center gap-1.5">
                    <Truck className="h-4 w-4 text-[#FDE68A]" /> Chilled Dispatch ({effectiveCity || 'City'})
                  </span>
                  <span className="font-bold text-emerald-300">
                    {deliveryFee === 0 ? 'FREE' : `Rs. ${deliveryFee}`}
                  </span>
                </div>
                <div className="flex justify-between text-blue-100/85">
                  <span>Payment Mode</span>
                  <span className="font-bold text-[#FDE68A]">{paymentMode}</span>
                </div>
                <div className="flex justify-between border-t border-white/15 pt-3 text-lg font-extrabold text-white">
                  <span>Total Payable</span>
                  <span className="text-[#FDE68A]">Rs. {grandTotal}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
