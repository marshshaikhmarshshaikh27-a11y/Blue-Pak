import { useRef, useState } from 'react';
import { ShoppingBag, Eye, Star, Sparkles, Check } from 'lucide-react';

export default function ProductCard3D({ product, onQuickView, onAddToCart }) {
  const cardRef = useRef(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  const variants =
    Array.isArray(product.variants) && product.variants.length > 0
      ? product.variants
      : [{ label: product.weight, price: product.price }];

  const defaultIdx = variants.findIndex((v) => v.label.includes('200gm') || v.label.includes('Half'));
  const [selectedIdx, setSelectedIdx] = useState(defaultIdx >= 0 ? defaultIdx : 0);

  const activeVariant = variants[selectedIdx] || variants[0];

  const handleMove = (e) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const ry = (px - 0.5) * 14;
    const rx = -(py - 0.5) * 12;
    setTilt({ rx, ry, gx: px * 100, gy: py * 100, active: true });
  };

  const handleLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  };

  const outOfStock = Number(product.stock) <= 0;

  return (
    <div className="perspective-1200">
      {/* Gradient Luxury Border Frame */}
      <div
        ref={cardRef}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale3d(${tilt.active ? 1.02 : 1}, ${tilt.active ? 1.02 : 1}, 1)`,
          transition: tilt.active ? 'transform 120ms ease-out' : 'transform 450ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className="preserve-3d group relative flex h-full flex-col rounded-[1.85rem] bg-gradient-to-br from-[#1D4ED8]/28 via-[#C58B46]/35 to-[#93C5FD]/38 p-[1.5px] shadow-[0_22px_55px_rgba(62,39,35,0.12)]"
      >
        <div className="relative flex h-full flex-col overflow-hidden rounded-[1.78rem] bg-gradient-to-b from-[#FFFDF9] via-[#FAF4E8] to-[#EEF4FC] p-4">
          {/* Dynamic 3D Specular Light Sheen */}
          <div
            className="pointer-events-none absolute inset-0 z-10 rounded-[1.78rem] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            style={{
              background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255, 255, 255, 0.55), transparent 55%)`,
            }}
          />

          {/* Image Showcase */}
          <div
            onClick={() => onQuickView(product, activeVariant)}
            style={{ transform: 'translateZ(22px)' }}
            className="relative aspect-[4/3] cursor-pointer overflow-hidden rounded-2xl border border-[#8B5A2B]/15 bg-[#F5EFE2]"
          >
            <img
              src={product.image_url}
              alt={product.name}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-108"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-[#2B1D14]/45 via-transparent to-transparent" />

            {/* Top Badges */}
            <div className="absolute top-3 right-3 left-3 flex items-center justify-between gap-2">
              {product.badge && (
                <span className="inline-flex items-center gap-1 rounded-full border border-[#8B5A2B]/25 bg-[#FFFDF8]/95 px-3 py-1 text-[10px] font-extrabold tracking-wide text-[#6B4423] shadow-sm backdrop-blur-md uppercase">
                  <Sparkles className="h-3 w-3 text-[#C58B46]" />
                  {product.badge}
                </span>
              )}
              <span className="ml-auto rounded-full bg-gradient-to-r from-[#1E40AF] to-[#2563EB] px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-white uppercase shadow-sm">
                {product.category}
              </span>
            </div>

            {/* Bottom Floating Rating & 3D Inspect */}
            <div className="absolute right-3 bottom-3 left-3 flex items-center justify-between">
              <div className="inline-flex items-center gap-1 rounded-full bg-[#FFFDF8]/95 px-2.5 py-1 text-[11px] font-bold text-[#8B5A2B] shadow">
                <Star className="h-3 w-3 fill-[#D49B54] text-[#D49B54]" />
                <span>{Number(product.rating || 4.9).toFixed(1)}</span>
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onQuickView(product, activeVariant);
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#FFFDF8]/60 bg-[#2B1D14]/80 px-3 py-1 text-[11px] font-bold text-[#FFFDF8] opacity-0 backdrop-blur-md transition duration-300 group-hover:opacity-100 hover:bg-[#1D4ED8]"
              >
                <Eye className="h-3 w-3" />
                3D Inspect
              </button>
            </div>
          </div>

          {/* Info & Variant List */}
          <div style={{ transform: 'translateZ(16px)' }} className="mt-4 flex flex-1 flex-col">
            <div>
              <h3 className="text-xl font-bold text-[#2B1D14] transition group-hover:text-[#1D4ED8]">
                {product.name}
              </h3>
              <p className="mt-0.5 line-clamp-1 text-xs font-medium text-[#7A4B2A]">
                {product.subtitle}
              </p>
            </div>

            {/* Interactive Pack Size List */}
            <div className="mt-3.5">
              <div className="mb-1.5 flex items-center justify-between text-[10px] font-bold tracking-wider text-[#6B4423] uppercase">
                <span>Select Pack Size</span>
                <span className="text-[#1D4ED8]">{activeVariant.label}</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {variants.map((v, idx) => {
                  const active = idx === selectedIdx;
                  return (
                    <button
                      type="button"
                      key={v.label}
                      onClick={() => setSelectedIdx(idx)}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
                        active
                          ? 'border-[#1D4ED8] bg-gradient-to-r from-[#1E40AF] to-[#8B5A2B] text-white shadow-sm'
                          : 'border-[#8B5A2B]/20 bg-white/85 text-[#4A3528] hover:border-[#1D4ED8] hover:text-[#1D4ED8]'
                      }`}
                    >
                      {active && <Check className="h-3 w-3" />}
                      <span>{v.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Price + CTA */}
            <div className="mt-auto flex items-center justify-between gap-3 border-t border-[#8B5A2B]/12 pt-4">
              <div>
                <div className="text-[10px] font-bold tracking-wider text-[#7A6252] uppercase">
                  {activeVariant.label} Price
                </div>
                <div className="bg-gradient-to-r from-[#3E2723] via-[#8B5A2B] to-[#1D4ED8] bg-clip-text text-xl font-extrabold text-transparent">
                  Rs. {activeVariant.price}
                </div>
              </div>

              <button
                type="button"
                disabled={outOfStock}
                onClick={() =>
                  onAddToCart(
                    {
                      ...product,
                      price: activeVariant.price,
                      weight: activeVariant.label,
                    },
                    1
                  )
                }
                className={`shimmer-btn inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                  outOfStock
                    ? 'cursor-not-allowed bg-slate-200 text-slate-400'
                    : 'bg-gradient-to-r from-[#1E40AF] via-[#2563EB] to-[#8B5A2B] text-white shadow-md shadow-blue-900/15 hover:brightness-110 active:scale-95'
                }`}
              >
                <ShoppingBag className="h-4 w-4" />
                <span>{outOfStock ? 'Out of Stock' : 'Add to Cart'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
