// Ortak geometri çekirdeği. Birim: cm, y aşağı. Kontur = komut dizisi [['M',x,y],['L',x,y],['Q',..],['C',..],['Z']]
import opentype from 'opentype.js';
import ClipperLib from 'clipper-lib';
import qrcode from 'qrcode-generator';
import ICONS from './data/icons.json';

const S = 1000;
export const rad = d => d * Math.PI / 180;

/* ---------- yazı tipleri ---------- */
const fonts = {}, pend = {};
export let fontSource = async key => { throw new Error('font yok ' + key); };
export function setFontSource(f) { fontSource = f; }
export function fontReady(key) { return fonts[key]; }
export function loadFont(key) {
  if (fonts[key]) return Promise.resolve(fonts[key]);
  return pend[key] || (pend[key] = fontSource(key).then(b => (fonts[key] = opentype.parse(b)))
    .catch(e => { delete pend[key]; throw e; }));
}

/* ---------- komut yardımcıları ---------- */
const mapCmds = (cs, f) => cs.map(c => {
  const o = [c[0]];
  for (let i = 1; i < c.length; i += 2) { const p = f(c[i], c[i + 1]); o.push(p[0], p[1]); }
  return o;
});
function splitContours(cmds) {
  const out = []; let cur = null;
  for (const c of cmds) {
    if (c[0] === 'M') { if (cur && cur.length > 2) out.push(cur); cur = [c]; }
    else if (c[0] === 'Z') { if (cur && cur.length > 2) out.push(cur); cur = null; }
    else if (cur) cur.push(c);
  }
  if (cur && cur.length > 2) out.push(cur);
  return out;
}
export function flatten(contour, tol) {
  const pts = []; let x = 0, y = 0;
  const seg = (len) => Math.max(3, Math.min(16, Math.ceil(len / tol)));
  for (const c of contour) {
    if (c[0] === 'M' || c[0] === 'L') { x = c[1]; y = c[2]; pts.push([x, y]); }
    else if (c[0] === 'Q') {
      const n = seg(Math.hypot(c[1] - x, c[2] - y) + Math.hypot(c[3] - c[1], c[4] - c[2]));
      for (let i = 1; i <= n; i++) { const t = i / n, u = 1 - t; pts.push([u * u * x + 2 * u * t * c[1] + t * t * c[3], u * u * y + 2 * u * t * c[2] + t * t * c[4]]); }
      x = c[3]; y = c[4];
    } else if (c[0] === 'C') {
      const n = seg(Math.hypot(c[1] - x, c[2] - y) + Math.hypot(c[3] - c[1], c[4] - c[2]) + Math.hypot(c[5] - c[3], c[6] - c[4]));
      for (let i = 1; i <= n; i++) {
        const t = i / n, u = 1 - t, a = u * u * u, b = 3 * u * u * t, d = 3 * u * t * t, e = t * t * t;
        pts.push([a * x + b * c[1] + d * c[3] + e * c[5], a * y + b * c[2] + d * c[4] + e * c[6]]);
      }
      x = c[5]; y = c[6];
    }
  }
  const out = [];
  for (const p of pts) { const q = out[out.length - 1]; if (!q || Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-3) out.push(p); }
  if (out.length > 1) { const a = out[0], b = out[out.length - 1]; if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-3) out.pop(); }
  return out;
}
export const polyD = polys => polys.map(p => 'M' + p.map(q => q[0].toFixed(3) + ' ' + q[1].toFixed(3)).join('L') + 'Z').join('');
export const cmdsD = cs => cs.map(c => c.map(k => k[0] + k.slice(1).map(v => +v.toFixed(4)).join(' ')).join('') + 'Z').join('');
export function bbox(polys) {
  let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
  for (const p of polys) for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
  return a === Infinity ? { x: 0, y: 0, w: 0, h: 0 } : { x: a, y: b, w: c - a, h: d - b };
}
const area = p => { let s = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) s += p[j][0] * p[i][1] - p[i][0] * p[j][1]; return s / 2; };
function inside(pt, p) {
  let r = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const a = p[i], b = p[j];
    if ((a[1] > pt[1]) !== (b[1] > pt[1]) && pt[0] < (b[0] - a[0]) * (pt[1] - a[1]) / (b[1] - a[1]) + a[0]) r = !r;
  }
  return r;
}
/** İç içe geçme derinliğine göre {outer, holes} parçaları */
export function nest(polys) {
  const P = polys.filter(p => p.length > 2 && Math.abs(area(p)) > 1e-4).map(p => ({ p, a: Math.abs(area(p)), d: 0, par: null }));
  P.sort((a, b) => b.a - a.a);
  P.forEach((o, i) => { for (let j = i - 1; j >= 0; j--) if (inside(o.p[0], P[j].p)) { o.par = P[j]; o.d = P[j].d + 1; break; } });
  const out = [];
  for (const o of P) if (o.d % 2 === 0) out.push(o.res = { outer: o.p, holes: [] });
  for (const o of P) if (o.d % 2 === 1) o.par.res.holes.push(o.p);
  return out.sort((a, b) => Math.min(...a.outer.map(q => q[0])) - Math.min(...b.outer.map(q => q[0])));
}
export const totalArea = polys => nest(polys).reduce((s, r) => s + Math.abs(area(r.outer)) - r.holes.reduce((h, p) => h + Math.abs(area(p)), 0), 0);
export const perimeter = polys => polys.reduce((s, p) => s + p.reduce((t, q, i) => { const n = p[(i + 1) % p.length]; return t + Math.hypot(n[0] - q[0], n[1] - q[1]); }, 0), 0);

