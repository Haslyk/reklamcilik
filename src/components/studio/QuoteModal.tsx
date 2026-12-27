'use client';

import { useEffect, useRef, useState } from 'react';
import { X, Copy, Check, MessageCircle, FileDown, Loader2 } from 'lucide-react';
import { buildTechnicalRows } from '@/lib/studio/presets';
import { exportDesignPDF } from '@/lib/studio/pdfExport';

interface QuoteModalProps {
  open: boolean;
  onClose: () => void;
  state: any;
  assets: Record<string, any>;
  images: Record<string, HTMLImageElement>;
}

export function QuoteModal({ open, onClose, state, assets, images }: QuoteModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [note, setNote] = useState('');
  const [copied, setCopied] = useState(false);
  const [pdfBusy, setPdfBusy] = useState(false);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (open && !dlg.open) dlg.showModal();
    else if (!open && dlg.open) dlg.close();
  }, [open]);

  const rows = open ? buildTechnicalRows(state, assets) : [];

  const buildBriefText = () => {
    const lines = [
      'Merhaba, tabela tasarım stüdyosundan teklif almak istiyorum:',
      '',
      ...rows.map(([k, v]) => `• ${k}: ${v}`),
    ];
    if (name.trim()) lines.push('', `Ad / Firma: ${name.trim()}`);
    if (phone.trim()) lines.push(`Telefon: ${phone.trim()}`);
    if (note.trim()) lines.push(`Not: ${note.trim()}`);
    return lines.join('\n');
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildBriefText());
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  const handleDownloadPDF = async () => {
    setPdfBusy(true);
    try {
      await exportDesignPDF(state, assets, images, {
        name: name.trim(),
        phone: phone.trim(),
        note: note.trim(),
      });
    } finally {
      setPdfBusy(false);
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
      className="m-auto w-[min(94vw,680px)] rounded-2xl border border-slate-200 bg-white p-0 text-slate-900 shadow-2xl backdrop:bg-slate-950/55 backdrop:backdrop-blur-sm"
    >
      <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
        <h2 className="font-display text-base font-bold text-slate-900">Teklif &amp; PDF Özeti</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Kapat"
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="max-h-[65vh] space-y-5 overflow-y-auto px-6 py-5 studio-scroll">
        <dl className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-slate-50 text-xs">
          {rows.map(([k, v]) => (
            <div key={k} className="grid grid-cols-[140px_1fr] gap-3 px-4 py-2.5">
              <dt className="font-semibold text-slate-500">{k}</dt>
              <dd className="font-medium text-slate-900">{v}</dd>
            </div>
          ))}
        </dl>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-xs">
            <span className="font-semibold text-slate-700">Ad Soyad / Firma</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ahmet Yılmaz"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-amber-500"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs">
            <span className="font-semibold text-slate-700">Telefon</span>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="05XX XXX XX XX"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-amber-500"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs sm:col-span-2">
            <span className="font-semibold text-slate-700">Not (İl/İlçe, montaj detayı)</span>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="İstanbul Kadıköy, 1. kat cephe"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-amber-500"
            />
          </label>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-6 py-4">
        <button
          type="button"
          onClick={handleDownloadPDF}
          disabled={pdfBusy}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-900 bg-slate-900 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-slate-800 disabled:opacity-60"
        >
          {pdfBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileDown className="h-4 w-4" />}
          {pdfBusy ? 'PDF Hazırlanıyor...' : 'PDF İndir (2D + 3D)'}
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-100"
          >
            {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
            {copied ? 'Kopyalandı' : 'Kopyala'}
          </button>

          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700"
          >
            <MessageCircle className="h-4 w-4" />
            WhatsApp
          </a>
        </div>
      </div>
    </dialog>
  );
}
