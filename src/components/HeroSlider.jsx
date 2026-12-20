import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ArrowRight, Sparkles } from 'lucide-react';
import Hero3DCanvas from './Hero3DCanvas';
import { DEFAULT_SLIDES } from '../data/defaultCatalog';

/**
 * 100% Full-Screen Responsive Continuous Auto Slider on Mobile, Tablet & Desktop:
 * - Full viewport height on all screens with smooth Ken Burns zoom, Three.js 3D pearls,
 *   animated aurora glow behind left-aligned gradient text, and touch swipe.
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

  const rawSlides = slides.length > 0 ? slides : DEFAULT_SLIDES;
  const safeSlides = rawSlides
    .filter((s) => s.image_url !== '/images/hero-cream.jpg')
    .map((s, idx) => ({
      ...DEFAULT_SLIDES[idx % DEFAULT_SLIDES.length],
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

  const current = safeSlides[activeIndex % Math.max(1, safeSlides.length)] || DEFAULT_SLIDES[0];
  const linkedProduct =
    products.find((p) => p.id === current?.product_id) ||
    products[activeIndex % Math.max(1, products.length)];

  const goPrev = () =>
    setActiveIndex((prev) => (prev - 1 + safeSlides.length) % Math.max(1, safeSlides.length));
  const goNext = () =>
    setActiveIndex((prev) => (prev + 1) % Math.max(1, safeSlides.length));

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
      className="relative h-[100dvh] min-h-[580px] w-full overflow-hidden bg-[#140C07]"
    >
      {/* Live 3D Floating Pearls & Smooth Parallax Across Mobile & Desktop */}
      <Hero3DCanvas accentColor={current?.theme_accent || '#C58B46'} slideIndex={activeIndex} />

      {/* 100% Full-Screen Continuous Sliding Track */}
      <div
        className="flex h-full w-full transition-transform duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{ transform: `translateX(-${activeIndex * 100}%)` }}
      >
        {safeSlides.map((slide, idx) => (
          <div key={slide.id || idx} className="relative h-full w-full shrink-0 overflow-hidden">
            <img
              src={slide.image_url}
              alt={slide.title}
              className="animate-ken-burns h-full w-full object-cover object-center"
            />
            {/* Smooth Directional Contrast Gradient (no solid box) */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#120A05]/85 via-[#120A05]/45 to-transparent sm:from-[#170E08]/78 sm:via-[#170E08]/38" />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#120A05]/70 via-transparent to-[#0F172A]/25" />
          </div>
        ))}
      </div>

      {/* Smooth Animated Aurora Glow Behind Left Text */}
      <div
        className="animate-aurora-drift pointer-events-none absolute top-1/3 -left-16 z-20 h-72 w-72 rounded-full blur-[95px] sm:h-96 sm:w-96 sm:blur-[120px]"
        style={{
          background: `radial-gradient(circle, ${current?.theme_accent || '#F4B942'}55 0%, rgba(37,99,235,0.28) 60%, transparent 100%)`,
        }}
      />

      {/* LEFT-ALIGNED VIVID GRADIENT FLOATING TEXT (ALL SCREENS) */}
      <div className="pointer-events-none absolute inset-y-0 left-0 z-30 flex items-center px-5 pt-12 pb-16 sm:px-14 sm:pt-0 sm:pb-0 lg:px-24">
        <div
          key={current?.id || activeIndex}
          className="animate-hero-text pointer-events-auto max-w-[88vw] text-left sm:max-w-xl lg:max-w-2xl"
          style={{ filter: 'drop-shadow(0 6px 22px rgba(0, 0, 0, 0.65))' }}
        >
          <div className="inline-flex items-center gap-1.5 text-[10px] font-extrabold tracking-[0.18em] uppercase sm:gap-2 sm:text-xs sm:tracking-[0.28em]">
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
            className="font-serif-display mt-2.5 bg-clip-text text-3xl leading-[1.08] font-extrabold tracking-wide text-transparent uppercase sm:mt-3 sm:text-5xl lg:text-6xl"
            style={{
              backgroundImage:
                'linear-gradient(95deg, #FFFFFF 0%, #7DD3FC 34%, #FDE047 68%, #F59E0B 100%)',
            }}
          >
            {current?.title}
          </h1>

          <p
            className="mt-3 max-w-md bg-clip-text text-xs leading-relaxed font-semibold text-transparent sm:mt-4 sm:max-w-xl sm:text-base lg:text-lg"
            style={{
              backgroundImage: 'linear-gradient(90deg, #FFFDF8 0%, #BAE6FD 52%, #FDE68A 100%)',
            }}
          >
            {current?.subtitle}
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-2.5 sm:mt-7 sm:gap-3.5">
            <button
              type="button"
              onClick={onNavigateCollection}
              className="shimmer-btn inline-flex items-center gap-2 border border-[#FFFDF8]/75 bg-white/15 px-4 py-2.5 text-[10px] font-bold tracking-[0.15em] text-[#FFFDF8] uppercase backdrop-blur-sm transition hover:bg-[#FFFDF8] hover:text-[#2B1D14] sm:px-6 sm:py-3 sm:text-xs sm:tracking-[0.2em]"
            >
              [ COLLECTION ]
            </button>

            <button
              type="button"
              onClick={() => (linkedProduct ? onSelectProduct(linkedProduct) : onNavigateCollection())}
              className="shimmer-btn inline-flex items-center gap-2 border border-[#FDE68A]/85 bg-gradient-to-r from-[#2563EB]/90 via-[#8B5A2B]/90 to-[#D49B54]/95 px-4 py-2.5 text-[10px] font-bold tracking-[0.15em] text-[#FFFDF8] uppercase shadow-xl backdrop-blur-sm transition hover:brightness-110 sm:px-6 sm:py-3 sm:text-xs sm:tracking-[0.2em]"
            >
              <span>[ {current?.cta_text || 'VIEW PRODUCT'} ]</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Responsive Arrows: bottom corners on mobile, centered edges on tablet/desktop */}
      <button
        type="button"
        onClick={goPrev}
        aria-label="Previous Slide"
        className="absolute bottom-5 left-4 z-30 flex h-9 w-9 items-center justify-center rounded-full border border-white/45 bg-black/35 text-white backdrop-blur-md transition hover:scale-110 hover:bg-white hover:text-[#2B1D14] sm:top-1/2 sm:bottom-auto sm:left-5 sm:h-11 sm:w-11 sm:-translate-y-1/2"
      >
        <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" />
      </button>
      <button
        type="button"
        onClick={goNext}
        aria-label="Next Slide"
        className="absolute right-4 bottom-5 z-30 flex h-9 w-9 items-center justify-center rounded-full border border-white/45 bg-black/35 text-white backdrop-blur-md transition hover:scale-110 hover:bg-white hover:text-[#2B1D14] sm:top-1/2 sm:right-5 sm:bottom-auto sm:h-11 sm:w-11 sm:-translate-y-1/2"
      >
        <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" />
      </button>

      {/* Bottom Pill Dots */}
      <div className="absolute inset-x-0 bottom-7 z-30 flex items-center justify-center gap-2 sm:bottom-6 sm:gap-2.5">
        {safeSlides.map((slide, idx) => {
          const active = idx === activeIndex;
          return (
            <button
              key={`dot-${slide.id || idx}`}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`Slide ${idx + 1}`}
              className={`h-2 rounded-full transition-all duration-300 ${
                active
                  ? 'w-8 bg-gradient-to-r from-[#60A5FA] via-[#FFFDF8] to-[#FBBF24] shadow-lg sm:w-10'
                  : 'w-2 bg-white/55 hover:bg-white sm:w-2.5'
              }`}
            />
          );
        })}
      </div>
    </section>
  );
}
