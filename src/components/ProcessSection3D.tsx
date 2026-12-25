'use client';

import { useState, type MouseEvent } from 'react';
import { Compass, Layers, Palette, Factory, Truck } from 'lucide-react';
import { PROCESS_STEPS } from '@/lib/siteData';

const ICONS = [Compass, Layers, Palette, Factory, Truck];

function TiltCard({
  step,
  title,
  desc,
  index,
}: {
  step: string;
  title: string;
  desc: string;
  index: number;
}) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, mx: 50, my: 50, active: false });
  const Icon = ICONS[index % ICONS.length];

  const onMove = (e: MouseEvent<HTMLLIElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 14,
      ry: (px - 0.5) * 14,
      mx: px * 100,
      my: py * 100,
      active: true,
    });
  };

  const onLeave = () => {
    setTilt({ rx: 0, ry: 0, mx: 50, my: 50, active: false });
  };

  return (
    <li
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      style={{
        perspective: '900px',
      }}
      className="group relative"
    >
      <div
        style={{
          transform: tilt.active
            ? `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) translateZ(8px)`
            : 'rotateX(0deg) rotateY(0deg) translateZ(0px)',
          transformStyle: 'preserve-3d',
        }}
        className="relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-[#131824] to-[#0b0e15] p-6 shadow-2xl transition-transform duration-200 ease-out group-hover:border-amber-400/45"
      >
        {/* Dynamic Pointer Spotlight Sheen */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background: `radial-gradient(circle 180px at ${tilt.mx}% ${tilt.my}%, rgba(251, 191, 36, 0.16), transparent 70%)`,
          }}
        />

        {/* Subtle Architectural Grid Pattern */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />

        {/* Top Row: 3D Elevated Icon + Step Number */}
        <div className="relative z-10 flex items-center justify-between" style={{ transform: 'translateZ(22px)' }}>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-amber-400/30 bg-amber-400/10 text-amber-300 shadow-[0_8px_20px_rgba(245,158,11,0.18)] transition-transform duration-300 group-hover:scale-110">
            <Icon className="h-5 w-5" aria-hidden="true" />
          </div>
          <span className="font-mono text-2xl font-bold text-white/10 transition-colors group-hover:text-amber-400/40">
            {step}
          </span>
        </div>

        {/* Middle: Title & Crisp Copy */}
        <div className="relative z-10 mt-6" style={{ transform: 'translateZ(16px)' }}>
          <h3 className="font-display text-base font-bold text-white">{title}</h3>
          <p className="mt-2 text-xs leading-relaxed text-slate-400">{desc}</p>
        </div>

        {/* Bottom Animated Progress Bar */}
        <div className="relative z-10 mt-6 h-1 w-full overflow-hidden rounded-full bg-white/[0.06]">
          <div className="h-full w-1/3 rounded-full bg-gradient-to-r from-amber-400 to-sky-400 transition-all duration-500 group-hover:w-full" />
        </div>
      </div>
    </li>
  );
}

export function ProcessSection3D() {
  return (
    <section
      id="surec"
      className="relative border-t border-white/[0.08] bg-[#07090e] py-24 md:pl-12"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-xl">
          <span className="text-[11px] font-bold uppercase tracking-[0.26em] text-amber-400/90">
            FİKİRDEN MONTAJA
          </span>
          <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Beş adımda anahtar teslim.
          </h2>
        </div>

        <ol className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {PROCESS_STEPS.map((item, idx) => (
            <TiltCard
              key={item.step}
              step={item.step}
              title={item.title}
              desc={item.desc}
              index={idx}
            />
          ))}
        </ol>
      </div>
    </section>
  );
}
