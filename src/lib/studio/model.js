import FONTS from './data/fonts.json';
export { FONTS };
/* ---------- malzemeler: m=metalness r=roughness, stops=2B görünüm ---------- */
export const MATS = {
  mat: { ad: 'Mat', m: 0, r: .85 }, saten: { ad: 'Saten', m: 0, r: .45 }, parlak: { ad: 'Parlak', m: 0, r: .12, cc: 1 },
  pleksi: { ad: 'Pleksi (ışık geçiren)', m: 0, r: .18, cc: 1, lit: 1 }, folyo: { ad: 'Folyo / baskı', m: 0, r: .6, lit: 1 },
  krom: { ad: 'Ayna krom', m: 1, r: .04, c: '#DDE1E5', s: ['#F7F9FA', '#9AA3AB', '#E9EDF0', '#7D878F', '#DDE2E6'] },
  fircali: { ad: 'Fırçalı paslanmaz', m: 1, r: .38, c: '#C3C7CA', br: 1, s: ['#D3D7DA', '#B4BABE', '#D9DDDF', '#A9AFB4'] },
  altin: { ad: 'Ayna altın', m: 1, r: .06, c: '#F0C15A', s: ['#FFF0B8', '#C08F2B', '#F7D77F', '#9A6B17', '#EFCB6B'] },
  altinf: { ad: 'Fırçalı altın', m: 1, r: .36, c: '#D9AE58', br: 1, s: ['#E9C77E', '#BD9140', '#E3BE72', '#B28637'] },
  bakir: { ad: 'Bakır', m: 1, r: .25, c: '#C9744A', s: ['#E9A27C', '#A9572F', '#DB8C62', '#8E4522'] },
  rose: { ad: 'Rose gold', m: 1, r: .12, c: '#E3A693', s: ['#F6D0C3', '#BF7C69', '#EBB5A4', '#A9695A'] },
  siyahk: { ad: 'Siyah krom', m: 1, r: .1, c: '#3A3D42', s: ['#6A6F76', '#1C1E21', '#54585E', '#141517'] },
  ahsap: { ad: 'Ahşap', m: 0, r: .7, wood: 1 }, karbon: { ad: 'Karbon', m: .3, r: .35, carbon: 1 }, pas: { ad: 'Corten (paslı)', m: .3, r: .9, rust: 1 }
};
export const PANELMATS = { kompozit: 'Alüminyum kompozit', vinil: 'Germe vinil', pleksi: 'Pleksi', dekota: 'Dekota (PVC foreks)', sac: 'Boyalı sac / galvaniz', paslanmaz: 'Paslanmaz çelik', mdf: 'MDF / ahşap', cam: 'Temperli cam' };
export const URETIM = {
  kutu: { ad: 'Kutu harf', d: 8, min: 2, max: 30, not: 'Derinliği olan, içi ışıklandırılabilen harf' },
  kesim: { ad: 'Düz kesim harf', d: 2, min: .3, max: 5, not: 'Dekota, pleksi veya metalden kesilmiş dolu harf' },
  folyo: { ad: 'Folyo / baskı', d: .06, min: .06, max: .06, not: 'Yüzeye yapışan folyo ya da dijital baskı' },
  freze: { ad: 'Frezeli oyma', d: .3, min: .3, max: .3, not: 'Panelden CNC ile oyulur, ışık içeriden gelir' },
  neon: { ad: 'LED neon (dolgu)', d: 1.4, min: .8, max: 2.5, not: 'İnce yazı tipleriyle en iyi sonuç' },
  neonk: { ad: 'LED neon (kontur)', d: 1.2, min: .6, max: 3, not: 'Harfin çevresini neon hortum dolaşır' }
};
export const LIGHT = { none: 'Işıksız', front: 'Önden ışıklı', back: 'Arkadan (halo)', both: 'Ön + arka', side: 'Yandan ışıklı', bulb: 'Ampullü (retro)' };
export const ANIM = { sabit: 'Sabit', nefes: 'Yumuşak nefes', yanson: 'Yanıp sönme', kayan: 'Harf harf yanma', rgb: 'RGB renk geçişi' };
export const LCOL = [['#FFD6A0', 'Gün ışığı 3000K'], ['#FFF0D2', 'Doğal 4000K'], ['#F3F8FF', 'Beyaz 6500K'], ['#FF3B30', 'Kırmızı'], ['#FF9F1C', 'Amber'], ['#38E07B', 'Yeşil'], ['#2F7BFF', 'Mavi'], ['#25D9E8', 'Turkuaz'], ['#FF4FB3', 'Pembe'], ['#A05BFF', 'Mor']];
export const WALLS = { siva: 'Sıva', tugla: 'Tuğla', beton: 'Beton', ahsap: 'Ahşap kaplama', kompozit: 'Kompozit cephe', tas: 'Doğal taş', mermer: 'Mermer', foto: 'Kendi fotoğrafım' };
export const WALLC = { siva: '#D9D4C9', tugla: '#9C5742', beton: '#A7A8A6', ahsap: '#8A6240', kompozit: '#4A535B', tas: '#B7A88E', mermer: '#E9E7E3', foto: '#888888' };
export const MOUNT = { duvar: 'Duvara monte', cikma: 'Duvara dik (bayrak)', aski: 'Tavandan askılı', ayak: 'Ayaklı', totem: 'Totem / pilon', cati: 'Çatı üstü' };
export const PATT = { none: 'Desensiz', serit: 'Çizgili', nokta: 'Noktalı', izgara: 'Izgara', zikzak: 'Zikzak', image: 'Görsel' };
export const SWATCH = ['#FFFFFF', '#F6F3ED', '#C9CDD1', '#6B7278', '#2A2D31', '#0B0B0C', '#22435E', '#0F4C9C', '#1D9BD7', '#0E8F85', '#1F7A3E', '#7DB928', '#F7D117', '#F08A1B', '#E0321F', '#A3121D', '#D6246E', '#6A2C91', '#6B4428', '#AA8D54'];

