import { useState } from 'react';
import { Award, Snowflake, Droplets, ChefHat, Send, CheckCircle2 } from 'lucide-react';
import { apiFetchJson } from '../lib/api';

export function CraftsmanshipSection() {
  const pillars = [
    {
      icon: Droplets,
      title: '100% Farm-Pure Milk',
      desc: 'Sourced daily from chilled pasture herds with zero vegetable oil fillers, starches, or synthetic preservatives.',
    },
    {
      icon: Snowflake,
      title: '4°C Cold-Chain Purity',
      desc: 'From cream separation to churning and insulated delivery, every batch stays locked in peak freshness.',
    },
    {
      icon: ChefHat,
      title: 'Patisserie & Chef Grade',
      desc: 'Formulated for high-peak 35% whipping stability, flaky laminated pastry, and velvety pure cream pours.',
    },
    {
      icon: Award,
      title: 'Small-Batch Slow Churn',
      desc: 'Precision slow churning preserves natural beta-carotene gold, sweet cream aroma, and silky mouthfeel.',
    },
  ];

  return (
    <section
      id="craftsmanship"
      className="relative bg-gradient-to-b from-[#F5EFE2]/70 via-[#EEF4FC]/80 to-[#FBF8F1] py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="font-mono-tech text-xs font-bold tracking-[0.25em] text-[#8B5A2B] uppercase">
            The Blue-Pak Standard
          </span>
          <h2 className="mt-3 text-3xl font-bold text-[#2B1D14] sm:text-4xl">
            Crafted Like Fine Patisserie, Churned for Everyday Luxury
          </h2>
          <p className="mt-4 text-base text-[#5C4033]/85">
            Every foil block of butter and every carton of Blue-Pak cream undergoes strict dairy lab
            verification before reaching your kitchen.
          </p>
        </div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {pillars.map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="group rounded-3xl border border-[#8B5A2B]/15 bg-gradient-to-b from-[#FFFDF9] to-[#F7F1E5] p-6 shadow-[0_14px_38px_rgba(62,39,35,0.06)] transition duration-300 hover:-translate-y-1.5 hover:border-[#1D4ED8]/40"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#E7F0FB] to-[#F6E5CB] text-[#1D4ED8] transition group-hover:scale-110 group-hover:from-[#1D4ED8] group-hover:to-[#8B5A2B] group-hover:text-white">
                <Icon className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-[#2B1D14]">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#5C4033]/85">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function WholesaleContactSection() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    business_name: '',
    message: '',
  });
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await apiFetchJson('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      setSent(true);
      setForm({ name: '', email: '', phone: '', business_name: '', message: '' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="wholesale" className="relative py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 rounded-[2.25rem] border border-[#8B5A2B]/20 bg-gradient-to-br from-[#FFFDF8] via-[#ECF3FC] to-[#F5E8D3] p-8 shadow-[0_24px_70px_rgba(62,39,35,0.1)] sm:p-12 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <span className="font-mono-tech text-xs font-bold tracking-[0.2em] text-[#1D4ED8] uppercase">
              Hotels • Bakeries • Cafés
            </span>
            <h2 className="text-3xl font-bold text-[#2B1D14] sm:text-4xl">
              Partner with Blue-Pak Wholesale
            </h2>
            <p className="text-sm leading-relaxed text-[#5C4033] sm:text-base">
              Supplying artisan bakeries, dessert bars, shake lounges, and gourmet kitchens with
              bulk Salted Butter, Unsalted Chef Blocks, White Butter, Whipping Cream &amp; Blue-Pak Cream.
            </p>
            <div className="space-y-2 pt-2 text-sm font-medium text-[#6B4423]">
              <p>• Dedicated chilled van logistics</p>
              <p>• Custom HoReCa bulk pricing tiers</p>
              <p>• Direct bakery sample kits available</p>
            </div>
          </div>

          <div className="lg:col-span-7">
            {sent ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-emerald-300 bg-emerald-50 p-10 text-center">
                <CheckCircle2 className="mb-3 h-12 w-12 text-emerald-600" />
                <h3 className="text-xl font-bold text-[#2B1D14]">Inquiry Received!</h3>
                <p className="mt-1 text-sm text-[#5C4033]">
                  Our Blue-Pak distribution team will contact you shortly.
                </p>
                <button
                  onClick={() => setSent(false)}
                  className="mt-5 rounded-full border border-[#8B5A2B]/30 bg-white px-5 py-2 text-xs font-bold text-[#3E2723] hover:bg-[#1D4ED8] hover:text-white"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Your Name *"
                  className="rounded-xl border border-[#8B5A2B]/20 bg-white/90 px-4 py-3 text-sm text-[#2B1D14] outline-none focus:border-[#1D4ED8]"
                />
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="Email Address *"
                  className="rounded-xl border border-[#8B5A2B]/20 bg-white/90 px-4 py-3 text-sm text-[#2B1D14] outline-none focus:border-[#1D4ED8]"
                />
                <input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="Phone Number"
                  className="rounded-xl border border-[#8B5A2B]/20 bg-white/90 px-4 py-3 text-sm text-[#2B1D14] outline-none focus:border-[#1D4ED8]"
                />
                <input
                  value={form.business_name}
                  onChange={(e) => setForm({ ...form, business_name: e.target.value })}
                  placeholder="Bakery / Café / Store Name"
                  className="rounded-xl border border-[#8B5A2B]/20 bg-white/90 px-4 py-3 text-sm text-[#2B1D14] outline-none focus:border-[#1D4ED8]"
                />
                <textarea
                  required
                  rows={3}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Tell us which Blue-Pak products & quantities you need... *"
                  className="rounded-xl border border-[#8B5A2B]/20 bg-white/90 px-4 py-3 text-sm text-[#2B1D14] outline-none focus:border-[#1D4ED8] sm:col-span-2"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="shimmer-btn inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#1E40AF] via-[#2563EB] to-[#8B5A2B] px-6 py-3.5 text-sm font-bold text-white shadow-md sm:col-span-2"
                >
                  <Send className="h-4 w-4" />
                  <span>{loading ? 'Sending...' : 'Request Wholesale Quote'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
