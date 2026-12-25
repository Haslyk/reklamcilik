'use client';

import { useState, type CSSProperties } from 'react';
import { KARTELA_COLORS } from '@/lib/siteData';

/**
 * Tasarım 10 — Minimal, kurumsal renk kartelası yelpazesi.
 * Kısa metin, anlık renk dönüşümü ve kurumsal uygulama önizlemeleri.
 */
export function ColorKartelaSection() {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const active = KARTELA_COLORS[selectedIdx];
  const count = KARTELA_COLORS.length;

  const handleSelect = (idx: number) => {
    const update = () => setSelectedIdx(idx);
    if (
      typeof document !== 'undefined' &&
      'startViewTransition' in document &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      (document as Document & { startViewTransition: (cb: () => void) => void }).startViewTransition(update);
    } else {
      update();
    }
  };

  return (
    <section
      id="kartela"
      style={{ '--kartela-accent': active.hex } as CSSProperties}
      className="relative overflow-hidden border-t border-white/[0.08] bg-[#07090e] py-20 md:pl-14"
    >
      {/* Subtle architectural ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-15 transition-colors duration-500"
        style={{
          background: `radial-gradient(ellipse 65% 55% at 72% 50%, ${active.hex}, transparent 75%)`,
        }}
      />

      <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-[0.95fr_1.05fr] lg:px-8">
        {/* Left: Ultra-Concise Corporate Copy + 4 Applications */}
        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.26em] text-slate-400">
            RAL &amp; CMYK KARTELA
          </span>
          <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Marka <span style={{ color: active.hex }}>renginizi</span> seçin.
          </h2>
          <p className="mt-2.5 text-sm text-slate-400">
            Tabeladan araç giydirmeye tek kurumsal ton.
          </p>

          {/* Compact Swatch Code Bar */}
          <div className="mt-6 inline-flex items-center gap-3.5 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5">
            <span
              className="h-9 w-9 rounded-lg border border-white/20 shadow transition-colors duration-300"
              style={{ backgroundColor: active.hex }}
            />
            <div>
              <div className="font-display text-sm font-bold text-white">{active.name}</div>
              <div className="font-mono text-[11px] text-slate-400">
                {active.ral} • {active.hex.toUpperCase()} • {active.cmyk}
              </div>
            </div>
          </div>

          {/* 4 Minimal Corporate Mockups */}
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-white/[0.08] bg-[#0d1017] p-3">
              <div className="flex h-14 items-center justify-center rounded-lg bg-[#07090e]">
                <span
                  className="font-display text-xs font-bold tracking-widest transition-all duration-300"
                  style={{ color: active.hex, textShadow: `0 0 12px ${active.hex}99` }}
                >
                  MARKA
                </span>
              </div>
              <div className="mt-2 text-[11px] font-medium text-slate-400">Kutu Harf</div>
            </div>

            <div className="rounded-xl border border-white/[0.08] bg-[#0d1017] p-3">
              <div className="flex h-14 items-end justify-center rounded-lg bg-[#07090e] pb-1">
                <div
                  className="flex h-11 w-6 flex-col items-center justify-between rounded-t-sm p-1 transition-colors duration-300"
                  style={{ backgroundColor: active.hex }}
                >
                  <span className="h-1 w-3.5 rounded-full bg-white/90" />
                  <span className="h-1 w-2.5 rounded-full bg-black/30" />
                </div>
              </div>
              <div className="mt-2 text-[11px] font-medium text-slate-400">Totem</div>
            </div>

            <div className="rounded-xl border border-white/[0.08] bg-[#0d1017] p-3">
              <div className="flex h-14 items-center justify-center rounded-lg bg-[#07090e] px-2">
                <div className="relative h-8 w-full overflow-hidden rounded bg-slate-200">
                  <div
                    className="absolute inset-y-0 left-0 -ml-2 w-3/5 -skew-x-12 transition-colors duration-300"
                    style={{ backgroundColor: active.hex }}
                  />
                  <div className="absolute right-1.5 top-1.5 h-2.5 w-3.5 rounded-sm bg-slate-800/80" />
                </div>
              </div>
              <div className="mt-2 text-[11px] font-medium text-slate-400">Araç Folyo</div>
            </div>

            <div className="rounded-xl border border-white/[0.08] bg-[#0d1017] p-3">
              <div className="flex h-14 items-center justify-center rounded-lg bg-[#07090e]">
                <div
                  className="flex h-9 w-14 flex-col justify-between rounded border border-white/15 p-1.5 transition-colors duration-300"
                  style={{ backgroundColor: active.hex, color: active.text }}
                >
                  <span className="text-[7px] font-extrabold tracking-widest">KURUMSAL</span>
                  <span className="h-0.5 w-7 rounded bg-current opacity-60" />
                </div>
              </div>
              <div className="mt-2 text-[11px] font-medium text-slate-400">Matbaa</div>
            </div>
          </div>
        </div>

        {/* Right: Interactive Fanning Swatch Deck */}
        <div className="relative flex flex-col items-center">
          <div
            role="radiogroup"
            aria-label="Renk kartelası"
            className="relative flex h-[350px] w-full max-w-[440px] items-end justify-center sm:h-[400px]"
          >
            {KARTELA_COLORS.map((swatch, idx) => {
              const isSelected = idx === selectedIdx;
              const angle = -54 + (108 * idx) / (count - 1);
              return (
                <button
                  key={swatch.hex}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  aria-label={`${swatch.name} ${swatch.ral}`}
                  onClick={() => handleSelect(idx)}
                  style={{
                    transform: `rotate(${angle.toFixed(1)}deg) translateY(${isSelected ? '-32px' : '0px'})`,
                    zIndex: isSelected ? 30 : idx + 1,
                  }}
                  className="absolute bottom-3 h-[265px] w-[100px] origin-[50%_calc(100%-24px)] overflow-hidden rounded-xl border border-black/30 bg-white text-left text-slate-900 shadow-2xl transition-transform duration-300 ease-out hover:-translate-y-4 focus-visible:outline-2 focus-visible:outline-amber-400 sm:h-[300px] sm:w-[114px]"
                >
                  <span className="block h-[68%] w-full" style={{ backgroundColor: swatch.hex }} />
                  <span className="block px-2 pt-2">
                    <strong className="block truncate text-[11px] font-extrabold text-slate-900">
                      {swatch.name}
                    </strong>
                    <small className="block font-mono text-[9px] text-slate-500">{swatch.ral}</small>
                  </span>
                  <span
                    aria-hidden="true"
                    className="absolute bottom-2.5 left-1/2 h-4 w-4 -translate-x-1/2 rounded-full border border-slate-400 bg-radial from-slate-200 via-slate-400 to-slate-600"
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