const toC = polys => polys.map(p => p.map(q => ({ X: Math.round(q[0] * S), Y: Math.round(q[1] * S) })));
const fromC = ps => ps.map(p => p.map(q => [q.X / S, q.Y / S]));
export function union(polys, evenOdd) {
  const c = new ClipperLib.Clipper(), out = new ClipperLib.Paths(), ft = evenOdd ? ClipperLib.PolyFillType.pftEvenOdd : ClipperLib.PolyFillType.pftNonZero;
  c.AddPaths(toC(polys), ClipperLib.PolyType.ptSubject, true);
  c.Execute(ClipperLib.ClipType.ctUnion, out, ft, ft);
  return fromC(out);
}
/** polys: even-odd geçerli konturlar */
export function offset(polys, d, sharp) {
  if (!d) return polys;
  const src = new ClipperLib.Clipper(), cl = new ClipperLib.Paths();
  src.AddPaths(toC(polys), ClipperLib.PolyType.ptSubject, true);
  src.Execute(ClipperLib.ClipType.ctUnion, cl, ClipperLib.PolyFillType.pftEvenOdd, ClipperLib.PolyFillType.pftEvenOdd);
  const co = new ClipperLib.ClipperOffset(3, Math.max(5, Math.abs(d) * S * 0.01)), out = new ClipperLib.Paths();
  co.AddPaths(cl, sharp ? ClipperLib.JoinType.jtMiter : ClipperLib.JoinType.jtRound, ClipperLib.EndType.etClosedPolygon);
  co.Execute(out, d * S);
  return fromC(out);
}

