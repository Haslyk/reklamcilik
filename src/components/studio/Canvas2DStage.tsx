'use client';

import { useMemo, useRef, useState } from 'react';
import {
  AlignCenterHorizontal,
  AlignCenterVertical,
  Copy,
  Download,
  ImageDown,
  Moon,
  RotateCcw,
  Sun,
  Trash2,
  Type,
} from 'lucide-react';
import * as G from '@/lib/studio/geom';
import * as R2 from '@/lib/studio/render2d';
import { formatNum } from '@/lib/studio/presets';

interface Canvas2DStageProps {
  st: any;
  assets: Record<string, any>;
  images: Record<string, HTMLImageElement>;
  fontsLoaded: boolean;
  version: number;
  selId: string | null;
  onSelect: (id: string | null) => void;
  onMutate: (fn: (draft: any) => void, recordHistory?: boolean) => void;
  onDuplicateSelected: () => void;
  onDeleteSelected: () => void;
  onDownloadSVG: () => void;
}

type DragState =
  | { mode: 'move'; id: string; x0: number; y0: number; ex0: number; ey0: number }
  | { mode: 'resize'; id: string; cx: number; cy: number; d0: number; h0: number; w0: number; isText: boolean }
  | { mode: 'rotate'; id: string; cx: number; cy: number; a0: number; rot0: number };

