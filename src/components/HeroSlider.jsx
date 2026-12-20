import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ArrowRight, Sparkles } from 'lucide-react';
import Hero3DCanvas from './Hero3DCanvas';
import { DEFAULT_SLIDES } from '../data/defaultCatalog';

const EXCLUDED_SLIDE_IMAGES = new Set([
  '/images/hero-cream.jpg',
  '/images/whipping-cream-prime.jpg',
]);

/**
 * Full-Screen Responsive Continuous Auto Slider:
 * - Shows 100% of every image cleanly (object-contain + full-bleed ambient blurred backdrop)
 *   so zero product packaging or text is cropped on mobile, tablet, or desktop.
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
  const filteredSlides = rawSlides.filter((s) => !EXCLUDED_SLIDE_IMAGES.has(s.image_url));
  const safeSlides = (filteredSlides.length > 0 ? filteredSlides : DEFAULT_SLIDES).map((s, idx) => ({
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
      className="relative h-[100dvh] min-h-[600px] w-full overflow-hidden bg-[#140C07]"
    >
      {/* Live 3D Floating Pearls & Smooth Parallax Across All Screens */}
      <Hero3DCanvas accentColor={current?.theme_accent || '#C58B46'} slideIndex={activeIndex} />

      {/* 100% Full-Screen Continuous Sliding Track */}
      <div
        className="flex h-full w-full transition-transform duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{ transform: `translateX(-${activeIndex * 100}%)` }}
      >
        {safeSlides.map((slide, idx) => (
          <div key={slide.id || idx} className="relative h-full w-full shrink-0 overflow-hidden">
            {/* Ambient Full-Screen Blurred Backdrop */}
            <img
              src={slide.image_url}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-50 blur-2xl"
            />

            {/* Smooth Directional Contrast Gradient */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#120A05]/92 via-[#120A05]/38 to-[#0F172A]/25 md:bg-gradient-to-r md:from-[#120A05]/85 md:via-[#120A05]/35 md:to-transparent" />

            {/* Crisp 100% Uncropped High-Quality Product Photo */}
            <div className="relative z-10 flex h-full w-full items-start justify-center px-4 pt-20 pb-64 sm:px-10 sm:pt-24 sm:pb-60 md:items-center md:justify-end md:pt-20 md:pr-12 md:pb-12 md:pl-[44%] lg:pr-20">
              <img
                src={slide.image_url}
                alt={slide.title}
                className="animate-ken-burns max-h-full max-w-full rounded-2xl object-contain shadow-[0_24px_70px_rgba(0,0,0,0.45)]"
              />
            </div>
          </div>
        ))}
      </div>

      {/* Smooth Animated Aurora Glow Behind Left Text */}
      <div
        className="animate-aurora-drift pointer-events-none absolute bottom-10 -left-12 z-20 h-64 w-64 rounded-full blur-[95px] md:top-1/3 md:bottom-auto md:h-96 md:w-96 md:blur-[120px]"
        style={{
          background: `radial-gradient(circle, ${current?.theme_accent || '#F4B942'}55 0%, rgba(37,99,235,0.28) 60%, transparent 100%)`,
        }}
      />

      {/* LEFT-ALIGNED VIVID GRADIENT FLOATING TEXT (ALL SCREENS) */}
      <div className="pointer-events-none absolute inset-x-0 bottom-14 z-30 flex items-end px-5 md:inset-y-0 md:right-auto md:bottom-auto md:left-0 md:items-center md:px-14 lg:px-20">
        <div
          key={current?.id || activeIndex}
          className="animate-hero-text pointer-events-auto max-w-md text-left sm:max-w-lg lg:max-w-xl"
          style={{ filter: 'drop-shadow(0 6px 22px rgba(0, 0, 0, 0.7))' }}
        >
          <div className="inline-flex items-center gap-1.5 text-[10px] font-extrabold tracking-[0.18em] uppercase sm:gap-2 sm:text-xs sm:tracking-[0.26em]">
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
            className="font-serif-display mt-2 bg-clip-text text-2xl leading-[1.08] font-extrabold tracking-wide text-transparent uppercase sm:mt-3 sm:text-4xl lg:text-5xl xl:text-6xl"
            style={{
              backgroundImage:
                'linear-gradient(95deg, #FFFFFF 0%, #7DD3FC 34%, #FDE047 68%, #F59E0B 100%)',
            }}
          >
            {current?.title}
          </h1>

          <p
            className="mt-2 max-w-md bg-clip-text text-xs leading-relaxed font-semibold text-transparent sm:mt-3 sm:text-sm lg:text-base"
            style={{
              backgroundImage: 'linear-gradient(90deg, #FFFDF8 0%, #BAE6FD 52%, #FDE68A 100%)',
            }}
          >
            {current?.subtitle}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2.5 sm:mt-6 sm:gap-3.5">
            <button
              type="button"
              onClick={onNavigateCollection}
              className="shimmer-btn inline-flex items-center gap-2 border border-[#FFFDF8]/75 bg-white/15 px-4 py-2 text-[10px] font-bold tracking-[0.15em] text-[#FFFDF8] uppercase backdrop-blur-sm transition hover:bg-[#FFFDF8] hover:text-[#2B1D14] sm:px-6 sm:py-3 sm:text-xs sm:tracking-[0.2em]"
            >
              [ COLLECTION ]
            </button>

            <button
              type="button"
              onClick={() => (linkedProduct ? onSelectProduct(linkedProduct) : onNavigateCollection())}
              className="shimmer-btn inline-flex items-center gap-2 border border-[#FDE68A]/85 bg-gradient-to-r from-[#2563EB]/90 via-[#8B5A2B]/90 to-[#D49B54]/95 px-4 py-2 text-[10px] font-bold tracking-[0.15em] text-[#FFFDF8] uppercase shadow-xl backdrop-blur-sm transition hover:brightness-110 sm:px-6 sm:py-3 sm:text-xs sm:tracking-[0.2em]"
            >
              <span>[ {current?.cta_text || 'VIEW PRODUCT'} ]</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Responsive Navigation Arrows */}
      <button
        type="button"
        onClick={goPrev}
        aria-label="Previous Slide"
        className="absolute bottom-4 left-4 z-30 flex h-9 w-9 items-center justify-center rounded-full border border-white/45 bg-black/35 text-white backdrop-blur-md transition hover:scale-110 hover:bg-white hover:text-[#2B1D14] md:top-1/2 md:bottom-auto md:left-5 md:h-11 md:w-11 md:-translate-y-1/2"
      >
        <ChevronLeft className="h-4 w-4 md:h-5 md:w-5" />
      </button>
      <button
        type="button"
        onClick={goNext}
        aria-label="Next Slide"
        className="absolute right-4 bottom-4 z-30 flex h-9 w-9 items-center justify-center rounded-full border border-white/45 bg-black/35 text-white backdrop-blur-md transition hover:scale-110 hover:bg-white hover:text-[#2B1D14] md:top-1/2 md:right-5 md:bottom-auto md:h-11 md:w-11 md:-translate-y-1/2"
      >
        <ChevronRight className="h-4 w-4 md:h-5 md:w-5" />
      </button>

      {/* Bottom Pill Dots */}
      <div className="absolute inset-x-0 bottom-6 z-30 flex items-center justify-center gap-2 sm:gap-2.5">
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
