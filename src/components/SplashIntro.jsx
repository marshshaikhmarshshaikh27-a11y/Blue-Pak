import { useEffect, useState } from 'react';

/**
 * Full-page Blue-Pak Official Logo Splash & Page-Transition Loader.
 * Seamless pure white studio backdrop matching the official BLUE PAK® Butter logo.
 */
export default function SplashIntro({ label = 'Preparing Pure Dairy...', duration = 1800, onComplete }) {
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    setExiting(false);
    const fadeStart = Math.max(400, duration - 420);
    const t1 = setTimeout(() => setExiting(true), fadeStart);
    const t2 = setTimeout(() => onComplete(), duration);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [duration, onComplete]);

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-white transition-all duration-500 ${
        exiting ? 'pointer-events-none scale-105 opacity-0' : 'opacity-100'
      }`}
    >
      {/* Subtle Outer Ambient Halos */}
      <div className="pointer-events-none absolute -top-32 -left-32 h-[380px] w-[380px] rounded-full bg-[#002B8C]/10 blur-[120px]" />
      <div className="pointer-events-none absolute -right-32 -bottom-32 h-[380px] w-[380px] rounded-full bg-[#D91E18]/10 blur-[120px]" />

      <div className="animate-splash-logo relative flex w-full max-w-md flex-col items-center px-6 text-center">
        {/* Seamless Official BLUE PAK® Butter Logo (zero clipping or tight frame) */}
        <img
          src="/images/bluepak-logo.jpg"
          alt="BLUE PAK® Butter"
          className="h-auto w-64 max-w-full object-contain mix-blend-multiply sm:w-80 md:w-96"
        />

        {/* Sleek Royal-Blue to Crimson Progress Bar */}
        <div className="mt-8 h-1.5 w-56 overflow-hidden rounded-full bg-[#002B8C]/12 sm:w-72">
          <div
            className="h-full w-full origin-left rounded-full bg-gradient-to-r from-[#002B8C] via-[#D91E18] to-[#D49B54]"
            style={{
              animation: `splashProgress ${Math.max(400, duration - 250)}ms cubic-bezier(0.4, 0, 0.2, 1) forwards`,
            }}
          />
        </div>
        <span className="mt-3 font-mono-tech text-[11px] font-bold tracking-[0.22em] text-[#002B8C]/80 uppercase">
          {label}
        </span>
      </div>
    </div>
  );
}
