import { MessageCircle } from 'lucide-react';

export default function WhatsAppFloat({ number = '03332820530' }) {
  const digits = String(number || '03332820530').replace(/\D/g, '');
  const intl = digits.startsWith('0') ? `92${digits.slice(1)}` : digits;
  const href = `https://wa.me/${intl}?text=${encodeURIComponent(
    'Assalam-o-Alaikum Blue-Pak Dairy! I would like to inquire about your butter and cream products.'
  )}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat with Blue-Pak on WhatsApp"
      className="group fixed right-5 bottom-5 z-40 flex items-center gap-2.5 rounded-full bg-gradient-to-r from-[#16A34A] to-[#22C55E] p-3.5 text-white shadow-[0_14px_35px_rgba(22,163,74,0.4)] transition-all duration-300 hover:scale-105 hover:pr-5"
    >
      <span className="relative flex h-6 w-6 items-center justify-center">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white/40" />
        <MessageCircle className="relative h-6 w-6 fill-white text-white" />
      </span>
      <span className="hidden text-xs font-bold tracking-wide sm:inline">
        WhatsApp • {number}
      </span>
    </a>
  );
}
