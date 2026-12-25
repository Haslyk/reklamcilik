'use client';

import { useEffect, useRef } from 'react';

/**
 * Tema 6'dan uyarlanan scroll takipli kesim bıçağı / kalem animasyonu.
 * Doğrudan DOM transform (translate3d + velocity rotate) ile 60fps pürüzsüz hareket eder.
 */
export function ScrollJourneyBlade() {
  const trackRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const bladeRef = useRef<HTMLDivElement>(null);
  const svgTipRef = useRef<SVGSVGElement>(null);
  const cmRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let current = 0;
    let target = 0;
    let lastScroll = window.scrollY;
    let tilt = 0;
    let rafId: number | null = null;

    const applyPosition = (p: number, velocityTilt: number) => {
      const track = trackRef.current;
      const line = lineRef.current;
      const blade = bladeRef.current;
      const svgTip = svgTipRef.current;
      const cmEl = cmRef.current;
      if (!track || !line || !blade) return;

      const trackH = track.clientHeight;
      const y = p * trackH;

      line.style.height = `${y.toFixed(1)}px`;
      blade.style.transform = `translate3d(-50%, ${y.toFixed(1)}px, 0)`;
      if (svgTip) {
        svgTip.style.transform = `rotate(${velocityTilt.toFixed(1)}deg)`;
      }
      if (cmEl) {
        cmEl.textContent = `${Math.round(window.scrollY / 35)}cm`;
      }
    };

    const tick = () => {
      rafId = null;
      const diff = target - current;
      current += diff * (reduced ? 1 : 0.16);
      tilt *= 0.86;

      applyPosition(current, tilt);

      if (!reduced && (Math.abs(diff) > 0.0005 || Math.abs(tilt) > 0.15)) {
        rafId = requestAnimationFrame(tick);
      } else {
        current = target;
        tilt = 0;
        applyPosition(current, 0);
      }
    };

    const onScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const sy = window.scrollY;
      const delta = sy - lastScroll;
      lastScroll = sy;

      target = Math.min(1, Math.max(0, sy / maxScroll));
      tilt = Math.max(-18, Math.min(18, delta * 0.45));

      if (rafId === null) {
        rafId = requestAnimationFrame(tick);
      }
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    const ro = new ResizeObserver(onScroll);
    ro.observe(document.body);

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      ro.disconnect();
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <aside
      aria-hidden="true"
      className="pointer-events-none fixed bottom-0 left-0 top-16 z-40 hidden w-12 select-none md:flex flex-col items-center border-r border-white/[0.08] bg-[#07090e]/80 backdrop-blur-sm"
    >
      {/* Subtle architectural millimeter ticks */}
      <div
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            'repeating-linear-gradient(180deg, #94a3b8 0 1px, transparent 1px 40px), repeating-linear-gradient(180deg, #64748b 0 1px, transparent 1px 8px)',
          backgroundSize: '12px 100%, 6px 100%',
          backgroundPosition: 'right top',
          backgroundRepeat: 'no-repeat',
        }}
      />

      {/* Inner vertical travel track (from 10% to 88% of rail height) */}
      <div ref={trackRef} className="relative my-14 w-full flex-1">
        {/* Dashed uncut guide */}
        <div className="absolute inset-y-0 left-1/2 w-[1px] -translate-x-1/2 border-l border-dashed border-white/20" />

        {/* Glowing cut trail drawn as you scroll */}
        <div
          ref={lineRef}
          className="absolute left-1/2 top-0 w-[2.5px] -translate-x-1/2 rounded-full bg-gradient-to-b from-amber-400 via-amber-300 to-sky-400 shadow-[0_0_12px_rgba(245,158,11,0.75)]"
          style={{ height: '0px' }}
        />

        {/* Animated Moving Plotter Pen / Blade */}
        <div
          ref={bladeRef}
          className="absolute left-1/2 top-0 will-change-transform"
          style={{ transform: 'translate3d(-50%, 0px, 0)' }}
        >
          <div className="relative -translate-y-full flex flex-col items-center">
            <svg
              ref={svgTipRef}
              width="26"
              height="56"
              viewBox="-15 -88 30 90"
              className="origin-bottom drop-shadow-[0_6px_12px_rgba(0,0,0,0.9)]"
            >
              <rect x="-12" y="-86" width="24" height="36" rx="5" fill="#1e293b" stroke="#64748b" strokeWidth="1.5" />
              <rect x="-4" y="-75" width="8" height="3.5" rx="1.5" fill="#38bdf8" />
              <rect x="-9" y="-50" width="18" height="28" rx="2" fill="#f59e0b" />
              <rect x="-9" y="-36" width="18" height="3.5" fill="#b45309" />
              <path d="M0 0 L7.5 -22 H-7.5 Z" fill="#f1f5f9" />
              <path d="M0 0 L7.5 -22 H0 Z" fill="#94a3b8" />
            </svg>
            <span className="-mt-1 h-2 w-2 rounded-full bg-amber-300 shadow-[0_0_12px_3px_rgba(251,191,36,0.95)]" />
          </div>

          <div
            ref={cmRef}
            className="mt-1.5 rounded bg-amber-400 px-1 py-0.5 text-center font-mono text-[9px] font-extrabold leading-none text-slate-950 shadow"
          >
            0cm
          </div>
        </div>
      </div>
    </aside>
  );
}
