import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ArrowRight, Sparkles } from 'lucide-react';
import Hero3DCanvas from './Hero3DCanvas';

const FALLBACK_SLIDES = [
  {
    id: 'gold-whip',
    eyebrow: 'GREEN VALLEY GOLD WHIP • NET WT 1KG',
    title: 'GOLD WHIP HIGH-STABILITY CREAM',
    subtitle:
      'Excellent whipping stability and high heat-resistance crafted for patisserie chefs, cakes, and fresh fruit desserts.',
    cta_text: 'EXPLORE WHIPPING CREAM',
    image_url: '/images/hero-gold-whip.jpg',
    theme_accent: '#D97706',
  },
  {
    id: 'hr-butter-blend',
    eyebrow: 'H.R FOODS • 1000GMS UNSALTED BUTTER BLEND',
    title: 'HR FOODS PURE BUTTER BLEND',
    subtitle:
      'Made from daily gathered cream and properly pasteurized for flaky croissants, cookies, muffins, and artisan pastries.',
    cta_text: 'SHOP UNSALTED BUTTER',
    image_url: '/images/hero-hr-butter-blend.jpg',
    theme_accent: '#C58B46',
  },
  {
    id: 'cream',
    eyebrow: '100% PURE DAIRY CREAM • HALF LITER & FULL LITER',
    title: 'RICH & VELVETY BLUE-PAK CREAM',
    subtitle:
      'Churned from pure farm-fresh milk into thick, luminous dairy cream for decadent desserts and patisserie creations.',
    cta_text: 'EXPLORE CREAM',
    image_url: '/images/hero-cream.jpg',
    theme_accent: '#F59E0B',
  },
  {
    id: 'asli-butter',
    eyebrow: 'H.R FOODS • 50GM TO 1 KG PURE BUTTER',
    title: 'ASLI PURE FARM-CHURNED BUTTER',
    subtitle:
      'Pasteurized daily from fresh gathered cream into 50gm, 100gm, 200gm, Half Kg & 1 Kg golden blocks for artisan bread and wholesome dining.',
    cta_text: 'EXPLORE BUTTERS',
    image_url: '/images/hero-asli-butter.jpg',
    theme_accent: '#F4B942',
  },
  {
    id: 'bluepak-butter',
    eyebrow: 'SIGNATURE BREAKFAST RESERVE • SALTED & UNSALTED',
    title: 'EVERY MORNING, A GIFT OF TASTE',
    subtitle:
      'Whether golden morning toast or flaky paratha, elevate every breakfast with Blue-Pak Slightly Salted & Unsalted Butter.',
    cta_text: 'VIEW PRODUCTS',
    image_url: '/images/hero-bluepak-butter.jpg',
    theme_accent: '#60A5FA',
  },
];

/**
 * Responsive Continuous Auto Slider:
 * - Mobile (< md): Dedicated uncropped image stage on top + crisp left-aligned gradient copy & controls below.
 * - Desktop (md+): 100% Full-screen continuous horizontal slider with left-aligned vivid gradient floating text.
 */
