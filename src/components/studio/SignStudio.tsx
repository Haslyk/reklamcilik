'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  Box,
  Copy,
  Eye,
  EyeOff,
  Layers,
  Lightbulb,
  Lock,
  MessageSquareText,
  Palette,
  Plus,
  QrCode,
  Redo2,
  Save,
  Search,
  Shapes,
  Sliders,
  Sparkles,
  Trash2,
  Type,
  Undo2,
  Unlock,
  Upload,
  Wrench,
} from 'lucide-react';
import * as G from '@/lib/studio/geom';
import * as M from '@/lib/studio/model';
import * as R2 from '@/lib/studio/render2d';
import { STUDIO_PRESETS, computeSignMetrics, formatNum } from '@/lib/studio/presets';
import { Canvas2DStage } from './Canvas2DStage';
import { Preview3DModal } from './Preview3DModal';
import { QuoteModal } from './QuoteModal';

type TabId = 'yapi' | 'zemin' | 'icerik' | 'harf' | 'isik' | 'ortam';

const TABS: { id: TabId; label: string; icon: typeof Layers }[] = [
  { id: 'yapi', label: 'Yapı', icon: Sliders },
  { id: 'zemin', label: 'Zemin', icon: Layers },
  { id: 'icerik', label: 'İçerik', icon: Type },
  { id: 'harf', label: 'Harf', icon: Palette },
  { id: 'isik', label: 'Işık', icon: Lightbulb },
  { id: 'ortam', label: 'Ortam', icon: Wrench },
];

const PANEL_SHAPES = [
  ['rect', 'Dikdörtgen'],
  ['round', 'Oval Köşe'],
  ['capsule', 'Kapsül'],
  ['ellipse', 'Daire / Oval'],
  ['hex', 'Altıgen'],
  ['cut', 'Kesik Köşe'],
  ['arch', 'Kemer'],
  ['shield', 'Kalkan'],
  ['chevron', 'Ok'],
  ['ribbon', 'Kurdele'],
  ['heart', 'Kalp'],
  ['contour', 'Yazıya Göre'],
] as const;

let fontSourceConfigured = false;
function ensureFontSource() {
  if (fontSourceConfigured) return;
  fontSourceConfigured = true;
  G.setFontSource(async (key: string) => {
    const res = await fetch(`/fonts/sign/${key}.woff`);
    if (!res.ok) throw new Error(`Font yüklenemedi: ${key}`);
    return res.arrayBuffer();
  });
}

