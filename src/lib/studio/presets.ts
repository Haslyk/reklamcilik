import * as M from './model';
import * as G from './geom';

export interface StudioPreset {
  id: string;
  label: string;
  create: () => any;
}

const T = (text: string, opts: Record<string, any> = {}) => M.mkEl('text', { text, ...opts });

export const STUDIO_PRESETS: StudioPreset[] = [
  {
    id: 'corporate',
    label: 'Kurumsal Kutu Harf',
    create: () => {
      const s: any = M.defState();
      s.kind = 'kompozit';
      s.name = 'Kurumsal Kutu Harf';
      M.merge(s.panel, {
        on: true,
        w: 320,
        h: 95,
        d: 8,
        shape: 'round',
        radius: 6,
        cins: 'kompozit',
        mat: 'mat',
        fill: { color: '#151922' },
        border: { on: true, w: 1.8, color: '#f59e0b', mat: 'saten', depth: 1.5 },
      });
      M.merge(s.scene, { wall: 'kompozit', wallC: '#38404a', night: true, shop: true, human: true });
      s.els = [
        T('ETİKETAGTR', {
          font: 'montserrat',
          weight: 900,
          h: 26,
          y: -10,
          track: 1.8,
          uretim: 'kutu',
          depth: 6,
          mat: 'pleksi',
          fill: { color: '#ffffff' },
          side: { same: false, color: '#d4af37', mat: 'altin' },
          light: { mode: 'both', color: '#FFD6A0', power: 80, anim: 'sabit' },
        }),
        T('TABELA • KUTU HARF • REKLAM', {
          font: 'montserrat',
          weight: 400,
          h: 7.5,
          y: 22,
          track: 2.2,
          uretim: 'folyo',
          depth: 0.06,
          mat: 'folyo',
          fill: { color: '#fbbf24' },
        }),
      ];
      return s;
    },
  },
  {
    id: 'neon',
    label: 'Neon Kafe',
    create: () => {
      const s: any = M.defState();
      s.kind = 'neon';
      s.name = 'Neon Kafe';
      M.merge(s.panel, {
        on: true,
        shape: 'contour',
        margin: 6,
        cins: 'pleksi',
        mat: 'parlak',
        d: 0.8,
        opacity: 32,
        fill: { color: '#0f172a' },
        vida: 'distans',
      });
      M.merge(s.scene, { wall: 'tugla', wallC: '#6e3b31', night: true, shop: false, mountH: 185, gap: 2.5 });
      s.els = [
        T('Kahve & Bistro', {
          font: 'pacifico',
          weight: 400,
          h: 26,
          y: -12,
          weld: true,
          uretim: 'neon',
          depth: 1.4,
          fill: { color: '#ff4f86' },
          light: { mode: 'front', color: '#ff4f86', power: 90, anim: 'sabit' },
        }),
        T('HER GÜN AÇIK', {
          font: 'tiltneon',
          weight: 400,
          h: 11,
          y: 20,
          track: 2.5,
          uretim: 'neon',
          depth: 1.2,
          fill: { color: '#25D9E8' },
          light: { mode: 'front', color: '#25D9E8', power: 85, anim: 'sabit' },
        }),
      ];
      return s;
    },
  },
  {
    id: 'luxury',
    label: 'Gold Krom Lüks',
    create: () => {
      const s: any = M.defState();
      s.kind = 'kompozit';
      s.name = 'Gold Krom Lüks';
      M.merge(s.panel, {
        on: true,
        w: 360,
        h: 105,
        d: 10,
        shape: 'rect',
        cins: 'paslanmaz',
        mat: 'siyahk',
        fill: { color: '#0c0f15' },
        border: { on: true, w: 1.5, color: '#d4af37', mat: 'altin', depth: 1.2 },
      });
      M.merge(s.scene, { wall: 'mermer', wallC: '#2b2f36', night: true, shop: true, human: true });
      s.els = [
        T('VALENCIA', {
          font: 'cinzel',
          weight: 700,
          h: 28,
          y: -10,
          track: 4,
          uretim: 'kutu',
          depth: 7,
          gap: 2.5,
          mat: 'altin',
          side: { same: true, color: '#d4af37', mat: 'altin' },
          light: { mode: 'back', color: '#FFD6A0', power: 88, anim: 'sabit' },
        }),
        T('FINE JEWELRY & WATCHES', {
          font: 'cinzel',
          weight: 400,
          h: 7,
          y: 24,
          track: 2.8,
          uretim: 'kesim',
          depth: 0.6,
          mat: 'altinf',
        }),
      ];
      return s;
    },
  },
  {
    id: 'wood',
    label: 'Ahşap Butik',
    create: () => {
      const s: any = M.defState();
      s.kind = 'kompozit';
      s.name = 'Ahşap Butik';
      M.merge(s.panel, {
        on: true,
        w: 280,
        h: 90,
        d: 7,
        shape: 'round',
        radius: 4,
        cins: 'mdf',
        mat: 'ahsap',
        fill: { color: '#784c2b' },
        border: { on: true, w: 2, color: '#1f2937', mat: 'mat', depth: 1.5 },
      });
      M.merge(s.scene, { wall: 'beton', wallC: '#9a9c99', night: false, shop: true, human: true });
      s.els = [
        T('BOTANİKA', {
          font: 'abril',
          weight: 400,
          h: 26,
          y: -8,
          track: 2,
          uretim: 'kutu',
          depth: 5,
          gap: 2.5,
          mat: 'mat',
          fill: { color: '#ffffff' },
          side: { same: false, color: '#18181b', mat: 'mat' },
          light: { mode: 'back', color: '#FFF0D2', power: 80, anim: 'sabit' },
        }),
        T('DOĞAL YAŞAM & ATÖLYE', {
          font: 'montserrat',
          weight: 400,
          h: 6.5,
          y: 22,
          track: 2,
          uretim: 'folyo',
          depth: 0.06,
          mat: 'folyo',
          fill: { color: '#fef3c7' },
        }),
      ];
      return s;
    },
  },
  {
    id: 'fener',
    label: 'Fener / Bayrak',
    create: M.TEMPL[5][1] as () => any,
  },
  {
    id: 'totem',
    label: 'Totem',
    create: M.TEMPL[6][1] as () => any,
  },
  {
    id: 'retro',
    label: 'Retro Ampullü',
    create: M.TEMPL[7][1] as () => any,
  },
  {
    id: 'isikli',
    label: 'Işıklı Kutu',
    create: M.TEMPL[4][1] as () => any,
  },
];