/* ---------- hazır şekiller ---------- */
const K = 0.5522847;
const ell = (rx, ry) => [['M', -rx, 0], ['C', -rx, -ry * K, -rx * K, -ry, 0, -ry], ['C', rx * K, -ry, rx, -ry * K, rx, 0], ['C', rx, ry * K, rx * K, ry, 0, ry], ['C', -rx * K, ry, -rx, ry * K, -rx, 0]];
const poly = pts => pts.map((p, i) => [i ? 'L' : 'M', p[0], p[1]]);
export function rrect(w, h, r) {
  const x = w / 2, y = h / 2; r = Math.min(r || 0, x, y);
  if (r < 0.01) return poly([[-x, -y], [x, -y], [x, y], [-x, y]]);
  const k = r * (1 - K);
  return [['M', -x + r, -y], ['L', x - r, -y], ['C', x - k, -y, x, -y + k, x, -y + r], ['L', x, y - r], ['C', x, y - k, x - k, y, x - r, y], ['L', -x + r, y], ['C', -x + k, y, -x, y - k, -x, y - r], ['L', -x, -y + r], ['C', -x, -y + k, -x + k, -y, -x + r, -y]];
}
export const SHAPES = {
  rect: 'Dikdörtgen', round: 'Yuvarlak köşeli', capsule: 'Kapsül', ellipse: 'Daire / oval', ring: 'Halka', frame: 'Çerçeve', line: 'Çizgi / şerit',
  triangle: 'Üçgen', diamond: 'Baklava', hex: 'Altıgen', oct: 'Sekizgen', star: 'Yıldız', burst: 'Patlangaç', heart: 'Kalp', arrow: 'Yön oku', chevron: 'Şerit ok',
  bubble: 'Konuşma balonu', cross: 'Artı', arch: 'Kemer', shield: 'Kalkan', cut: 'Kesik köşe', ribbon: 'Kurdele', half: 'Yarım daire'
};
export function shapeContours(kind, w, h, r = 0, t = 3) {
  const x = w / 2, y = h / 2, pg = (n, a0 = -90, k = 1) => Array.from({ length: n }, (_, i) => { const a = rad(a0 + i * 360 / n), q = i % 2 ? k : 1; return [x * q * Math.cos(a), y * q * Math.sin(a)]; });
  switch (kind) {
    case 'round': return [rrect(w, h, r || Math.min(w, h) * .15)];
    case 'capsule': return [rrect(w, h, Math.min(x, y))];
    case 'ellipse': return [ell(x, y)];
    case 'ring': return [ell(x, y), ell(Math.max(.2, x - t), Math.max(.2, y - t))];
    case 'frame': return [rrect(w, h, r), rrect(Math.max(.2, w - 2 * t), Math.max(.2, h - 2 * t), Math.max(0, r - t))];
    case 'line': return [rrect(w, h, 0)];
    case 'triangle': return [poly([[0, -y], [x, y], [-x, y]])];
    case 'diamond': return [poly([[0, -y], [x, 0], [0, y], [-x, 0]])];
    case 'hex': { const k = Math.min(x, y * .58); return [poly([[-x + k, -y], [x - k, -y], [x, 0], [x - k, y], [-x + k, y], [-x, 0]])]; }
    case 'oct': case 'cut': { const k = kind === 'cut' ? (r || Math.min(x, y) * .3) : Math.min(x, y) * .586; return [poly([[-x + k, -y], [x - k, -y], [x, -y + k], [x, y - k], [x - k, y], [-x + k, y], [-x, y - k], [-x, -y + k]])]; }
    case 'star': return [poly(pg(10, -90, .42))];
    case 'burst': return [poly(pg(32, -90, .82))];
    case 'heart': return [[['M', 0, y], ['C', -x * .35, y * .55, -x, y * .2, -x, -y * .4], ['C', -x, -y * .85, -x * .68, -y, -x * .5, -y], ['C', -x * .25, -y, -x * .08, -y * .82, 0, -y * .55], ['C', x * .08, -y * .82, x * .25, -y, x * .5, -y], ['C', x * .68, -y, x, -y * .85, x, -y * .4], ['C', x, y * .2, x * .35, y * .55, 0, y]]];
    case 'arrow': { const k = Math.min(w * .5, h * .9); return [poly([[-x, -y * .45], [x - k, -y * .45], [x - k, -y], [x, 0], [x - k, y], [x - k, y * .45], [-x, y * .45]])]; }
    case 'chevron': { const k = Math.min(w * .3, y); return [poly([[-x, -y], [x - k, -y], [x, 0], [x - k, y], [-x, y]])]; }
    case 'bubble': { const q = rrect(w, h * .8, Math.min(w, h) * .14).map(c => c.map((v, i) => i && i % 2 === 0 ? v - h * .1 : v)); const i = 5; q.splice(i, 0, ['L', -x * .15, y - h * .2], ['L', -x * .5, y], ['L', -x * .45, y - h * .2]); return [q]; }
    case 'cross': { const k = .34; return [poly([[-x * k, -y], [x * k, -y], [x * k, -y * k], [x, -y * k], [x, y * k], [x * k, y * k], [x * k, y], [-x * k, y], [-x * k, y * k], [-x, y * k], [-x, -y * k], [-x * k, -y * k]])]; }
    case 'arch': { const a = Math.min(x, h * .8); return [[['M', -x, y], ['L', -x, -y + a], ['C', -x, -y + a * (1 - K), -x * K, -y, 0, -y], ['C', x * K, -y, x, -y + a * (1 - K), x, -y + a], ['L', x, y]]]; }
    case 'half': return [[['M', -x, y], ['C', -x, y - h * K, -x * K, -y, 0, -y], ['C', x * K, -y, x, y - h * K, x, y]]];
    case 'shield': return [[['M', -x, -y], ['L', x, -y], ['L', x, 0], ['C', x, y * .55, x * .45, y * .85, 0, y], ['C', -x * .45, y * .85, -x, y * .55, -x, 0]]];
    case 'ribbon': { const k = Math.min(w * .12, y); return [poly([[-x, -y], [x, -y], [x - k, 0], [x, y], [-x, y], [-x + k, 0]])]; }
    default: return [rrect(w, h, 0)];
  }
}

