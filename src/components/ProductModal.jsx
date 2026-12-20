import { useEffect, useState } from 'react';
import { X, Box, Image as ImageIcon, Plus, Minus, ShoppingBag, CheckCircle2, Sparkles, Check } from 'lucide-react';
import Product3DModel from './Product3DModel';

export default function ProductModal({ product, initialVariant, onClose, onAddToCart }) {
  const [qty, setQty] = useState(1);
  const [mode, setMode] = useState('photo');

  const variants =
    product && Array.isArray(product.variants) && product.variants.length > 0
      ? product.variants
      : product
        ? [{ label: product.weight, price: product.price }]
        : [];

  const [selectedVariant, setSelectedVariant] = useState(
    initialVariant || variants[0] || { label: '', price: 0 }
  );

  useEffect(() => {
    if (product) {
      const list =
        Array.isArray(product.variants) && product.variants.length > 0
          ? product.variants
          : [{ label: product.weight, price: product.price }];
      setSelectedVariant(initialVariant || list[0]);
      setQty(1);
    }
  }, [product, initialVariant]);

  if (!product) return null;

  const nutritionEntries = Object.entries(product.nutrition || {});

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B1D14]/45 p-4 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative grid max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-[2rem] border border-[#8B5A2B]/25 bg-gradient-to-br from-[#FFFDF9] via-[#F7F1E5] to-[#EBF2FC] shadow-2xl md:grid-cols-12"
      >
        <button
          onClick={onClose}
          aria-label="Close product modal"
          className="absolute top-4 right-4 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-[#8B5A2B]/20 bg-white/90 text-[#3E2723] shadow transition hover:bg-[#1D4ED8] hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Left Stage */}
        <div className="flex flex-col justify-between border-b border-[#8B5A2B]/15 bg-[#F5EFE2]/70 p-6 md:col-span-6 md:border-r md:border-b-0">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#8B5A2B]/25 bg-white px-3 py-1 text-xs font-bold text-[#6B4423]">
              <Sparkles className="h-3.5 w-3.5 text-[#C58B46]" />
              {product.badge || product.category}
            </span>

            <div className="flex rounded-full border border-[#8B5A2B]/20 bg-white p-1">
              <button
                type="button"
                onClick={() => setMode('photo')}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold transition ${
                  mode === 'photo'
                    ? 'bg-gradient-to-r from-[#1E40AF] to-[#8B5A2B] text-white'
                    : 'text-[#5C4033] hover:text-[#1D4ED8]'
                }`}
              >
                <ImageIcon className="h-3.5 w-3.5" /> Studio
              </button>
              <button
                type="button"
                onClick={() => setMode('3d')}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold transition ${
                  mode === '3d'
                    ? 'bg-gradient-to-r from-[#1E40AF] to-[#8B5A2B] text-white'
                    : 'text-[#5C4033] hover:text-[#1D4ED8]'
                }`}
              >
                <Box className="h-3.5 w-3.5" /> 3D View
              </button>
            </div>
          </div>

          <div className="my-4 aspect-square w-full overflow-hidden rounded-2xl border border-[#8B5A2B]/15 bg-gradient-to-b from-[#E7F0FB] to-[#F6EBDA]">
            {mode === '3d' ? (
              <Product3DModel product={product} />
            ) : (
              <img
                src={product.image_url}
                alt={product.name}
                className="h-full w-full object-cover"
              />
            )}
          </div>

          <div className="flex items-center justify-between text-xs font-semibold text-[#5C4033]">
            <span>Stock: {product.stock} units</span>
            <span>Selected: {selectedVariant.label}</span>
          </div>
        </div>

        {/* Right Details */}
        <div className="flex flex-col justify-between p-6 sm:p-8 md:col-span-6">
          <div>
            <p className="font-mono-tech text-xs font-bold tracking-widest text-[#1D4ED8] uppercase">
              Blue-Pak {product.category} Series
            </p>
            <h2 className="mt-1 text-3xl font-bold text-[#2B1D14]">{product.name}</h2>
            <p className="mt-1 text-sm font-semibold text-[#8B5A2B]">{product.subtitle}</p>

            <div className="mt-4 flex items-baseline gap-3">
              <span className="text-3xl font-extrabold text-[#1E3A8A]">
                Rs. {selectedVariant.price}
              </span>
              <span className="text-xs font-semibold text-[#7A6252]">/ {selectedVariant.label}</span>
            </div>

            {/* Pack Size Selector */}
            <div className="mt-5">
              <h4 className="mb-2 text-xs font-bold tracking-wider text-[#6B4423] uppercase">
                Choose Pack Weight / Volume
              </h4>
              <div className="flex flex-wrap gap-2">
                {variants.map((v) => {
                  const active = selectedVariant.label === v.label;
                  return (
                    <button
                      type="button"
                      key={v.label}
                      onClick={() => setSelectedVariant(v)}
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition ${
                        active
                          ? 'border-[#1D4ED8] bg-gradient-to-r from-[#1E40AF] to-[#8B5A2B] text-white shadow'
                          : 'border-[#8B5A2B]/20 bg-white text-[#3E2723] hover:border-[#1D4ED8]'
                      }`}
                    >
                      {active && <Check className="h-3.5 w-3.5" />}
                      <span>{v.label}</span>
                      <span className="opacity-80">• Rs.{v.price}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#4A3528]">{product.description}</p>

            {nutritionEntries.length > 0 && (
              <div className="mt-5">
                <h4 className="mb-2 text-xs font-bold tracking-wider text-[#6B4423] uppercase">
                  Dairy Profile &amp; Quality Specs
                </h4>
                <div className="grid grid-cols-2 gap-2.5">
                  {nutritionEntries.map(([key, val]) => (
                    <div
                      key={key}
                      className="rounded-xl border border-[#8B5A2B]/15 bg-white/85 px-3 py-2 shadow-sm"
                    >
                      <div className="text-[10px] font-bold tracking-wider text-[#7A6252] uppercase">
                        {key}
                      </div>
                      <div className="text-xs font-bold text-[#2B1D14]">{String(val)}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="mt-6 space-y-4 border-t border-[#8B5A2B]/15 pt-5">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center rounded-xl border border-[#8B5A2B]/20 bg-white p-1">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-[#3E2723] hover:bg-[#F5EFE2]"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-10 text-center text-sm font-bold text-[#2B1D14]">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(product.stock || 99, q + 1))}
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-[#3E2723] hover:bg-[#F5EFE2]"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={() => {
                  onAddToCart(
                    {
                      ...product,
                      price: selectedVariant.price,
                      weight: selectedVariant.label,
                    },
                    qty
                  );
                  onClose();
                }}
                className="shimmer-btn flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#1E40AF] via-[#2563EB] to-[#8B5A2B] px-6 py-3 text-sm font-bold text-white shadow-lg transition hover:brightness-110 disabled:opacity-50"
              >
                <ShoppingBag className="h-4 w-4" />
                <span>Add ({selectedVariant.label}) • Rs. {selectedVariant.price * qty}</span>
              </button>
            </div>

            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>Hyderabad: Cash on Delivery • Other Cities: Online Payment</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
