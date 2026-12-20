import { useEffect, useState } from 'react';

/**
 * Full-page Blue-Pak Official Logo Splash & Page-Transition Loader.
 * Features the official BLUE PAK® Butter crest with bow & royal-blue/crimson branding.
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
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#FFFFFF] via-[#F4F8FF] to-[#FDF6EA] transition-all duration-500 ${
        exiting ? 'pointer-events-none scale-105 opacity-0' : 'opacity-100'
      }`}
    >
      {/* Ambient Royal Blue & Crimson/Gold Glow */}
      <div className="pointer-events-none absolute -top-28 -left-28 h-[380px] w-[380px] rounded-full bg-blue-400/20 blur-[120px]" />
      <div className="pointer-events-none absolute -right-28 -bottom-28 h-[380px] w-[380px] rounded-full bg-rose-400/15 blur-[120px]" />

      <div className="animate-splash-logo relative flex flex-col items-center px-6 text-center">
        {/* Official BLUE PAK® Butter Logo Frame */}
        <div className="relative rounded-[2rem] bg-gradient-to-br from-[#002B8C]/25 via-[#D91E18]/25 to-[#D49B54]/35 p-[2px] shadow-[0_28px_75px_rgba(0,43,140,0.16)]">
          <div className="overflow-hidden rounded-[1.9rem] bg-white px-6 py-5 sm:px-10 sm:py-7">
            <img
              src="/images/bluepak-logo.jpg"
              alt="BLUE PAK® Butter"
              className="h-auto w-56 object-contain sm:w-72 md:w-80"
            />
          </div>
        </div>

        {/* Sleek Royal-Blue to Crimson Progress Bar */}
        <div className="mt-8 h-1.5 w-60 overflow-hidden rounded-full bg-[#002B8C]/12 sm:w-72">
          <div
            className="h-full w-full origin-left rounded-full bg-gradient-to-r from-[#002B8C] via-[#D91E18] to-[#D49B54]"
            style={{
              animation: `splashProgress ${Math.max(400, duration - 250)}ms cubic-bezier(0.4, 0, 0.2, 1) forwards`,
            }}
          />
        </div>
        <span className="mt-3 font-mono-tech text-[11px] font-bold tracking-[0.24em] text-[#002B8C]/80 uppercase">
          {label}
        </span>
      </div>
    </div>
  );
}
