'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BookmarkPlus,
  Box,
  Check,
  Copy,
  Eye,
  EyeOff,
  FileDown,
  FolderOpen,
  GripVertical,
  Link2,
  Loader2,
  Lock,
  Maximize2,
  MessageSquareText,
  PenTool,
  Plus,
  QrCode,
  Redo2,
  Search,
  Shapes,
  Sparkles,
  Trash2,
  Undo2,
  Unlock,
  Upload,
} from 'lucide-react';
import * as G from '@/lib/studio/geom';
import * as M from '@/lib/studio/model';
import * as R2 from '@/lib/studio/render2d';
import { STUDIO_PRESETS, computeSignMetrics, formatNum } from '@/lib/studio/presets';
import {
  decodeDesignToken,
  encodeDesignToken,
  extractShareTokenFromLocation,
} from '@/lib/studio/share';
import { exportDesignPDF } from '@/lib/studio/pdfExport';
import { Canvas2DStage } from './Canvas2DStage';
import { Stage3D } from './Stage3D';
import { QuoteModal } from './QuoteModal';

const DRAFTS_KEY = 'etiketagtr-studio-drafts-v1';

interface SavedDraft {
  id: string;
  name: string;
  date: string;
  state: any;
}

const STEPS = [
  { id: 0, label: 'Model', title: 'Model & Ölçü', scope: 'Şablon • Sistem • En/Boy • Form • Çerçeve' },
  { id: 1, label: 'Zemin', title: 'Zemin & Renk', scope: 'Malzeme • Yüzey • Renk • Desen • Panel Işığı' },
  { id: 2, label: 'İçerik', title: 'Yazı, Simge & Logo', scope: 'Metin • Font • Boyut • Simge • QR • Logo' },
  { id: 3, label: 'Harf & Işık', title: 'Harf & LED Işık', scope: 'Üretim • Derinlik • Renk • LED • Animasyon' },
  { id: 4, label: 'Montaj & Özet', title: 'Montaj, Paylaş & PDF', scope: 'Montaj • Cephe • Taslak • Link • PDF' },
] as const;

