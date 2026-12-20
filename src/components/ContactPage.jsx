import { useState } from 'react';
import { Phone, Mail, MapPin, MessageCircle, Send, CheckCircle2, Clock } from 'lucide-react';
import { apiFetchJson } from '../lib/api';

export default function ContactPage({ settings = {} }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    business_name: '',
    message: '',
  });
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const whatsapp = settings.whatsapp_number || '03332820530';
  const digits = whatsapp.replace(/\D/g, '');
  const intl = digits.startsWith('0') ? `92${digits.slice(1)}` : digits;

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
    <section className="mx-auto max-w-7xl px-4 pt-28 pb-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <span className="font-mono-tech text-xs font-bold tracking-[0.25em] text-[#1D4ED8] uppercase">
          Get In Touch • Retail &amp; Wholesale
        </span>
        <h1 className="mt-2 text-3xl font-bold text-[#2B1D14] sm:text-5xl">
          Contact Blue-Pak Creamery
        </h1>
        <p className="mt-3 text-sm text-[#5C4033] sm:text-base">
          Need instant order support in Hyderabad, nationwide online payment verification, or bulk
          bakery supply? Reach our team directly.
        </p>
      </div>

      <div className="mt-12 grid gap-8 lg:grid-cols-12">
        {/* Contact Cards */}
        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-3xl border border-[#8B5A2B]/20 bg-white/90 p-6 shadow-md">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600">
                <MessageCircle className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#2B1D14]">Direct WhatsApp Desk</h3>
                <p className="mt-1 text-sm font-extrabold text-emerald-700">{whatsapp}</p>
                <p className="mt-1 text-xs text-[#5C4033]">
                  Instant order updates, COD Hyderabad bookings &amp; payment slip verification.
                </p>
                <a
                  href={`https://wa.me/${intl}`}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex items-center gap-2 rounded-full bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  <MessageCircle className="h-3.5 w-3.5" /> Message on WhatsApp
                </a>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-[#8B5A2B]/20 bg-white/90 p-6 shadow-md">
            <div className="space-y-4 text-sm text-[#3E2723]">
              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-5 w-5 text-[#1D4ED8]" />
                <div>
                  <div className="font-bold">Customer &amp; Wholesale Hotline</div>
                  <div className="text-xs text-[#5C4033]">{whatsapp}</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-5 w-5 text-[#8B5A2B]" />
                <div>
                  <div className="font-bold">Email Support</div>
                  <div className="text-xs text-[#5C4033]">{settings.support_email || 'orders@bluepak.com'}</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 text-[#1D4ED8]" />
                <div>
                  <div className="font-bold">Hyderabad Cold-Chain Hub</div>
                  <div className="text-xs text-[#5C4033]">
                    {settings.hyderabad_address || 'Auto Bahn Road, Latifabad Unit 6, Hyderabad'}
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-5 w-5 text-[#8B5A2B]" />
                <div>
                  <div className="font-bold">Dispatch Hours</div>
                  <div className="text-xs text-[#5C4033]">Monday – Sunday • 8:00 AM to 10:00 PM</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="rounded-3xl border border-[#8B5A2B]/20 bg-gradient-to-br from-[#FFFDF8] via-[#EFF5FD] to-[#F6E8D3] p-8 shadow-xl lg:col-span-7">
          <h2 className="text-2xl font-bold text-[#2B1D14]">Send Us a Message</h2>
          <p className="mt-1 text-sm text-[#5C4033]">
            Submit retail questions or HoReCa wholesale quote requests directly to our Admin Desk.
          </p>

          {sent ? (
            <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-emerald-300 bg-white/90 p-10 text-center">
              <CheckCircle2 className="mb-3 h-12 w-12 text-emerald-600" />
              <h3 className="text-xl font-bold text-[#2B1D14]">Message Sent Successfully!</h3>
              <p className="mt-1 text-sm text-[#5C4033]">
                Our Blue-Pak team will reply shortly via phone or WhatsApp.
              </p>
              <button
                type="button"
                onClick={() => setSent(false)}
                className="mt-5 rounded-full bg-gradient-to-r from-[#1E40AF] to-[#8B5A2B] px-6 py-2.5 text-xs font-bold text-white"
              >
                Send Another Inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 grid gap-4 sm:grid-cols-2">
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Your Full Name *"
                className="rounded-xl border border-[#8B5A2B]/20 bg-white px-4 py-3 text-sm text-[#2B1D14] outline-none focus:border-[#1D4ED8]"
              />
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="Email Address *"
                className="rounded-xl border border-[#8B5A2B]/20 bg-white px-4 py-3 text-sm text-[#2B1D14] outline-none focus:border-[#1D4ED8]"
              />
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="Phone / WhatsApp Number"
                className="rounded-xl border border-[#8B5A2B]/20 bg-white px-4 py-3 text-sm text-[#2B1D14] outline-none focus:border-[#1D4ED8]"
              />
              <input
                value={form.business_name}
                onChange={(e) => setForm({ ...form, business_name: e.target.value })}
                placeholder="Business / Bakery Name (Optional)"
                className="rounded-xl border border-[#8B5A2B]/20 bg-white px-4 py-3 text-sm text-[#2B1D14] outline-none focus:border-[#1D4ED8]"
              />
              <textarea
                required
                rows={4}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Write your message or wholesale product quantities... *"
                className="rounded-xl border border-[#8B5A2B]/20 bg-white px-4 py-3 text-sm text-[#2B1D14] outline-none focus:border-[#1D4ED8] sm:col-span-2"
              />
              <button
                type="submit"
                disabled={loading}
                className="shimmer-btn inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#1E40AF] via-[#2563EB] to-[#8B5A2B] px-6 py-3.5 text-sm font-bold text-white shadow-lg sm:col-span-2"
              >
                <Send className="h-4 w-4" />
                <span>{loading ? 'Submitting...' : 'Send Message'}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