export default function HeroSlider({
  slides = [],
  products = [],
  intervalMs = 4500,
  onSelectProduct,
  onNavigateCollection,
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const touchStartX = useRef(0);

  const safeSlides = (slides.length > 0 ? slides : FALLBACK_SLIDES).map((s, idx) => ({
    ...FALLBACK_SLIDES[idx % FALLBACK_SLIDES.length],
    ...s,
  }));

  useEffect(() => {
    if (safeSlides.length <= 1) return;
    const ms = Math.max(2500, Number(intervalMs) || 4500);
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % safeSlides.length);
    }, ms);
    return () => clearInterval(timer);
  }, [safeSlides.length, intervalMs]);

  const current = safeSlides[activeIndex % safeSlides.length];
  const linkedProduct =
    products.find((p) => p.id === current?.product_id) ||
    products[activeIndex % Math.max(1, products.length)];

  const goPrev = () => setActiveIndex((prev) => (prev - 1 + safeSlides.length) % safeSlides.length);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % safeSlides.length);

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const handleTouchEnd = (e) => {
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (diff > 45) goNext();
    else if (diff < -45) goPrev();
  };

  return (
    <section
      id="hero"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative w-full overflow-hidden bg-gradient-to-br from-[#140C07] via-[#0B1D4A] to-[#2B1D14] pt-[66px] md:h-screen md:min-h-[640px] md:pt-0"
    >
      {/* Subtle 3D Canvas on Desktop */}
      <div className="hidden md:block">
        <Hero3DCanvas accentColor={current?.theme_accent || '#C58B46'} slideIndex={activeIndex} />
      </div>

      {/* MOBILE SLIDER STAGE (Uncropped image + clean copy below) */}
      <div className="md:hidden">
        <div className="relative w-full overflow-hidden bg-[#0F172A]">
          <div
            className="flex w-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ transform: `translateX(-${activeIndex * 100}%)` }}
          >
            {safeSlides.map((slide, idx) => (
              <div
                key={`mob-${slide.id || idx}`}
                className="relative flex aspect-[4/3] w-full shrink-0 items-center justify-center overflow-hidden bg-[#16100C]"
              >
                <img
                  src={slide.image_url}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-35 blur-xl"
                />
                <img
                  src={slide.image_url}
                  alt={slide.title}
                  className="relative z-10 h-full w-full object-contain"
                />
              </div>
            ))}
          </div>

          {/* Mobile Edge Arrows */}
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous Slide"
            className="absolute top-1/2 left-2.5 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-black/45 text-white backdrop-blur-md"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Next Slide"
            className="absolute top-1/2 right-2.5 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-black/45 text-white backdrop-blur-md"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {/* Mobile Left-Aligned Vivid Gradient Copy */}
        <div className="px-5 pt-5 pb-7 text-left">
          <div className="inline-flex items-center gap-1.5 text-[10px] font-extrabold tracking-[0.16em] uppercase">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#FDE047]" />
            <span
              className="bg-clip-text text-transparent"
              style={{
                backgroundImage: 'linear-gradient(90deg, #93C5FD 0%, #FFFBEB 48%, #FBBF24 100%)',
              }}
            >
              {current?.eyebrow}
            </span>
          </div>

          <h1
            className="font-serif-display mt-2 bg-clip-text text-2xl leading-tight font-extrabold tracking-wide text-transparent uppercase"
            style={{
              backgroundImage:
                'linear-gradient(95deg, #FFFFFF 0%, #7DD3FC 34%, #FDE047 68%, #F59E0B 100%)',
            }}
          >
            {current?.title}
          </h1>

          <p
            className="mt-2 bg-clip-text text-xs leading-relaxed font-semibold text-transparent"
            style={{
              backgroundImage: 'linear-gradient(90deg, #FFFDF8 0%, #BAE6FD 52%, #FDE68A 100%)',
            }}
          >
            {current?.subtitle}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onNavigateCollection}
              className="shimmer-btn inline-flex items-center gap-1.5 border border-[#FFFDF8]/75 bg-white/15 px-4 py-2.5 text-[10px] font-bold tracking-[0.14em] text-[#FFFDF8] uppercase"
            >
              [ COLLECTION ]
            </button>

            <button
              type="button"
              onClick={() => (linkedProduct ? onSelectProduct(linkedProduct) : onNavigateCollection())}
              className="shimmer-btn inline-flex items-center gap-1.5 border border-[#FDE68A]/85 bg-gradient-to-r from-[#2563EB] via-[#8B5A2B] to-[#D49B54] px-4 py-2.5 text-[10px] font-bold tracking-[0.14em] text-[#FFFDF8] uppercase shadow-lg"
            >
              <span>[ {current?.cta_text || 'VIEW PRODUCT'} ]</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Mobile Pill Dots */}
          <div className="mt-5 flex items-center justify-center gap-2">
            {safeSlides.map((slide, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={`dot-m-${slide.id || idx}`}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Slide ${idx + 1}`}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    active
                      ? 'w-8 bg-gradient-to-r from-[#60A5FA] via-[#FFFDF8] to-[#FBBF24]'
                      : 'w-2 bg-white/40'
                  }`}
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* DESKTOP 100% FULL-SCREEN SLIDER (md+) */}
      <div className="relative hidden h-full w-full md:block">
        <div
          className="flex h-full w-full transition-transform duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{ transform: `translateX(-${activeIndex * 100}%)` }}
        >
          {safeSlides.map((slide, idx) => (
            <div key={slide.id || idx} className="relative h-full w-full shrink-0 overflow-hidden">
              <img
                src={slide.image_url}
                alt={slide.title}
                className="h-full w-full object-cover object-center"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#170E08]/78 via-[#170E08]/40 to-transparent" />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#170E08]/55 via-transparent to-[#0F172A]/25" />
            </div>
          ))}
        </div>

        {/* Left-Aligned Vivid Gradient Floating Text */}
        <div className="pointer-events-none absolute inset-y-0 left-0 z-30 flex items-center px-16 lg:px-24">
          <div
            className="pointer-events-auto max-w-xl text-left lg:max-w-2xl"
            style={{ filter: 'drop-shadow(0 6px 20px rgba(0, 0, 0, 0.58))' }}
          >
            <div className="inline-flex items-center gap-2 text-xs font-extrabold tracking-[0.28em] uppercase">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#FDE047]" />
              <span
                className="bg-clip-text text-transparent"
                style={{
                  backgroundImage: 'linear-gradient(90deg, #93C5FD 0%, #FFFBEB 48%, #FBBF24 100%)',
                }}
              >
                {current?.eyebrow}
              </span>
            </div>

            <h1
              className="font-serif-display mt-3 bg-clip-text text-5xl leading-[1.08] font-extrabold tracking-wide text-transparent uppercase lg:text-6xl"
              style={{
                backgroundImage:
                  'linear-gradient(95deg, #FFFFFF 0%, #7DD3FC 34%, #FDE047 68%, #F59E0B 100%)',
              }}
            >
              {current?.title}
            </h1>

            <p
              className="mt-4 max-w-xl bg-clip-text text-base leading-relaxed font-semibold text-transparent lg:text-lg"
              style={{
                backgroundImage: 'linear-gradient(90deg, #FFFDF8 0%, #BAE6FD 52%, #FDE68A 100%)',
              }}
            >
              {current?.subtitle}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={onNavigateCollection}
                className="shimmer-btn inline-flex items-center gap-2 border border-[#FFFDF8]/75 bg-white/15 px-6 py-3 text-xs font-bold tracking-[0.2em] text-[#FFFDF8] uppercase backdrop-blur-sm transition hover:bg-[#FFFDF8] hover:text-[#2B1D14]"
              >
                [ COLLECTION ]
              </button>

              <button
                type="button"
                onClick={() => (linkedProduct ? onSelectProduct(linkedProduct) : onNavigateCollection())}
                className="shimmer-btn inline-flex items-center gap-2 border border-[#FDE68A]/85 bg-gradient-to-r from-[#2563EB]/90 via-[#8B5A2B]/90 to-[#D49B54]/95 px-6 py-3 text-xs font-bold tracking-[0.2em] text-[#FFFDF8] uppercase shadow-xl backdrop-blur-sm transition hover:brightness-110"
              >
                <span>[ {current?.cta_text || 'VIEW PRODUCT'} ]</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Desktop Left & Right Arrows */}
        <button
          type="button"
          onClick={goPrev}
          aria-label="Previous Slide"
          className="absolute top-1/2 left-5 z-30 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-black/25 text-white backdrop-blur-md transition hover:scale-110 hover:bg-white hover:text-[#2B1D14]"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={goNext}
          aria-label="Next Slide"
          className="absolute top-1/2 right-5 z-30 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-black/25 text-white backdrop-blur-md transition hover:scale-110 hover:bg-white hover:text-[#2B1D14]"
        >
          <ChevronRight className="h-5 w-5" />
        </button>

        {/* Desktop Bottom Pill Dots */}
        <div className="absolute inset-x-0 bottom-6 z-30 flex items-center justify-center gap-2.5">
          {safeSlides.map((slide, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={`dot-d-${slide.id || idx}`}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`Slide ${idx + 1}`}
                className={`h-2 rounded-full transition-all duration-300 ${
                  active
                    ? 'w-10 bg-gradient-to-r from-[#60A5FA] via-[#FFFDF8] to-[#FBBF24] shadow-lg'
                    : 'w-2.5 bg-white/55 hover:bg-white'
                }`}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
