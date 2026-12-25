'use client';

import { useState, type CSSProperties } from 'react';
import { Power, ChevronDown } from 'lucide-react';

const LED_COLORS = [
  { hex: '#ffb443', label: 'Kehribar Altın' },
  { hex: '#ff4f86', label: 'Neon Pembe' },
  { hex: '#4cd4ff', label: 'Buz Mavisi' },
  { hex: '#5cf2a0', label: 'Zümrüt Yeşil' },
  { hex: '#ffffff', label: 'Saf Beyaz' },
];

export function LedHeroBanner() {
  const [text, setText] = useState('ETİKETAG');
  const [color, setColor] = useState(LED_COLORS[0].hex);
  const [isLit, setIsLit] = useState(true);

  const chars = Array.from(text.trim() ? text : ' ');
  const fontSizeClamp =
    chars.length <= 8
      ? 'clamp(3.4rem, 11.5vw, 9.8rem)'
      : chars.length <= 12
        ? 'clamp(2.5rem, 8.4vw, 7.4rem)'
        : 'clamp(2rem, 6.2vw, 5.4rem)';

  return (
    <section
      id="led-deneme"
      style={{ '--led-color': color } as CSSProperties}
      className={`led-brick-wall relative flex min-h-[88svh] flex-col justify-between overflow-hidden border-t border-white/[0.08] px-4 py-20 transition-all duration-500 sm:px-8 md:pl-16 ${
        isLit ? '' : 'is-off'
      }`}
    >
      {/* Minimal Corporate Headline */}
      <div className="relative z-10 mx-auto max-w-3xl text-center">
        <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-amber-400/90">
          CANLI LED TABELA DENEYİMİ
        </p>
        <h2 className="font-display mt-3 text-2xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
          Güneş batınca <span className="text-amber-400">tabelanız konuşur.</span>
        </h2>
      </div>

      {/* Live Interactive LED Signboard */}
      <div className="relative z-10 my-6 flex flex-1 items-center justify-center px-2">
        <div
          className="relative flex min-h-[160px] w-full max-w-5xl items-center justify-center rounded-2xl border border-white/10 bg-black/40 px-4 py-12 shadow-2xl backdrop-blur-[2px] sm:py-16"
          aria-live="polite"
        >
          <span className="absolute left-4 top-4 h-2 w-2 rounded-full bg-slate-500/70" aria-hidden="true" />
          <span className="absolute right-4 top-4 h-2 w-2 rounded-full bg-slate-500/70" aria-hidden="true" />
          <span className="absolute bottom-4 left-4 h-2 w-2 rounded-full bg-slate-500/70" aria-hidden="true" />
          <span className="absolute bottom-4 right-4 h-2 w-2 rounded-full bg-slate-500/70" aria-hidden="true" />

          <div
            className="font-neon select-none text-center leading-none tracking-wide"
            style={{ fontSize: fontSizeClamp }}
          >
            {chars.map((ch, idx) => (
              <span
                key={`${idx}-${ch}-${isLit}`}
                className="neon-char"
                style={{ '--delay': `${(idx * 0.04).toFixed(2)}s` } as CSSProperties}
              >
                {ch}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Sleek Minimal Control Bar */}
      <div className="relative z-10 mx-auto w-full max-w-3xl">
        <div className="flex flex-wrap items-center justify-center gap-4 rounded-2xl border border-white/12 bg-black/60 px-5 py-3.5 backdrop-blur-md sm:gap-6">
          <input
            type="text"
            value={text}
            maxLength={16}
            onChange={(e) => setText(e.target.value)}
            aria-label="Tabelanızda ne yazsın?"
            placeholder="Marka adınızı yazın..."
            autoComplete="off"
            spellCheck={false}
            className="w-56 rounded-xl border border-white/15 bg-slate-950/90 px-4 py-2 text-sm font-semibold text-white outline-none transition focus:border-amber-400"
          />

          <div className="flex items-center gap-2" role="group" aria-label="LED Rengi">
            {LED_COLORS.map((c) => {
              const active = color === c.hex;
              return (
                <button
                  key={c.hex}
                  type="button"
                  onClick={() => setColor(c.hex)}
                  aria-label={c.label}
                  aria-pressed={active}
                  style={{ backgroundColor: c.hex }}
                  className={`h-7 w-7 rounded-full transition-transform hover:scale-110 ${
                    active ? 'ring-2 ring-white ring-offset-2 ring-offset-slate-950 scale-110' : 'opacity-75 hover:opacity-100'
                  }`}
                />
              );
            })}
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={isLit}
            onClick={() => setIsLit((v) => !v)}
            className={`inline-flex h-9 items-center gap-2 rounded-xl border px-3.5 text-xs font-bold transition ${
              isLit
                ? 'border-amber-400/40 bg-amber-400/15 text-amber-200'
                : 'border-white/15 bg-white/5 text-slate-400'
            }`}
          >
            <Power className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isLit ? 'Açık' : 'Kapalı'}</span>
          </button>
        </div>

        <div className="mt-5 flex justify-center">
          <a
            href="#kartela"
            aria-label="Renk kartelasına geç"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/10 text-slate-400 transition hover:border-amber-400/50 hover:text-white"
          >
            <ChevronDown className="h-4 w-4" />
          </a>
        </div>
      </div>
    </section>
  );
}
