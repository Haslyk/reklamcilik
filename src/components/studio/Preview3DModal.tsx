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
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-2 backdrop-blur-sm sm:p-5"
    >
      <div className="flex h-[92vh] w-[min(96vw,1380px)] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <header className="flex shrink-0 items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 py-3">
          <h2 className="font-display text-sm font-bold text-slate-900 sm:text-base">
            3D Önizleme
          </h2>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenQuote();
              }}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-emerald-700"
            >
              <MessageSquareText className="h-3.5 w-3.5" />
              Teklif &amp; PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-100"
            >
              <X className="h-4 w-4" />
              Kapat
            </button>
          </div>
        </header>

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