let n = 0; export const uid = () => 'e' + Date.now().toString(36) + (n++).toString(36);
const fill = (color = '#FFFFFF', o = {}) => ({ mode: 'solid', color, color2: '#22435E', angle: 90, patt: 'none', pcolor: '#000000', psize: 6, asset: null, ...o });
export function mkEl(type, o = {}) {
  const base = {
    id: uid(), type, x: 0, y: 0, rot: 0, hidden: false, locked: false, flip: false, bold: 0, opacity: 100,
    uretim: 'kutu', depth: 8, bevel: 0, gap: 0, fill: fill(), mat: 'pleksi', side: { same: false, color: '#FFFFFF', mat: 'saten' },
    outline: { on: false, w: 1.5, color: '#22435E', mat: 'saten', depth: 1, lit: false }, shadow: { on: false, dx: 2, dy: 2, blur: 1, color: '#000000', op: 45 },
    light: { mode: 'none', color: '#F3F8FF', power: 70, anim: 'sabit', hiz: 5, bulbGap: 6, bulbSize: 2.4 }
  };
  const t = type === 'text' ? { text: 'YENİ YAZI', font: 'montserrat', weight: 700, h: 20, kase: 'none', track: 0, wordGap: 0, lineGap: 1.6, align: 'center', skew: 0, sx: 100, curve: 0, weld: false, kern: true }
    : type === 'shape' ? { shape: 'round', w: 40, h: 40, r: 0, t: 3 } : type === 'icon' ? { icon: 'coffee', w: 30, h: 30 }
      : type === 'qr' ? { data: 'https://arslanreklam.tr', w: 25, h: 25, uretim: 'folyo', depth: .06, mat: 'folyo', fill: fill('#111111') }
        : type === 'image' ? { asset: null, w: 40, h: 40, r: 0, uretim: 'folyo', depth: .06, mat: 'folyo', plate: false } : { asset: null, w: 40, h: 40, own: true };
  const e = { ...base, ...t }; return merge(e, o);
}
export function merge(a, b) { for (const k in b) { if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k] && typeof a[k] === 'object') merge(a[k], b[k]); else a[k] = b[k]; } return a; }
export const defState = () => ({
  v: 1, name: '', kind: 'kompozit',
  panel: {
    on: true, shape: 'rect', w: 300, h: 80, d: 6, radius: 0, margin: 6, cins: 'kompozit', mat: 'saten', fill: fill('#22435E'), sideSame: true, side: '#22435E', opacity: 100,
    border: { on: false, w: 2, color: '#AA8D54', mat: 'saten', depth: 1.5 }, light: { inner: false, edge: false, color: '#F3F8FF', power: 70 }, cift: false, vida: 'yok', vidaC: 'krom', derz: 0
  },
  els: [],
  scene: { wall: 'siva', wallC: '#D9D4C9', photo: null, photoW: 600, photoX: 0, photoY: 0, night: false, mount: 'duvar', mountH: 260, gap: 2, rail: false, railC: '#2A2D31', legs: 2, legC: '#3A3F44', arm: 12, hang: 40, spots: 0, spotC: '#FFF0D2', spotBody: '#1B1D20', shop: true, human: true },
  tech: { yer: 'Dış mekân', ip: 'IP65', omur: 'Farketmez', besleme: '220V şebeke', kumanda: 'Elle açma kapama', kablo: 'Arkadan', adet: 1, montaj: 'Montaj dahil', sokum: 'Yok', izin: 'Destek istiyorum', kesif: 'Yerinde ölçü alınsın', teslim: 'Standart', il: 'Yalova', butce: '', not: '' }
});
export const TECH = [
  ['yer', 'Kullanım yeri', ['Dış mekân', 'İç mekân', 'Yarı açık (saçak altı)', 'Deniz kenarı (tuza dayanıklı)']],
  ['ip', 'Su ve toz koruması', ['IP20', 'IP54', 'IP65', 'IP67', 'Siz önerin']],
  ['omur', 'LED kalitesi', ['Farketmez', 'Standart (2 yıl garanti)', 'Uzun ömürlü (3-5 yıl garanti)']],
  ['besleme', 'Elektrik beslemesi', ['220V şebeke', '12V adaptör', 'Güneş paneli', 'Elektrik yok (ışıksız)']],
  ['kumanda', 'Işık kontrolü', ['Elle açma kapama', 'Fotosel (hava kararınca)', 'Zaman saati', 'Uzaktan kumanda / dimmer']],
  ['kablo', 'Kablo çıkışı', ['Arkadan', 'Soldan', 'Sağdan', 'Üstten', 'Alttan']],
  ['montaj', 'Montaj', ['Montaj dahil', 'Sadece üretim, kargo', 'Atölyeden teslim']],
  ['sokum', 'Eski tabela sökümü', ['Yok', 'Var, sökülsün', 'Var, geri dönüşüme verilsin']],
  ['izin', 'Belediye izni ve ilan vergisi', ['Destek istiyorum', 'Kendim hallederim', 'Gerekmiyor']],
  ['kesif', 'Keşif', ['Yerinde ölçü alınsın', 'Ölçülerim kesin']],
  ['teslim', 'Teslim süresi', ['Standart', 'Acil']]
];

