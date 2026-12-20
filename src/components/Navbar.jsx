import { useEffect, useState } from 'react';
import { ShoppingBag, Menu, X, Search, ChevronRight } from 'lucide-react';

export default function Navbar({
  currentPage,
  onNavigate,
  cartCount,
  cartSubtotal,
  onOpenCart,
  searchQuery,
  onSearchChange,
}) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'collection', label: 'Products' },
    { id: 'purity', label: 'Purity' },
    { id: 'track-order', label: 'Track Order' },
    { id: 'contact', label: 'Contact' },
  ];

  const handleNav = (pageId) => {
    setMobileMenu(false);
    onNavigate(pageId);
  };

  return (
    <header className="fixed inset-x-0 top-0 z-40">
      <div
        className={`transition-all duration-300 ${
          scrolled || currentPage !== 'home'
            ? 'border-b border-[#002B8C]/12 bg-white/95 py-3 shadow-[0_10px_30px_rgba(0,43,140,0.08)] backdrop-blur-xl'
            : 'border-b border-[#002B8C]/10 bg-white/88 py-3.5 shadow-sm backdrop-blur-xl'
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          {/* Clean Text-Only BLUE-PAK Brand Wordmark (no image) */}
          <button
            type="button"
            onClick={() => handleNav('home')}
            className="group flex shrink-0 flex-col items-start text-left focus:outline-none"
            aria-label="Blue-Pak Home"
          >
            <span className="font-serif-display bg-gradient-to-r from-[#002B8C] via-[#1E40AF] to-[#8B5A2B] bg-clip-text text-xl font-black tracking-[0.1em] text-transparent transition group-hover:opacity-85 sm:text-2xl">
              BLUE-PAK
            </span>
            <span className="text-[9px] font-bold tracking-[0.26em] text-[#7A4B2A] uppercase">
              Pure Dairy &amp; Cream
            </span>
          </button>

          {/* Center Nav Links */}
          <nav className="hidden items-center gap-1 rounded-full border border-[#002B8C]/12 bg-[#F6F9FF] px-1.5 py-1 lg:flex">
            {navItems.map((item) => {
              const active = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-bold tracking-wide transition ${
                    active
                      ? 'bg-gradient-to-r from-[#002B8C] to-[#8B5A2B] text-white shadow-sm'
                      : 'text-[#2B1D14] hover:bg-white hover:text-[#002B8C]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right Controls */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            {/* Search Pill */}
            <div className="hidden items-center rounded-full border border-[#002B8C]/15 bg-[#F8FAFF] py-1 pr-1 pl-3.5 md:flex">
              <input
                value={searchQuery}
                onChange={(e) => {
                  onSearchChange(e.target.value);
                  if (currentPage !== 'collection' && e.target.value.trim()) {
                    onNavigate('collection');
                  }
                }}
                placeholder="Search butter, cream..."
                className="w-28 bg-transparent text-xs font-medium text-[#2B1D14] outline-none placeholder:text-[#7A6252] xl:w-44"
              />
              <button
                type="button"
                onClick={() => handleNav('collection')}
                aria-label="Search products"
                className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-r from-[#002B8C] to-[#8B5A2B] text-white shadow transition hover:scale-105"
              >
                <Search className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Basket Button */}
            <button
              type="button"
              onClick={onOpenCart}
              className="shimmer-btn relative inline-flex shrink-0 items-center gap-2 rounded-full bg-gradient-to-r from-[#002B8C] via-[#1E40AF] to-[#8B5A2B] px-3.5 py-2 text-xs font-bold text-white shadow-md transition hover:scale-[1.03] sm:px-4"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">
                {cartCount > 0 ? `Rs. ${cartSubtotal}` : 'Basket'}
              </span>
              <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-white px-1.5 text-[11px] font-extrabold text-[#002B8C]">
                {cartCount}
              </span>
            </button>

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              onClick={() => setMobileMenu((m) => !m)}
              aria-label="Toggle Menu"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#002B8C]/20 bg-white text-[#002B8C] lg:hidden"
            >
              {mobileMenu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Responsive Mobile Drawer */}
        {mobileMenu && (
          <div className="border-t border-[#002B8C]/12 bg-white/98 px-4 py-4 backdrop-blur-xl lg:hidden">
            <div className="mb-3 flex items-center rounded-xl border border-[#002B8C]/15 bg-[#F8FAFF] px-3 py-2 md:hidden">
              <Search className="mr-2 h-4 w-4 text-[#002B8C]" />
              <input
                value={searchQuery}
                onChange={(e) => {
                  onSearchChange(e.target.value);
                  if (currentPage !== 'collection' && e.target.value.trim()) {
                    handleNav('collection');
                  }
                }}
                placeholder="Search butter, cream..."
                className="w-full bg-transparent text-xs font-medium text-[#2B1D14] outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold ${
                    currentPage === item.id
                      ? 'bg-[#E7F0FB] text-[#002B8C]'
                      : 'text-[#2B1D14] hover:bg-[#F5EFE2]'
                  }`}
                >
                  <span>{item.label}</span>
                  <ChevronRight className="h-4 w-4 text-[#8B5A2B]" />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