const PANEL_SHAPES = [
  ['rect', 'Dikdörtgen'],
  ['round', 'Oval Köşe'],
  ['capsule', 'Kapsül'],
  ['ellipse', 'Daire'],
  ['hex', 'Altıgen'],
  ['arch', 'Kemer'],
  ['shield', 'Kalkan'],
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

  // Live 2D / 3D Switcher (Client-side WebGL — 0% server load)
  const [viewMode, setViewMode] = useState<'2d' | '3d'>('2d');

  // 5-Step guided wizard: cannot skip ahead, can always go back
  const [step, setStep] = useState<number>(0);
  const [maxStep, setMaxStep] = useState<number>(0);
  const [stepError, setStepError] = useState<string>('');

  const [version, setVersion] = useState(1);
  const [fontsLoaded, setFontsLoaded] = useState(false);
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [iconQuery, setIconQuery] = useState('');
  const [dragLayerId, setDragLayerId] = useState<string | null>(null);
  const [overLayerId, setOverLayerId] = useState<string | null>(null);

  // Share link, PDF, and localStorage drafts
  const [shareUrl, setShareUrl] = useState<string>('');
  const [shareCopied, setShareCopied] = useState(false);
  const [pdfBusy, setPdfBusy] = useState(false);
  const [drafts, setDrafts] = useState<SavedDraft[]>([]);

  const histRef = useRef<string[]>([]);
  const futRef = useRef<string[]>([]);
  const [histLen, setHistLen] = useState(0);
  const [futLen, setFutLen] = useState(0);

  const logoInputRef = useRef<HTMLInputElement>(null);
  const wallPhotoInputRef = useRef<HTMLInputElement>(null);

  // Load local drafts on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(DRAFTS_KEY);
      if (raw) setDrafts(JSON.parse(raw));
    } catch {
      // ignore
    }
  }, []);

  // Initialize from shared link or query params
  useEffect(() => {
    ensureFontSource();
    let cancelled = false;

    (async () => {
      const shareToken = extractShareTokenFromLocation();
      if (shareToken) {
        const decoded = await decodeDesignToken(shareToken);
        if (!cancelled && decoded) {
          setSt(decoded.state);
          setAssets(decoded.assets);
          setSelId(decoded.state.els[0]?.id || null);
          for (const [k, a] of Object.entries(decoded.assets)) {
            if (a?.kind === 'img' && a.src) {
              const img = new Image();
              img.onload = () => {
                setImages((prev) => ({ ...prev, [k]: img }));
                setVersion((v) => v + 1);
              };
              img.src = a.src;
            }
          }
          setMaxStep(STEPS.length - 1);
          setStep(2);
          setVersion((v) => v + 1);
          return;
        }
      }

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

      if (!cancelled) {
        setSt(initial);
        setSelId(initial.els[0]?.id || null);
        setVersion((v) => v + 1);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [searchParams]);

  // Load needed .woff fonts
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
    setShareUrl('');
    setStepError('');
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
    setShareUrl('');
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

  // Feature from aslan-reklam-site: Auto-fit all elements cleanly inside current panel width & height
  const fitContentToPanel = () => {
    mutate((s) => {
      const cb = G.contentBounds(s, assets);
      if (!cb || cb.w <= 0 || cb.h <= 0) return;
      const targetW = (s.panel.on ? s.panel.w : cb.w) * 0.82;
      const targetH = (s.panel.on ? s.panel.h : cb.h) * 0.78;
      const k = Math.min(targetW / cb.w, targetH / cb.h);
      const cx = cb.x + cb.w / 2;
      const cy = cb.y + cb.h / 2;
      for (const e of s.els) {
        e.x = +((e.x - cx) * k).toFixed(1);
        e.y = +((e.y - cy) * k).toFixed(1);
        if (e.type === 'text') {
          e.h = Math.max(2, +(e.h * k).toFixed(1));
          e.track = +(e.track * k).toFixed(2);
        } else {
          e.w = Math.max(3, +(e.w * k).toFixed(1));
          e.h = Math.max(3, +(e.h * k).toFixed(1));
        }
      }
    });
  };

  // Feature from aslan-reklam-site: Save & Load local drafts
  const saveDraft = () => {
    const firstText = st.els.find((e: any) => e.type === 'text')?.text?.replace(/\n/g, ' ').trim();
    const draft: SavedDraft = {
      id: 'd' + Date.now(),
      name: (firstText || st.name || 'Tabela Taslağı').slice(0, 26),
      date: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
      state: structuredClone(st),
    };
    const next = [draft, ...drafts].slice(0, 8);
    setDrafts(next);
    try {
      localStorage.setItem(DRAFTS_KEY, JSON.stringify(next));
    } catch {
      // ignore quota
    }
  };

  const loadDraft = (d: SavedDraft) => {
    setSt(M.sanitize(d.state));
    setSelId(d.state.els?.[0]?.id || null);
    setMaxStep(STEPS.length - 1);
    setVersion((v) => v + 1);
  };

  const deleteDraft = (id: string) => {
    const next = drafts.filter((d) => d.id !== id);
    setDrafts(next);
    try {
      localStorage.setItem(DRAFTS_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const validateStep = (idx: number): string => {
    if (idx === 0 && st.panel.on) {
      if (!st.panel.w || st.panel.w < 20 || !st.panel.h || st.panel.h < 15) {
        return 'Geçerli genişlik ve yükseklik girin.';
      }
    }
    if (idx === 2) {
      const visible = st.els.filter((e: any) => !e.hidden);
      if (visible.length === 0) return 'En az bir yazı, simge veya logo ekleyin.';
    }
    return '';
  };

  const goNext = () => {
    const err = validateStep(step);
    if (err) {
      setStepError(err);
      return;
    }
    setStepError('');
    const next = Math.min(STEPS.length - 1, step + 1);
    setStep(next);
    setMaxStep((m) => Math.max(m, next));
  };

  const goPrev = () => {
    setStepError('');
    setStep((s) => Math.max(0, s - 1));
  };

  const handleStepClick = (targetIdx: number) => {
    if (targetIdx <= maxStep) {
      setStepError('');
      setStep(targetIdx);
    }
  };

  const handleCreateShareLink = async () => {
    const token = await encodeDesignToken(st, assets);
    const url = `${window.location.origin}${window.location.pathname}#design=${encodeURIComponent(token)}`;
    setShareUrl(url);
    window.history.replaceState(null, '', `#design=${encodeURIComponent(token)}`);
    try {
      await navigator.clipboard.writeText(url);
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 2200);
    } catch {
      // fallback shown in input
    }
  };

  const handleQuickPDF = async () => {
    setPdfBusy(true);
    try {
      await exportDesignPDF(st, assets, images);
    } finally {
      setPdfBusy(false);
    }
  };

  const selectedEl = useMemo(
    () => st.els.find((e: any) => e.id === selId) || st.els[0] || null,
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
        maxLetterH: 0,
        readabilityMeters: 0,
        hasLight: true,
      };
    }
    try {
      return computeSignMetrics(st, assets);
    } catch {
      return {
        width: st.panel.w,
        height: st.panel.h,
        depth: st.panel.d,
        area: 0,
        letterCount: 0,
        maxLetterH: 0,
        readabilityMeters: 0,
        hasLight: false,
      };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [st, assets, fontsLoaded, version]);

  const filteredIcons = useMemo(() => {
    const q = iconQuery.trim().toLocaleLowerCase('tr');
    const list = G.ICONS as any[];
    if (!q) return list.slice(0, 60);
    return list
      .filter((ic) => ic.ad.toLocaleLowerCase('tr').includes(q) || ic.kat.toLocaleLowerCase('tr').includes(q))
      .slice(0, 60);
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
              fill: { color: '#f59e0b' },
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

  // Layer ordering helpers: last element in st.els renders on TOP (front)
  const moveLayerBy = (id: string, delta: 1 | -1) => {
    mutate((s) => {
      const idx = s.els.findIndex((x: any) => x.id === id);
      const nextIdx = idx + delta;
      if (idx < 0 || nextIdx < 0 || nextIdx >= s.els.length) return;
      const [item] = s.els.splice(idx, 1);
      s.els.splice(nextIdx, 0, item);
    });
  };

  const reorderLayerTo = (dragId: string, targetId: string) => {
    if (!dragId || !targetId || dragId === targetId) return;
    mutate((s) => {
      const from = s.els.findIndex((x: any) => x.id === dragId);
      const to = s.els.findIndex((x: any) => x.id === targetId);
      if (from < 0 || to < 0) return;
      const [item] = s.els.splice(from, 1);
      s.els.splice(to, 0, item);
    });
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

  const activeStepMeta = STEPS[step];

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-slate-50 text-slate-900">
      {/* CLEAN LIGHT HEADER + STEPPER + 2D/3D SWITCHER */}
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-2.5 border-b border-slate-200 bg-white px-4 py-2.5">
        <div className="flex items-center gap-2.5">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Ana Sayfa</span>
          </Link>
        </div>

        {/* 5-Step Guided Stepper */}
        <nav aria-label="Tasarım Adımları" className="flex items-center gap-1 overflow-x-auto">
          {STEPS.map((s) => {
            const isCurrent = step === s.id;
            const isDone = s.id < step || (s.id <= maxStep && !isCurrent);
            const isLocked = s.id > maxStep;
            return (
              <button
                key={s.id}
                type="button"
                disabled={isLocked}
                onClick={() => handleStepClick(s.id)}
                title={s.scope}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition ${
                  isCurrent
                    ? 'bg-slate-900 text-white shadow-sm'
                    : isDone
                      ? 'bg-amber-50 text-amber-800 hover:bg-amber-100'
                      : 'cursor-not-allowed bg-slate-100 text-slate-400'
                }`}
              >
                <span
                  className={`flex h-4 w-4 items-center justify-center rounded-full text-[10px] ${
                    isCurrent
                      ? 'bg-amber-400 text-slate-950'
                      : isDone
                        ? 'bg-amber-500 text-white'
                        : 'bg-slate-200 text-slate-500'
                  }`}
                >
                  {s.id < step ? <Check className="h-2.5 w-2.5" /> : s.id + 1}
                </span>
                <span>{s.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Undo/Redo + Instant 2D / 3D Switcher */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={undo}
            disabled={histLen === 0}
            title="Geri Al"
            className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50 disabled:opacity-35"
          >
            <Undo2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={redo}
            disabled={futLen === 0}
            title="İleri Al"
            className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50 disabled:opacity-35"
          >
            <Redo2 className="h-4 w-4" />
          </button>

          {/* 2D / 3D Live Toggle */}
          <div className="flex rounded-xl border border-slate-200 bg-slate-100 p-0.5 text-xs font-bold">
            <button
              type="button"
              onClick={() => setViewMode('2d')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 transition ${
                viewMode === '2d'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <PenTool className="h-3.5 w-3.5" />
              2D
            </button>
            <button
              type="button"
              onClick={() => setViewMode('3d')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 transition ${
                viewMode === '3d'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Box className="h-3.5 w-3.5 text-amber-400" />
              3D Canlı
            </button>
          </div>
        </div>
      </header>

      {/* MAIN WORKSPACE */}
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        {/* LEFT LIGHT STEP PANEL */}
        <aside className="flex h-[46vh] w-full shrink-0 flex-col border-b border-slate-200 bg-white lg:h-auto lg:w-[390px] lg:border-b-0 lg:border-r">
          {/* Active Step Header — Clearly shows step number & what is changed here */}
          <div className="shrink-0 border-b border-slate-200 bg-slate-50/80 px-5 py-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-700">
                Adım {step + 1} / {STEPS.length} — {activeStepMeta.title}
              </span>
              <span className="text-[10px] font-bold text-slate-400">
                %{Math.round(((step + 1) / STEPS.length) * 100)}
              </span>
            </div>
            <div className="mt-1 text-[11px] font-medium text-slate-500">{activeStepMeta.scope}</div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full rounded-full bg-amber-500 transition-all duration-300"
                style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
              />
            </div>
          </div>

          <div className="studio-scroll flex-1 space-y-5 overflow-y-auto p-5 text-xs">
            {/* STEP 1: MODEL & ÖLÇÜ */}
            {step === 0 && (
              <>
                <div className="space-y-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Hazır Şablon
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {STUDIO_PRESETS.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => applyPreset(p.id)}
                        className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 transition hover:border-amber-400 hover:bg-amber-50 hover:text-amber-900"
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Tabela Türü
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {Object.entries(M.KINDS).map(([k, v]: [string, any]) => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => applyKind(k)}
                        className={`rounded-xl border px-3 py-2 text-left font-semibold transition ${
                          st.kind === k
                            ? 'border-slate-900 bg-slate-900 text-white'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        {v.ad}
                      </button>
                    ))}
                  </div>
                </div>

                {st.panel.on && (
                  <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                    <div className="grid grid-cols-3 gap-2">
                      <label className="flex flex-col gap-1">
                        <span className="text-[10px] font-semibold text-slate-500">Genişlik (cm)</span>
                        <input
                          type="number"
                          min={20}
                          max={1500}
                          value={st.panel.w}
                          onChange={(e) => mutate((s) => (s.panel.w = Math.max(20, Number(e.target.value) || 100)))}
                          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-semibold text-slate-900"
                        />
                      </label>
                      <label className="flex flex-col gap-1">
                        <span className="text-[10px] font-semibold text-slate-500">Yükseklik (cm)</span>
                        <input
                          type="number"
                          min={15}
                          max={800}
                          value={st.panel.h}
                          onChange={(e) => mutate((s) => (s.panel.h = Math.max(15, Number(e.target.value) || 60)))}
                          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-semibold text-slate-900"
                        />
                      </label>
                      <label className="flex flex-col gap-1">
                        <span className="text-[10px] font-semibold text-slate-500">Derinlik (cm)</span>
                        <input
                          type="number"
                          min={0.5}
                          max={60}
                          step={0.5}
                          value={st.panel.d}
                          onChange={(e) => mutate((s) => (s.panel.d = Math.max(0.5, Number(e.target.value) || 6)))}
                          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-semibold text-slate-900"
                        />
                      </label>
                    </div>

                    <button
                      type="button"
                      onClick={fitContentToPanel}
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-100"
                    >
                      <Maximize2 className="h-3.5 w-3.5" />
                      Yazıları Bu Ölçüye Sığdır
                    </button>

                    <div>
                      <span className="mb-1.5 block text-[10px] font-semibold text-slate-500">Form</span>
                      <div className="grid grid-cols-4 gap-1.5">
                        {PANEL_SHAPES.map(([k, label]) => (
                          <button
                            key={k}
                            type="button"
                            onClick={() => mutate((s) => (s.panel.shape = k))}
                            className={`rounded-lg border px-1.5 py-1.5 text-[10px] font-semibold transition ${
                              st.panel.shape === k
                                ? 'border-slate-900 bg-slate-900 text-white'
                                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <label className="flex items-center justify-between pt-1 font-semibold text-slate-700">
                      <span>Çerçeve</span>
                      <input
                        type="checkbox"
                        checked={st.panel.border.on}
                        onChange={(e) => mutate((s) => (s.panel.border.on = e.target.checked))}
                        className="h-4 w-4 accent-slate-900"
                      />
                    </label>
                    {st.panel.border.on && (
                      <div className="grid grid-cols-2 gap-2">
                        <label className="flex flex-col gap-1">
                          <span className="text-[10px] text-slate-500">Kalınlık: {st.panel.border.w} cm</span>
                          <input
                            type="range"
                            min={0.5}
                            max={10}
                            step={0.5}
                            value={st.panel.border.w}
                            onChange={(e) => mutate((s) => (s.panel.border.w = Number(e.target.value)))}
                            className="accent-slate-900"
                          />
                        </label>
                        <input
                          type="color"
                          value={st.panel.border.color}
                          onChange={(e) => mutate((s) => (s.panel.border.color = e.target.value))}
                          className="mt-2 h-7 w-full cursor-pointer rounded border border-slate-300 bg-white"
                        />
                      </div>
                    )}
                  </div>
                )}
              </>
            )}

            {/* STEP 2: ZEMİN & RENK */}
            {step === 1 && (
              <>
                <label className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 font-bold text-slate-900">
                  <span>Arka Zemin Paneli</span>
                  <input
                    type="checkbox"
                    checked={st.panel.on}
                    onChange={(e) => mutate((s) => (s.panel.on = e.target.checked))}
                    className="h-4 w-4 accent-slate-900"
                  />
                </label>

                {st.panel.on && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-2">
                      <label className="flex flex-col gap-1">
                        <span className="text-[10px] font-semibold text-slate-500">Malzeme</span>
                        <select
                          value={st.panel.cins}
                          onChange={(e) => mutate((s) => (s.panel.cins = e.target.value))}
                          className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 font-medium text-slate-900"
                        >
                          {Object.entries(M.PANELMATS).map(([k, v]: [string, any]) => (
                            <option key={k} value={k}>
                              {v}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="flex flex-col gap-1">
                        <span className="text-[10px] font-semibold text-slate-500">Yüzey</span>
                        <select
                          value={st.panel.mat}
                          onChange={(e) => mutate((s) => (s.panel.mat = e.target.value))}
                          className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 font-medium text-slate-900"
                        >
                          {Object.entries(M.MATS).map(([k, v]: [string, any]) => (
                            <option key={k} value={k}>
                              {v.ad}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>

                    <div>
                      <span className="mb-1.5 block text-[10px] font-semibold text-slate-500">Zemin Rengi</span>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={st.panel.fill.color}
                          onChange={(e) => mutate((s) => (s.panel.fill.color = e.target.value))}
                          className="h-8 w-11 cursor-pointer rounded border border-slate-300 bg-white"
                        />
                        <div className="flex flex-wrap gap-1.5">
                          {['#151922', '#0b0e14', '#ffffff', '#22435E', '#7f1d1d', '#064e3b', '#784c2b', '#e4572e', '#f59e0b'].map((c) => (
                            <button
                              key={c}
                              type="button"
                              onClick={() => mutate((s) => (s.panel.fill.color = c))}
                              style={{ backgroundColor: c }}
                              className="h-6 w-6 rounded-full border border-slate-300 shadow-xs transition hover:scale-110"
                              aria-label={c}
                            />
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                      <label className="flex flex-col gap-1">
                        <span className="text-[10px] font-semibold text-slate-500">Opaklık: {st.panel.opacity}%</span>
                        <input
                          type="range"
                          min={15}
                          max={100}
                          value={st.panel.opacity}
                          onChange={(e) => mutate((s) => (s.panel.opacity = Number(e.target.value)))}
                          className="accent-slate-900"
                        />
                      </label>

                      <label className="flex items-center justify-between font-semibold text-slate-700">
                        <span>Renk Geçişi (Degrade)</span>
                        <input
                          type="checkbox"
                          checked={st.panel.fill.mode === 'grad'}
                          onChange={(e) => mutate((s) => (s.panel.fill.mode = e.target.checked ? 'grad' : 'solid'))}
                          className="h-4 w-4 accent-slate-900"
                        />
                      </label>
                      {st.panel.fill.mode === 'grad' && (
                        <input
                          type="color"
                          value={st.panel.fill.color2}
                          onChange={(e) => mutate((s) => (s.panel.fill.color2 = e.target.value))}
                          className="h-7 w-full cursor-pointer rounded border border-slate-300 bg-white"
                        />
                      )}

                      <div className="grid grid-cols-2 gap-2">
                        <label className="flex flex-col gap-1">
                          <span className="text-[10px] font-semibold text-slate-500">Desen</span>
                          <select
                            value={st.panel.fill.patt}
                            onChange={(e) => mutate((s) => (s.panel.fill.patt = e.target.value))}
                            className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-slate-900"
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
                          <span className="text-[10px] font-semibold text-slate-500">Derz: {st.panel.derz}</span>
                          <input
                            type="range"
                            min={0}
                            max={10}
                            value={st.panel.derz}
                            onChange={(e) => mutate((s) => (s.panel.derz = Number(e.target.value)))}
                            className="mt-2 accent-slate-900"
                          />
                        </label>
                      </div>

                      <div className="space-y-2 border-t border-slate-200 pt-2">
                        <label className="flex items-center justify-between font-semibold text-slate-700">
                          <span>İçten Aydınlatma</span>
                          <input
                            type="checkbox"
                            checked={st.panel.light.inner}
                            onChange={(e) => mutate((s) => (s.panel.light.inner = e.target.checked))}
                            className="h-4 w-4 accent-slate-900"
                          />
                        </label>
                        <label className="flex items-center justify-between font-semibold text-slate-700">
                          <span>Arkadan Halo Işık</span>
                          <input
                            type="checkbox"
                            checked={st.panel.light.edge}
                            onChange={(e) => mutate((s) => (s.panel.light.edge = e.target.checked))}
                            className="h-4 w-4 accent-slate-900"
                          />
                        </label>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* STEP 3: İÇERİK (YAZI, SİMGE, LOGO) */}
            {step === 2 && (
              <>
                <div className="grid grid-cols-5 gap-1.5">
                  <button
                    type="button"
                    onClick={() => addElement('text')}
                    className="flex flex-col items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 py-2 text-[10px] font-bold text-slate-700 hover:border-slate-900 hover:bg-white"
                  >
                    <Plus className="h-3.5 w-3.5" /> Yazı
                  </button>
                  <button
                    type="button"
                    onClick={() => addElement('icon')}
                    className="flex flex-col items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 py-2 text-[10px] font-bold text-slate-700 hover:border-slate-900 hover:bg-white"
                  >
                    <Sparkles className="h-3.5 w-3.5" /> Simge
                  </button>
                  <button
                    type="button"
                    onClick={() => addElement('shape')}
                    className="flex flex-col items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 py-2 text-[10px] font-bold text-slate-700 hover:border-slate-900 hover:bg-white"
                  >
                    <Shapes className="h-3.5 w-3.5" /> Şekil
                  </button>
                  <button
                    type="button"
                    onClick={() => addElement('qr')}
                    className="flex flex-col items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 py-2 text-[10px] font-bold text-slate-700 hover:border-slate-900 hover:bg-white"
                  >
                    <QrCode className="h-3.5 w-3.5" /> QR
                  </button>
                  <button
                    type="button"
                    onClick={() => logoInputRef.current?.click()}
                    className="flex flex-col items-center gap-1 rounded-xl border border-amber-300 bg-amber-50 py-2 text-[10px] font-bold text-amber-900 hover:bg-amber-100"
                  >
                    <Upload className="h-3.5 w-3.5" /> Logo
                  </button>
                  <input
                    ref={logoInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/svg+xml,.svg"
                    hidden
                    onChange={handleLogoUpload}
                  />
                </div>

                {/* Draggable Layers (Top of list = Frontmost layer on sign) */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    <span>Katmanlar (Üstteki önde görünür)</span>
                    <span>Sürükle</span>
                  </div>
                  <ul className="space-y-1">
                    {[...st.els].reverse().map((el: any, revIdx: number) => {
                      const active = selectedEl?.id === el.id;
                      const isOver = overLayerId === el.id && dragLayerId !== el.id;
                      const isTop = revIdx === 0;
                      const isBottom = revIdx === st.els.length - 1;
                      const label =
                        el.type === 'text'
                          ? el.text.replace(/\n/g, ' ') || 'Yazı'
                          : el.type === 'icon'
                            ? 'Simge'
                            : el.type === 'shape'
                              ? 'Şekil'
                              : el.type === 'qr'
                                ? 'QR Kod'
                                : 'Logo';
                      return (
                        <li
                          key={el.id}
                          draggable
                          onDragStart={() => setDragLayerId(el.id)}
                          onDragOver={(e) => {
                            e.preventDefault();
                            if (overLayerId !== el.id) setOverLayerId(el.id);
                          }}
                          onDragLeave={() => {
                            if (overLayerId === el.id) setOverLayerId(null);
                          }}
                          onDrop={(e) => {
                            e.preventDefault();
                            if (dragLayerId) reorderLayerTo(dragLayerId, el.id);
                            setDragLayerId(null);
                            setOverLayerId(null);
                          }}
                          onDragEnd={() => {
                            setDragLayerId(null);
                            setOverLayerId(null);
                          }}
                          className={`flex items-center gap-1 rounded-lg border px-2 py-1.5 transition ${
                            isOver
                              ? 'border-amber-500 ring-2 ring-amber-300'
                              : active
                                ? 'border-slate-900 bg-slate-900 text-white'
                                : 'border-slate-200 bg-slate-50 text-slate-700'
                          } ${dragLayerId === el.id ? 'opacity-50' : ''}`}
                        >
                          <span
                            className="cursor-grab p-0.5 opacity-55 hover:opacity-100 active:cursor-grabbing"
                            title="Sürükleyerek sırayı değiştir"
                          >
                            <GripVertical className="h-3.5 w-3.5" />
                          </span>
                          <button
                            type="button"
                            onClick={() => setSelId(el.id)}
                            className="flex-1 truncate text-left font-semibold"
                          >
                            {label}
                          </button>
                          <button
                            type="button"
                            disabled={isTop}
                            onClick={() => moveLayerBy(el.id, 1)}
                            title="Öne getir (Üste al)"
                            className="p-0.5 opacity-70 hover:opacity-100 disabled:opacity-25"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={isBottom}
                            onClick={() => moveLayerBy(el.id, -1)}
                            title="Arkaya gönder (Alta al)"
                            className="p-0.5 opacity-70 hover:opacity-100 disabled:opacity-25"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              mutate((s) => {
                                const t = s.els.find((x: any) => x.id === el.id);
                                if (t) t.hidden = !t.hidden;
                              })
                            }
                            className="p-0.5 opacity-75 hover:opacity-100"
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
                            className="p-0.5 opacity-75 hover:opacity-100"
                          >
                            {el.locked ? <Lock className="h-3.5 w-3.5 text-amber-400" /> : <Unlock className="h-3.5 w-3.5" />}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              mutate((s) => {
                                s.els = s.els.filter((x: any) => x.id !== el.id);
                              })
                            }
                            className="p-0.5 text-rose-500 hover:opacity-100"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                {/* Selected Element Controls */}
                {selectedEl && (
                  <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                    {selectedEl.type === 'text' && (
                      <>
                        <textarea
                          rows={2}
                          value={selectedEl.text}
                          onChange={(e) => updateSelected((el) => (el.text = e.target.value.slice(0, 140)))}
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-900 outline-none focus:border-slate-900"
                        />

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
                            className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-slate-900"
                          >
                            {M.FONTS.map((f: any) => (
                              <option key={f.id} value={f.id}>
                                {f.ad}
                              </option>
                            ))}
                          </select>
                          {currentFont && currentFont.w.length > 1 && (
                            <select
                              value={selectedEl.weight}
                              onChange={(e) => updateSelected((el) => (el.weight = Number(e.target.value)))}
                              className="rounded-lg border border-slate-300 bg-white px-2 py-2 text-slate-900"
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
                            <span className="text-[10px] font-semibold text-slate-500">Boyut: {selectedEl.h} cm</span>
                            <input
                              type="range"
                              min={3}
                              max={120}
                              step={0.5}
                              value={selectedEl.h}
                              onChange={(e) => updateSelected((el) => (el.h = Number(e.target.value)))}
                              className="accent-slate-900"
                            />
                          </label>
                          <label className="flex flex-col gap-1">
                            <span className="text-[10px] font-semibold text-slate-500">Aralık: {selectedEl.track}</span>
                            <input
                              type="range"
                              min={-3}
                              max={20}
                              step={0.2}
                              value={selectedEl.track}
                              onChange={(e) => updateSelected((el) => (el.track = Number(e.target.value)))}
                              className="accent-slate-900"
                            />
                          </label>
                          <label className="flex flex-col gap-1">
                            <span className="text-[10px] font-semibold text-slate-500">Eğim: {selectedEl.skew}°</span>
                            <input
                              type="range"
                              min={-30}
                              max={30}
                              value={selectedEl.skew}
                              onChange={(e) => updateSelected((el) => (el.skew = Number(e.target.value)))}
                              className="accent-slate-900"
                            />
                          </label>
                          <label className="flex flex-col gap-1">
                            <span className="text-[10px] font-semibold text-slate-500">Kavis: {selectedEl.curve}%</span>
                            <input
                              type="range"
                              min={-140}
                              max={140}
                              value={selectedEl.curve}
                              onChange={(e) => updateSelected((el) => (el.curve = Number(e.target.value)))}
                              className="accent-slate-900"
                            />
                          </label>
                        </div>
                      </>
                    )}

                    {selectedEl.type === 'shape' && (
                      <select
                        value={selectedEl.shape}
                        onChange={(e) => updateSelected((el) => (el.shape = e.target.value))}
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-slate-900"
                      >
                        {Object.entries(G.SHAPES).map(([k, v]: [string, any]) => (
                          <option key={k} value={k}>
                            {v}
                          </option>
                        ))}
                      </select>
                    )}

                    {selectedEl.type === 'icon' && (
                      <div className="space-y-2">
                        <div className="relative">
                          <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                          <input
                            type="text"
                            value={iconQuery}
                            onChange={(e) => setIconQuery(e.target.value)}
                            placeholder="Simge ara..."
                            className="w-full rounded-lg border border-slate-300 bg-white py-1.5 pl-8 pr-2.5 text-xs text-slate-900 outline-none focus:border-slate-900"
                          />
                        </div>
                        <div className="studio-scroll grid max-h-36 grid-cols-6 gap-1 overflow-y-auto rounded-lg border border-slate-200 bg-white p-1.5">
                          {filteredIcons.map((ic: any) => (
                            <button
                              key={ic.id}
                              type="button"
                              title={ic.ad}
                              onClick={() => updateSelected((el) => (el.icon = ic.id))}
                              className={`flex h-8 items-center justify-center rounded-md border transition ${
                                selectedEl.icon === ic.id
                                  ? 'border-slate-900 bg-slate-900 text-white'
                                  : 'border-transparent bg-slate-50 text-slate-700 hover:bg-slate-100'
                              }`}
                            >
                              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current">
                                <path d={ic.d} />
                              </svg>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {selectedEl.type === 'qr' && (
                      <input
                        type="text"
                        value={selectedEl.data}
                        onChange={(e) => updateSelected((el) => (el.data = e.target.value || ' '))}
                        placeholder="https://..."
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-slate-900"
                      />
                    )}

                    {selectedEl.type !== 'text' && (
                      <div className="grid grid-cols-2 gap-2">
                        <label className="flex flex-col gap-1">
                          <span className="text-[10px] font-semibold text-slate-500">Genişlik: {formatNum(selectedEl.w)}</span>
                          <input
                            type="range"
                            min={4}
                            max={200}
                            value={selectedEl.w}
                            onChange={(e) => updateSelected((el) => (el.w = Number(e.target.value)))}
                            className="accent-slate-900"
                          />
                        </label>
                        <label className="flex flex-col gap-1">
                          <span className="text-[10px] font-semibold text-slate-500">Yükseklik: {formatNum(selectedEl.h)}</span>
                          <input
                            type="range"
                            min={4}
                            max={200}
                            value={selectedEl.h}
                            onChange={(e) => updateSelected((el) => (el.h = Number(e.target.value)))}
                            className="accent-slate-900"
                          />
                        </label>
                      </div>
                    )}
                  </div>
                )}
              </>
            )}

            {/* STEP 4: HARF & IŞIK */}
            {step === 3 && selectedEl && (
              <>
                <div className="space-y-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Harf Üretimi
                  </div>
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
                        className={`rounded-xl border px-3 py-2 text-left font-semibold transition ${
                          selectedEl.uretim === k
                            ? 'border-slate-900 bg-slate-900 text-white'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {v.ad}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                  <div className="grid grid-cols-2 gap-2">
                    <label className="flex flex-col gap-1">
                      <span className="text-[10px] font-semibold text-slate-500">Derinlik: {formatNum(selectedEl.depth)} cm</span>
                      <input
                        type="range"
                        min={0.1}
                        max={24}
                        step={0.2}
                        value={selectedEl.depth}
                        onChange={(e) => updateSelected((el) => (el.depth = Number(e.target.value)))}
                        className="accent-slate-900"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="text-[10px] font-semibold text-slate-500">Açıklık: {formatNum(selectedEl.gap)} cm</span>
                      <input
                        type="range"
                        min={0}
                        max={12}
                        step={0.5}
                        value={selectedEl.gap}
                        onChange={(e) => updateSelected((el) => (el.gap = Number(e.target.value)))}
                        className="accent-slate-900"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <label className="flex flex-col gap-1">
                      <span className="text-[10px] font-semibold text-slate-500">Ön Yüz</span>
                      <select
                        value={selectedEl.mat}
                        onChange={(e) => updateSelected((el) => (el.mat = e.target.value))}
                        className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-slate-900"
                      >
                        {Object.entries(M.MATS).map(([k, v]: [string, any]) => (
                          <option key={k} value={k}>
                            {v.ad}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="text-[10px] font-semibold text-slate-500">Yan Bant</span>
                      <select
                        value={selectedEl.side.mat}
                        onChange={(e) =>
                          updateSelected((el) => {
                            el.side.same = false;
                            el.side.mat = e.target.value;
                          })
                        }
                        className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-slate-900"
                      >
                        {Object.entries(M.MATS).map(([k, v]: [string, any]) => (
                          <option key={k} value={k}>
                            {v.ad}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <label className="flex flex-col gap-1">
                      <span className="text-[10px] font-semibold text-slate-500">Ön Renk</span>
                      <input
                        type="color"
                        value={selectedEl.fill.color}
                        onChange={(e) => updateSelected((el) => (el.fill.color = e.target.value))}
                        className="h-8 w-full cursor-pointer rounded border border-slate-300 bg-white"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="text-[10px] font-semibold text-slate-500">Yan Renk</span>
                      <input
                        type="color"
                        value={selectedEl.side.color}
                        onChange={(e) =>
                          updateSelected((el) => {
                            el.side.same = false;
                            el.side.color = e.target.value;
                          })
                        }
                        className="h-8 w-full cursor-pointer rounded border border-slate-300 bg-white"
                      />
                    </label>
                  </div>
                </div>

                {/* LED Lighting */}
                <div className="space-y-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    LED Aydınlatma
                  </div>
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
                        className={`rounded-xl border px-2.5 py-2 text-left font-semibold transition ${
                          selectedEl.light.mode === k
                            ? 'border-slate-900 bg-slate-900 text-white'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {v}
                      </button>
                    ))}
                  </div>

                  {selectedEl.light.mode !== 'none' && (
                    <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <input
                          type="color"
                          value={selectedEl.light.color}
                          onChange={(e) => updateSelected((el) => (el.light.color = e.target.value))}
                          className="h-7 w-9 cursor-pointer rounded border border-slate-300 bg-white"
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
                                ? 'border-slate-900 ring-2 ring-amber-400'
                                : 'border-slate-300'
                            }`}
                          />
                        ))}
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <label className="flex flex-col gap-1">
                          <span className="text-[10px] font-semibold text-slate-500">Parlaklık: {selectedEl.light.power}%</span>
                          <input
                            type="range"
                            min={10}
                            max={100}
                            value={selectedEl.light.power}
                            onChange={(e) => updateSelected((el) => (el.light.power = Number(e.target.value)))}
                            className="accent-slate-900"
                          />
                        </label>
                        <label className="flex flex-col gap-1">
                          <span className="text-[10px] font-semibold text-slate-500">Efekt</span>
                          <select
                            value={selectedEl.light.anim}
                            onChange={(e) => updateSelected((el) => (el.light.anim = e.target.value))}
                            className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-slate-900"
                          >
                            {Object.entries(M.ANIM).map(([k, v]: [string, any]) => (
                              <option key={k} value={k}>
                                {v}
                              </option>
                            ))}
                          </select>
                        </label>
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}

            {/* STEP 5: MONTAJ, TASLAKLAR, PAYLAŞIM & PDF */}
            {step === 4 && (
              <>
                <div className="space-y-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Montaj Şekli
                  </div>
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
                        className={`rounded-xl border px-3 py-2 text-left font-semibold transition ${
                          st.scene.mount === k
                            ? 'border-slate-900 bg-slate-900 text-white'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                  <div className="grid grid-cols-[1fr_auto] gap-2">
                    <label className="flex flex-col gap-1">
                      <span className="text-[10px] font-semibold text-slate-500">Cephe Dokusu</span>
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
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-slate-900"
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
                        <span className="text-[10px] font-semibold text-slate-500">Renk</span>
                        <input
                          type="color"
                          value={st.scene.wallC}
                          onChange={(e) => mutate((s) => (s.scene.wallC = e.target.value))}
                          className="h-9 w-11 cursor-pointer rounded border border-slate-300 bg-white"
                        />
                      </label>
                    )}
                  </div>

                  {st.scene.wall === 'foto' && (
                    <div>
                      <button
                        type="button"
                        onClick={() => wallPhotoInputRef.current?.click()}
                        className="w-full rounded-lg border border-slate-300 bg-white py-2 text-xs font-bold text-slate-800 hover:bg-slate-100"
                      >
                        Cephe Fotoğrafı Yükle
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

                  <div className="grid grid-cols-2 gap-2">
                    <label className="flex items-center justify-between font-semibold text-slate-700">
                      <span>Gece</span>
                      <input
                        type="checkbox"
                        checked={st.scene.night}
                        onChange={(e) => mutate((s) => (s.scene.night = e.target.checked))}
                        className="h-4 w-4 accent-slate-900"
                      />
                    </label>
                    <label className="flex items-center justify-between font-semibold text-slate-700">
                      <span>Vitrin</span>
                      <input
                        type="checkbox"
                        checked={st.scene.shop}
                        onChange={(e) => mutate((s) => (s.scene.shop = e.target.checked))}
                        className="h-4 w-4 accent-slate-900"
                      />
                    </label>
                    <label className="flex items-center justify-between font-semibold text-slate-700">
                      <span>İnsan Ölçeği</span>
                      <input
                        type="checkbox"
                        checked={st.scene.human}
                        onChange={(e) => mutate((s) => (s.scene.human = e.target.checked))}
                        className="h-4 w-4 accent-slate-900"
                      />
                    </label>
                    <label className="flex items-center justify-between font-semibold text-slate-700">
                      <span>Montaj Rayı</span>
                      <input
                        type="checkbox"
                        checked={st.scene.rail}
                        onChange={(e) => mutate((s) => (s.scene.rail = e.target.checked))}
                        className="h-4 w-4 accent-slate-900"
                      />
                    </label>
                  </div>
                </div>

                {/* Final Actions: Share Link, Save Draft, PDF, Quote */}
                <div className="space-y-2 rounded-xl border border-amber-200 bg-amber-50/70 p-3.5">
                  <button
                    type="button"
                    onClick={handleCreateShareLink}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white py-2 text-xs font-bold text-slate-800 transition hover:bg-slate-50"
                  >
                    {shareCopied ? (
                      <Check className="h-4 w-4 text-emerald-600" />
                    ) : (
                      <Link2 className="h-4 w-4 text-sky-600" />
                    )}
                    {shareCopied ? 'Bağlantı Kopyalandı!' : 'Düzenleme Bağlantısı Oluştur'}
                  </button>

                  {shareUrl && (
                    <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5">
                      <input
                        type="text"
                        readOnly
                        value={shareUrl}
                        className="w-full bg-transparent font-mono text-[10px] text-slate-600 outline-none"
                      />
                      <button
                        type="button"
                        onClick={async () => {
                          await navigator.clipboard.writeText(shareUrl);
                          setShareCopied(true);
                          setTimeout(() => setShareCopied(false), 1800);
                        }}
                        className="shrink-0 p-1 text-slate-600 hover:text-slate-950"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={handleQuickPDF}
                      disabled={pdfBusy}
                      className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white py-2 text-xs font-bold text-slate-800 transition hover:bg-slate-50 disabled:opacity-50"
                    >
                      {pdfBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <FileDown className="h-3.5 w-3.5" />}
                      PDF (2D+3D)
                    </button>
                    <button
                      type="button"
                      onClick={() => setQuoteOpen(true)}
                      className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2 text-xs font-bold text-white transition hover:bg-emerald-700"
                    >
                      <MessageSquareText className="h-3.5 w-3.5" />
                      Teklif Al
                    </button>
                  </div>
                </div>

                {/* Local Drafts Manager (from aslan-reklam-site) */}
                <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-600">Kayıtlı Taslaklar</span>
                    <button
                      type="button"
                      onClick={saveDraft}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1 text-[10px] font-bold text-white hover:bg-slate-800"
                    >
                      <BookmarkPlus className="h-3 w-3" />
                      Kaydet
                    </button>
                  </div>
                  {drafts.length === 0 ? (
                    <p className="text-[11px] text-slate-400">Henüz kayıtlı taslak yok.</p>
                  ) : (
                    <ul className="space-y-1">
                      {drafts.map((d) => (
                        <li
                          key={d.id}
                          className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
                        >
                          <button
                            type="button"
                            onClick={() => loadDraft(d)}
                            className="flex flex-1 items-center gap-1.5 truncate text-left font-semibold text-slate-700 hover:text-slate-950"
                          >
                            <FolderOpen className="h-3.5 w-3.5 shrink-0 text-amber-500" />
                            <span className="truncate">{d.name}</span>
                            <span className="text-[10px] text-slate-400">{d.date}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteDraft(d.id)}
                            className="p-0.5 text-slate-400 hover:text-rose-600"
                            aria-label="Taslağı sil"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </>
            )}

            {stepError && (
              <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                {stepError}
              </p>
            )}
          </div>

          {/* STEP NAVIGATION FOOTER */}
          <div className="flex shrink-0 items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-4 py-3">
            <button
              type="button"
              onClick={goPrev}
              disabled={step === 0}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-100 disabled:opacity-40"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Geri
            </button>

            {step < STEPS.length - 1 ? (
              <button
                type="button"
                onClick={goNext}
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-5 py-2 text-xs font-extrabold text-slate-950 shadow-sm transition hover:bg-amber-400"
              >
                Devam Et
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setQuoteOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-700"
              >
                <MessageSquareText className="h-3.5 w-3.5" />
                Teklif &amp; PDF
              </button>
            )}
          </div>
        </aside>

        {/* RIGHT STAGE: LIVE 2D OR LIVE 3D VIEW + BOTTOM METRICS */}
        <section className="flex min-h-0 flex-1 flex-col">
          {viewMode === '2d' ? (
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
          ) : (
            <div className="min-h-0 flex-1">
              <Stage3D
                state={st}
                assets={assets}
                images={images}
                version={version}
                onToggleNight={() => mutate((s) => (s.scene.night = !s.scene.night))}
              />
            </div>
          )}

          {/* Bottom Metrics + Quick Actions */}
          <footer className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-white px-4 py-2.5 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-[11px] font-bold text-slate-900">
                {formatNum(metrics.width)} × {formatNum(metrics.height)} × {formatNum(metrics.depth)} cm
              </span>
              <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
                {formatNum(metrics.area, 2)} m²
              </span>
              {metrics.readabilityMeters > 0 && (
                <span className="rounded-lg bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800">
                  Okunma: ~{metrics.readabilityMeters} m
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCreateShareLink}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
              >
                {shareCopied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Link2 className="h-3.5 w-3.5" />}
                {shareCopied ? 'Kopyalandı' : 'Bağlantı'}
              </button>
              <button
                type="button"
                onClick={() => setQuoteOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
              >
                <FileDown className="h-3.5 w-3.5" />
                PDF &amp; Teklif
              </button>
            </div>
          </footer>
        </section>
      </div>

      <QuoteModal
        open={quoteOpen}
        onClose={() => setQuoteOpen(false)}
        state={st}
        assets={assets}
        images={images}
      />
    </div>
  );
}