const T = (text, o) => mkEl('text', { text, ...o });
/** Tabela türü ön ayarları: gövde + montaj + üretim biçimi */
export const KINDS = {
  kutuharf: { ad: 'Kutu harf', ic: 'A', not: 'Zeminsiz, doğrudan cepheye', panel: { on: false }, scene: { mount: 'duvar', gap: 0 }, el: { uretim: 'kutu', depth: 8, gap: 2, light: { mode: 'front' } } },
  kompozit: { ad: 'Kompozit + harf', ic: 'B', not: 'Panel üzerine kutu harf', panel: { on: true, cins: 'kompozit', d: 6, light: { inner: false } }, scene: { mount: 'duvar', gap: 2 }, el: { uretim: 'kutu', depth: 5, gap: 0, light: { mode: 'front' } } },
  isikli: { ad: 'Işıklı kutu', ic: 'C', not: 'İçten aydınlatmalı kasa', panel: { on: true, cins: 'vinil', mat: 'pleksi', d: 16, light: { inner: true } }, scene: { mount: 'duvar', gap: 2 }, el: { uretim: 'folyo', depth: .06, gap: 0, light: { mode: 'none' } } },
  freze: { ad: 'Frezeli ışıklı', ic: 'D', not: 'Oyma harf, içten ışık', panel: { on: true, cins: 'kompozit', d: 12, light: { inner: false } }, scene: { mount: 'duvar', gap: 2 }, el: { uretim: 'freze', depth: .3, gap: 0, light: { mode: 'front' } } },
  neon: { ad: 'LED neon', ic: 'E', not: 'Neon hortum, vitrin ve iç mekân', panel: { on: false }, scene: { mount: 'duvar', gap: 0 }, el: { uretim: 'neon', depth: 1.4, gap: 2, light: { mode: 'front' } } },
  bayrak: { ad: 'Bayrak tabela', ic: 'F', not: 'Duvara dik, çift yönlü', panel: { on: true, d: 14, cift: true, light: { inner: true } }, scene: { mount: 'cikma' }, el: { uretim: 'folyo', depth: .06, gap: 0, light: { mode: 'none' } }, size: [70, 70] },
  totem: { ad: 'Totem / pilon', ic: 'G', not: 'Yerden yükselen gövde', panel: { on: true, d: 25, cift: true }, scene: { mount: 'totem', mountH: 20, shop: false }, el: { uretim: 'kutu', depth: 4, gap: 0, light: { mode: 'front' } }, size: [110, 300] },
  cati: { ad: 'Çatı tabelası', ic: 'H', not: 'Taşıyıcılı büyük harf', panel: { on: false }, scene: { mount: 'cati', mountH: 420, rail: true }, el: { uretim: 'kutu', depth: 14, gap: 0, light: { mode: 'front' } } },
  levha: { ad: 'Düz levha', ic: 'I', not: 'Işıksız, ekonomik', panel: { on: true, cins: 'dekota', d: 1, light: { inner: false } }, scene: { mount: 'duvar', gap: 0 }, el: { uretim: 'folyo', depth: .06, gap: 0, light: { mode: 'none' } } },
  yonlendirme: { ad: 'İç mekân / kapı', ic: 'J', not: 'İsimlik ve yönlendirme', panel: { on: true, cins: 'pleksi', d: .8, vida: 'distans', light: { inner: false } }, scene: { mount: 'duvar', gap: 2, mountH: 140, shop: false }, el: { uretim: 'kesim', depth: .5, gap: 0, light: { mode: 'none' } }, size: [40, 25] }
};
/* ---------- hazır tasarımlar ---------- */
const mk = (kind, name, panel, scene, els) => () => { const s = defState(); s.kind = kind; s.name = name; const k = KINDS[kind]; merge(s.panel, k.panel); merge(s.scene, k.scene); merge(s.panel, panel); merge(s.scene, scene); s.els = els(); return s; };
export const TEMPL = [
  ['Mağaza cephesi', mk('kompozit', 'Mağaza cephesi', { w: 360, h: 80, fill: { color: '#22435E' }, border: { on: true, w: 1.5, color: '#AA8D54' } }, {}, () => [
    T('MARKANIZ', { font: 'montserrat', weight: 900, h: 26, y: -9, track: 1.5, depth: 6, light: { mode: 'both' } }), T('GİYİM & AKSESUAR', { font: 'montserrat', weight: 400, h: 7, y: 22, track: 1.6, uretim: 'folyo', depth: .06, mat: 'folyo', fill: { color: '#E3C98F' } })])],
  ['Kafe', mk('kutuharf', 'Kafe', {}, { wall: 'tugla', wallC: '#9C5742', rail: false }, () => [
    T('Kahve Molası', { font: 'pacifico', weight: 400, h: 30, x: 24, weld: true, depth: 6, light: { mode: 'front', color: '#FFF0D2' }, side: { color: '#2A2D31' } }), mkEl('icon', { icon: 'coffee', w: 48, h: 48, x: -138, y: -4, depth: 6, gap: 2, fill: { color: '#F7D117' }, light: { mode: 'front', color: '#FFF0D2' }, side: { color: '#2A2D31' } })])],
  ['Neon yazı', mk('neon', 'Neon yazı', { on: true, shape: 'contour', margin: 5, cins: 'pleksi', mat: 'parlak', d: .6, opacity: 35, fill: { color: '#1A1C22' }, vida: 'yok' }, { wall: 'beton', wallC: '#6D7075', night: true, shop: false, mountH: 170, gap: 2 }, () => [
    T('iyi ki', { font: 'sacramento', weight: 400, h: 20, y: -16, weld: true, bold: .15, uretim: 'neon', depth: 1.4, fill: { color: '#FF4FB3' }, light: { mode: 'front', color: '#FF4FB3', power: 85 } }), T('GELDİN', { font: 'tiltneon', weight: 400, h: 16, y: 18, track: 2, uretim: 'neon', depth: 1.4, fill: { color: '#25D9E8' }, light: { mode: 'front', color: '#25D9E8', power: 85 } })])],
  ['Hukuk bürosu', mk('yonlendirme', 'Hukuk bürosu', { w: 60, h: 40, mat: 'parlak', fill: { color: '#101820' }, vida: 'distans', vidaC: 'altin' }, { wall: 'mermer', wallC: '#E9E7E3', human: true }, () => [
    mkEl('icon', { icon: 'scale-balance', w: 10, h: 9.5, y: -11, uretim: 'kesim', depth: .5, mat: 'altin' }), T('AD SOYAD', { font: 'cinzel', weight: 700, h: 4.2, y: 2, track: .4, uretim: 'kesim', depth: .5, mat: 'altin' }), T('AVUKATLIK BÜROSU', { font: 'cinzel', weight: 400, h: 1.9, y: 10, track: .4, uretim: 'kesim', depth: .3, mat: 'altin' })])],
  ['Işıklı kutu', mk('isikli', 'Işıklı kutu', { w: 300, h: 70, fill: { color: '#E0321F' } }, {}, () => [
    T('MARKET', { font: 'archivoblack', weight: 400, h: 32, x: 25, mat: 'folyo', uretim: 'folyo', depth: .06 }), mkEl('icon', { icon: 'cart', w: 40, h: 40, x: -112, uretim: 'folyo', depth: .06, mat: 'folyo' })])],
  ['Bayrak', mk('bayrak', 'Bayrak tabela', { w: 70, h: 70, shape: 'ellipse', fill: { color: '#FFFFFF' }, border: { on: true, w: 2.5, color: '#22435E' }, mat: 'pleksi' }, {}, () => [
    mkEl('icon', { icon: 'content-cut', w: 24, h: 24, y: -10, uretim: 'folyo', depth: .06, mat: 'folyo', fill: { color: '#22435E' } }), T('KUAFÖR', { font: 'bebas', weight: 400, h: 10, y: 14, track: 1, uretim: 'folyo', depth: .06, mat: 'folyo', fill: { color: '#22435E' } })])],
  ['Totem', mk('totem', 'Totem', { w: 110, h: 320, d: 25, fill: { mode: 'grad', color: '#22435E', color2: '#0C1A26', angle: 90 } }, { wall: 'kompozit', wallC: '#4A535B', human: true }, () => [
    mkEl('shape', { shape: 'hex', w: 60, h: 52, y: -100, uretim: 'kutu', depth: 4, fill: { color: '#AA8D54' }, side: { color: '#AA8D54' }, light: { mode: 'front', color: '#FFF0D2' } }), T('PLAZA', { font: 'exo2', weight: 700, h: 17, y: -45, depth: 4, light: { mode: 'front' } }),
    T('1. Kat   Diş Kliniği\n2. Kat   Mimarlık\n3. Kat   Sigorta', { font: 'inter', weight: 400, h: 5.4, y: 20, align: 'left', lineGap: 2.6, uretim: 'folyo', depth: .06, mat: 'folyo' }), mkEl('icon', { icon: 'parking', w: 24, h: 24, y: 110, uretim: 'folyo', depth: .06, mat: 'folyo' })])],
  ['Retro ampullü', mk('kutuharf', 'Retro ampullü', {}, { wall: 'tugla', wallC: '#5B3A32', night: true, gap: 0 }, () => [
    T('SAHNE', { font: 'alfa', weight: 400, h: 48, track: 3, depth: 12, mat: 'saten', fill: { color: '#C22A1E' }, side: { color: '#F7D117' }, light: { mode: 'bulb', color: '#FFD6A0', power: 90, anim: 'sabit', bulbGap: 9, bulbSize: 3 }, outline: { on: true, w: 1.6, color: '#F7D117', depth: 1 } })])],
  ['Çatı harfleri', mk('cati', 'Çatı harfleri', {}, { wall: 'kompozit', wallC: '#8A9299', shop: true }, () => [T('OTEL', { font: 'montserrat', weight: 700, h: 80, track: 8, depth: 16, side: { color: '#22435E' }, light: { mode: 'front' } })])],
  ['Boş başla', () => { const s = defState(); s.els = [T('YAZINIZ', { h: 30, depth: 5, light: { mode: 'front' } })]; return s; }]
];

