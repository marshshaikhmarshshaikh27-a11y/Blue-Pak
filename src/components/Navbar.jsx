import { useEffect, useState } from 'react';
import {
  ShoppingBag,
  Menu,
  X,
  Search,
  ChevronRight,
  PackageSearch,
  PhoneCall,
} from 'lucide-react';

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
    const onScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'collection', label: 'Products' },
    { id: 'purity', label: 'Purity' },
    { id: 'track-order', label: 'Track Order', icon: PackageSearch },
    { id: 'contact', label: 'Contact', icon: PhoneCall },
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
            ? 'border-b border-[#002B8C]/12 bg-gradient-to-r from-[#FFFFFF]/95 via-[#F2F6FF]/95 to-[#FFF9EE]/95 py-2 shadow-[0_12px_36px_rgba(0,43,140,0.09)] backdrop-blur-xl'
            : 'border-b border-white/35 bg-gradient-to-r from-[#FFFFFF]/88 via-[#EEF4FF]/86 to-[#FCF5E8]/86 py-2.5 shadow-sm backdrop-blur-xl'
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6 lg:px-8">
          {/* Official BLUE PAK® Butter Brand Logo */}
          <button
            type="button"
            onClick={() => handleNav('home')}
            className="group flex shrink-0 items-center gap-2.5 text-left"
          >
            <div className="overflow-hidden rounded-xl border border-[#002B8C]/15 bg-white px-2 py-1 shadow-sm transition group-hover:scale-105">
              <img
                src="/images/bluepak-logo.jpg"
                alt="BLUE PAK® Butter"
                className="h-9 w-auto object-contain sm:h-10"
              />
            </div>
            <div className="hidden xs:block sm:block">
              <div className="flex items-start leading-none">
                <span className="font-serif-display text-lg font-black tracking-wide text-[#002B8C] sm:text-xl">
                  BLUE PAK
                </span>
                <span className="ml-0.5 text-[9px] font-bold text-[#002B8C]">®</span>
              </div>
              <div className="mt-0.5 flex items-center gap-1.5">
                <span className="h-[1.5px] w-3 rounded-full bg-[#D91E18]" />
                <span className="font-serif-display text-[11px] font-bold italic tracking-wider text-[#D91E18]">
                  Butter &amp; Cream
                </span>
                <span className="h-[1.5px] w-3 rounded-full bg-[#D91E18]" />
              </div>
            </div>
          </button>

          {/* Center Nav Links */}
          <nav className="hidden items-center gap-1 rounded-full border border-[#002B8C]/12 bg-white/85 px-2 py-1 shadow-inner lg:flex">
            {navItems.map((item) => {
              const active = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold tracking-wide transition ${
                    active
                      ? 'bg-gradient-to-r from-[#002B8C] to-[#D91E18] text-white shadow-sm'
                      : 'text-[#2B1D14] hover:bg-[#E7F0FB] hover:text-[#002B8C]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right Controls (No Admin Button) */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Search Pill */}
            <div className="hidden items-center rounded-full border border-[#002B8C]/15 bg-white/95 py-1 pr-1 pl-3.5 shadow-sm md:flex">
              <input
                value={searchQuery}
                onChange={(e) => {
                  onSearchChange(e.target.value);
                  if (currentPage !== 'collection' && e.target.value.trim()) {
                    onNavigate('collection');
                  }
                }}
                placeholder="Search butter, cream..."
                className="w-32 bg-transparent text-xs font-medium text-[#2B1D14] outline-none placeholder:text-[#7A6252] xl:w-44"
              />
              <button
                type="button"
                onClick={() => handleNav('collection')}
                aria-label="Search products"
                className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-r from-[#002B8C] to-[#D91E18] text-white shadow transition hover:scale-105"
              >
                <Search className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Basket Button */}
            <button
              type="button"
              onClick={onOpenCart}
              className="shimmer-btn relative inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#002B8C] via-[#1E40AF] to-[#8B5A2B] px-3.5 py-2 text-xs font-bold text-white shadow-md transition hover:scale-[1.03] sm:px-4"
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
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#002B8C]/20 bg-white/90 text-[#002B8C] lg:hidden"
            >
              {mobileMenu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Responsive Mobile Drawer (No Admin Button) */}
        {mobileMenu && (
          <div className="border-t border-[#002B8C]/12 bg-white/95 px-4 py-4 backdrop-blur-xl lg:hidden">
            {/* Mobile Search */}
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
                  <ChevronRight className="h-4 w-4 text-[#D91E18]" />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
