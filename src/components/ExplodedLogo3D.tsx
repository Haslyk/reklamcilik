'use client';

import { useEffect, useRef, useState } from 'react';
import { Lightbulb } from 'lucide-react';
import { LAYER_SPECS, LOGO_PATHS } from '@/lib/siteData';

/**
 * Tema 9 — Scroll'a bağlı, büyük ve gösterişli 3D Kutu Harf Logo Anatomisi.
 * Sayfa kaydırıldıkça 5 katman sinematik şekilde ayrılır, model döner ve
 * sağdaki aktif katman otomatik vurgulanır.
 */
export function ExplodedLogo3D() {
  const wrapperRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [lit, setLit] = useState(true);
  const [activeLayer, setActiveLayer] = useState(0);
  const [loaded, setLoaded] = useState(false);

  const stateRef = useRef({
    explode: 0,
    lit: true,
    activeLayer: 0,
    triggerDraw: () => {},
  });

  useEffect(() => {
    stateRef.current.lit = lit;
    stateRef.current.triggerDraw();
  }, [lit]);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    let mounted = true;
    let cleanup: (() => void) | null = null;
    let initialized = false;

    // Scroll listener driving explode (0..1) and active layer (0..4)
    const onScroll = () => {
      const rect = wrapper.getBoundingClientRect();
      const totalScroll = Math.max(1, wrapper.offsetHeight - window.innerHeight);
      const scrolled = Math.min(totalScroll, Math.max(0, -rect.top));
      const ratio = scrolled / totalScroll;

      stateRef.current.explode = Math.min(1, ratio * 1.15);
      const nextLayer = Math.min(4, Math.floor(ratio * 5));
      if (nextLayer !== stateRef.current.activeLayer) {
        stateRef.current.activeLayer = nextLayer;
        setActiveLayer(nextLayer);
      }
      stateRef.current.triggerDraw();
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const initThree = async () => {
      if (initialized || !canvasRef.current) return;
      initialized = true;

      const [THREE, { SVGLoader }, { RoomEnvironment }] = await Promise.all([
        import('three'),
        import('three/addons/loaders/SVGLoader.js'),
        import('three/addons/environments/RoomEnvironment.js'),
      ]);

      if (!mounted || !canvasRef.current) return;

      const cv = canvasRef.current;
      const renderer = new THREE.WebGLRenderer({
        canvas: cv,
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(26, 1, 1, 2000);
      const rootGroup = new THREE.Group();
      scene.add(rootGroup);

      const pmrem = new THREE.PMREMGenerator(renderer);
      const envTex = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
      scene.environment = envTex;
      pmrem.dispose();

      const keyLight = new THREE.DirectionalLight('#ffffff', 1.7);
      keyLight.position.set(-60, 90, 160);
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight('#38bdf8', 0.9);
      rimLight.position.set(120, -40, -90);
      scene.add(rimLight);

      const parseShapes = (d: string) =>
        new SVGLoader()
          .parse(`<svg xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" d="${d}"/></svg>`)
          .paths.flatMap((p) => SVGLoader.createShapes(p));

      const gov = parseShapes(LOGO_PATHS.beyaz);
      const mavi = parseShapes(LOGO_PATHS.mavi);
      const CX = 78;
      const CY = 73.5;

      const extrudeMesh = (shapes: typeof gov, depth: number, mat: import('three').Material) => {
        const geo = new THREE.ExtrudeGeometry(shapes, {
          depth,
          bevelEnabled: true,
          bevelSize: 0.25,
          bevelThickness: 0.25,
          bevelSegments: 2,
          curveSegments: 10,
        });
        geo.translate(-CX, -CY, 0);
        geo.scale(1, -1, 1);
        geo.computeVertexNormals();
        return new THREE.Mesh(geo, mat);
      };

      const mats = {
        yuz: new THREE.MeshStandardMaterial({
          color: '#ffffff',
          roughness: 0.2,
          emissive: '#ffe2ad',
          emissiveIntensity: 0,
          side: THREE.DoubleSide,
        }),
        mavi: new THREE.MeshStandardMaterial({
          color: '#1390c9',
          roughness: 0.2,
          emissive: '#22b8f7',
          emissiveIntensity: 0,
          side: THREE.DoubleSide,
        }),
        alu: new THREE.MeshStandardMaterial({
          color: '#b8c4cc',
          metalness: 0.88,
          roughness: 0.28,
          side: THREE.DoubleSide,
        }),
        sirt: new THREE.MeshStandardMaterial({
          color: '#64748b',
          roughness: 0.72,
          side: THREE.DoubleSide,
        }),
        led: new THREE.MeshStandardMaterial({
          color: '#ffffff',
          emissive: '#ffd58a',
          emissiveIntensity: 0.35,
        }),
        kart: new THREE.MeshStandardMaterial({ color: '#239acb', roughness: 0.55 }),
        celik: new THREE.MeshStandardMaterial({ color: '#475569', metalness: 0.85, roughness: 0.35 }),
      };

      const layers = [0, 1, 2, 3, 4].map(() => {
        const g = new THREE.Group();
        rootGroup.add(g);
        return g;
      });

      const DER = 13;
      layers[0].add(extrudeMesh(gov, 1, mats.yuz));
      const maviFace = extrudeMesh(mavi, 0.7, mats.mavi);
      maviFace.position.z = 1.1;
      layers[0].add(maviFace);

      for (const sh of gov) {
        for (const kn of [sh, ...sh.holes]) {
          const pts = kn.getPoints(12);
          const v: number[] = [];
          const ix: number[] = [];
          pts.forEach((q) => {
            v.push(q.x - CX, CY - q.y, 0, q.x - CX, CY - q.y, DER);
          });
          for (let i = 0; i < pts.length - 1; i++) {
            const a = i * 2;
            ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
          }
          const buf = new THREE.BufferGeometry();
          buf.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
          buf.setIndex(ix);
          buf.computeVertexNormals();
          layers[1].add(new THREE.Mesh(buf, mats.alu));
        }
      }

      const kc = document.createElement('canvas');
      kc.width = kc.height = 600;
      const c2 = kc.getContext('2d');
      if (c2) {
        c2.scale(4, 4);
        c2.fill(new Path2D(LOGO_PATHS.beyaz), 'evenodd');
        const px = c2.getImageData(0, 0, 600, 600).data;
        const inside = (x: number, y: number) =>
          px[((y * 4) | 0) * 2400 + ((x * 4) | 0) * 4 + 3] > 128;
        const pts: [number, number][] = [];
        for (let y = 36; y < 112; y += 3.8) {
          for (let x = 16; x < 142; x += 4.6) {
            if (inside(x, y) && inside(x + 1.6, y) && inside(x - 1.6, y) && inside(x, y + 1) && inside(x, y - 1)) {
              pts.push([x - CX, CY - y]);
            }
          }
        }
        const kut = new THREE.InstancedMesh(new THREE.BoxGeometry(2.7, 1.5, 0.5), mats.kart, pts.length);
        const amp = new THREE.InstancedMesh(new THREE.BoxGeometry(0.95, 0.95, 0.5), mats.led, pts.length);
        const mt = new THREE.Matrix4();
        pts.forEach(([x, y], i) => {
          mt.setPosition(x, y, 0);
          kut.setMatrixAt(i, mt);
          mt.setPosition(x, y, 0.45);
          amp.setMatrixAt(i, mt);
        });
        layers[2].add(kut, amp);
      }

      layers[3].add(extrudeMesh(gov, 0.8, mats.sirt));

      for (const y of [8, -16]) {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(128, 3.6, 2.4), mats.celik);
        bar.position.set(-1, y, 0);
        layers[4].add(bar);
        for (const x of [-52, -18, 18, 50]) {
          const bolt = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 7, 14), mats.alu);
          bolt.rotation.x = Math.PI / 2;
          bolt.position.set(x, y, 1);
          layers[4].add(bolt);
        }
      }

      const KAP = [DER, 0, 1.4, -0.9, -4];
      const ACK = [60, 24, -4, -30, -58];
      let curE = stateRef.current.explode;
      let curLit = stateRef.current.lit ? 1 : 0;
      let dy = 0;
      let dx = 0;
      let dyT = 0;
      let dxT = 0;
      let running = false;
      let rafId = 0;

      const resize = () => {
        const w = cv.clientWidth || 800;
        const h = cv.clientHeight || 600;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        requestDraw();
      };

      const renderFrame = () => {
        if (!mounted) return;
        const targetE = stateRef.current.explode;
        const targetLit = stateRef.current.lit ? 1 : 0;

        curE += (targetE - curE) * 0.12;
        curLit += (targetLit - curLit) * 0.12;
        dy += (dyT - dy) * 0.14;
        dx += (dxT - dx) * 0.14;

        layers.forEach((grp, i) => {
          const boost = stateRef.current.activeLayer === i ? 5 * curE : 0;
          grp.position.z = THREE.MathUtils.lerp(KAP[i], ACK[i], curE) + boost;
        });

        rootGroup.rotation.y = -0.32 - curE * 0.62 + dy;
        rootGroup.rotation.x = 0.08 + curE * 0.14 + dx;
        const narrow = cv.clientWidth < 768;
        // Larger, more commanding presence in the viewport
        rootGroup.position.set(narrow ? 0 : -14, narrow ? 12 : 0, 0);
        camera.position.set(0, 0, (narrow ? 340 : 215) + curE * (narrow ? 45 : 70));

        mats.yuz.emissiveIntensity = curLit * 0.92;
        mats.mavi.emissiveIntensity = curLit * 1.15;
        mats.led.emissiveIntensity = 0.25 + curLit * 3.8;
        scene.environmentIntensity = 0.95 - curLit * 0.48;
        keyLight.intensity = 1.7 - curLit * 1.05;

        renderer.render(scene, camera);

        const moving =
          Math.abs(targetE - curE) > 0.0008 ||
          Math.abs(targetLit - curLit) > 0.002 ||
          Math.abs(dyT - dy) > 0.001 ||
          Math.abs(dxT - dx) > 0.001;

        if (moving) {
          rafId = requestAnimationFrame(renderFrame);
        } else {
          running = false;
        }
      };

      const requestDraw = () => {
        if (!running && mounted) {
          running = true;
          rafId = requestAnimationFrame(renderFrame);
        }
      };

      stateRef.current.triggerDraw = requestDraw;

      let drag: [number, number, number, number] | null = null;
      const onDown = (e: PointerEvent) => {
        drag = [e.clientX, e.clientY, dyT, dxT];
        cv.setPointerCapture(e.pointerId);
      };
      const onMove = (e: PointerEvent) => {
        if (!drag) return;
        dyT = Math.max(-1.8, Math.min(2.2, drag[2] + (e.clientX - drag[0]) * 0.006));
        dxT = Math.max(-0.6, Math.min(0.6, drag[3] + (e.clientY - drag[1]) * 0.004));
        requestDraw();
      };
      const onUp = () => {
        drag = null;
      };

      cv.addEventListener('pointerdown', onDown);
      cv.addEventListener('pointermove', onMove);
      cv.addEventListener('pointerup', onUp);
      cv.addEventListener('pointercancel', onUp);
      const ro = new ResizeObserver(resize);
      ro.observe(cv);
      resize();
      setLoaded(true);

      cleanup = () => {
        cancelAnimationFrame(rafId);
        ro.disconnect();
        cv.removeEventListener('pointerdown', onDown);
        cv.removeEventListener('pointermove', onMove);
        cv.removeEventListener('pointerup', onUp);
        cv.removeEventListener('pointercancel', onUp);
        envTex.dispose();
        renderer.dispose();
      };
    };

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          initThree();
          io.disconnect();
        }
      },
      { rootMargin: '350px' }
    );
    io.observe(wrapper);

    return () => {
      mounted = false;
      window.removeEventListener('scroll', onScroll);
      io.disconnect();
      cleanup?.();
    };
  }, []);

  return (
    <section
      id="ust"
      ref={wrapperRef}
      className="relative h-[240vh] bg-gradient-to-b from-[#090d14] via-[#0e1522] to-[#080b12] md:pl-12"
    >
      {/* Sticky Full-Viewport 3D Showcase */}
      <div className="sticky top-0 flex h-[100svh] w-full flex-col justify-between overflow-hidden pt-16">
        {/* Full-bleed large 3D WebGL Canvas */}
        <canvas
          ref={canvasRef}
          aria-label="Kaydırdıkça katmanlarına ayrılan 3D kutu harf logosu"
          className={`absolute inset-0 h-full w-full cursor-grab touch-pan-y active:cursor-grabbing transition-opacity duration-700 ${
            loaded ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* Top Minimal Title + LED Switch */}
        <div className="pointer-events-none relative z-10 mx-auto flex w-full max-w-7xl items-start justify-between px-4 pt-6 sm:px-6 lg:px-8">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-[0.26em] text-sky-400">
              KURUMSAL TABELA &amp; 3D KUTU HARF MÜHENDİSLİĞİ
            </span>
            <h1 className="font-display mt-1.5 text-2xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
              Beş katman, tek kusursuz form.
            </h1>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={lit}
            onClick={() => setLit((v) => !v)}
            className={`pointer-events-auto inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold backdrop-blur-md transition ${
              lit
                ? 'border-amber-400/40 bg-amber-400/15 text-amber-300'
                : 'border-white/15 bg-black/50 text-slate-400'
            }`}
          >
            <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{lit ? 'LED Açık' : 'LED Kapalı'}</span>
          </button>
        </div>

        {/* Right Floating Scroll-Synced Layer Indicators */}
        <div className="pointer-events-none relative z-10 mx-auto flex w-full max-w-7xl flex-1 items-end justify-end px-4 pb-10 sm:px-6 lg:items-center lg:pb-0 lg:px-8">
          <ol className="w-full max-w-xs space-y-2 rounded-2xl border border-white/[0.08] bg-black/45 p-4 backdrop-blur-md">
            {LAYER_SPECS.map((layer, idx) => {
              const isCurrent = activeLayer === idx;
              return (
                <li
                  key={layer.name}
                  className={`border-l-2 pl-3 transition-all duration-300 ${
                    isCurrent
                      ? 'border-sky-400 opacity-100'
                      : 'border-white/15 opacity-40'
                  }`}
                >
                  <div className="font-display text-xs font-bold text-white">
                    0{idx + 1}. {layer.name}
                  </div>
                  {isCurrent && (
                    <p className="mt-1 text-[11px] leading-snug text-slate-300">{layer.desc}</p>
                  )}
                </li>
              );
            })}
          </ol>
        </div>

        {/* Subtle Bottom Scroll Hint */}
        <div className="pointer-events-none relative z-10 pb-5 text-center text-[11px] text-slate-400">
          Kaydırdıkça katmanlar ayrılır • Sürükleyerek 360° çevirebilirsiniz
        </div>
      </div>
    </section>
  );
}