/* ---------- dolgu boyama (hem 2B hem 3B aynı doku) ---------- */
const shade = (hex, k) => { const c = parseInt(hex.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k))); return `rgb(${f(c >> 16)},${f(c >> 8 & 255)},${f(c & 255)})`; };
export { shade };
export const needsTex = (f, mat, two) => f.mode === 'grad' || f.patt !== 'none' || !!(MATS[mat].wood || MATS[mat].carbon || MATS[mat].rust || (two && MATS[mat].s));
/** ctx 0..w × 0..h piksel; s = px/cm */
export function paintFill(ctx, w, h, s, f, mat, images, two) {
  const M = MATS[mat], g = (st, a) => { const r = a * Math.PI / 180, L = Math.abs(w * Math.cos(r)) + Math.abs(h * Math.sin(r)), dx = Math.cos(r) * L / 2, dy = Math.sin(r) * L / 2, q = ctx.createLinearGradient(w / 2 - dx, h / 2 - dy, w / 2 + dx, h / 2 + dy); st.forEach((c, i) => q.addColorStop(i / (st.length - 1), c)); return q; };
  let R = 7; const rnd = () => (R = R * 16807 % 2147483647) / 2147483647;
  if (M.s && two) { ctx.fillStyle = g(M.s, M.br ? 20 : 65); ctx.fillRect(0, 0, w, h); }
  else { ctx.fillStyle = f.mode === 'grad' ? g([f.color, f.color2], f.angle) : M.s ? M.c : f.color; ctx.fillRect(0, 0, w, h); }
  if (M.wood) { for (let i = 0; i < 90; i++) { const y = rnd() * h; ctx.strokeStyle = `rgba(${rnd() > .5 ? '40,20,5' : '255,225,180'},${.05 + rnd() * .13})`; ctx.lineWidth = .5 + rnd() * h / 90; ctx.beginPath(); ctx.moveTo(0, y); ctx.bezierCurveTo(w * .3, y + rnd() * h * .06, w * .6, y - rnd() * h * .06, w, y + rnd() * h * .03); ctx.stroke(); } }
  if (M.rust) for (let i = 0; i < 700; i++) { ctx.fillStyle = `rgba(${90 + rnd() * 120 | 0},${35 + rnd() * 50 | 0},${10 + rnd() * 20 | 0},${rnd() * .3})`; ctx.beginPath(); ctx.arc(rnd() * w, rnd() * h, rnd() * Math.max(w, h) * .03, 0, 7); ctx.fill(); }
  if (M.carbon) { const u = Math.max(3, s * .6); for (let y = 0; y < h; y += u) for (let x = 0; x < w; x += u) { ctx.fillStyle = ((x / u | 0) + (y / u | 0)) % 2 ? 'rgba(255,255,255,.13)' : 'rgba(0,0,0,.35)'; ctx.fillRect(x, y, u, u); } }
  const p = Math.max(3, f.psize * s); ctx.fillStyle = ctx.strokeStyle = f.pcolor;
  if (f.patt === 'serit') { ctx.save(); ctx.translate(w / 2, h / 2); ctx.rotate(-Math.PI / 4); const L = w + h; for (let x = -L; x < L; x += p) ctx.fillRect(x, -L, p / 2, 2 * L); ctx.restore(); }
  if (f.patt === 'nokta') for (let y = p / 2, r = 0; y < h + p; y += p * .7, r++) for (let x = r % 2 ? 0 : p / 2; x < w + p; x += p) { ctx.beginPath(); ctx.arc(x, y, p * .2, 0, 7); ctx.fill(); }
  if (f.patt === 'izgara') { const t = Math.max(1, p * .08); for (let x = 0; x < w; x += p) ctx.fillRect(x, 0, t, h); for (let y = 0; y < h; y += p) ctx.fillRect(0, y, w, t); }
  if (f.patt === 'zikzak') { ctx.lineWidth = p * .22; for (let y = -p; y < h + p; y += p) { ctx.beginPath(); for (let x = 0, i = 0; x < w + p; x += p / 2, i++) ctx[i ? 'lineTo' : 'moveTo'](x, y + (i % 2 ? p / 2 : 0)); ctx.stroke(); } }
  if (f.patt === 'image' && images[f.asset]) { const im = images[f.asset], k = Math.max(w / im.width, h / im.height); ctx.drawImage(im, (w - im.width * k) / 2, (h - im.height * k) / 2, im.width * k, im.height * k); }
}
const tcache = new Map();
export function fillCanvas(f, mat, w, h, images, two) {
  const key = JSON.stringify([f, mat, w.toFixed(1), h.toFixed(1), !!two, !!images[f.asset]]); let c = tcache.get(key); if (c) return c;
  const s = Math.min((two ? 700 : 1600) / Math.max(w, h), 24); c = document.createElement('canvas'); c.width = Math.max(4, w * s | 0); c.height = Math.max(4, h * s | 0);
  paintFill(c.getContext('2d'), c.width, c.height, s, f, mat, images, two);
  if (tcache.size > 60) tcache.clear(); tcache.set(key, c); return c;
}
export function sanitize(d) {
  const s = defState(); if (!d || typeof d !== 'object' || !Array.isArray(d.els)) throw new Error('Geçersiz tasarım dosyası');
  const pick = (t, src) => { for (const k in t) if (src && k in src) { const v = src[k]; if (t[k] && typeof t[k] === 'object') pick(t[k], v); else if (t[k] === null || v === null || typeof v === typeof t[k]) t[k] = typeof v === 'string' ? v.slice(0, 2000) : typeof v === 'number' && !isFinite(v) ? t[k] : v; } return t; };
  pick(s, { ...d, els: [] }); s.els = d.els.slice(0, 80).filter(e => ['text', 'shape', 'icon', 'qr', 'image', 'svg'].includes(e.type)).map(e => { const o = pick(mkEl(e.type), e); o.id = uid(); return o; });
  // Renk ve seçenek alanları işaretlemeye yazıldığı için beyaz listeden geçer.
  const hex = (o) => { for (const k in o) { const v = o[k]; if (v && typeof v === 'object') hex(v); else if (/^(color2?|pcolor|side|wallC|railC|legC|spotC|spotBody)$/.test(k) && typeof v === 'string' && !/^#[0-9a-f]{6}$/i.test(v)) o[k] = '#888888'; } }; hex(s);
  const ok = (o, k, set, def) => { if (!(o[k] in set)) o[k] = def; };
  ok(s.panel, 'mat', MATS, 'saten'); ok(s.panel.border, 'mat', MATS, 'saten'); ok(s.panel.fill, 'patt', PATT, 'none'); ok(s.panel, 'vidaC', MATS, 'krom'); ok(s.scene, 'wall', WALLS, 'siva'); ok(s.scene, 'mount', MOUNT, 'duvar'); ok(s, 'kind', KINDS, 'kompozit');
  for (const e of s.els) { ok(e, 'mat', MATS, 'saten'); ok(e.side, 'mat', MATS, 'saten'); ok(e.outline, 'mat', MATS, 'saten'); ok(e.fill, 'patt', PATT, 'none'); ok(e, 'uretim', URETIM, 'kutu'); ok(e.light, 'mode', LIGHT, 'none'); ok(e.light, 'anim', ANIM, 'sabit'); if (e.type === 'text') { const f = FONTS.find(q => q.id === e.font) || FONTS[0]; e.font = f.id; if (!f.w.includes(e.weight)) e.weight = f.w[0]; } }
  return s;
}