/* ---------- öğe geometrisi ---------- */
const upTR = s => s.toLocaleUpperCase('tr-TR'), lowTR = s => s.toLocaleLowerCase('tr-TR');
export function applyCase(s, c) {
  return c === 'up' ? upTR(s) : c === 'low' ? lowTR(s) : c === 'title' ? lowTR(s).replace(/(^|[\s\-–(/&])(\S)/g, (m, a, b) => a + upTR(b)) : s;
}
function textContours(el, font) {
  const H = font.charToGlyph('H').getMetrics(), cap = H.yMax || font.unitsPerEm * .7, k = el.h / cap, fs = k * font.unitsPerEm;
  const lines = applyCase(el.text || ' ', el.kase).split('\n'), lh = el.h * (el.lineGap ?? 1.6), sk = Math.tan(rad(el.skew || 0)), sx = (el.sx ?? 100) / 100;
  const L = lines.map((ln, li) => {
    const gs = []; let x = 0, prev = null;
    for (const ch of ln) {
      const g = font.charToGlyph(ch);
      if (prev && el.kern !== false) { let kv = 0; try { kv = font.getKerningValue(prev, g) || 0; } catch (e) { /* yok */ } x += kv * k * sx; }
      const adv = (g.advanceWidth || 0) * k * sx;
      gs.push({ g, x, adv }); x += adv + (el.track || 0) + (ch === ' ' ? (el.wordGap || 0) : 0); prev = g;
    }
    return { gs, w: Math.max(0, x - (el.track || 0)), y: li * lh };
  });
  const W = Math.max(...L.map(l => l.w), .01), out = [], th = (el.curve || 0) / 100 * Math.PI, R = th ? W / th : 0;
  for (const l of L) {
    const ox = el.align === 'left' ? -W / 2 : el.align === 'right' ? W / 2 - l.w : -l.w / 2;
    for (const { g, x, adv } of l.gs) {
      const cmds = g.getPath(0, 0, fs).commands.map(c => c.type === 'Z' ? ['Z'] : c.type === 'Q' ? ['Q', c.x1, c.y1, c.x, c.y] : c.type === 'C' ? ['C', c.x1, c.y1, c.x2, c.y2, c.x, c.y] : [c.type, c.x, c.y]);
      const cx = ox + x + adv / 2, a = R ? cx / R : 0, ca = Math.cos(a), sa = Math.sin(a);
      for (const c of splitContours(cmds)) out.push(mapCmds(c, (px, py) => {
        const X = px * sx - py * sk - (R ? adv / 2 : 0), Y = py + l.y;
        if (!R) return [ox + x + X, Y];
        const yy = Y - R; return [X * ca - yy * sa, X * sa + yy * ca + R];
      }));
    }
  }
  return out;
}
const center = groups => {
  const b = bbox(groups.flatMap(g => g.c.map(k => flatten(k, 5)))), cx = b.x + b.w / 2, cy = b.y + b.h / 2;
  return groups.map(g => ({ ...g, c: g.c.map(k => mapCmds(k, (x, y) => [x - cx, y - cy])) }));
};
const cache = new Map();
const gkey = el => el.type === 'text' ? JSON.stringify([el.text, el.font, el.weight, el.h, el.kase, el.lineGap, el.skew, el.sx, el.track, el.wordGap, el.curve, el.align, el.weld, el.bold, el.kern, el.flip])
  : JSON.stringify([el.type, el.shape, el.icon, el.asset, el.w, el.h, el.r, el.t, el.bold, el.data, el.flip, el.skew]);
/** {groups:[{color?, c:[cmds], polys, exact}], polys, box} — merkez (0,0) */
export function elGeom(el, assets) {
  const key = gkey(el); let r = cache.get(key); if (r) return r;
  let groups;
  if (el.type === 'text') { const f = fonts[el.font + '-' + el.weight]; if (!f) return null; groups = [{ c: textContours(el, f) }]; }
  else if (el.type === 'shape') groups = [{ c: shapeContours(el.shape, el.w, el.h, el.r, el.t) }];
  else if (el.type === 'icon') {
    const ic = ICONS.find(i => i.id === el.icon) || ICONS[0]; groups = center([{ c: splitContours(ic.c) }]);
    const b = bbox(groups[0].c.map(k => flatten(k, .5))), sx = el.w / b.w, sy = el.h / b.h; groups = [{ c: groups[0].c.map(k => mapCmds(k, (x, y) => [x * sx, y * sy])) }];
  } else if (el.type === 'qr') {
    const q = qrcode(0, 'M'); q.addData(unescape(encodeURIComponent(el.data || ' '))); q.make(); const n = q.getModuleCount(), u = el.h / n, c = [];
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) { let e = x; while (e < n && q.isDark(y, e)) e++; c.push(poly([[x * u, y * u], [e * u, y * u], [e * u, (y + 1) * u], [x * u, (y + 1) * u]])); x = e; }
    groups = center([{ c }]);
  } else if (el.type === 'svg') {
    const a = assets[el.asset]; if (!a) return null; const sx = el.w / a.w, sy = el.h / a.h;
    groups = a.groups.map(g => ({ color: g.color, c: g.polys.map(p => poly(p.map(q => [(q[0] - a.w / 2) * sx, (q[1] - a.h / 2) * sy]))) }));
  } else groups = [{ c: [rrect(el.w, el.h, el.r || 0)] }];
  if (el.flip && el.type !== 'image') groups = groups.map(g => ({ ...g, c: g.c.map(k => mapCmds(k, (x, y) => [-x, y])) }));
  const size = el.type === 'text' ? el.h : Math.min(el.w || el.h, el.h), tol = Math.max(.05, size * .035);
  const weld = el.weld || el.type === 'qr';
  groups = groups.map(g => {
    let p = g.c.map(k => flatten(k, tol)).filter(q => q.length > 2);
    if (weld) p = union(p);
    if (el.bold) p = offset(p, el.bold);
    return { ...g, polys: p, exact: !weld && !el.bold };
  });
  groups = groups.filter(g => g.polys.length);
  let polys = groups.flatMap(g => g.polys), b = bbox(polys);
  if (el.type === 'text') {
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    groups = groups.map(g => ({ ...g, c: g.c.map(k => mapCmds(k, (x, y) => [x - cx, y - cy])), polys: g.polys.map(p => p.map(q => [q[0] - cx, q[1] - cy])) }));
    polys = groups.flatMap(g => g.polys); b = bbox(polys);
  }
  r = { key, groups, polys, box: b, d: groups.map(g => g.exact ? cmdsD(g.c) : polyD(g.polys)) };
  if (cache.size > 300) cache.clear();
  cache.set(key, r); return r;
}
const ocache = new Map();
/** Öğe siluetinin d cm dışa ötelenmişi */
export function elOffset(g, d) {
  const k = g.key + '|' + d; let r = ocache.get(k); if (r) return r;
  const base = g.groups.length > 1 ? union(g.groups.flatMap(q => nest(q.polys).flatMap(n => [ccw(n.outer, 1), ...n.holes.map(h => ccw(h, -1))]))) : g.polys;
  r = offset(base, d); if (ocache.size > 200) ocache.clear(); ocache.set(k, r); return r;
}
const ccw = (p, s) => Math.sign(area(p)) === s ? p : p.slice().reverse();
export function place(polys, el) {
  const a = rad(el.rot || 0), c = Math.cos(a), s = Math.sin(a);
  return polys.map(p => p.map(q => [q[0] * c - q[1] * s + el.x, q[0] * s + q[1] * c + el.y]));
}
export function placeCmds(cs, el) {
  const a = rad(el.rot || 0), c = Math.cos(a), s = Math.sin(a);
  return cs.map(k => mapCmds(k, (x, y) => [x * c - y * s + el.x, x * s + y * c + el.y]));
}
export function elBounds(el, assets) { const g = elGeom(el, assets); return g ? bbox(place(g.polys, el)) : null; }
export function contentBounds(st, assets) {
  const bs = st.els.filter(e => !e.hidden).map(e => elBounds(e, assets)).filter(Boolean);
  if (!bs.length) return null;
  const x = Math.min(...bs.map(b => b.x)), y = Math.min(...bs.map(b => b.y));
  return { x, y, w: Math.max(...bs.map(b => b.x + b.w)) - x, h: Math.max(...bs.map(b => b.y + b.h)) - y };
}
export function panelGeom(st, assets) {
  const p = st.panel; if (!p.on) return null;
  let c, polys;
  if (p.shape === 'contour') {
    const all = st.els.filter(e => !e.hidden).flatMap(e => { const g = elGeom(e, assets); return g ? place(elOffset(g, p.margin), e).map(q => q) : []; });
    if (all.length) { polys = nest(union(nest(all).map(n => ccw(n.outer, 1)))).map(n => n.outer); }
  }
  if (!polys) { c = shapeContours(p.shape === 'contour' ? 'rect' : p.shape, p.w, p.h, p.radius); polys = c.map(k => flatten(k, Math.max(.3, Math.min(p.w, p.h) * .03))); }
  return { polys, box: bbox(polys), d: c ? cmdsD(c) : polyD(polys), c };
}
export function signBounds(st, assets) {
  const p = panelGeom(st, assets), c = contentBounds(st, assets), a = p ? p.box : null;
  if (!a && !c) return { x: -50, y: -20, w: 100, h: 40 };
  if (!a) return c; if (!c) return a;
  const x = Math.min(a.x, c.x), y = Math.min(a.y, c.y);
  return { x, y, w: Math.max(a.x + a.w, c.x + c.w) - x, h: Math.max(a.y + a.h, c.y + c.h) - y };
}
export { ICONS };