export function SignStudio() {
  const searchParams = useSearchParams();
  const [st, setSt] = useState<any>(() => STUDIO_PRESETS[0].create());
  const [assets, setAssets] = useState<Record<string, any>>({});
  const [images, setImages] = useState<Record<string, HTMLImageElement>>({});
  const [selId, setSelId] = useState<string | null>(null);
  const [tab, setTab] = useState<TabId>('icerik');
  const [version, setVersion] = useState(1);
  const [fontsLoaded, setFontsLoaded] = useState(false);
  const [preview3DOpen, setPreview3DOpen] = useState(false);
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [iconQuery, setIconQuery] = useState('');

  const histRef = useRef<string[]>([]);
  const futRef = useRef<string[]>([]);
  const [histLen, setHistLen] = useState(0);
  const [futLen, setFutLen] = useState(0);

  const logoInputRef = useRef<HTMLInputElement>(null);
  const wallPhotoInputRef = useRef<HTMLInputElement>(null);
  const jsonInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    ensureFontSource();
    const presetParam = searchParams.get('preset');
    const textParam = searchParams.get('text');
    const colorParam = searchParams.get('color');

    let initial = STUDIO_PRESETS[0].create();
    if (presetParam) {
      const found = STUDIO_PRESETS.find((p) => p.id === presetParam);
      if (found) initial = found.create();
    }
    if (textParam && initial.els[0]?.type === 'text') {
      initial.els[0].text = textParam.slice(0, 36);
    }
    if (colorParam && /^#[0-9a-f]{6}$/i.test(colorParam)) {
      if (initial.els[0]) {
        initial.els[0].light = { ...initial.els[0].light, mode: 'both', color: colorParam, power: 85 };
        if (initial.panel.border?.on) initial.panel.border.color = colorParam;
      }
    }

    setSt(initial);
    setSelId(initial.els[0]?.id || null);
    setVersion((v) => v + 1);
  }, [searchParams]);

  useEffect(() => {
    ensureFontSource();
    const needed = new Set<string>(
      st.els
        .filter((e: any) => e.type === 'text')
        .map((e: any) => `${e.font}-${e.weight}`)
    );
    let active = true;
    Promise.all(Array.from(needed).map((k) => G.loadFont(k).catch(() => null))).then(() => {
      if (active) {
        setFontsLoaded(true);
        setVersion((v) => v + 1);
      }
    });
    return () => {
      active = false;
    };
  }, [st]);

  const mutate = useCallback((fn: (draft: any) => void, recordHistory = true) => {
    setSt((prev: any) => {
      if (recordHistory) {
        histRef.current.push(JSON.stringify(prev));
        if (histRef.current.length > 50) histRef.current.shift();
        futRef.current = [];
        setHistLen(histRef.current.length);
        setFutLen(0);
      }
      const next = structuredClone(prev);
      fn(next);
      return next;
    });
    setVersion((v) => v + 1);
  }, []);

  const undo = () => {
    if (!histRef.current.length) return;
    futRef.current.push(JSON.stringify(st));
    const prevStr = histRef.current.pop()!;
    setSt(JSON.parse(prevStr));
    setHistLen(histRef.current.length);
    setFutLen(futRef.current.length);
    setVersion((v) => v + 1);
  };

  const redo = () => {
    if (!futRef.current.length) return;
    histRef.current.push(JSON.stringify(st));
    const nextStr = futRef.current.pop()!;
    setSt(JSON.parse(nextStr));
    setHistLen(histRef.current.length);
    setFutLen(futRef.current.length);
    setVersion((v) => v + 1);
  };

  const applyPreset = (presetId: string) => {
    const p = STUDIO_PRESETS.find((x) => x.id === presetId);
    if (!p) return;
    histRef.current.push(JSON.stringify(st));
    setHistLen(histRef.current.length);
    const next = p.create();
    setSt(next);
    setSelId(next.els[0]?.id || null);
    setVersion((v) => v + 1);
  };

  const applyKind = (kindKey: string) => {
    const K = (M.KINDS as any)[kindKey];
    if (!K) return;
    mutate((s) => {
      s.kind = kindKey;
      M.merge(s.panel, { cift: false, vida: 'yok', light: { inner: false } });
      M.merge(s.scene, { rail: false, mountH: 260, shop: true, gap: 2 });
      M.merge(s.panel, K.panel);
      M.merge(s.scene, K.scene);
      if (K.size) {
        s.panel.w = K.size[0];
        s.panel.h = K.size[1];
      }
      for (const e of s.els) {
        if (e.type !== 'image' && e.type !== 'qr') M.merge(e, K.el);
      }
    });
  };

  const selectedEl = useMemo(
    () => st.els.find((e: any) => e.id === selId) || null,
    [st.els, selId]
  );

  const metrics = useMemo(() => {
    if (!fontsLoaded) {
      return {
        width: st.panel.w,
        height: st.panel.h,
        depth: st.panel.d,
        area: (st.panel.w * st.panel.h) / 1e4,
        letterCount: 0,
        hasLight: true,
      };
    }
    try {
      return computeSignMetrics(st, assets);
    } catch {
      return { width: st.panel.w, height: st.panel.h, depth: st.panel.d, area: 0, letterCount: 0, hasLight: false };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [st, assets, fontsLoaded, version]);

  const filteredIcons = useMemo(() => {
    const q = iconQuery.trim().toLocaleLowerCase('tr');
    const list = G.ICONS as any[];
    if (!q) return list.slice(0, 72);
    return list
      .filter((ic) => ic.ad.toLocaleLowerCase('tr').includes(q) || ic.kat.toLocaleLowerCase('tr').includes(q))
      .slice(0, 72);
  }, [iconQuery]);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const id = 'a' + Date.now().toString(36);
    if (file.name.toLowerCase().endsWith('.svg') || file.type === 'image/svg+xml') {
      const text = await file.text();
      const { parseSVG } = await import('@/lib/studio/view3d');
      const parsed = parseSVG(text);
      if (!parsed) return;
      setAssets((prev) => ({ ...prev, [id]: { kind: 'svg', ...parsed } }));
      const h = Math.min(45, st.panel.h * 0.55);
      const el = M.mkEl('svg', { asset: id, w: (parsed.w * h) / parsed.h, h, uretim: 'kutu', depth: 5 });
      mutate((s) => s.els.push(el));
      setSelId(el.id);
    } else {
      const reader = new FileReader();
      reader.onload = () => {
        const src = String(reader.result);
        const img = new Image();
        img.onload = () => {
          setAssets((prev) => ({ ...prev, [id]: { kind: 'img', src, w: img.width, h: img.height } }));
          setImages((prev) => ({ ...prev, [id]: img }));
          const h = Math.min(45, st.panel.h * 0.55);
          const el = M.mkEl('image', { asset: id, w: (img.width * h) / img.height, h });
          mutate((s) => s.els.push(el));
          setSelId(el.id);
        };
        img.src = src;
      };
      reader.readAsDataURL(file);
    }
  };

  const handleWallPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const id = 'w' + Date.now().toString(36);
    const reader = new FileReader();
    reader.onload = () => {
      const src = String(reader.result);
      const img = new Image();
      img.onload = () => {
        setAssets((prev) => ({ ...prev, [id]: { kind: 'img', src, w: img.width, h: img.height } }));
        setImages((prev) => ({ ...prev, [id]: img }));
        mutate((s) => {
          s.scene.wall = 'foto';
          s.scene.photo = id;
        });
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  };

  const handleDownloadSVG = () => {
    const svg = R2.productionSVG(st, assets);
    const blob = new Blob([svg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `etiketagtr-uretim-1-1.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSaveJSON = () => {
    const blob = new Blob([JSON.stringify({ app: 'etiketagtr-studio', state: st, assets })], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tabela-tasarimi.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleLoadJSON = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      const clean = M.sanitize(data.state);
      setSt(clean);
      setAssets(data.assets || {});
      setSelId(clean.els[0]?.id || null);
      setVersion((v) => v + 1);
    } catch {
      // ignore invalid json
    }
  };

  const addElement = (type: 'text' | 'icon' | 'shape' | 'qr') => {
    const H = st.panel.on ? st.panel.h : 70;
    const el =
      type === 'text'
        ? M.mkEl('text', {
            text: 'YENİ YAZI',
            h: +(H * 0.24).toFixed(1),
            uretim: 'kutu',
            depth: 5,
            light: { mode: 'front', color: '#FFFFFF', power: 75 },
          })
        : type === 'icon'
          ? M.mkEl('icon', {
              icon: 'coffee',
              w: H * 0.36,
              h: H * 0.36,
              uretim: 'kutu',
              depth: 5,
              fill: { color: '#fbbf24' },
              light: { mode: 'front', color: '#FFD6A0', power: 75 },
            })
          : type === 'shape'
            ? M.mkEl('shape', {
                shape: 'round',
                w: H * 0.4,
                h: H * 0.4,
                uretim: 'kutu',
                depth: 4,
                fill: { color: '#f59e0b' },
              })
            : M.mkEl('qr', { data: 'https://etiketagtr.com', w: H * 0.35, h: H * 0.35 });
    mutate((s) => s.els.push(el));
    setSelId(el.id);
    setTab('icerik');
  };

  const duplicateSelected = () => {
    if (!selectedEl) return;
    mutate((s) => {
      const clone = structuredClone(selectedEl);
      clone.id = M.uid();
      clone.y += 14;
      s.els.push(clone);
      setSelId(clone.id);
    });
  };

  const deleteSelected = () => {
    if (!selectedEl) return;
    const id = selectedEl.id;
    mutate((s) => {
      s.els = s.els.filter((x: any) => x.id !== id);
    });
    setSelId(null);
  };

  const updateSelected = (fn: (el: any) => void) => {
    if (!selectedEl) return;
    const id = selectedEl.id;
    mutate((s) => {
      const target = s.els.find((x: any) => x.id === id);
      if (target) fn(target);
    });
  };

  const currentFont =
    selectedEl?.type === 'text'
      ? M.FONTS.find((f: any) => f.id === selectedEl.font) || M.FONTS[0]
      : null;

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#090c12] text-slate-100">
      {/* TOP STUDIO HEADER */}
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#0d111a] px-3 py-2">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-semibold text-slate-300 transition hover:border-amber-400 hover:text-amber-300"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Ana Sayfa</span>
          </Link>
          <div className="hidden sm:block leading-tight">
            <div className="font-display text-xs font-bold tracking-wider text-white">
              TABELA TASARIM STÜDYOSU
            </div>
            <div className="text-[10px] text-slate-400">Hızlı 2D Tasarım • İsteğe Bağlı 3D Önizleme</div>
          </div>
        </div>

        {/* Quick Presets */}
        <div className="studio-scroll flex max-w-full items-center gap-1.5 overflow-x-auto py-0.5">
          {STUDIO_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => applyPreset(p.id)}
              className="shrink-0 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] font-semibold text-slate-300 transition hover:border-amber-400/60 hover:bg-amber-400/15 hover:text-amber-200"
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* Studio Actions: Undo/Redo, Save/Load, 3D Önizle CTA, Teklif */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={undo}
            disabled={histLen === 0}
            title="Geri Al"
            className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-300 transition hover:bg-white/10 disabled:opacity-30"
          >
            <Undo2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={redo}
            disabled={futLen === 0}
            title="İleri Al"
            className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-300 transition hover:bg-white/10 disabled:opacity-30"
          >
            <Redo2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleSaveJSON}
            title="Tasarımı JSON Kaydet"
            className="hidden sm:inline-flex rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-300 transition hover:bg-white/10"
          >
            <Save className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => jsonInputRef.current?.click()}
            title="Kayıtlı Tasarım Aç"
            className="hidden sm:inline-flex rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-300 transition hover:bg-white/10"
          >
            <Upload className="h-4 w-4" />
          </button>
          <input ref={jsonInputRef} type="file" accept=".json" hidden onChange={handleLoadJSON} />

          {/* ON-DEMAND 3D PREVIEW BUTTON */}
          <button
            type="button"
            onClick={() => setPreview3DOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-sky-400 to-cyan-400 px-3.5 py-1.5 text-xs font-extrabold text-slate-950 shadow-[0_0_20px_rgba(56,189,248,0.35)] transition hover:brightness-110 active:scale-[0.98]"
          >
            <Box className="h-4 w-4" />
            <span>3D Önizle</span>
          </button>

          <button
            type="button"
            onClick={() => setQuoteOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-amber-400 to-orange-500 px-3 py-1.5 text-xs font-extrabold text-slate-950 shadow transition hover:brightness-110"
          >
            <MessageSquareText className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Teklif Al</span>
          </button>
        </div>
      </header>

      {/* MAIN WORKSPACE: LEFT PANEL + PURE 2D STAGE */}
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        {/* LEFT CUSTOMIZATION PANEL */}
        <aside className="flex h-[45vh] w-full shrink-0 flex-col border-b border-white/10 bg-[#0e131d] lg:h-auto lg:w-[390px] lg:border-b-0 lg:border-r">
          <nav className="grid grid-cols-6 border-b border-white/10 bg-slate-950/70" role="tablist">
            {TABS.map((t) => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTab(t.id)}
                  className={`flex flex-col items-center justify-center gap-1 py-2.5 text-[10px] font-bold transition ${
                    active
                      ? 'border-b-2 border-amber-400 bg-amber-400/10 text-amber-300'
                      : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="studio-scroll flex-1 space-y-5 overflow-y-auto p-4 text-xs">
            {/* TAB 1: YAPI */}
            {tab === 'yapi' && (
              <>
                <h2 className="font-display text-sm font-bold text-white">Tabela Sistemi &amp; Ölçüler</h2>

                <div className="grid grid-cols-2 gap-1.5">
                  {Object.entries(M.KINDS).map(([k, v]: [string, any]) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => applyKind(k)}
                      className={`rounded-xl border p-2 text-left transition ${
                        st.kind === k
                          ? 'border-amber-400 bg-amber-400/15 text-white'
                          : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25'
                      }`}
                    >
                      <div className="font-bold">{v.ad}</div>
                      <div className="mt-0.5 text-[10px] text-slate-400">{v.not}</div>
                    </button>
                  ))}
                </div>

                {st.panel.on && (
                  <div className="space-y-3 rounded-xl border border-white/10 bg-slate-950/50 p-3">
                    <div className="grid grid-cols-3 gap-2">
                      <label className="flex flex-col gap-1">
                        <span className="text-[10px] text-slate-400">Genişlik (cm)</span>
                        <input
                          type="number"
                          min={20}
                          max={1500}
                          value={st.panel.w}
                          onChange={(e) => mutate((s) => (s.panel.w = Math.max(20, Number(e.target.value) || 100)))}
                          className="rounded-lg border border-white/15 bg-slate-900 px-2 py-1.5 text-white"
                        />
                      </label>
                      <label className="flex flex-col gap-1">
                        <span className="text-[10px] text-slate-400">Yükseklik (cm)</span>
                        <input
                          type="number"
                          min={15}
                          max={800}
                          value={st.panel.h}
                          onChange={(e) => mutate((s) => (s.panel.h = Math.max(15, Number(e.target.value) || 60)))}
                          className="rounded-lg border border-white/15 bg-slate-900 px-2 py-1.5 text-white"
                        />
                      </label>
                      <label className="flex flex-col gap-1">
                        <span className="text-[10px] text-slate-400">Kasa (cm)</span>
                        <input
                          type="number"
                          min={0.5}
                          max={60}
                          step={0.5}
                          value={st.panel.d}
                          onChange={(e) => mutate((s) => (s.panel.d = Math.max(0.5, Number(e.target.value) || 6)))}
                          className="rounded-lg border border-white/15 bg-slate-900 px-2 py-1.5 text-white"
                        />
                      </label>
                    </div>

                    <div>
                      <span className="mb-1.5 block text-[10px] font-semibold text-slate-400">
                        Zemin Formu (12 Geometri)
                      </span>
                      <div className="grid grid-cols-3 gap-1.5">
                        {PANEL_SHAPES.map(([k, label]) => (
                          <button
                            key={k}
                            type="button"
                            onClick={() => mutate((s) => (s.panel.shape = k))}
                            className={`rounded-lg border px-1.5 py-1.5 text-[10px] font-semibold transition ${
                              st.panel.shape === k
                                ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                                : 'border-white/10 bg-white/5 text-slate-300 hover:border-white/25'
                            }`}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {['round', 'cut'].includes(st.panel.shape) && (
                      <label className="flex flex-col gap-1">
                        <span className="text-[10px] text-slate-400">Köşe Yarıçapı: {st.panel.radius} cm</span>
                        <input
                          type="range"
                          min={0}
                          max={Math.round(Math.min(st.panel.w, st.panel.h) / 2)}
                          step={0.5}
                          value={st.panel.radius}
                          onChange={(e) => mutate((s) => (s.panel.radius = Number(e.target.value)))}
                          className="accent-amber-400"
                        />
                      </label>
                    )}

                    {st.panel.shape === 'contour' && (
                      <label className="flex flex-col gap-1">
                        <span className="text-[10px] text-slate-400">Yazı Çevresi Payı: {st.panel.margin} cm</span>
                        <input
                          type="range"
                          min={1}
                          max={30}
                          step={0.5}
                          value={st.panel.margin}
                          onChange={(e) => mutate((s) => (s.panel.margin = Number(e.target.value)))}
                          className="accent-amber-400"
                        />
                      </label>
                    )}

                    <div className="space-y-2 border-t border-white/10 pt-2">
                      <label className="flex items-center justify-between">
                        <span className="font-semibold text-slate-200">Çerçeve / Bordür</span>
                        <input
                          type="checkbox"
                          checked={st.panel.border.on}
                          onChange={(e) => mutate((s) => (s.panel.border.on = e.target.checked))}
                          className="h-4 w-4 accent-amber-400"
                        />
                      </label>
                      {st.panel.border.on && (
                        <div className="grid grid-cols-3 gap-2">
                          <label className="flex flex-col gap-1">
                            <span className="text-[10px] text-slate-400">Kalınlık ({st.panel.border.w}cm)</span>
                            <input
                              type="range"
                              min={0.5}
                              max={12}
                              step={0.5}
                              value={st.panel.border.w}
                              onChange={(e) => mutate((s) => (s.panel.border.w = Number(e.target.value)))}
                              className="accent-amber-400"
                            />
                          </label>
                          <label className="flex flex-col gap-1">
                            <span className="text-[10px] text-slate-400">Kabartma ({st.panel.border.depth}cm)</span>
                            <input
                              type="range"
                              min={0.2}
                              max={8}
                              step={0.2}
                              value={st.panel.border.depth}
                              onChange={(e) => mutate((s) => (s.panel.border.depth = Number(e.target.value)))}
                              className="accent-amber-400"
                            />
                          </label>
                          <label className="flex flex-col gap-1">
                            <span className="text-[10px] text-slate-400">Renk</span>
                            <input
                              type="color"
                              value={st.panel.border.color}
                              onChange={(e) => mutate((s) => (s.panel.border.color = e.target.value))}
                              className="h-7 w-full cursor-pointer rounded border border-white/20 bg-transparent"
                            />
                          </label>
                        </div>
                      )}

                      <div className="grid grid-cols-2 gap-2 pt-1">
                        <label className="flex flex-col gap-1">
                          <span className="text-[10px] text-slate-400">Bağlantı / Vida</span>
                          <select
                            value={st.panel.vida}
                            onChange={(e) => mutate((s) => (s.panel.vida = e.target.value))}
                            className="rounded-lg border border-white/15 bg-slate-900 px-2 py-1.5 text-white"
                          >
                            <option value="yok">Gizli</option>
                            <option value="vida">Görünür Vida</option>
                            <option value="distans">Distans Ayak</option>
                          </select>
                        </label>
                        <label className="flex items-center justify-between pt-4">
                          <span>Çift Yönlü</span>
                          <input
                            type="checkbox"
                            checked={st.panel.cift}
                            onChange={(e) => mutate((s) => (s.panel.cift = e.target.checked))}
                            className="h-4 w-4 accent-amber-400"
                          />
                        </label>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* TAB 2: ZEMİN */}
            {tab === 'zemin' && (
              <>
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-sm font-bold text-white">Zemin Malzemesi &amp; Desen</h2>
                  <label className="inline-flex items-center gap-2 font-semibold text-amber-300">
                    <span>Arka Zemin</span>
                    <input
                      type="checkbox"
                      checked={st.panel.on}
                      onChange={(e) => mutate((s) => (s.panel.on = e.target.checked))}
                      className="h-4 w-4 accent-amber-400"
                    />
                  </label>
                </div>

                {st.panel.on ? (
                  <div className="space-y-3.5">
                    <div className="grid grid-cols-2 gap-2">
                      <label className="flex flex-col gap-1">
                        <span className="text-[10px] text-slate-400">Gövde Malzemesi</span>
                        <select
                          value={st.panel.cins}
                          onChange={(e) => mutate((s) => (s.panel.cins = e.target.value))}
                          className="rounded-lg border border-white/15 bg-slate-950 px-2.5 py-2 text-white"
                        >
                          {Object.entries(M.PANELMATS).map(([k, v]: [string, any]) => (
                            <option key={k} value={k}>
                              {v}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="flex flex-col gap-1">
                        <span className="text-[10px] text-slate-400">Yüzey Bitişi</span>
                        <select
                          value={st.panel.mat}
                          onChange={(e) => mutate((s) => (s.panel.mat = e.target.value))}
                          className="rounded-lg border border-white/15 bg-slate-950 px-2.5 py-2 text-white"
                        >
                          {Object.entries(M.MATS).map(([k, v]: [string, any]) => (
                            <option key={k} value={k}>
                              {v.ad}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>

                    <label className="flex flex-col gap-1">
                      <span className="text-[10px] text-slate-400">Opaklık / Şeffaflık: {st.panel.opacity}%</span>
                      <input
                        type="range"
                        min={15}
                        max={100}
                        value={st.panel.opacity}
                        onChange={(e) => mutate((s) => (s.panel.opacity = Number(e.target.value)))}
                        className="accent-amber-400"
                      />
                    </label>

                    <div>
                      <span className="mb-1.5 block text-[10px] font-semibold text-slate-400">Zemin Rengi</span>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={st.panel.fill.color}
                          onChange={(e) => mutate((s) => (s.panel.fill.color = e.target.value))}
                          className="h-8 w-11 cursor-pointer rounded border border-white/20 bg-transparent"
                        />
                        <div className="flex flex-wrap gap-1.5">
                          {['#151922', '#0b0e14', '#ffffff', '#22435E', '#7f1d1d', '#064e3b', '#784c2b', '#e4572e', '#f59e0b'].map((c) => (
                            <button
                              key={c}
                              type="button"
                              onClick={() => mutate((s) => (s.panel.fill.color = c))}
                              style={{ backgroundColor: c }}
                              className="h-6 w-6 rounded-full border border-white/25 transition hover:scale-110"
                              aria-label={c}
                            />
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2.5 rounded-xl border border-white/10 bg-slate-950/50 p-3">
                      <label className="flex items-center justify-between">
                        <span>Çift Renk Degrade</span>
                        <input
                          type="checkbox"
                          checked={st.panel.fill.mode === 'grad'}
                          onChange={(e) =>
                            mutate((s) => (s.panel.fill.mode = e.target.checked ? 'grad' : 'solid'))
                          }
                          className="h-4 w-4 accent-amber-400"
                        />
                      </label>
                      {st.panel.fill.mode === 'grad' && (
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="color"
                            value={st.panel.fill.color2}
                            onChange={(e) => mutate((s) => (s.panel.fill.color2 = e.target.value))}
                            className="h-7 w-full cursor-pointer rounded border border-white/20 bg-transparent"
                          />
                          <label className="flex flex-col">
                            <span className="text-[10px] text-slate-400">Açı: {st.panel.fill.angle}°</span>
                            <input
                              type="range"
                              min={0}
                              max={360}
                              value={st.panel.fill.angle}
                              onChange={(e) => mutate((s) => (s.panel.fill.angle = Number(e.target.value)))}
                              className="accent-amber-400"
                            />
                          </label>
                        </div>
                      )}

                      <div className="grid grid-cols-2 gap-2 pt-1">
                        <label className="flex flex-col gap-1">
                          <span className="text-[10px] text-slate-400">Zemin Deseni</span>
                          <select
                            value={st.panel.fill.patt}
                            onChange={(e) => mutate((s) => (s.panel.fill.patt = e.target.value))}
                            className="rounded-lg border border-white/15 bg-slate-900 px-2 py-1.5 text-white"
                          >
                            {Object.entries(M.PATT)
                              .filter(([k]) => k !== 'image')
                              .map(([k, v]: [string, any]) => (
                                <option key={k} value={k}>
                                  {v}
                                </option>
                              ))}
                          </select>
                        </label>
                        <label className="flex flex-col gap-1">
                          <span className="text-[10px] text-slate-400">Kompozit Derz: {st.panel.derz}</span>
                          <input
                            type="range"
                            min={0}
                            max={10}
                            value={st.panel.derz}
                            onChange={(e) => mutate((s) => (s.panel.derz = Number(e.target.value)))}
                            className="mt-2 accent-amber-400"
                          />
                        </label>
                      </div>

                      {st.panel.fill.patt !== 'none' && (
                        <div className="grid grid-cols-2 gap-2">
                          <label className="flex flex-col gap-1">
                            <span className="text-[10px] text-slate-400">Desen Rengi</span>
                            <input
                              type="color"
                              value={st.panel.fill.pcolor}
                              onChange={(e) => mutate((s) => (s.panel.fill.pcolor = e.target.value))}
                              className="h-7 w-full cursor-pointer rounded border border-white/20 bg-transparent"
                            />
                          </label>
                          <label className="flex flex-col gap-1">
                            <span className="text-[10px] text-slate-400">Sıklık ({st.panel.fill.psize})</span>
                            <input
                              type="range"
                              min={2}
                              max={25}
                              value={st.panel.fill.psize}
                              onChange={(e) => mutate((s) => (s.panel.fill.psize = Number(e.target.value)))}
                              className="mt-1 accent-amber-400"
                            />
                          </label>
                        </div>
                      )}

                      <div className="space-y-2 border-t border-white/10 pt-2">
                        <label className="flex items-center justify-between">
                          <span>İçten Aydınlatma (Lightbox)</span>
                          <input
                            type="checkbox"
                            checked={st.panel.light.inner}
                            onChange={(e) => mutate((s) => (s.panel.light.inner = e.target.checked))}
                            className="h-4 w-4 accent-amber-400"
                          />
                        </label>
                        <label className="flex items-center justify-between">
                          <span>Zemin Arkası Halo Işık</span>
                          <input
                            type="checkbox"
                            checked={st.panel.light.edge}
                            onChange={(e) => mutate((s) => (s.panel.light.edge = e.target.checked))}
                            className="h-4 w-4 accent-amber-400"
                          />
                        </label>
                        {(st.panel.light.inner || st.panel.light.edge) && (
                          <div className="grid grid-cols-2 gap-2">
                            <input
                              type="color"
                              value={st.panel.light.color}
                              onChange={(e) => mutate((s) => (s.panel.light.color = e.target.value))}
                              className="h-7 w-full cursor-pointer rounded border border-white/20 bg-transparent"
                            />
                            <input
                              type="range"
                              min={15}
                              max={100}
                              value={st.panel.light.power}
                              onChange={(e) => mutate((s) => (s.panel.light.power = Number(e.target.value)))}
                              className="accent-amber-400"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="rounded-xl border border-white/10 bg-white/5 p-3 text-slate-400">
                    Zemin kapalı. Harfler doğrudan cepheye veya taşıyıcı raya monte edilir.
                  </p>
                )}
              </>
            )}

            {/* TAB 3: İÇERİK & KATMANLAR */}
            {tab === 'icerik' && (
              <>
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-sm font-bold text-white">Katmanlar &amp; İçerik</h2>
                  <button
                    type="button"
                    onClick={() => logoInputRef.current?.click()}
                    className="inline-flex items-center gap-1 rounded-lg border border-sky-400/40 bg-sky-400/10 px-2.5 py-1 text-[11px] font-bold text-sky-300 hover:bg-sky-400/20"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    Logo (PNG/SVG)
                  </button>
                  <input
                    ref={logoInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/svg+xml,.svg"
                    hidden
                    onChange={handleLogoUpload}
                  />
                </div>

                {/* Add Elements */}
                <div className="grid grid-cols-4 gap-1.5">
                  <button
                    type="button"
                    onClick={() => addElement('text')}
                    className="flex items-center justify-center gap-1 rounded-lg border border-white/10 bg-white/5 py-1.5 font-semibold hover:border-amber-400 hover:text-amber-300"
                  >
                    <Plus className="h-3 w-3" /> Yazı
                  </button>
                  <button
                    type="button"
                    onClick={() => addElement('icon')}
                    className="flex items-center justify-center gap-1 rounded-lg border border-white/10 bg-white/5 py-1.5 font-semibold hover:border-amber-400 hover:text-amber-300"
                  >
                    <Sparkles className="h-3 w-3" /> Simge
                  </button>
                  <button
                    type="button"
                    onClick={() => addElement('shape')}
                    className="flex items-center justify-center gap-1 rounded-lg border border-white/10 bg-white/5 py-1.5 font-semibold hover:border-amber-400 hover:text-amber-300"
                  >
                    <Shapes className="h-3 w-3" /> Şekil
                  </button>
                  <button
                    type="button"
                    onClick={() => addElement('qr')}
                    className="flex items-center justify-center gap-1 rounded-lg border border-white/10 bg-white/5 py-1.5 font-semibold hover:border-amber-400 hover:text-amber-300"
                  >
                    <QrCode className="h-3 w-3" /> QR
                  </button>
                </div>

                {/* Layer Stack */}
                <ul className="space-y-1">
                  {st.els.map((el: any) => {
                    const active = selectedEl?.id === el.id;
                    const label =
                      el.type === 'text'
                        ? el.text.replace(/\n/g, ' ') || 'Boş yazı'
                        : el.type === 'icon'
                          ? `Simge: ${el.icon}`
                          : el.type === 'shape'
                            ? `Şekil: ${(G.SHAPES as any)[el.shape] || el.shape}`
                            : el.type === 'qr'
                              ? 'Karekod'
                              : 'Logo';
                    return (
                      <li
                        key={el.id}
                        className={`flex items-center gap-1 rounded-lg border px-2 py-1.5 transition ${
                          active
                            ? 'border-amber-400/70 bg-amber-400/15 text-white'
                            : 'border-white/10 bg-white/[0.02] text-slate-300'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setSelId(el.id)}
                          className="flex-1 truncate text-left font-semibold"
                        >
                          {label}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            mutate((s) => {
                              const t = s.els.find((x: any) => x.id === el.id);
                              if (t) t.hidden = !t.hidden;
                            })
                          }
                          title="Göster/Gizle"
                          className="p-1 text-slate-400 hover:text-white"
                        >
                          {el.hidden ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            mutate((s) => {
                              const t = s.els.find((x: any) => x.id === el.id);
                              if (t) t.locked = !t.locked;
                            })
                          }
                          title="Kilitle"
                          className="p-1 text-slate-400 hover:text-white"
                        >
                          {el.locked ? <Lock className="h-3.5 w-3.5 text-amber-400" /> : <Unlock className="h-3.5 w-3.5" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSelId(el.id);
                            mutate((s) => {
                              const clone = structuredClone(el);
                              clone.id = M.uid();
                              clone.y += 14;
                              s.els.push(clone);
                              setSelId(clone.id);
                            });
                          }}
                          title="Çoğalt"
                          className="p-1 text-slate-400 hover:text-white"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            mutate((s) => {
                              s.els = s.els.filter((x: any) => x.id !== el.id);
                            })
                          }
                          title="Sil"
                          className="p-1 text-slate-400 hover:text-rose-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </li>
                    );
                  })}
                </ul>

                {/* Selected Element Detailed Controls */}
                {selectedEl && (
                  <div className="space-y-3 rounded-xl border border-white/10 bg-slate-950/60 p-3">
                    {selectedEl.type === 'text' && (
                      <>
                        <label className="flex flex-col gap-1">
                          <span className="text-[10px] text-slate-400">Metin (Enter ile alt satır)</span>
                          <textarea
                            rows={2}
                            value={selectedEl.text}
                            onChange={(e) => updateSelected((el) => (el.text = e.target.value.slice(0, 140)))}
                            className="rounded-lg border border-white/15 bg-slate-900 px-2.5 py-2 text-sm font-semibold text-white outline-none focus:border-amber-400"
                          />
                        </label>

                        {/* Case + Align */}
                        <div className="grid grid-cols-2 gap-2">
                          <select
                            value={selectedEl.kase}
                            onChange={(e) => updateSelected((el) => (el.kase = e.target.value))}
                            className="rounded-lg border border-white/15 bg-slate-900 px-2 py-1.5 text-[11px] text-white"
                          >
                            <option value="none">Yazıldığı Gibi</option>
                            <option value="up">TÜMÜ BÜYÜK</option>
                            <option value="low">tümü küçük</option>
                            <option value="title">İlk Harfler Büyük</option>
                          </select>
                          <select
                            value={selectedEl.align}
                            onChange={(e) => updateSelected((el) => (el.align = e.target.value))}
                            className="rounded-lg border border-white/15 bg-slate-900 px-2 py-1.5 text-[11px] text-white"
                          >
                            <option value="left">Sola Hizala</option>
                            <option value="center">Ortala</option>
                            <option value="right">Sağa Hizala</option>
                          </select>
                        </div>

                        <div className="grid grid-cols-[1fr_auto] gap-2">
                          <select
                            value={selectedEl.font}
                            onChange={(e) => {
                              const f = M.FONTS.find((q: any) => q.id === e.target.value) || M.FONTS[0];
                              updateSelected((el) => {
                                el.font = f.id;
                                el.weight = f.w.includes(el.weight) ? el.weight : f.w[0];
                                el.weld = f.kat === 'El yazısı';
                              });
                            }}
                            className="rounded-lg border border-white/15 bg-slate-900 px-2 py-1.5 text-white"
                          >
                            {M.FONTS.map((f: any) => (
                              <option key={f.id} value={f.id}>
                                {f.ad} ({f.kat})
                              </option>
                            ))}
                          </select>
                          {currentFont && currentFont.w.length > 1 && (
                            <select
                              value={selectedEl.weight}
                              onChange={(e) => updateSelected((el) => (el.weight = Number(e.target.value)))}
                              className="rounded-lg border border-white/15 bg-slate-900 px-2 py-1.5 text-white"
                            >
                              {currentFont.w.map((w: number) => (
                                <option key={w} value={w}>
                                  {w}
                                </option>
                              ))}
                            </select>
                          )}
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <label className="flex flex-col gap-1">
                            <span className="text-[10px] text-slate-400">Harf Boyu: {selectedEl.h} cm</span>
                            <input
                              type="range"
                              min={3}
                              max={120}
                              step={0.5}
                              value={selectedEl.h}
                              onChange={(e) => updateSelected((el) => (el.h = Number(e.target.value)))}
                              className="accent-amber-400"
                            />
                          </label>
                          <label className="flex flex-col gap-1">
                            <span className="text-[10px] text-slate-400">Harf Arası: {selectedEl.track} cm</span>
                            <input
                              type="range"
                              min={-3}
                              max={20}
                              step={0.2}
                              value={selectedEl.track}
                              onChange={(e) => updateSelected((el) => (el.track = Number(e.target.value)))}
                              className="accent-amber-400"
                            />
                          </label>
                          <label className="flex flex-col gap-1">
                            <span className="text-[10px] text-slate-400">Genişlet: {selectedEl.sx}%</span>
                            <input
                              type="range"
                              min={50}
                              max={180}
                              value={selectedEl.sx}
                              onChange={(e) => updateSelected((el) => (el.sx = Number(e.target.value)))}
                              className="accent-amber-400"
                            />
                          </label>
                          <label className="flex flex-col gap-1">
                            <span className="text-[10px] text-slate-400">İtalik Eğim: {selectedEl.skew}°</span>
                            <input
                              type="range"
                              min={-30}
                              max={30}
                              value={selectedEl.skew}
                              onChange={(e) => updateSelected((el) => (el.skew = Number(e.target.value)))}
                              className="accent-amber-400"
                            />
                          </label>
                          <label className="flex flex-col gap-1">
                            <span className="text-[10px] text-slate-400">Kalınlaştır: {selectedEl.bold}</span>
                            <input
                              type="range"
                              min={-1}
                              max={3}
                              step={0.05}
                              value={selectedEl.bold}
                              onChange={(e) => updateSelected((el) => (el.bold = Number(e.target.value)))}
                              className="accent-amber-400"
                            />
                          </label>
                          <label className="flex flex-col gap-1">
                            <span className="text-[10px] text-slate-400">Yay / Kavis: {selectedEl.curve}%</span>
                            <input
                              type="range"
                              min={-140}
                              max={140}
                              value={selectedEl.curve}
                              onChange={(e) => updateSelected((el) => (el.curve = Number(e.target.value)))}
                              className="accent-amber-400"
                            />
                          </label>
                        </div>

                        <label className="flex items-center justify-between pt-1">
                          <span>Harfleri Tek Parça Birleştir (El Yazısı)</span>
                          <input
                            type="checkbox"
                            checked={selectedEl.weld}
                            onChange={(e) => updateSelected((el) => (el.weld = e.target.checked))}
                            className="h-4 w-4 accent-amber-400"
                          />
                        </label>
                      </>
                    )}

                    {selectedEl.type === 'shape' && (
                      <label className="flex flex-col gap-1">
                        <span className="text-[10px] text-slate-400">Şekil Türü</span>
                        <select
                          value={selectedEl.shape}
                          onChange={(e) => updateSelected((el) => (el.shape = e.target.value))}
                          className="rounded-lg border border-white/15 bg-slate-900 px-2.5 py-2 text-white"
                        >
                          {Object.entries(G.SHAPES).map(([k, v]: [string, any]) => (
                            <option key={k} value={k}>
                              {v}
                            </option>
                          ))}
                        </select>
                      </label>
                    )}

                    {selectedEl.type === 'icon' && (
                      <div className="space-y-2">
                        <div className="relative">
                          <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                          <input
                            type="text"
                            value={iconQuery}
                            onChange={(e) => setIconQuery(e.target.value)}
                            placeholder="Simge ara (kahve, makas, diş, yıldız...)"
                            className="w-full rounded-lg border border-white/15 bg-slate-900 py-1.5 pl-8 pr-2.5 text-xs text-white outline-none focus:border-amber-400"
                          />
                        </div>
                        <div className="studio-scroll grid max-h-40 grid-cols-6 gap-1 overflow-y-auto rounded-lg border border-white/10 bg-slate-900/70 p-1.5">
                          {filteredIcons.map((ic: any) => (
                            <button
                              key={ic.id}
                              type="button"
                              title={ic.ad}
                              onClick={() => updateSelected((el) => (el.icon = ic.id))}
                              className={`flex h-9 items-center justify-center rounded-md border transition ${
                                selectedEl.icon === ic.id
                                  ? 'border-amber-400 bg-amber-400/20 text-amber-300'
                                  : 'border-transparent bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'
                              }`}
                            >
                              <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current">
                                <path d={ic.d} />
                              </svg>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {selectedEl.type === 'qr' && (
                      <label className="flex flex-col gap-1">
                        <span className="text-[10px] text-slate-400">QR Bağlantı / Metin</span>
                        <input
                          type="text"
                          value={selectedEl.data}
                          onChange={(e) => updateSelected((el) => (el.data = e.target.value || ' '))}
                          className="rounded-lg border border-white/15 bg-slate-900 px-2.5 py-2 text-white"
                        />
                      </label>
                    )}

                    {selectedEl.type !== 'text' && (
                      <div className="grid grid-cols-2 gap-2">
                        <label className="flex flex-col gap-1">
                          <span className="text-[10px] text-slate-400">Genişlik: {formatNum(selectedEl.w)} cm</span>
                          <input
                            type="range"
                            min={4}
                            max={200}
                            value={selectedEl.w}
                            onChange={(e) => updateSelected((el) => (el.w = Number(e.target.value)))}
                            className="accent-amber-400"
                          />
                        </label>
                        <label className="flex flex-col gap-1">
                          <span className="text-[10px] text-slate-400">Yükseklik: {formatNum(selectedEl.h)} cm</span>
                          <input
                            type="range"
                            min={4}
                            max={200}
                            value={selectedEl.h}
                            onChange={(e) => updateSelected((el) => (el.h = Number(e.target.value)))}
                            className="accent-amber-400"
                          />
                        </label>
                      </div>
                    )}

                    {/* Rotation + Flip + Opacity */}
                    <div className="grid grid-cols-2 gap-2 border-t border-white/10 pt-2">
                      <label className="flex flex-col gap-1">
                        <span className="text-[10px] text-slate-400">Döndür: {selectedEl.rot}°</span>
                        <input
                          type="range"
                          min={-180}
                          max={180}
                          value={selectedEl.rot}
                          onChange={(e) => updateSelected((el) => (el.rot = Number(e.target.value)))}
                          className="accent-amber-400"
                        />
                      </label>
                      <label className="flex items-center justify-between pt-3">
                        <span>Aynala (Flip)</span>
                        <input
                          type="checkbox"
                          checked={selectedEl.flip}
                          onChange={(e) => updateSelected((el) => (el.flip = e.target.checked))}
                          className="h-4 w-4 accent-amber-400"
                        />
                      </label>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* TAB 4: HARF & ÜRETİM */}
            {tab === 'harf' && selectedEl && (
              <>
                <h2 className="font-display text-sm font-bold text-white">Harf Üretimi, Renk &amp; Gölge</h2>

                <div className="grid grid-cols-2 gap-1.5">
                  {Object.entries(M.URETIM).map(([k, v]: [string, any]) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() =>
                        updateSelected((el) => {
                          el.uretim = k;
                          el.depth = v.d;
                          if (k.startsWith('neon')) el.light.mode = 'front';
                        })
                      }
                      className={`rounded-xl border p-2 text-left transition ${
                        selectedEl.uretim === k
                          ? 'border-amber-400 bg-amber-400/15 text-white'
                          : 'border-white/10 bg-white/[0.03] text-slate-300'
                      }`}
                    >
                      <div className="font-bold">{v.ad}</div>
                    </button>
                  ))}
                </div>

                <div className="space-y-3 rounded-xl border border-white/10 bg-slate-950/60 p-3">
                  <div className="grid grid-cols-2 gap-2">
                    <label className="flex flex-col gap-1">
                      <span className="text-[10px] text-slate-400">Derinlik: {formatNum(selectedEl.depth)} cm</span>
                      <input
                        type="range"
                        min={0.1}
                        max={24}
                        step={0.2}
                        value={selectedEl.depth}
                        onChange={(e) => updateSelected((el) => (el.depth = Number(e.target.value)))}
                        className="accent-amber-400"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="text-[10px] text-slate-400">Kenar Pahı: {formatNum(selectedEl.bevel)} cm</span>
                      <input
                        type="range"
                        min={0}
                        max={2.5}
                        step={0.1}
                        value={selectedEl.bevel}
                        onChange={(e) => updateSelected((el) => (el.bevel = Number(e.target.value)))}
                        className="accent-amber-400"
                      />
                    </label>
                  </div>

                  <label className="flex flex-col gap-1">
                    <span className="text-[10px] text-slate-400">
                      Yüzeyden Açıklık (Standoff): {formatNum(selectedEl.gap)} cm
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={12}
                      step={0.5}
                      value={selectedEl.gap}
                      onChange={(e) => updateSelected((el) => (el.gap = Number(e.target.value)))}
                      className="accent-amber-400"
                    />
                  </label>

                  <div className="grid grid-cols-2 gap-2">
                    <label className="flex flex-col gap-1">
                      <span className="text-[10px] text-slate-400">Ön Yüz Malzemesi</span>
                      <select
                        value={selectedEl.mat}
                        onChange={(e) => updateSelected((el) => (el.mat = e.target.value))}
                        className="rounded-lg border border-white/15 bg-slate-900 px-2 py-1.5 text-white"
                      >
                        {Object.entries(M.MATS).map(([k, v]: [string, any]) => (
                          <option key={k} value={k}>
                            {v.ad}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="text-[10px] text-slate-400">Yan Bant Malzemesi</span>
                      <select
                        value={selectedEl.side.mat}
                        onChange={(e) =>
                          updateSelected((el) => {
                            el.side.same = false;
                            el.side.mat = e.target.value;
                          })
                        }
                        className="rounded-lg border border-white/15 bg-slate-900 px-2 py-1.5 text-white"
                      >
                        {Object.entries(M.MATS).map(([k, v]: [string, any]) => (
                          <option key={k} value={k}>
                            {v.ad}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <label className="flex flex-col gap-1">
                      <span className="text-[10px] text-slate-400">Ön Yüz Rengi</span>
                      <input
                        type="color"
                        value={selectedEl.fill.color}
                        onChange={(e) => updateSelected((el) => (el.fill.color = e.target.value))}
                        className="h-8 w-full cursor-pointer rounded border border-white/20 bg-transparent"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="text-[10px] text-slate-400">Yan Bant Rengi</span>
                      <input
                        type="color"
                        value={selectedEl.side.color}
                        onChange={(e) =>
                          updateSelected((el) => {
                            el.side.same = false;
                            el.side.color = e.target.value;
                          })
                        }
                        className="h-8 w-full cursor-pointer rounded border border-white/20 bg-transparent"
                      />
                    </label>
                  </div>

                  {/* Outline / Contour */}
                  <div className="space-y-2 border-t border-white/10 pt-2">
                    <label className="flex items-center justify-between">
                      <span>Kontur / Dış Çerçeve</span>
                      <input
                        type="checkbox"
                        checked={selectedEl.outline.on}
                        onChange={(e) => updateSelected((el) => (el.outline.on = e.target.checked))}
                        className="h-4 w-4 accent-amber-400"
                      />
                    </label>
                    {selectedEl.outline.on && (
                      <div className="grid grid-cols-2 gap-2">
                        <label className="flex flex-col gap-1">
                          <span className="text-[10px] text-slate-400">Kalınlık: {selectedEl.outline.w} cm</span>
                          <input
                            type="range"
                            min={0.3}
                            max={8}
                            step={0.2}
                            value={selectedEl.outline.w}
                            onChange={(e) => updateSelected((el) => (el.outline.w = Number(e.target.value)))}
                            className="accent-amber-400"
                          />
                        </label>
                        <input
                          type="color"
                          value={selectedEl.outline.color}
                          onChange={(e) => updateSelected((el) => (el.outline.color = e.target.value))}
                          className="mt-3 h-7 w-full cursor-pointer rounded border border-white/20 bg-transparent"
                        />
                      </div>
                    )}

                    {/* Drop Shadow */}
                    <label className="flex items-center justify-between pt-1">
                      <span>Baskılı Gölge</span>
                      <input
                        type="checkbox"
                        checked={selectedEl.shadow.on}
                        onChange={(e) => updateSelected((el) => (el.shadow.on = e.target.checked))}
                        className="h-4 w-4 accent-amber-400"
                      />
                    </label>
                    {selectedEl.shadow.on && (
                      <div className="grid grid-cols-3 gap-2">
                        <label className="flex flex-col gap-1">
                          <span className="text-[10px] text-slate-400">Yatay</span>
                          <input
                            type="range"
                            min={-12}
                            max={12}
                            step={0.5}
                            value={selectedEl.shadow.dx}
                            onChange={(e) => updateSelected((el) => (el.shadow.dx = Number(e.target.value)))}
                            className="accent-amber-400"
                          />
                        </label>
                        <label className="flex flex-col gap-1">
                          <span className="text-[10px] text-slate-400">Dikey</span>
                          <input
                            type="range"
                            min={-12}
                            max={12}
                            step={0.5}
                            value={selectedEl.shadow.dy}
                            onChange={(e) => updateSelected((el) => (el.shadow.dy = Number(e.target.value)))}
                            className="accent-amber-400"
                          />
                        </label>
                        <label className="flex flex-col gap-1">
                          <span className="text-[10px] text-slate-400">Bulanıklık</span>
                          <input
                            type="range"
                            min={0}
                            max={10}
                            step={0.5}
                            value={selectedEl.shadow.blur}
                            onChange={(e) => updateSelected((el) => (el.shadow.blur = Number(e.target.value)))}
                            className="accent-amber-400"
                          />
                        </label>
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}

            {/* TAB 5: IŞIK & EFEKT */}
            {tab === 'isik' && selectedEl && (
              <>
                <h2 className="font-display text-sm font-bold text-white">LED Aydınlatma &amp; Efektler</h2>

                <div className="grid grid-cols-2 gap-1.5">
                  {Object.entries(M.LIGHT).map(([k, v]: [string, any]) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() =>
                        updateSelected((el) => {
                          el.light.mode = k;
                          if ((k === 'back' || k === 'both') && el.gap < 1.5) el.gap = 2.5;
                        })
                      }
                      className={`rounded-xl border p-2 text-left font-semibold transition ${
                        selectedEl.light.mode === k
                          ? 'border-amber-400 bg-amber-400/15 text-white'
                          : 'border-white/10 bg-white/[0.03] text-slate-300'
                      }`}
                    >
                      {v}
                    </button>
                  ))}
                </div>

                {selectedEl.light.mode !== 'none' && (
                  <div className="space-y-3 rounded-xl border border-white/10 bg-slate-950/60 p-3">
                    <div>
                      <span className="mb-1.5 block text-[10px] font-semibold text-slate-400">
                        LED Rengi / Kelvin
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <input
                          type="color"
                          value={selectedEl.light.color}
                          onChange={(e) => updateSelected((el) => (el.light.color = e.target.value))}
                          className="h-7 w-9 cursor-pointer rounded border border-white/20 bg-transparent"
                        />
                        {M.LCOL.map(([hex, label]: any) => (
                          <button
                            key={hex}
                            type="button"
                            title={label}
                            onClick={() => updateSelected((el) => (el.light.color = hex))}
                            style={{ backgroundColor: hex }}
                            className={`h-6 w-6 rounded-full border transition hover:scale-110 ${
                              selectedEl.light.color.toLowerCase() === hex.toLowerCase()
                                ? 'border-white ring-2 ring-amber-400'
                                : 'border-white/25'
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    <label className="flex flex-col gap-1">
                      <span className="text-[10px] text-slate-400">
                        Işık Şiddeti: {selectedEl.light.power}%
                      </span>
                      <input
                        type="range"
                        min={10}
                        max={100}
                        value={selectedEl.light.power}
                        onChange={(e) => updateSelected((el) => (el.light.power = Number(e.target.value)))}
                        className="accent-amber-400"
                      />
                    </label>

                    {selectedEl.light.mode === 'bulb' && (
                      <div className="grid grid-cols-2 gap-2">
                        <label className="flex flex-col gap-1">
                          <span className="text-[10px] text-slate-400">Ampul Aralığı</span>
                          <input
                            type="range"
                            min={3}
                            max={20}
                            step={0.5}
                            value={selectedEl.light.bulbGap}
                            onChange={(e) => updateSelected((el) => (el.light.bulbGap = Number(e.target.value)))}
                            className="accent-amber-400"
                          />
                        </label>
                        <label className="flex flex-col gap-1">
                          <span className="text-[10px] text-slate-400">Ampul Çapı</span>
                          <input
                            type="range"
                            min={1}
                            max={6}
                            step={0.2}
                            value={selectedEl.light.bulbSize}
                            onChange={(e) => updateSelected((el) => (el.light.bulbSize = Number(e.target.value)))}
                            className="accent-amber-400"
                          />
                        </label>
                      </div>
                    )}

                    <label className="flex flex-col gap-1">
                      <span className="text-[10px] text-slate-400">3D Işık Animasyonu</span>
                      <select
                        value={selectedEl.light.anim}
                        onChange={(e) => updateSelected((el) => (el.light.anim = e.target.value))}
                        className="rounded-lg border border-white/15 bg-slate-900 px-2.5 py-2 text-white"
                      >
                        {Object.entries(M.ANIM).map(([k, v]: [string, any]) => (
                          <option key={k} value={k}>
                            {v}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                )}
              </>
            )}

            {/* TAB 6: MONTAJ & ORTAM */}
            {tab === 'ortam' && (
              <>
                <h2 className="font-display text-sm font-bold text-white">Montaj &amp; 3D Cephe Ortamı</h2>

                <div className="grid grid-cols-2 gap-1.5">
                  {Object.entries(M.MOUNT).map(([k, v]: [string, any]) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() =>
                        mutate((s) => {
                          s.scene.mount = k;
                          if (k === 'totem') s.scene.mountH = 20;
                          else if (s.scene.mountH < 80) s.scene.mountH = 260;
                        })
                      }
                      className={`rounded-xl border p-2 text-left font-semibold transition ${
                        st.scene.mount === k
                          ? 'border-amber-400 bg-amber-400/15 text-white'
                          : 'border-white/10 bg-white/[0.03] text-slate-300'
                      }`}
                    >
                      {v}
                    </button>
                  ))}
                </div>

                <div className="space-y-3 rounded-xl border border-white/10 bg-slate-950/60 p-3">
                  <div className="grid grid-cols-[1fr_auto] gap-2">
                    <label className="flex flex-col gap-1">
                      <span className="text-[10px] text-slate-400">Cephe Dokusu</span>
                      <select
                        value={st.scene.wall}
                        onChange={(e) =>
                          mutate((s) => {
                            s.scene.wall = e.target.value;
                            if (e.target.value !== 'foto') {
                              s.scene.wallC = (M.WALLC as any)[e.target.value] || s.scene.wallC;
                            }
                          })
                        }
                        className="rounded-lg border border-white/15 bg-slate-900 px-2.5 py-2 text-white"
                      >
                        {Object.entries(M.WALLS).map(([k, v]: [string, any]) => (
                          <option key={k} value={k}>
                            {v}
                          </option>
                        ))}
                      </select>
                    </label>
                    {st.scene.wall !== 'foto' && (
                      <label className="flex flex-col gap-1">
                        <span className="text-[10px] text-slate-400">Renk</span>
                        <input
                          type="color"
                          value={st.scene.wallC}
                          onChange={(e) => mutate((s) => (s.scene.wallC = e.target.value))}
                          className="h-9 w-11 cursor-pointer rounded border border-white/20 bg-transparent"
                        />
                      </label>
                    )}
                  </div>

                  {st.scene.wall === 'foto' && (
                    <div>
                      <button
                        type="button"
                        onClick={() => wallPhotoInputRef.current?.click()}
                        className="w-full rounded-lg border border-sky-400/40 bg-sky-400/10 py-2 text-xs font-bold text-sky-300 hover:bg-sky-400/20"
                      >
                        Dükkan Cephe Fotoğrafı Yükle
                      </button>
                      <input
                        ref={wallPhotoInputRef}
                        type="file"
                        accept="image/*"
                        hidden
                        onChange={handleWallPhotoUpload}
                      />
                    </div>
                  )}

                  <label className="flex flex-col gap-1">
                    <span className="text-[10px] text-slate-400">Yerden Yükseklik: {st.scene.mountH} cm</span>
                    <input
                      type="range"
                      min={20}
                      max={600}
                      step={10}
                      value={st.scene.mountH}
                      onChange={(e) => mutate((s) => (s.scene.mountH = Number(e.target.value)))}
                      className="accent-amber-400"
                    />
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="text-[10px] text-slate-400">Üstten Projektör: {st.scene.spots} adet</span>
                    <input
                      type="range"
                      min={0}
                      max={6}
                      value={st.scene.spots}
                      onChange={(e) => mutate((s) => (s.scene.spots = Number(e.target.value)))}
                      className="accent-amber-400"
                    />
                  </label>

                  <label className="flex items-center justify-between">
                    <span>Taşıyıcı Montaj Rayı</span>
                    <input
                      type="checkbox"
                      checked={st.scene.rail}
                      onChange={(e) => mutate((s) => (s.scene.rail = e.target.checked))}
                      className="h-4 w-4 accent-amber-400"
                    />
                  </label>
                  <label className="flex items-center justify-between">
                    <span>Gece Görünümü</span>
                    <input
                      type="checkbox"
                      checked={st.scene.night}
                      onChange={(e) => mutate((s) => (s.scene.night = e.target.checked))}
                      className="h-4 w-4 accent-amber-400"
                    />
                  </label>
                  <label className="flex items-center justify-between">
                    <span>Altta Mağaza Vitrini</span>
                    <input
                      type="checkbox"
                      checked={st.scene.shop}
                      onChange={(e) => mutate((s) => (s.scene.shop = e.target.checked))}
                      className="h-4 w-4 accent-amber-400"
                    />
                  </label>
                  <label className="flex items-center justify-between">
                    <span>175 cm İnsan Ölçeği</span>
                    <input
                      type="checkbox"
                      checked={st.scene.human}
                      onChange={(e) => mutate((s) => (s.scene.human = e.target.checked))}
                      className="h-4 w-4 accent-amber-400"
                    />
                  </label>
                </div>
              </>
            )}
          </div>
        </aside>

        {/* RIGHT STAGE: 100% FAST 2D CANVAS + BOTTOM SPEC BAR */}
        <section className="flex min-h-0 flex-1 flex-col">
          <Canvas2DStage
            st={st}
            assets={assets}
            images={images}
            fontsLoaded={fontsLoaded}
            version={version}
            selId={selId}
            onSelect={setSelId}
            onMutate={mutate}
            onDuplicateSelected={duplicateSelected}
            onDeleteSelected={deleteSelected}
            onDownloadSVG={handleDownloadSVG}
          />

          <footer className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#0d111a] px-4 py-2.5 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 font-mono text-[11px] text-amber-300">
                {formatNum(metrics.width)} × {formatNum(metrics.height)} × {formatNum(metrics.depth)} cm
              </span>
              <span className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] text-slate-300">
                Alan: <strong className="text-white">{formatNum(metrics.area, 2)} m²</strong>
              </span>
              <span className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] text-slate-300">
                Harf: <strong className="text-white">{metrics.letterCount}</strong>
              </span>
              <span className="hidden sm:inline-block rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] text-slate-300">
                Sistem: <strong className="text-white">{(M.KINDS as any)[st.kind]?.ad}</strong>
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPreview3DOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-sky-400/40 bg-sky-400/15 px-3.5 py-2 text-xs font-extrabold text-sky-300 transition hover:bg-sky-400 hover:text-slate-950"
              >
                <Box className="h-4 w-4" />
                3D Modeli İncele
              </button>
              <button
                type="button"
                onClick={() => setQuoteOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-extrabold text-slate-950 shadow transition hover:bg-emerald-400"
              >
                <MessageSquareText className="h-4 w-4" />
                Teklif Al
              </button>
            </div>
          </footer>
        </section>
      </div>

      {/* ON-DEMAND 3D PREVIEW MODAL (Only mounts WebGL when open!) */}
      <Preview3DModal
        open={preview3DOpen}
        onClose={() => setPreview3DOpen(false)}
        onOpenQuote={() => setQuoteOpen(true)}
        state={st}
        assets={assets}
        images={images}
        version={version}
        onToggleNight={() => mutate((s) => (s.scene.night = !s.scene.night))}
      />

      <QuoteModal open={quoteOpen} onClose={() => setQuoteOpen(false)} state={st} assets={assets} />
    </div>
  );
}
