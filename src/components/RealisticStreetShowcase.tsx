'use client';

import { useState } from 'react';
import { Moon, Pause, Play, Sun } from 'lucide-react';
import { STREET_SHOPS, type StreetShop } from '@/lib/siteData';

/**
 * Tema 8 — Kurumsal & Realistik Sonsuz Akan Mimari Cadde Vitrini.
 * - Tüm binalar tabandan kaldırıma tam oturur (items-end); kısa binalar havada durmaz.
 * - Farklı kat yükseklikleri (1-4 kat), farklı çatı/pencere mimarileri ve çeşitli dükkan türleri.
 * - Mouse hover'da durmaz; sadece üstteki Duraklat butonu ile istenirse durdurulabilir.
 */
function ArchitecturalFacade({ shop, idx, isNight }: { shop: StreetShop; idx: number; isNight: boolean }) {
  const upperFloors = Math.max(0, shop.stories - 1);

  return (
    <article className={`relative flex shrink-0 flex-col justify-end ${shop.widthClass}`}>
      {/* Distinct Architectural Roofline */}
      {shop.roofStyle === 'penthouse' && (
        <div className="mx-auto flex h-9 w-4/5 items-end justify-center border-x border-t border-white/15 bg-gradient-to-b from-slate-800/70 to-[#141821] px-4">
          <div className="h-5 w-full border-x border-t border-sky-300/20 bg-sky-200/10" />
        </div>
      )}
      {shop.roofStyle === 'mansard' && (
        <div
          className="h-7 w-full border-t border-white/15 bg-gradient-to-b from-[#1a1d24] to-[#262a34]"
          style={{ clipPath: 'polygon(5% 0%, 95% 0%, 100% 100%, 0% 100%)' }}
        />
      )}
      {shop.roofStyle === 'cornice' && (
        <div className="h-4 w-[103%] -ml-[1.5%] border-y border-white/15 bg-[#1b1f29] shadow-md" />
      )}
      {shop.roofStyle === 'flat' && (
        <div className="h-2.5 w-full border-t border-white/15 bg-[#12161f]" />
      )}

      {/* Upper Building Stories (1 to 3 upper floors above ground shop) */}
      {upperFloors > 0 && (
        <div
          style={{ backgroundColor: shop.facadeBg }}
          className={`facade-${shop.facadeTexture} relative border-x border-black/65 px-5 py-5 shadow-2xl`}
        >
          <div className="space-y-3.5">
            {Array.from({ length: upperFloors }).map((_, floorIdx) => (
              <div
                key={floorIdx}
                className={`grid gap-2.5 ${
                  shop.windowStyle === 'curtain'
                    ? 'grid-cols-4 gap-1.5'
                    : shop.windowStyle === 'wide'
                      ? 'grid-cols-2'
                      : 'grid-cols-3'
                }`}
              >
                {Array.from({
                  length: shop.windowStyle === 'curtain' ? 4 : shop.windowStyle === 'wide' ? 2 : 3,
                }).map((__, wIdx) => {
                  const lit = (idx + floorIdx + wIdx) % 3 !== 1;
                  return (
                    <div
                      key={wIdx}
                      className={`relative h-11 overflow-hidden border transition-all duration-500 ${
                        shop.windowStyle === 'arched' ? 'rounded-t-full' : 'rounded-[1px]'
                      } ${
                        isNight
                          ? lit
                            ? 'border-slate-700/80 bg-gradient-to-b from-amber-200/35 via-amber-100/15 to-slate-900/90'
                            : 'border-slate-800 bg-slate-950/90'
                          : 'border-slate-500/50 bg-gradient-to-br from-sky-200/30 via-slate-400/20 to-slate-700/40'
                      }`}
                    >
                      <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.06] to-transparent" />
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Fascia / Signage Band */}
      <div
        style={{ backgroundColor: shop.facadeBg }}
        className={`facade-${shop.facadeTexture} relative border-x border-black/65 px-4 py-3.5`}
      >
        {/* Projecting Side Blade Sign for Barber */}
        {shop.signStyle === 'blade' && (
          <div
            aria-hidden="true"
            className="absolute -right-7 top-1/2 z-20 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-sky-400/60 bg-[#0d111a] text-[8px] font-extrabold tracking-widest text-sky-300 shadow-lg"
            style={{
              boxShadow: isNight ? '0 0 18px rgba(56,189,248,0.5)' : '0 4px 10px rgba(0,0,0,0.4)',
            }}
          >
            CLUB
          </div>
        )}

        {/* Projecting Green LED Cross for Pharmacy */}
        {shop.signStyle === 'pharmacy' && (
          <div
            aria-hidden="true"
            className="absolute -right-5 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-lg border border-emerald-400/70 bg-[#071912] text-xl font-black text-emerald-400"
            style={{
              boxShadow: isNight ? '0 0 22px rgba(16,185,129,0.75)' : '0 4px 10px rgba(0,0,0,0.4)',
            }}
          >
            +
          </div>
        )}

        <div className="relative">
          {isNight && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-4 rounded-xl opacity-35 blur-xl"
              style={{ backgroundColor: shop.glowColor }}
            />
          )}

          <div
            style={{
              backgroundColor: shop.signStyle === 'frameless' ? 'transparent' : shop.signBg,
              borderColor:
                shop.signStyle === 'frameless'
                  ? 'transparent'
                  : shop.signStyle === 'lightbox'
                    ? 'rgba(255,255,255,0.35)'
                    : isNight
                      ? `${shop.glowColor}55`
                      : 'rgba(255,255,255,0.18)',
              boxShadow:
                shop.signStyle === 'frameless'
                  ? 'none'
                  : shop.signStyle === 'lightbox' && isNight
                    ? `0 0 32px ${shop.glowColor}88, inset 0 0 18px rgba(255,255,255,0.28)`
                    : isNight
                      ? `0 10px 26px rgba(0,0,0,0.75), 0 0 20px ${shop.glowColor}33`
                      : '0 6px 16px rgba(0,0,0,0.45)',
            }}
            className="relative flex min-h-[70px] flex-col items-center justify-center rounded border px-4 py-2.5 text-center"
          >
            <span
              style={{
                color: shop.signText,
                textShadow: isNight
                  ? `0 0 8px ${shop.glowColor}cc, 0 0 20px ${shop.glowColor}66, 0 2px 3px rgba(0,0,0,0.9)`
                  : '0 1px 2px rgba(0,0,0,0.5)',
              }}
              className={`${
                shop.signStyle === 'neon' ? 'font-neon text-2xl' : 'font-display text-base sm:text-lg tracking-[0.12em]'
              } font-bold leading-tight`}
            >
              {shop.signTitle}
            </span>
            <span className="mt-1 text-[9px] font-semibold uppercase tracking-[0.24em] text-slate-300/80">
              {shop.signSub}
            </span>
          </div>
        </div>
      </div>

      {/* Slim Architectural Canopy */}
      <div className="relative z-10 h-2.5 w-full border-y border-white/10 bg-[#12161f] shadow-[0_10px_18px_rgba(0,0,0,0.75)]" />

      {/* Ground Floor Storefront — All sit flush on the sidewalk */}
      <div className="relative grid h-40 grid-cols-[1fr_76px] gap-2 border-x border-black/75 bg-[#0b0e14] p-2.5">
        <div className="relative flex flex-col justify-end overflow-hidden border border-slate-700/50 bg-gradient-to-b from-slate-800/45 via-slate-900/85 to-black p-3">
          {isNight && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-20 opacity-20"
              style={{
                background: `radial-gradient(ellipse at 50% 0%, ${shop.glowColor}, transparent 75%)`,
              }}
            />
          )}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-6 -top-8 h-52 w-20 rotate-25 bg-gradient-to-r from-transparent via-white/[0.06] to-transparent"
          />
          <span className="relative z-10 text-[11px] font-semibold tracking-wide text-slate-200">
            {shop.category}
          </span>
          <div className="relative z-10 mt-1.5 flex flex-wrap gap-1">
            {shop.materials.map((m) => (
              <span
                key={m}
                className="rounded border border-white/10 bg-black/50 px-1.5 py-0.5 text-[9px] text-slate-400"
              >
                {m}
              </span>
            ))}
          </div>
        </div>

        {/* Store Entrance Door */}
        <div className="relative flex flex-col justify-between border border-slate-700/50 bg-gradient-to-b from-slate-800/40 to-black p-2">
          <div className="h-20 border border-white/[0.06] bg-white/[0.02]" />
          <div className="ml-auto h-7 w-0.5 rounded-full bg-slate-400/70" />
        </div>
      </div>
    </article>
  );
}

export function RealisticStreetShowcase() {
  const [isNight, setIsNight] = useState(true);
  const [playing, setPlaying] = useState(true);

  const duplicated = [...STREET_SHOPS, ...STREET_SHOPS];

  return (
    <section
      id="cadde"
      className="relative overflow-hidden border-t border-white/[0.08] bg-[#06080d] py-20 md:pl-12"
    >
      {/* Minimal Corporate Header */}
      <div className="mx-auto mb-10 flex max-w-7xl flex-wrap items-end justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.26em] text-amber-400/90">
            MİMARİ CEPHE UYGULAMALARI
          </span>
          <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Bütün caddenin tabelacısı.
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsNight((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-amber-400/50"
          >
            {isNight ? <Moon className="h-3.5 w-3.5 text-amber-300" /> : <Sun className="h-3.5 w-3.5 text-sky-300" />}
            <span>{isNight ? 'Gece' : 'Gündüz'}</span>
          </button>

          <button
            type="button"
            onClick={() => setPlaying((v) => !v)}
            aria-label={playing ? 'Akışı duraklat' : 'Akışı devam ettir'}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-amber-400/50"
          >
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{playing ? 'Duraklat' : 'Oynat'}</span>
          </button>
        </div>
      </div>

      {/* Auto-Scrolling Infinite Architectural Street */}
      <div
        className={`relative overflow-hidden border-y border-white/10 bg-gradient-to-b transition-colors duration-700 ${
          isNight
            ? 'from-[#04060c] via-[#0a101d] to-[#111929]'
            : 'from-[#476c8a] via-[#7ea1bc] to-[#c4d5e3]'
        }`}
      >
        {/* Subtle edge fades */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-20 w-16 bg-gradient-to-r from-[#06080d] to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-20 w-16 bg-gradient-to-l from-[#06080d] to-transparent"
        />

        {/* Continuous Marquee Track — items-end keeps every building grounded on the sidewalk */}
        <div className={`street-track items-end gap-2.5 pb-16 pt-12 ${playing ? 'is-running' : ''}`}>
          {duplicated.map((shop, idx) => (
            <ArchitecturalFacade
              key={`${shop.id}-${idx}`}
              shop={shop}
              idx={idx}
              isNight={isNight}
            />
          ))}
        </div>

        {/* Architectural Granite Curb & Asphalt Road */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-b from-[#20242e] via-[#14171f] to-[#0a0c11]"
        >
          <div className="h-1.5 w-full border-y border-white/10 bg-[#2e3440]" />
          <div
            className="mx-auto mt-6 h-0.5 w-full opacity-25"
            style={{
              backgroundImage: 'repeating-linear-gradient(90deg, #e2e8f0 0 40px, transparent 40px 96px)',
            }}
          />
        </div>
      </div>
    </section>
  );
}