export function formatNum(n: number, digits = 1): string {
  return (+n.toFixed(digits)).toLocaleString('tr-TR');
}

export function computeSignMetrics(st: any, assets: Record<string, any>) {
  const b = G.signBounds(st, assets) || { w: st.panel?.w || 0, h: st.panel?.h || 0 };
  const P = G.panelGeom(st, assets);
  const area = P ? G.totalArea(P.polys) / 1e4 : (b.w * b.h) / 1e4;
  let letterCount = 0;
  let maxLetterH = 0;
  let hasLight = Boolean(st.panel.on && (st.panel.light.inner || st.panel.light.edge));

  for (const e of st.els) {
    if (e.hidden) continue;
    if (e.type === 'text') {
      letterCount += Array.from(e.text.replace(/\s/g, '')).length;
      if (e.h > maxLetterH) maxLetterH = e.h;
    }
    if (e.light && e.light.mode !== 'none') hasLight = true;
  }

  const maxElDepth = Math.max(
    0,
    ...st.els.filter((e: any) => !e.hidden).map((e: any) => (e.gap || 0) + (e.depth || 0))
  );
  const depth = (st.panel.on ? st.panel.d : 0) + maxElDepth;
  // Pratik tabela okunma mesafesi: her 1 metre için ~0.8 cm harf yüksekliği
  const readabilityMeters = maxLetterH > 0 ? Math.round(maxLetterH / 0.8) : 0;

  return {
    width: b.w,
    height: b.h,
    depth,
    area,
    letterCount,
    maxLetterH,
    readabilityMeters,
    hasLight,
  };
}

export function buildTechnicalRows(st: any, assets: Record<string, any>): [string, string][] {
  const m = computeSignMetrics(st, assets);
  const p = st.panel;
  const rows: [string, string][] = [
    ['Tabela Sistemi', (M.KINDS as any)[st.kind]?.ad || st.kind],
    ['Genel Ölçü (G × Y × D)', `${formatNum(m.width)} × ${formatNum(m.height)} × ${formatNum(m.depth)} cm`],
    ['Yüzey Alanı', `${formatNum(m.area, 2)} m²`],
    ['Toplam Harf Sayısı', `${m.letterCount} karakter`],
    ...(m.readabilityMeters > 0
      ? ([['Rahat Okunma Mesafesi', `~${m.readabilityMeters} metre`]] as [string, string][])
      : []),
  ];

  if (p.on) {
    rows.push([
      'Zemin / Kasa',
      `${(M.PANELMATS as any)[p.cins] || p.cins}, ${(M.MATS as any)[p.mat]?.ad || p.mat}, derinlik ${formatNum(p.d)} cm (${p.fill.color.toUpperCase()})${
        p.border.on ? ` • Çerçeve ${formatNum(p.border.w)} cm` : ''
      }${p.light.inner ? ' • İçten Işıklı' : ''}${p.light.edge ? ' • Arkadan Halo' : ''}`,
    ]);
  } else {
    rows.push(['Zemin / Kasa', 'Zeminsiz (Doğrudan cepheye montaj)']);
  }

  st.els
    .filter((e: any) => !e.hidden)
    .forEach((e: any, idx: number) => {
      const label =
        e.type === 'text'
          ? `“${e.text.replace(/\n/g, ' ')}”`
          : e.type === 'icon'
            ? `Simge (${e.icon})`
            : e.type === 'shape'
              ? `Şekil (${e.shape})`
              : e.type === 'qr'
                ? 'Karekod'
                : 'Özel Logo';
      const uretim = (M.URETIM as any)[e.uretim]?.ad || e.uretim;
      const mat = (M.MATS as any)[e.mat]?.ad || e.mat;
      const light = (M.LIGHT as any)[e.light?.mode] || 'Işıksız';
      rows.push([
        `Katman ${idx + 1}`,
        `${label} — ${uretim} (${formatNum(e.depth)} cm), ${mat}, ${light}`,
      ]);
    });

  rows.push([
    'Montaj & Cephe',
    `${(M.MOUNT as any)[st.scene.mount] || st.scene.mount}, yerden ${formatNum(st.scene.mountH)} cm • Duvar: ${(M.WALLS as any)[st.scene.wall] || st.scene.wall}`,
  ]);

  return rows;
}
