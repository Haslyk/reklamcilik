'use client';

import { useEffect } from 'react';
import { X, MessageSquareText } from 'lucide-react';
import { Stage3D } from './Stage3D';

interface Preview3DModalProps {
  open: boolean;
  onClose: () => void;
  onOpenQuote: () => void;
  state: any;
  assets: Record<string, any>;
  images: Record<string, HTMLImageElement>;
  version: number;
  onToggleNight: () => void;
}

/**
 * 3D Önizleme Modalı:
 * Yalnızca kullanıcı "3D Önizle" butonuna bastığında Three.js WebGL sahnesini oluşturur;
 * kapatıldığında tamamen unmount ederek GPU/CPU kaynaklarını serbest bırakır.
 */
export function Preview3DModal({
  open,
  onClose,
  onOpenQuote,
  state,
  assets,
  images,
  version,
  onToggleNight,
}: Preview3DModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="3D Tabela Önizleme"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-2 backdrop-blur-md sm:p-5"
    >
      <div className="flex h-[92vh] w-[min(96vw,1380px)] flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#090c12] shadow-2xl">
        {/* Modal Header */}
        <header className="flex shrink-0 items-center justify-between gap-4 border-b border-white/10 bg-[#0d111a] px-5 py-3">
          <div>
            <h2 className="font-display text-sm font-bold text-white sm:text-base">
              3D Gerçekçi Tabela Önizleme
            </h2>
            <p className="text-[11px] text-slate-400">
              Sürükleyerek 360° döndürün • Tekerlek ile yakınlaşın • Kamera açılarını deneyin
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenQuote();
              }}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-extrabold text-slate-950 transition hover:bg-emerald-400"
            >
              <MessageSquareText className="h-3.5 w-3.5" />
              Bu Tasarım İçin Teklif Al
            </button>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-bold text-slate-200 transition hover:border-rose-400/60 hover:bg-rose-500/15 hover:text-white"
            >
              <X className="h-4 w-4" />
              Kapat
            </button>
          </div>
        </header>

        {/* On-Demand Three.js 3D Stage */}
        <div className="min-h-0 flex-1">
          <Stage3D
            state={state}
            assets={assets}
            images={images}
            version={version}
            onToggleNight={onToggleNight}
          />
        </div>
      </div>
    </div>
  );
}
