import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';

export default function CartDrawer({
  open,
  onClose,
  items,
  onUpdateQty,
  onRemove,
  onProceedToCheckout,
}) {
  if (!open) return null;

  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  return (
    <div onClick={onClose} className="fixed inset-0 z-50 flex justify-end bg-[#2B1D14]/45 backdrop-blur-sm">
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-md flex-col border-l border-[#8B5A2B]/20 bg-gradient-to-b from-[#FFFDF8] via-[#FAF4E8] to-[#EEF4FC] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[#8B5A2B]/15 px-6 py-5">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#1D4ED8]" />
            <h3 className="text-lg font-bold text-[#2B1D14]">
              Your Dairy Basket ({items.length})
            </h3>
          </div>
          <button
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#8B5A2B]/20 text-[#5C4033] hover:bg-[#1D4ED8] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-16 text-center">
              <ShoppingBag className="mb-3 h-12 w-12 text-[#8B5A2B]/40" />
              <p className="text-base font-bold text-[#2B1D14]">Your basket is empty</p>
              <p className="mt-1 text-sm text-[#6B4423]/80">
                Choose your pack size (50gm – 1 Kg Butter or Half/Full Liter Cream) to start.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map(({ product, quantity }) => {
                const key = `${product.id}-${product.weight}`;
                return (
                  <div
                    key={key}
                    className="flex gap-3.5 rounded-2xl border border-[#8B5A2B]/15 bg-white/95 p-3 shadow-sm"
                  >
                    <img
                      src={product.image_url}
                      alt={product.name}
                      className="h-20 w-20 shrink-0 rounded-xl object-cover"
                    />
                    <div className="flex flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h4 className="text-sm font-bold text-[#2B1D14]">{product.name}</h4>
                          <p className="text-xs font-semibold text-[#7A4B2A]">{product.weight}</p>
                        </div>
                        <button
                          onClick={() => onRemove(product.id, product.weight)}
                          className="text-slate-400 hover:text-rose-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <div className="mt-2 flex items-center justify-between">
                        <div className="flex items-center rounded-lg border border-[#8B5A2B]/20 bg-[#FBF8F1]">
                          <button
                            onClick={() => onUpdateQty(product.id, product.weight, quantity - 1)}
                            className="px-2 py-1 text-[#3E2723]"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="px-2 text-xs font-bold text-[#2B1D14]">{quantity}</span>
                          <button
                            onClick={() => onUpdateQty(product.id, product.weight, quantity + 1)}
                            className="px-2 py-1 text-[#3E2723]"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <span className="text-sm font-bold text-[#1D4ED8]">
                          Rs. {product.price * quantity}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-[#8B5A2B]/15 bg-white/95 p-6">
            <div className="mb-1 flex items-center justify-between">
              <span className="text-sm font-medium text-[#5C4033]">Products Subtotal</span>
              <span className="text-xl font-extrabold text-[#1E3A8A]">Rs. {subtotal}</span>
            </div>
            <p className="mb-4 text-[11px] font-medium text-emerald-700">
              Hyderabad: Cash on Delivery (Free) • Other Cities: Online Payment
            </p>
            <button
              type="button"
              onClick={() => {
                onClose();
                onProceedToCheckout();
              }}
              className="shimmer-btn flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#1E40AF] via-[#2563EB] to-[#8B5A2B] py-3.5 text-sm font-bold text-white shadow-lg"
            >
              <span>Proceed to Premium Checkout</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
