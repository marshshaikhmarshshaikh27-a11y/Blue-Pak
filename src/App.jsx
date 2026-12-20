import { useCallback, useEffect, useMemo, useState } from 'react';
import { Search, Sparkles, Check, ArrowRight, Scale, Droplets } from 'lucide-react';
import { apiFetchJson } from './lib/api';
import { DEFAULT_PRODUCTS, DEFAULT_SLIDES, DEFAULT_SETTINGS } from './data/defaultCatalog';
import SplashIntro from './components/SplashIntro';
import Navbar from './components/Navbar';
import HeroSlider from './components/HeroSlider';
import ProductCard3D from './components/ProductCard3D';
import ProductModal from './components/ProductModal';
import CartDrawer from './components/CartDrawer';
import AdminPanel from './components/AdminPanel';
import CheckoutPage from './components/CheckoutPage';
import TrackOrderPage from './components/TrackOrderPage';
import ContactPage from './components/ContactPage';
import WhatsAppFloat from './components/WhatsAppFloat';
import { CraftsmanshipSection } from './components/AboutAndContact';

function parseHashRoute() {
  if (window.location.pathname === '/admin') return 'admin';
  const h = window.location.hash.replace(/^#\/?/, '').trim();
  if (!h) return 'home';
  if (['home', 'collection', 'purity', 'track-order', 'contact', 'checkout', 'admin'].includes(h)) {
    return h;
  }
  return 'home';
}

export default function App() {
  const [page, setPage] = useState(parseHashRoute);
  const [loader, setLoader] = useState({
    active: parseHashRoute() !== 'admin',
    label: 'Loading Blue-Pak Royal Creamery...',
    duration: 1800,
  });

  const [products, setProducts] = useState(DEFAULT_PRODUCTS);
  const [slides, setSlides] = useState(DEFAULT_SLIDES);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(false);

  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [modalState, setModalState] = useState({ product: null, variant: null });
  const [cartOpen, setCartOpen] = useState(false);
  const [trackOrderSeed, setTrackOrderSeed] = useState('');
  const [toast, setToast] = useState('');

  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('bluepak_cart') || '[]');
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('bluepak_cart', JSON.stringify(cart));
  }, [cart]);

  const fetchStoreData = useCallback(async () => {
    try {
      const [prodRes, slideRes, setRes] = await Promise.allSettled([
        apiFetchJson('/api/products'),
        apiFetchJson('/api/hero-slides'),
        apiFetchJson('/api/settings'),
      ]);
      if (prodRes.status === 'fulfilled' && Array.isArray(prodRes.value?.products) && prodRes.value.products.length > 0) {
        setProducts(prodRes.value.products);
      }
      if (slideRes.status === 'fulfilled' && Array.isArray(slideRes.value?.slides) && slideRes.value.slides.length > 0) {
        setSlides(slideRes.value.slides);
      }
      if (setRes.status === 'fulfilled' && setRes.value?.settings) {
        setSettings((prev) => ({ ...prev, ...setRes.value.settings }));
      }
    } catch {
      // Keep built-in catalog fallback active if API is unreachable
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStoreData();
  }, [fetchStoreData]);

  useEffect(() => {
    const onHash = () => setPage(parseHashRoute());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const navigate = (targetPage, opts = {}) => {
    if (opts.trackOrder) setTrackOrderSeed(opts.trackOrder);
    if (targetPage === page) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const labels = {
      home: 'Opening Blue-Pak Home...',
      collection: 'Loading Butter & Cream Collection...',
      purity: 'Loading Dairy Purity Standards...',
      'track-order': 'Connecting Cold-Chain Order Tracker...',
      contact: 'Opening Blue-Pak Contact Desk...',
      checkout: 'Preparing Premium Checkout...',
      admin: 'Entering Blue-Pak Admin Center...',
    };
    setLoader({
      active: true,
      label: labels[targetPage] || 'Loading Blue-Pak...',
      duration: 850,
    });
    setPage(targetPage);
    window.location.hash = targetPage === 'home' ? '' : `#/${targetPage}`;
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleAddToCart = (product, qty = 1) => {
    setCart((prev) => {
      const idx = prev.findIndex(
        (i) => i.product.id === product.id && i.product.weight === product.weight
      );
      if (idx > -1) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + qty };
        return next;
      }
      return [...prev, { product, quantity: qty }];
    });
    setToast(`Added ${qty}× ${product.name} (${product.weight}) to basket`);
    setTimeout(() => setToast(''), 2500);
  };

  const handleUpdateQty = (productId, weight, nextQty) => {
    if (nextQty <= 0) {
      setCart((prev) =>
        prev.filter((i) => !(i.product.id === productId && i.product.weight === weight))
      );
      return;
    }
    setCart((prev) =>
      prev.map((i) =>
        i.product.id === productId && i.product.weight === weight
          ? { ...i, quantity: nextQty }
          : i
      )
    );
  };

  const handleRemoveCartItem = (productId, weight) => {
    setCart((prev) =>
      prev.filter((i) => !(i.product.id === productId && i.product.weight === weight))
    );
  };

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesCat = category === 'All' || p.category === category;
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.subtitle || '').toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [products, category, search]);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  const PackSizeGuide = () => (
    <div className="mt-8 grid gap-4 md:grid-cols-2">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#8B5A2B]/20 bg-gradient-to-r from-[#FFFDF8] to-[#F7ECE0] px-5 py-4 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#8B5A2B] to-[#C58B46] text-white">
            <Scale className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#2B1D14]">Pure Butter Pack Sizes</h3>
            <p className="text-xs text-[#6B4423]">Salted, Unsalted, White &amp; Creamy Butter</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {['50gm', '100gm', '200gm', 'Half Kg', '1 Kg'].map((sz) => (
            <span
              key={sz}
              className="rounded-lg border border-[#8B5A2B]/25 bg-white px-2.5 py-1 text-[11px] font-bold text-[#3E2723]"
            >
              {sz}
            </span>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#1D4ED8]/20 bg-gradient-to-r from-[#FFFDF8] to-[#E8F1FC] px-5 py-4 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#1E40AF] to-[#3B82F6] text-white">
            <Droplets className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#2B1D14]">Fresh Cream Pack Sizes</h3>
            <p className="text-xs text-[#1D4ED8]">Whipping Cream &amp; Shaks Cream</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {['Half Liter (500ml)', 'Full Liter (1L)'].map((sz) => (
            <span
              key={sz}
              className="rounded-lg border border-[#1D4ED8]/25 bg-white px-3 py-1 text-[11px] font-bold text-[#1E3A8A]"
            >
              {sz}
            </span>
          ))}
        </div>
      </div>
    </div>
  );

  if (page === 'admin') {
    return (
      <>
        {loader.active && (
          <SplashIntro
            label={loader.label}
            duration={loader.duration}
            onComplete={() => setLoader((l) => ({ ...l, active: false }))}
          />
        )}
        <AdminPanel onBackToStore={() => navigate('home')} onDataChanged={fetchStoreData} />
      </>
    );
  }

  return (
    <div className="bg-luxury-canvas min-h-screen text-[#2B1D14]">
      {loader.active && (
        <SplashIntro
          label={loader.label}
          duration={loader.duration}
          onComplete={() => setLoader((l) => ({ ...l, active: false }))}
        />
      )}

      {toast && (
        <div className="fixed bottom-5 left-5 z-50 flex items-center gap-2 rounded-2xl border border-[#8B5A2B]/25 bg-[#FFFDF8] px-4 py-3 text-sm font-bold text-[#2B1D14] shadow-2xl">
          <Check className="h-4 w-4 text-emerald-600" />
          <span>{toast}</span>
        </div>
      )}

      <Navbar
        currentPage={page}
        onNavigate={navigate}
        cartCount={cartCount}
        cartSubtotal={cartSubtotal}
        onOpenCart={() => setCartOpen(true)}
        searchQuery={search}
        onSearchChange={setSearch}
      />

      {page === 'home' && (
        <>
          <HeroSlider
            slides={slides}
            products={products}
            intervalMs={settings.slider_interval_ms}
            onSelectProduct={(p) => setModalState({ product: p, variant: null })}
            onNavigateCollection={() => navigate('collection')}
          />

          <section className="relative py-20">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#8B5A2B]/15 pb-6">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold tracking-[0.22em] text-[#1D4ED8] uppercase">
                    <Sparkles className="h-3.5 w-3.5 text-[#B67B3E]" />
                    <span>Blue-Pak Signature Essentials</span>
                  </div>
                  <h2 className="mt-2 text-3xl font-bold text-[#2B1D14] sm:text-4xl">
                    Pure Butters &amp; Gourmet Creams
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('collection')}
                  className="inline-flex items-center gap-2 rounded-full border border-[#8B5A2B]/25 bg-white px-5 py-2.5 text-xs font-bold text-[#2B1D14] shadow-sm transition hover:bg-[#1D4ED8] hover:text-white"
                >
                  <span>Explore Full Collection</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>

              <PackSizeGuide />

              <div className="grid gap-7 pt-10 sm:grid-cols-2 lg:grid-cols-3">
                {(loading ? [] : products).map((product) => (
                  <ProductCard3D
                    key={product.id}
                    product={product}
                    onQuickView={(p, v) => setModalState({ product: p, variant: v })}
                    onAddToCart={handleAddToCart}
                  />
                ))}
              </div>
            </div>
          </section>

          <CraftsmanshipSection />
        </>
      )}

      {page === 'collection' && (
        <section className="mx-auto max-w-7xl px-4 pt-28 pb-20 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 border-b border-[#8B5A2B]/15 pb-8 lg:flex-row lg:items-end">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold tracking-[0.22em] text-[#1D4ED8] uppercase">
                <Sparkles className="h-3.5 w-3.5 text-[#B67B3E]" />
                <span>Complete Catalog</span>
              </div>
              <h1 className="mt-2 text-3xl font-bold text-[#2B1D14] sm:text-5xl">
                Blue-Pak Butter &amp; Cream Collection
              </h1>
              <p className="mt-2 max-w-xl text-sm text-[#5C4033]">
                Butter available in 50gm, 100gm, 200gm, Half Kg &amp; 1 Kg • Cream in Half Liter &amp; Full Liter.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex rounded-full border border-[#8B5A2B]/20 bg-white/85 p-1 shadow-sm">
                {['All', 'Butter', 'Cream'].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setCategory(cat)}
                    className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${category === cat
                        ? 'bg-gradient-to-r from-[#1E40AF] to-[#8B5A2B] text-white shadow'
                        : 'text-[#5C4033] hover:text-[#1D4ED8]'
                      }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#8B5A2B]" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search butter, cream..."
                  className="w-56 rounded-full border border-[#8B5A2B]/20 bg-white/90 py-2 pr-4 pl-10 text-xs text-[#2B1D14] outline-none focus:border-[#1D4ED8]"
                />
              </div>
            </div>
          </div>

          <PackSizeGuide />

          <div className="grid gap-7 pt-10 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product) => (
              <ProductCard3D
                key={product.id}
                product={product}
                onQuickView={(p, v) => setModalState({ product: p, variant: v })}
                onAddToCart={handleAddToCart}
              />
            ))}
          </div>
        </section>
      )}

      {page === 'purity' && (
        <div className="pt-14">
          <CraftsmanshipSection />
        </div>
      )}

      {page === 'track-order' && <TrackOrderPage initialQuery={trackOrderSeed} />}

      {page === 'contact' && <ContactPage settings={settings} />}

      {page === 'checkout' && (
        <CheckoutPage
          items={cart}
          settings={settings}
          onBackToShop={() => navigate('collection')}
          onClearCart={() => setCart([])}
          onOrderPlaced={fetchStoreData}
          onTrackOrder={(ordNum) => navigate('track-order', { trackOrder: ordNum })}
        />
      )}

      {/* Compact Premium Footer */}
      <footer className="border-t border-[#002B8C]/12 bg-gradient-to-r from-[#FFFFFF] via-[#F2F6FF] to-[#F9F1E4] py-7">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-5 sm:flex-row">
            {/* Official Logo + Tagline */}
            <div className="flex items-center gap-3 text-center sm:text-left">
              <div className="overflow-hidden rounded-xl border border-[#002B8C]/15 bg-white px-2 py-1 shadow-sm">
                <img
                  src="/images/bluepak-logo.jpg"
                  alt="BLUE PAK® Butter"
                  className="h-8 w-auto object-contain"
                />
              </div>
              <div>
                <div className="flex items-center justify-center gap-1.5 sm:justify-start">
                  <span className="font-serif-display text-base font-black tracking-wide text-[#002B8C]">
                    BLUE PAK®
                  </span>
                  <span className="font-serif-display text-xs font-bold italic text-[#D91E18]">
                    Butter &amp; Cream
                  </span>
                </div>
                <p className="text-[11px] font-medium text-[#5C4033]">
                  Hyderabad COD Exclusive • Nationwide Online Pay • WhatsApp {settings.whatsapp_number || '03332820530'}
                </p>
              </div>
            </div>

            {/* Clean Quick Links (No Admin Link in Public Footer) */}
            <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-bold text-[#3E2723]">
              {[
                { id: 'home', label: 'Home' },
                { id: 'collection', label: 'Products' },
                { id: 'purity', label: 'Purity' },
                { id: 'track-order', label: 'Track Order' },
                { id: 'contact', label: 'Contact' },
              ].map((link) => (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => navigate(link.id)}
                  className="rounded-full border border-[#002B8C]/10 bg-white/80 px-3 py-1 transition hover:border-[#002B8C] hover:text-[#002B8C]"
                >
                  {link.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 flex flex-col items-center justify-between gap-2 border-t border-[#002B8C]/10 pt-3 text-[11px] font-medium text-[#7A6252] sm:flex-row">
            <span>© {new Date().getFullYear()} Blue-Pak &amp; H.R Foods. 100% Pure Halal Dairy.</span>
            <span>4°C Cold-Chain Express Delivery</span>
          </div>
        </div>
      </footer>

      <WhatsAppFloat number={settings.whatsapp_number || '03332820530'} />

      <ProductModal
        product={modalState.product}
        initialVariant={modalState.variant}
        onClose={() => setModalState({ product: null, variant: null })}
        onAddToCart={handleAddToCart}
      />

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cart}
        onUpdateQty={handleUpdateQty}
        onRemove={handleRemoveCartItem}
        onProceedToCheckout={() => navigate('checkout')}
      />
    </div>
  );
}
