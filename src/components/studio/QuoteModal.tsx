'use client';

import { useEffect, useRef, useState } from 'react';
import { X, Copy, Check, MessageCircle } from 'lucide-react';
import { buildTechnicalRows } from '@/lib/studio/presets';

interface QuoteModalProps {
  open: boolean;
  onClose: () => void;
  state: any;
  assets: Record<string, any>;
}

export function QuoteModal({ open, onClose, state, assets }: QuoteModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [note, setNote] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (open && !dlg.open) dlg.showModal();
    else if (!open && dlg.open) dlg.close();
  }, [open]);

  const rows = open ? buildTechnicalRows(state, assets) : [];

  const buildBriefText = () => {
    const lines = [
      'Merhaba, 3D Tabela Tasarım Stüdyosu üzerinden tasarım oluşturdum. Teklif almak istiyorum:',
      '',
      ...rows.map(([k, v]) => `• ${k}: ${v}`),
    ];
    if (name.trim()) lines.push('', `Ad / Firma: ${name.trim()}`);
    if (phone.trim()) lines.push(`Telefon: ${phone.trim()}`);
    if (note.trim()) lines.push(`Ek Not: ${note.trim()}`);
    return lines.join('\n');
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildBriefText());
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored
    }
  };

  const waHref = `https://wa.me/905453411165?text=${encodeURIComponent(buildBriefText().slice(0, 1800))}`;

  return (
    <dialog
      ref={dialogRef}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      className="m-auto w-[min(94vw,660px)] rounded-2xl border border-white/15 bg-[#0f131d] p-0 text-slate-100 shadow-2xl backdrop:bg-black/75 backdrop:backdrop-blur-sm"
    >
      <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
        <div>
          <h2 className="font-display text-lg font-bold text-white">Üretim Teknik Özeti &amp; Teklif</h2>
          <p className="text-xs text-slate-400">Tüm ölçüler ve katmanlar otomatik olarak hesaplandı.</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Kapat"
          className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="max-h-[65vh] space-y-5 overflow-y-auto px-6 py-5 studio-scroll">
        <dl className="divide-y divide-white/10 rounded-xl border border-white/10 bg-slate-950/60 text-xs">
          {rows.map(([k, v]) => (
            <div key={k} className="grid grid-cols-[140px_1fr] gap-3 px-4 py-2.5">
              <dt className="font-semibold text-slate-400">{k}</dt>
              <dd className="text-slate-100">{v}</dd>
            </div>
          ))}
        </dl>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-xs">
            <span className="font-semibold text-slate-300">Ad Soyad / Firma</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Örn: Ahmet Yılmaz"
              className="rounded-lg border border-white/15 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-amber-400"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs">
            <span className="font-semibold text-slate-300">Telefon Numaranız</span>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="05XX XXX XX XX"
              className="rounded-lg border border-white/15 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-amber-400"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs sm:col-span-2">
            <span className="font-semibold text-slate-300">Ek Not (İl/İlçe, montaj katı vb.)</span>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Örn: İstanbul Kadıköy, 1. kat cephe montajı"
              className="rounded-lg border border-white/15 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-amber-400"
            />
          </label>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-white/10 bg-slate-950/60 px-6 py-4">
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-bold text-slate-200 transition hover:bg-white/10"
        >
          {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
          {copied ? 'Kopyalandı!' : 'Özeti Kopyala'}
        </button>

        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-xs font-extrabold text-slate-950 shadow-lg transition hover:bg-emerald-400"
        >
          <MessageCircle className="h-4 w-4" />
          WhatsApp ile Teklif Al
        </a>
      </div>
    </dialog>
  );
}
