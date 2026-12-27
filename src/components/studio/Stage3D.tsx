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
  { id: 'genel', label: 'Genel' },
  { id: 'on', label: 'Karşıdan' },
  { id: 'sol', label: 'Yandan' },
  { id: 'yaya', label: 'Karşı Kaldırım' },
  { id: 'sag', label: 'Cadde' },
  { id: 'yakin', label: 'Yakın' },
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

  // Mount Three.js View3D client-side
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

  // Debounced live 3D geometry rebuild (180ms) so dragging sliders never lags user's GPU
  useEffect(() => {
    const v = viewRef.current;
    if (!v || !ready) return;
    const timer = window.setTimeout(() => {
      if (!viewRef.current) return;
      viewRef.current.build(state, assets, images);
      viewRef.current.setOpt({
        lights: lightsOn,
        dims: dimsOn,
        human: state.scene?.human ?? humanOn,
        spin: spinOn,
      });
      setHumanOn(Boolean(state.scene?.human));
    }, 180);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [version, ready]);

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
    <div className="relative flex h-full w-full flex-col bg-slate-100">
      {/* Light-themed 3D Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-3 py-2">
        <div className="flex flex-wrap items-center gap-1" role="group" aria-label="3D Kamera Açıları">
          {CAM_PRESETS.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => handleCam(c.id)}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                activeCam === c.id
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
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
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
          >
            {state.scene?.night ? (
              <Moon className="h-3.5 w-3.5 text-indigo-600" />
            ) : (
              <Sun className="h-3.5 w-3.5 text-amber-500" />
            )}
            {state.scene?.night ? 'Gece' : 'Gündüz'}
          </button>

          <button
            type="button"
            onClick={() => setLightsOn((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold transition ${
              lightsOn
                ? 'border-amber-300 bg-amber-50 text-amber-900'
                : 'border-slate-200 bg-white text-slate-500'
            }`}
          >
            <Lightbulb className="h-3.5 w-3.5" />
            LED
          </button>

          <button
            type="button"
            onClick={() => setDimsOn((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold transition ${
              dimsOn
                ? 'border-rose-300 bg-rose-50 text-rose-700'
                : 'border-slate-200 bg-white text-slate-600'
            }`}
          >
            <Ruler className="h-3.5 w-3.5" />
            Ölçü
          </button>

          <button
            type="button"
            onClick={() => setHumanOn((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold transition ${
              humanOn
                ? 'border-sky-300 bg-sky-50 text-sky-800'
                : 'border-slate-200 bg-white text-slate-600'
            }`}
          >
            <User className="h-3.5 w-3.5" />
            Ölçek
          </button>

          <button
            type="button"
            onClick={() => setSpinOn((v) => !v)}
            title="Otomatik döndür"
            className={`inline-flex items-center rounded-lg border p-1 transition ${
              spinOn
                ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                : 'border-slate-200 bg-white text-slate-600'
            }`}
          >
            <RotateCw className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={handleSnapshot}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Camera className="h-3.5 w-3.5" />
            PNG
          </button>
        </div>
      </div>

      {/* WebGL Canvas */}
      <div ref={wrapRef} className="relative min-h-0 flex-1 overflow-hidden">
        <canvas ref={canvasRef} className="block h-full w-full cursor-grab active:cursor-grabbing" />
        {!ready && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-slate-100/90 text-xs font-medium text-slate-600">
            <Loader2 className="h-6 w-6 animate-spin text-amber-500" />
            <span>3D sahne hazırlanıyor...</span>
          </div>
        )}
      </div>
    </div>
  );
}
