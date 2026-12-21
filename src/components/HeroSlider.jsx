import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import Hero3DCanvas from './Hero3DCanvas';
import { DEFAULT_SLIDES } from '../data/defaultCatalog';

const EXCLUDED_SLIDE_IMAGES = new Set([
  '/images/hero-cream.jpg',
  '/images/whipping-cream-prime.jpg',
]);

/**
 * Full-Screen Cross-Fade Slider matching the reference video:
 * - Full-bleed responsive slides (100vw x full hero height) with smooth opacity cross-fade.
 * - Clean centered vertical stack: subtle eyebrow, crisp gradient headline, short subtitle,
 *   and framed [ COLLECTION ] / [ VIEW PRODUCT ] buttons safely padded from side arrows.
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
      className="relative h-[88dvh] min-h-[540px] w-full overflow-hidden bg-[#140C07] sm:h-screen sm:min-h-[640px]"
    >
      {/* Subtle 3D Floating Pearls */}
      <Hero3DCanvas accentColor={current?.theme_accent || '#C58B46'} slideIndex={activeIndex} />

      {/* Full-Screen Cross-Fading Background Slides (just like video) */}
      {safeSlides.map((slide, idx) => {
        const isActive = idx === activeIndex;
        return (
          <div
            key={slide.id || idx}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              isActive ? 'z-10 opacity-100' : 'pointer-events-none z-0 opacity-0'
            }`}
          >
            <img
              src={slide.image_url}
              alt={slide.title}
              className="h-full w-full object-cover object-center"
            />
            {/* Balanced dark scrim matching video contrast so images shine & text stays crisp */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/50 via-black/35 to-black/65" />
          </div>
        );
      })}

      {/* Centered Content Block Safely Padded Away From Navbar & Arrows */}
      <div className="relative z-30 flex h-full w-full items-center justify-center px-12 pt-16 pb-14 sm:px-20">
        <div
          key={current?.id || activeIndex}
          className="animate-hero-text mx-auto flex w-full max-w-3xl flex-col items-center text-center"
          style={{ filter: 'drop-shadow(0 4px 18px rgba(0, 0, 0, 0.55))' }}
        >
          <div className="inline-flex max-w-full items-center justify-center gap-1.5 text-[10px] font-bold tracking-[0.2em] uppercase sm:text-xs sm:tracking-[0.28em]">
            <Sparkles className="h-3 w-3 shrink-0 text-[#FDE047]" />
            <span
              className="truncate bg-clip-text text-transparent"
              style={{
                backgroundImage: 'linear-gradient(90deg, #BAE6FD 0%, #FFFBEB 50%, #FBBF24 100%)',
              }}
            >
              {current?.eyebrow}
            </span>
          </div>

          <h1
            className="font-serif-display mt-3 w-full break-words bg-clip-text text-2xl leading-[1.12] font-extrabold tracking-wide text-transparent uppercase sm:text-5xl lg:text-[3.4rem]"
            style={{
              backgroundImage:
                'linear-gradient(95deg, #FFFFFF 0%, #BAE6FD 35%, #FDE047 70%, #F59E0B 100%)',
            }}
          >
            {current?.title}
          </h1>

          <p
            className="mt-3 max-w-xl bg-clip-text text-xs leading-relaxed font-medium text-transparent sm:mt-4 sm:text-base"
            style={{
              backgroundImage: 'linear-gradient(90deg, #FFFDF8 0%, #E0F2FE 55%, #FDE68A 100%)',
            }}
          >
            {current?.subtitle}
          </p>

          {/* Video-Style Framed Rectangular Action Buttons */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 sm:mt-8 sm:gap-4">
            <button
              type="button"
              onClick={onNavigateCollection}
              className="shimmer-btn inline-flex items-center justify-center border border-[#FDE68A]/75 bg-black/30 px-5 py-2.5 text-[11px] font-bold tracking-[0.18em] text-[#FDE68A] uppercase backdrop-blur-sm transition hover:bg-[#FDE68A] hover:text-[#2B1D14] sm:px-7 sm:py-3 sm:text-xs"
            >
              [ COLLECTION ]
            </button>

            <button
              type="button"
              onClick={() => (linkedProduct ? onSelectProduct(linkedProduct) : onNavigateCollection())}
              className="shimmer-btn inline-flex items-center justify-center border border-white/75 bg-white/15 px-5 py-2.5 text-[11px] font-bold tracking-[0.18em] text-white uppercase backdrop-blur-sm transition hover:bg-white hover:text-[#2B1D14] sm:px-7 sm:py-3 sm:text-xs"
            >
              [ {current?.cta_text || 'VIEW DEALS'} ]
            </button>
          </div>
        </div>
      </div>

      {/* Circular Side Arrows (matching video) */}
      <button
        type="button"
        onClick={goPrev}
        aria-label="Previous Slide"
        className="absolute top-1/2 left-2.5 z-30 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-black/35 text-white backdrop-blur-md transition hover:scale-110 hover:bg-white hover:text-[#2B1D14] sm:left-6 sm:h-11 sm:w-11"
      >
        <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" />
      </button>
      <button
        type="button"
        onClick={goNext}
        aria-label="Next Slide"
        className="absolute top-1/2 right-2.5 z-30 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-black/35 text-white backdrop-blur-md transition hover:scale-110 hover:bg-white hover:text-[#2B1D14] sm:right-6 sm:h-11 sm:w-11"
      >
        <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" />
      </button>

      {/* Bottom Elongated Pill Dots */}
      <div className="absolute inset-x-0 bottom-5 z-30 flex items-center justify-center gap-2 sm:bottom-6 sm:gap-2.5">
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
