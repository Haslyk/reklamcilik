'use client';

import { useEffect, useRef, useState } from 'react';
import { Camera, Moon, Sun, Lightbulb, Ruler, User, RotateCw, Loader2 } from 'lucide-react';

interface Stage3DProps {
  state: any;
  assets: Record<string, any>;
  images: Record<string, HTMLImageElement>;
  version: number;
  onToggleNight: () => void;
}

const CAM_PRESETS = [
  { id: 'genel', label: 'Genel Cephe' },
  { id: 'on', label: 'Tam Karşı' },
  { id: 'sol', label: 'Sol 3/4' },
  { id: 'sag', label: 'Sağ 3/4' },
  { id: 'yaya', label: 'Sokak Açısı' },
  { id: 'yakin', label: 'Yakın Detay' },
] as const;

export function Stage3D({ state, assets, images, version, onToggleNight }: Stage3DProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const viewRef = useRef<any>(null);

  const [ready, setReady] = useState(false);
  const [activeCam, setActiveCam] = useState<string>('genel');
  const [lightsOn, setLightsOn] = useState(true);
  const [dimsOn, setDimsOn] = useState(false);
  const [humanOn, setHumanOn] = useState(Boolean(state.scene?.human));
  const [spinOn, setSpinOn] = useState(false);

  // Initialize Three.js View3D dynamically on client
  useEffect(() => {
    let mounted = true;
    let ro: ResizeObserver | null = null;

    (async () => {
      const [{ View3D }, G, M, R2] = await Promise.all([
        import('@/lib/studio/view3d'),
        import('@/lib/studio/geom'),
        import('@/lib/studio/model'),
        import('@/lib/studio/render2d'),
      ]);

      if (!mounted || !canvasRef.current || !wrapRef.current) return;

      const v = new View3D(canvasRef.current, G, M, R2);
      viewRef.current = v;

      const updateSize = () => {
        if (!wrapRef.current || !viewRef.current) return;
        const w = Math.max(200, wrapRef.current.clientWidth);
        const h = Math.max(200, wrapRef.current.clientHeight);
        viewRef.current.size(w, h);
      };

      ro = new ResizeObserver(updateSize);
      ro.observe(wrapRef.current);
      updateSize();

      v.build(state, assets, images);
      v.viewTo('genel', true);
      v.start();
      setReady(true);
    })();

    return () => {
      mounted = false;
      ro?.disconnect();
      if (viewRef.current) {
        viewRef.current.dispose();
        viewRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Rebuild 3D geometry when design state changes
  useEffect(() => {
    const v = viewRef.current;
    if (!v || !ready) return;
    v.build(state, assets, images);
    v.setOpt({ lights: lightsOn, dims: dimsOn, human: state.scene?.human ?? humanOn, spin: spinOn });
    setHumanOn(Boolean(state.scene?.human));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [version, ready]);

  // Update lighting / options without full geometry rebuild
  useEffect(() => {
    const v = viewRef.current;
    if (!v || !ready) return;
    v.setNight(Boolean(state.scene?.night));
  }, [state.scene?.night, ready]);

  useEffect(() => {
    const v = viewRef.current;
    if (!v || !ready) return;
    v.setOpt({ lights: lightsOn, dims: dimsOn, human: humanOn, spin: spinOn });
  }, [lightsOn, dimsOn, humanOn, spinOn, ready]);

  const handleCam = (id: string) => {
    setActiveCam(id);
    viewRef.current?.viewTo(id, false);
  };

  const handleSnapshot = () => {
    const v = viewRef.current;
    if (!v) return;
    const url = v.shot('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `etiketagtr-3d-tabela.png`;
    a.click();
  };

  return (
    <div className="relative flex h-full w-full flex-col bg-[#080b12]">
      {/* 3D Floating Top Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-slate-950/85 px-3 py-2 backdrop-blur-sm">
        <div className="flex flex-wrap items-center gap-1" role="group" aria-label="3D Kamera Açıları">
          {CAM_PRESETS.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => handleCam(c.id)}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                activeCam === c.id
                  ? 'bg-amber-400 text-slate-950'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleNight}
            title="Gündüz / Gece"
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
              state.scene?.night
                ? 'border-indigo-400/50 bg-indigo-500/20 text-indigo-200'
                : 'border-amber-400/50 bg-amber-400/20 text-amber-200'
            }`}
          >
            {state.scene?.night ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
            {state.scene?.night ? 'Gece' : 'Gündüz'}
          </button>

          <button
            type="button"
            onClick={() => setLightsOn((v) => !v)}
            title="Tabela LED ışıklarını aç/kapat"
            className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold transition ${
              lightsOn
                ? 'border-amber-400/50 bg-amber-400/15 text-amber-300'
                : 'border-white/15 bg-white/5 text-slate-400'
            }`}
          >
            <Lightbulb className="h-3.5 w-3.5" />
            LED
          </button>

          <button
            type="button"
            onClick={() => setDimsOn((v) => !v)}
            title="3D Ölçü çizgileri"
            className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold transition ${
              dimsOn
                ? 'border-rose-400/50 bg-rose-500/15 text-rose-200'
                : 'border-white/15 bg-white/5 text-slate-400'
            }`}
          >
            <Ruler className="h-3.5 w-3.5" />
            Ölçü
          </button>

          <button
            type="button"
            onClick={() => setHumanOn((v) => !v)}
            title="175 cm insan ölçeği"
            className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold transition ${
              humanOn
                ? 'border-sky-400/50 bg-sky-500/15 text-sky-200'
                : 'border-white/15 bg-white/5 text-slate-400'
            }`}
          >
            <User className="h-3.5 w-3.5" />
            Ölçek
          </button>

          <button
            type="button"
            onClick={() => setSpinOn((v) => !v)}
            title="Otomatik döndür"
            className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold transition ${
              spinOn
                ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200'
                : 'border-white/15 bg-white/5 text-slate-400'
            }`}
          >
            <RotateCw className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={handleSnapshot}
            title="3D görseli PNG olarak kaydet"
            className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-slate-200 transition hover:border-amber-400 hover:text-amber-300"
          >
            <Camera className="h-3.5 w-3.5" />
            PNG
          </button>
        </div>
      </div>

      {/* WebGL Canvas Container */}
      <div ref={wrapRef} className="relative min-h-0 flex-1 overflow-hidden">
        <canvas ref={canvasRef} className="block h-full w-full cursor-grab active:cursor-grabbing" />
        {!ready && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#080b12]/90 text-xs text-slate-300">
            <Loader2 className="h-6 w-6 animate-spin text-amber-400" />
            <span>Gerçek zamanlı 3D PBR motoru hazırlanıyor...</span>
          </div>
        )}
        <div className="pointer-events-none absolute bottom-3 left-3 rounded-lg border border-white/10 bg-black/60 px-2.5 py-1 text-[11px] text-slate-300 backdrop-blur-sm">
          Sol tık: 360° döndür • Tekerlek: yakınlaş • Sağ tık: kaydır
        </div>
      </div>
    </div>
  );
}
