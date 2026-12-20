import { useEffect, useState } from 'react';
import { PackageSearch, CheckCircle2, Clock, Truck, Box, AlertCircle } from 'lucide-react';

const STEPS = ['Pending', 'Processing', 'Shipped', 'Delivered'];

export default function TrackOrderPage({ initialQuery = '' }) {
  const [query, setQuery] = useState(initialQuery);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);

  const runSearch = async (term) => {
    const clean = String(term || '').trim();
    if (!clean) return;
    setLoading(true);
    setError('');
    setSearched(true);
    try {
      const res = await fetch(`/api/orders/track?q=${encodeURIComponent(clean)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Order not found.');
      setOrders(data.orders || []);
    } catch (err) {
      setOrders([]);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialQuery) {
      setQuery(initialQuery);
      runSearch(initialQuery);
    }
  }, [initialQuery]);

  const handleSubmit = (e) => {
    e.preventDefault();
    runSearch(query);
  };

  return (
    <section className="mx-auto max-w-5xl px-4 pt-28 pb-20 sm:px-6 lg:px-8">
      <div className="text-center">
        <span className="font-mono-tech text-xs font-bold tracking-[0.25em] text-[#1D4ED8] uppercase">
          Live Cold-Chain Tracker
        </span>
        <h1 className="mt-2 text-3xl font-bold text-[#2B1D14] sm:text-5xl">
          Track Your Blue-Pak Order
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm text-[#5C4033] sm:text-base">
          Enter your Order Reference (e.g. <span className="font-mono-tech font-bold">BP-2026-1041</span>) or
          your phone number to check live preparation &amp; dispatch status.
        </p>
      </div>

      {/* Search Form */}
      <form
        onSubmit={handleSubmit}
        className="mx-auto mt-8 flex max-w-2xl flex-col gap-3 rounded-3xl border border-[#8B5A2B]/20 bg-white/90 p-3 shadow-lg sm:flex-row"
      >
        <div className="relative flex-1">
          <PackageSearch className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-[#8B5A2B]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Order ID (BP-2026-1041) or Phone (03004518920)"
            className="w-full rounded-2xl bg-[#FBF8F1] py-3.5 pr-4 pl-12 text-sm font-medium text-[#2B1D14] outline-none focus:ring-2 focus:ring-[#1D4ED8]"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="shimmer-btn rounded-2xl bg-gradient-to-r from-[#1E40AF] to-[#8B5A2B] px-7 py-3.5 text-xs font-bold tracking-wider text-white uppercase shadow-md"
        >
          {loading ? 'Tracking...' : 'Track Order'}
        </button>
      </form>

      {/* Quick Demo Order IDs */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs text-[#6B4423]">
        <span className="font-semibold">Try sample orders:</span>
        {['BP-2026-1041', 'BP-2026-1042', 'BP-2026-1043', 'BP-2026-1044'].map((code) => (
          <button
            type="button"
            key={code}
            onClick={() => {
              setQuery(code);
              runSearch(code);
            }}
            className="font-mono-tech rounded-full border border-[#8B5A2B]/20 bg-white px-3 py-1 font-semibold text-[#1D4ED8] hover:bg-[#E7F0FB]"
          >
            {code}
          </button>
        ))}
      </div>

      {/* Results */}
      <div className="mt-10 space-y-6">
        {error && searched && (
          <div className="flex items-center justify-center gap-2 rounded-2xl border border-rose-300 bg-rose-50 p-6 text-sm font-semibold text-rose-700">
            <AlertCircle className="h-5 w-5" />
            <span>{error}</span>
          </div>
        )}

        {orders.map((ord) => {
          const stepIdx = STEPS.indexOf(ord.status);
          const isCancelled = ord.status === 'Cancelled';

          return (
            <div
              key={ord.id}
              className="rounded-3xl border border-[#8B5A2B]/20 bg-white/95 p-6 shadow-xl sm:p-8"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#8B5A2B]/15 pb-5">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono-tech text-lg font-extrabold text-[#1D4ED8]">
                      {ord.order_number}
                    </span>
                    <span className="rounded-full bg-[#F5EFE2] px-3 py-0.5 text-xs font-bold text-[#6B4423]">
                      {ord.city}
                    </span>
                    <span className="rounded-full bg-[#E7F0FB] px-3 py-0.5 text-xs font-bold text-[#1E3A8A]">
                      {ord.payment_method}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-bold text-[#2B1D14]">Customer: {ord.customer_name}</p>
                </div>

                <div className="text-right">
                  <div className="text-xs font-semibold text-[#7A6252]">Total Amount</div>
                  <div className="text-xl font-extrabold text-[#8B5A2B]">Rs. {ord.total_amount}</div>
                </div>
              </div>

              {/* Timeline */}
              {isCancelled ? (
                <div className="my-6 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-center text-sm font-bold text-rose-700">
                  This order was cancelled. Contact WhatsApp 0333-2820530 for assistance.
                </div>
              ) : (
                <div className="my-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
                  {STEPS.map((st, idx) => {
                    const reached = idx <= stepIdx;
                    const Icon =
                      idx === 0 ? Clock : idx === 1 ? Box : idx === 2 ? Truck : CheckCircle2;
                    return (
                      <div
                        key={st}
                        className={`flex flex-col items-center rounded-2xl border p-4 text-center transition ${
                          reached
                            ? 'border-[#1D4ED8]/35 bg-gradient-to-b from-[#EFF6FF] to-[#FFFDF8] shadow-sm'
                            : 'border-[#8B5A2B]/10 bg-[#FBF8F1]/60 opacity-55'
                        }`}
                      >
                        <div
                          className={`mb-2 flex h-10 w-10 items-center justify-center rounded-full ${
                            reached
                              ? 'bg-gradient-to-r from-[#1E40AF] to-[#8B5A2B] text-white'
                              : 'bg-slate-200 text-slate-500'
                          }`}
                        >
                          <Icon className="h-5 w-5" />
                        </div>
                        <span className="text-xs font-bold text-[#2B1D14]">{st}</span>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Items */}
              {ord.items && ord.items.length > 0 && (
                <div>
                  <h4 className="mb-2 text-xs font-bold tracking-wider text-[#6B4423] uppercase">
                    Order Items
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {ord.items.map((it, i) => (
                      <span
                        key={i}
                        className="rounded-xl border border-[#8B5A2B]/15 bg-[#FBF8F1] px-3.5 py-2 text-xs font-semibold text-[#2B1D14]"
                      >
                        {it.quantity}× {it.product_name} ({it.weight}) — Rs. {it.unit_price}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
