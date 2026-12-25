'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Sparkles, Menu, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

const NAV_LINKS = [
  { href: '#ust', label: '3D Anatomi' },
  { href: '#led-deneme', label: 'LED Deneme' },
  { href: '#kartela', label: 'Renk Kartelası' },
  { href: '#cadde', label: 'Uygulamalar' },
  { href: '#surec', label: 'Süreç' },
  { href: '#studyo', label: 'Stüdyo' },
];

export function Header() {
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/[0.08] bg-[#07090e]/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3 group" aria-label="etiketagtr Ana Sayfa">
          <BrandLogo className="h-8 w-auto drop-shadow-[0_0_10px_rgba(35,154,203,0.4)] transition-transform group-hover:scale-105" />
          <div className="hidden sm:flex flex-col leading-none">
            <span className="font-display text-xs font-bold tracking-wider text-white">ETİKETAGTR</span>
            <span className="text-[10px] tracking-wide text-slate-400">Tabela &amp; Reklam Sistemleri</span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-7" aria-label="Ana Menü">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-xs font-semibold tracking-wide text-slate-300 transition-colors hover:text-amber-400"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/tasarla"
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 px-4 py-2 text-xs font-extrabold text-slate-950 shadow-[0_0_22px_rgba(245,158,11,0.35)] transition hover:brightness-110 active:scale-[0.98]"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Tasarımını Oluştur</span>
          </Link>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 text-slate-200 md:hidden"
            aria-label="Menüyü aç veya kapat"
            aria-expanded={open}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="border-t border-white/10 bg-[#0b0e15] px-4 py-4 md:hidden" aria-label="Mobil Menü">
          <div className="flex flex-col gap-2">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-200 hover:bg-white/5 hover:text-amber-400"
              >
                {item.label}
              </a>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