export function Canvas2DStage({
  st,
  assets,
  images,
  fontsLoaded,
  version,
  selId,
  onSelect,
  onMutate,
  onDuplicateSelected,
  onDeleteSelected,
  onDownloadSVG,
}: Canvas2DStageProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const dragRef = useRef<DragState | null>(null);
  const [zoom, setZoom] = useState(1);
  const [snapGuide, setSnapGuide] = useState<{ x: boolean; y: boolean }>({ x: false, y: false });
  const [inlineEditId, setInlineEditId] = useState<string | null>(null);

  const selectedEl = useMemo(
    () => st.els.find((e: any) => e.id === selId) || null,
    [st.els, selId]
  );

  const svgRender = useMemo(() => {
    if (!fontsLoaded) return null;
    try {
      const b = G.signBounds(st, assets) || { x: -150, y: -50, w: 300, h: 100 };
      const pad = Math.max(b.w, b.h) * 0.18 + 18;
      const d = R2.drawSign(st, assets, images, { night: st.scene.night, pre: 's2d_' });
      let selBox: { x: number; y: number; w: number; h: number } | null = null;
      if (selectedEl && !selectedEl.hidden) {
        const eg = G.elGeom(selectedEl, assets);
        if (eg?.box) selBox = eg.box;
      }
      return {
        viewBox: `${b.x - pad} ${b.y - pad} ${b.w + pad * 2} ${b.h + pad * 2}`,
        viewSize: Math.max(b.w + pad * 2, b.h + pad * 2),
        bounds: b,
        defs: d.defs.join(''),
        body: d.body,
        selBox,
      };
    } catch {
      return null;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [st, assets, images, fontsLoaded, version, selectedEl]);

  const toSvgCoords = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const ctm = svg.getScreenCTM();
    if (!ctm) return { x: 0, y: 0 };
    const res = pt.matrixTransform(ctm.inverse());
    return { x: res.x, y: res.y };
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    const handle = (e.target as Element).getAttribute('data-handle');

    // Corner Resize Handle
    if (handle === 'resize' && selectedEl && !selectedEl.locked) {
      e.stopPropagation();
      const pt = toSvgCoords(e.clientX, e.clientY);
      const d0 = Math.max(1, Math.hypot(pt.x - selectedEl.x, pt.y - selectedEl.y));
      dragRef.current = {
        mode: 'resize',
        id: selectedEl.id,
        cx: selectedEl.x,
        cy: selectedEl.y,
        d0,
        h0: selectedEl.h,
        w0: selectedEl.w || selectedEl.h,
        isText: selectedEl.type === 'text',
      };
      e.currentTarget.setPointerCapture(e.pointerId);
      return;
    }

    // Top Rotation Handle
    if (handle === 'rotate' && selectedEl && !selectedEl.locked) {
      e.stopPropagation();
      const pt = toSvgCoords(e.clientX, e.clientY);
      const a0 = Math.atan2(pt.y - selectedEl.y, pt.x - selectedEl.x);
      dragRef.current = {
        mode: 'rotate',
        id: selectedEl.id,
        cx: selectedEl.x,
        cy: selectedEl.y,
        a0,
        rot0: selectedEl.rot || 0,
      };
      e.currentTarget.setPointerCapture(e.pointerId);
      return;
    }

    // Element Click / Move
    const target = (e.target as Element).closest('[data-id]') as Element | null;
    if (!target) {
      onSelect(null);
      setInlineEditId(null);
      return;
    }
    const id = target.getAttribute('data-id');
    if (!id) return;
    const el = st.els.find((x: any) => x.id === id);
    if (!el) return;
    onSelect(id);
    if (el.locked) return;

    const pt = toSvgCoords(e.clientX, e.clientY);
    dragRef.current = { mode: 'move', id, x0: pt.x, y0: pt.y, ex0: el.x, ey0: el.y };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const d = dragRef.current;
    if (!d) return;
    const pt = toSvgCoords(e.clientX, e.clientY);

    if (d.mode === 'move') {
      let nx = +(d.ex0 + (pt.x - d.x0)).toFixed(1);
      let ny = +(d.ey0 + (pt.y - d.y0)).toFixed(1);
      const sx = Math.abs(nx) < 3;
      const sy = Math.abs(ny) < 3;
      if (sx) nx = 0;
      if (sy) ny = 0;
      setSnapGuide({ x: sx, y: sy });
      onMutate((s) => {
        const target = s.els.find((x: any) => x.id === d.id);
        if (target) {
          target.x = nx;
          target.y = ny;
        }
      }, false);
    } else if (d.mode === 'resize') {
      const dist = Math.max(2, Math.hypot(pt.x - d.cx, pt.y - d.cy));
      const scale = Math.max(0.2, Math.min(5, dist / d.d0));
      onMutate((s) => {
        const target = s.els.find((x: any) => x.id === d.id);
        if (!target) return;
        if (d.isText) {
          target.h = Math.max(2, Math.min(180, +(d.h0 * scale).toFixed(1)));
        } else {
          target.w = Math.max(3, Math.min(400, +(d.w0 * scale).toFixed(1)));
          target.h = Math.max(3, Math.min(400, +(d.h0 * scale).toFixed(1)));
        }
      }, false);
    } else if (d.mode === 'rotate') {
      const a = Math.atan2(pt.y - d.cy, pt.x - d.cx);
      let deg = Math.round(d.rot0 + ((a - d.a0) * 180) / Math.PI);
      // Snap to 15 degree increments if close
      const nearest15 = Math.round(deg / 15) * 15;
      if (Math.abs(deg - nearest15) < 4) deg = nearest15;
      onMutate((s) => {
        const target = s.els.find((x: any) => x.id === d.id);
        if (target) target.rot = deg;
      }, false);
    }
  };

  const handlePointerUp = () => {
    if (dragRef.current) {
      dragRef.current = null;
      setSnapGuide({ x: false, y: false });
      onMutate(() => {}, true); // commit final drag to undo stack
    }
  };

  const handleDoubleClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const target = (e.target as Element).closest('[data-id]') as Element | null;
    if (!target) return;
    const id = target.getAttribute('data-id');
    const el = st.els.find((x: any) => x.id === id);
    if (el && el.type === 'text') {
      onSelect(id);
      setInlineEditId(id);
    }
  };

  const handleDownloadPNG = () => {
    if (!svgRender) return;
    const svgStr = `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="${svgRender.viewBox}" style="background:${
      st.scene.night ? '#121824' : '#e2e8f0'
    }"><defs>${svgRender.defs}</defs>${svgRender.body}</svg>`;
    const blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = 1600;
      c.height = 900;
      const ctx = c.getContext('2d');
      if (ctx) {
        ctx.fillStyle = st.scene.night ? '#121824' : '#e2e8f0';
        ctx.fillRect(0, 0, 1600, 900);
        ctx.drawImage(img, 0, 0, 1600, 900);
        const a = document.createElement('a');
        a.href = c.toDataURL('image/png');
        a.download = `etiketagtr-2d-tabela.png`;
        a.click();
      }
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  const u = svgRender ? Math.max(0.6, svgRender.viewSize / 160) : 1;
  const inlineEl = inlineEditId ? st.els.find((x: any) => x.id === inlineEditId) : null;

  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      {/* Top 2D Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#0d111a] px-3 py-2 text-[11px]">
        <div className="flex items-center gap-2 text-slate-300">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          <span className="font-semibold text-white">2D Canlı Tasarım Tuvali</span>
          <span className="hidden md:inline text-slate-400">
            • Sürükle: Taşı • Köşeler: Boyutlandır • Çift Tık: Yazıyı Düzenle
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onMutate((s) => (s.scene.night = !s.scene.night))}
            className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 font-semibold text-slate-200 hover:border-amber-400"
          >
            {st.scene.night ? <Moon className="h-3.5 w-3.5 text-indigo-300" /> : <Sun className="h-3.5 w-3.5 text-amber-300" />}
            {st.scene.night ? 'Gece' : 'Gündüz'}
          </button>

          <div className="flex items-center rounded-lg border border-white/15 bg-white/5">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.5, +(z - 0.15).toFixed(2)))}
              className="px-2 py-1 font-bold hover:text-amber-300"
              aria-label="Uzaklaştır"
            >
              −
            </button>
            <button
              type="button"
              onClick={() => setZoom(1)}
              className="border-x border-white/10 px-2 py-1 text-[10px] hover:text-amber-300"
              title="Ekrana sığdır"
            >
              {Math.round(zoom * 100)}%
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(2.5, +(z + 0.15).toFixed(2)))}
              className="px-2 py-1 font-bold hover:text-amber-300"
              aria-label="Yakınlaştır"
            >
              +
            </button>
          </div>

          <button
            type="button"
            onClick={handleDownloadPNG}
            title="2D PNG İndir"
            className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2 py-1 font-semibold text-slate-200 hover:border-amber-400"
          >
            <ImageDown className="h-3.5 w-3.5" />
            PNG
          </button>

          <button
            type="button"
            onClick={onDownloadSVG}
            title="1:1 Üretim SVG İndir"
            className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2 py-1 font-semibold text-slate-200 hover:border-amber-400"
          >
            <Download className="h-3.5 w-3.5" />
            SVG
          </button>
        </div>
      </div>

      {/* Main Interactive SVG Canvas Area */}
      <div
        className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden p-6 transition-colors duration-300"
        style={{
          backgroundColor: st.scene.night ? '#0f1520' : '#d5dde6',
          backgroundImage: st.scene.night
            ? 'radial-gradient(circle at 50% 45%, #1c2638 0%, #090d14 85%)'
            : 'radial-gradient(circle at 50% 45%, #f1f5f9 0%, #cbd5e1 85%)',
        }}
      >
        {/* Selected Element Floating Quick-Action Bar */}
        {selectedEl && (
          <div className="absolute left-1/2 top-3 z-20 flex -translate-x-1/2 items-center gap-1 rounded-xl border border-white/15 bg-[#0d111a]/95 px-2 py-1.5 text-[11px] shadow-xl backdrop-blur-md">
            {selectedEl.type === 'text' && (
              <button
                type="button"
                onClick={() => setInlineEditId(selectedEl.id)}
                className="inline-flex items-center gap-1 rounded-lg bg-amber-400/15 px-2 py-1 font-bold text-amber-300 hover:bg-amber-400/25"
              >
                <Type className="h-3.5 w-3.5" />
                Metni Düzenle
              </button>
            )}
            <button
              type="button"
              onClick={() =>
                onMutate((s) => {
                  const t = s.els.find((x: any) => x.id === selectedEl.id);
                  if (t) t.x = 0;
                })
              }
              title="Yatay Ortala"
              className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
            >
              <AlignCenterHorizontal className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() =>
                onMutate((s) => {
                  const t = s.els.find((x: any) => x.id === selectedEl.id);
                  if (t) t.y = 0;
                })
              }
              title="Dikey Ortala"
              className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
            >
              <AlignCenterVertical className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() =>
                onMutate((s) => {
                  const t = s.els.find((x: any) => x.id === selectedEl.id);
                  if (t) t.rot = 0;
                })
              }
              title="Açıyı Sıfırla"
              className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onDuplicateSelected}
              title="Çoğalt"
              className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
            >
              <Copy className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onDeleteSelected}
              title="Sil"
              className="rounded-lg p-1.5 text-slate-300 hover:bg-rose-500/20 hover:text-rose-400"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Inline On-Canvas Text Editor Popover */}
        {inlineEl && inlineEl.type === 'text' && (
          <div className="absolute bottom-5 left-1/2 z-30 flex w-[min(90%,440px)] -translate-x-1/2 items-center gap-2 rounded-2xl border border-amber-400/50 bg-[#0d111a]/95 p-2.5 shadow-2xl backdrop-blur-md">
            <textarea
              autoFocus
              rows={1}
              value={inlineEl.text}
              onChange={(e) => {
                const val = e.target.value.slice(0, 120);
                onMutate((s) => {
                  const t = s.els.find((x: any) => x.id === inlineEl.id);
                  if (t) t.text = val;
                });
              }}
              onKeyDown={(e) => {
                if (e.key === 'Escape') setInlineEditId(null);
              }}
              className="flex-1 resize-none rounded-lg border border-white/15 bg-slate-950 px-3 py-2 text-sm font-bold text-white outline-none focus:border-amber-400"
              placeholder="Tabela yazısını girin..."
            />
            <button
              type="button"
              onClick={() => setInlineEditId(null)}
              className="rounded-lg bg-amber-400 px-3 py-2 text-xs font-extrabold text-slate-950 hover:bg-amber-300"
            >
              Tamam
            </button>
          </div>
        )}

        {/* SVG Sign + Direct Manipulation Gizmo */}
        {svgRender ? (
          <svg
            ref={svgRef}
            viewBox={svgRender.viewBox}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onDoubleClick={handleDoubleClick}
            style={{ transform: `scale(${zoom})` }}
            className="h-full w-full max-h-full max-w-full select-none transition-transform duration-150"
          >
            {/* Rendered Sign Defs & Elements */}
            <g dangerouslySetInnerHTML={{ __html: `<defs>${svgRender.defs}</defs>${svgRender.body}` }} />

            {/* Dimension Rulers (Width & Height) */}
            <g pointerEvents="none" opacity={0.75}>
              {/* Top Width Dimension */}
              <line
                x1={svgRender.bounds.x}
                y1={svgRender.bounds.y - u * 6}
                x2={svgRender.bounds.x + svgRender.bounds.w}
                y2={svgRender.bounds.y - u * 6}
                stroke={st.scene.night ? '#94a3b8' : '#334155'}
                strokeWidth={u * 0.4}
              />
              <text
                x={svgRender.bounds.x + svgRender.bounds.w / 2}
                y={svgRender.bounds.y - u * 8}
                textAnchor="middle"
                fill={st.scene.night ? '#e2e8f0' : '#0f172a'}
                fontSize={u * 4.5}
                fontWeight="700"
              >
                {formatNum(svgRender.bounds.w)} cm
              </text>

              {/* Left Height Dimension */}
              <line
                x1={svgRender.bounds.x - u * 6}
                y1={svgRender.bounds.y}
                x2={svgRender.bounds.x - u * 6}
                y2={svgRender.bounds.y + svgRender.bounds.h}
                stroke={st.scene.night ? '#94a3b8' : '#334155'}
                strokeWidth={u * 0.4}
              />
              <text
                x={svgRender.bounds.x - u * 9}
                y={svgRender.bounds.y + svgRender.bounds.h / 2}
                textAnchor="middle"
                fill={st.scene.night ? '#e2e8f0' : '#0f172a'}
                fontSize={u * 4.5}
                fontWeight="700"
                transform={`rotate(-90 ${svgRender.bounds.x - u * 9} ${svgRender.bounds.y + svgRender.bounds.h / 2})`}
              >
                {formatNum(svgRender.bounds.h)} cm
              </text>
            </g>

            {/* Center Snap Guides */}
            {snapGuide.x && (
              <line
                x1={0}
                y1={svgRender.bounds.y - u * 12}
                x2={0}
                y2={svgRender.bounds.y + svgRender.bounds.h + u * 12}
                stroke="#f59e0b"
                strokeWidth={u * 0.5}
                strokeDasharray={`${u * 2} ${u * 2}`}
                pointerEvents="none"
              />
            )}
            {snapGuide.y && (
              <line
                x1={svgRender.bounds.x - u * 12}
                y1={0}
                x2={svgRender.bounds.x + svgRender.bounds.w + u * 12}
                y2={0}
                stroke="#f59e0b"
                strokeWidth={u * 0.5}
                strokeDasharray={`${u * 2} ${u * 2}`}
                pointerEvents="none"
              />
            )}

            {/* Direct Manipulation Selection Box + Resize & Rotate Handles */}
            {selectedEl && svgRender.selBox && !selectedEl.locked && (
              <g
                transform={`translate(${selectedEl.x} ${selectedEl.y}) rotate(${selectedEl.rot || 0})`}
              >
                <rect
                  x={svgRender.selBox.x - u * 1.4}
                  y={svgRender.selBox.y - u * 1.4}
                  width={svgRender.selBox.w + u * 2.8}
                  height={svgRender.selBox.h + u * 2.8}
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth={u * 0.65}
                  strokeDasharray={`${u * 2.4} ${u * 1.6}`}
                  pointerEvents="none"
                />

                {/* 4 Corner Resize Handles */}
                {[
                  [svgRender.selBox.x - u * 1.4, svgRender.selBox.y - u * 1.4],
                  [svgRender.selBox.x + svgRender.selBox.w + u * 1.4, svgRender.selBox.y - u * 1.4],
                  [svgRender.selBox.x - u * 1.4, svgRender.selBox.y + svgRender.selBox.h + u * 1.4],
                  [svgRender.selBox.x + svgRender.selBox.w + u * 1.4, svgRender.selBox.y + svgRender.selBox.h + u * 1.4],
                ].map(([hx, hy], idx) => (
                  <rect
                    key={idx}
                    data-handle="resize"
                    x={hx - u * 2.1}
                    y={hy - u * 2.1}
                    width={u * 4.2}
                    height={u * 4.2}
                    rx={u * 0.8}
                    fill="#ffffff"
                    stroke="#0284c7"
                    strokeWidth={u * 0.7}
                    style={{ cursor: 'nwse-resize' }}
                  />
                ))}

                {/* Top Rotation Handle */}
                <line
                  x1={svgRender.selBox.x + svgRender.selBox.w / 2}
                  y1={svgRender.selBox.y - u * 1.4}
                  x2={svgRender.selBox.x + svgRender.selBox.w / 2}
                  y2={svgRender.selBox.y - u * 9.5}
                  stroke="#38bdf8"
                  strokeWidth={u * 0.6}
                  pointerEvents="none"
                />
                <circle
                  data-handle="rotate"
                  cx={svgRender.selBox.x + svgRender.selBox.w / 2}
                  cy={svgRender.selBox.y - u * 10.5}
                  r={u * 2.4}
                  fill="#fbbf24"
                  stroke="#0f172a"
                  strokeWidth={u * 0.7}
                  style={{ cursor: 'grab' }}
                />
              </g>
            )}
          </svg>
        ) : (
          <div className="text-xs text-slate-400">Yazı tipleri hazırlanıyor...</div>
        )}
      </div>
    </div>
  );
}
