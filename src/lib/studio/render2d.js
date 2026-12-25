import { elGeom, elOffset, panelGeom, bbox, nest, place, placeCmds, polyD, cmdsD, offset, contentBounds, signBounds, shapeContours, flatten } from './geom.js';
import { MATS, needsTex, fillCanvas, shade, URETIM } from './model.js';
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const n = v => +v.toFixed(3);

function paint(defs, id, f, mat, b, images) {
  if (!needsTex(f, mat, true)) return f.color;
  const c = fillCanvas(f, mat, Math.max(b.w, .5), Math.max(b.h, .5), images, true);
  c._u = c._u || c.toDataURL('image/jpeg', .9);
  defs.push(`<pattern id="${id}" patternUnits="userSpaceOnUse" x="${n(b.x)}" y="${n(b.y)}" width="${n(b.w)}" height="${n(b.h)}"><image href="${c._u}" x="0" y="0" width="${n(b.w)}" height="${n(b.h)}" preserveAspectRatio="none"/></pattern>`);
  return `url(#${id})`;
}
export function bulbPoints(g, L) {
  const inset = offset(g.polys, -L.bulbSize * .75), src = inset.length ? inset : g.polys, out = [];
  for (const p of src) {
    let len = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; len += Math.hypot(b[0] - a[0], b[1] - a[1]); }
    const k = Math.max(1, Math.round(len / L.bulbGap)), st = len / k; let acc = 0, next = 0;
    for (let i = 0; i < p.length && out.length < 1500; i++) { const a = p[i], b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); while (next < acc + l - 1e-6 && out.length < 1500) { const t = (next - acc) / l; out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); next += st; } acc += l; }
  }
  return out;
}
/** Tabelanın 2B çizimi; defs dizisine tanımları ekler */
export function drawSign(st, assets, images, o = {}) {
  const defs = [], out = [], P = panelGeom(st, assets), night = o.night, pre = o.pre || 'a';
  if (P) {
    const p = st.panel, b = P.box, fl = paint(defs, pre + 'pf', p.fill, p.mat, b, images);
    if (p.light.edge) { defs.push(`<filter id="${pre}pg" x="-40%" y="-80%" width="180%" height="260%"><feGaussianBlur stdDeviation="${n(4 + p.light.power / 12)}"/></filter>`); out.push(`<path d="${P.d}" fill="${p.light.color}" opacity="${night ? .95 : .5}" filter="url(#${pre}pg)"/>`); }
    if (!o.flat) out.push(`<path d="${P.d}" transform="translate(${n(p.d * .12)} ${n(p.d * .12)})" fill="${p.sideSame ? shade(p.fill.color, -.35) : p.side}" fill-rule="evenodd"/>`);
    out.push(`<path d="${P.d}" fill="${fl}" fill-rule="evenodd" opacity="${p.opacity / 100}"/>`);
    if (night && !p.light.inner) out.push(`<path d="${P.d}" fill="#04080F" fill-rule="evenodd" opacity=".45"/>`);
    if (p.derz > 1) for (let i = 1; i < p.derz; i++) { const x = b.x + b.w * i / p.derz; out.push(`<path d="M${n(x)} ${n(b.y)}V${n(b.y + b.h)}" stroke="#000" stroke-opacity=".35" stroke-width=".4"/>`); }
    if (p.border.on) { const inn = offset(P.polys, -p.border.w, true); out.push(`<path d="${P.d}${polyD(inn)}" fill="${paint(defs, pre + 'pb', { ...p.fill, mode: 'solid', patt: 'none', color: p.border.color }, p.border.mat, b, images)}" fill-rule="evenodd"/>`); }
    if (p.vida !== 'yok') for (const [x, y] of screws(P.box)) out.push(`<circle cx="${n(x)}" cy="${n(y)}" r="${p.vida === 'distans' ? 1 : .5}" fill="${MATS[p.vidaC].c}" stroke="#0004" stroke-width=".12"/>`);
  }
  st.els.forEach((e, i) => {
    if (e.hidden) return; const g = elGeom(e, assets); if (!g) return;
    const id = pre + i, L = e.light, lit = L.mode !== 'none', S = [], tr = `translate(${n(e.x)} ${n(e.y)}) rotate(${n(e.rot)})`;
    const neon = e.uretim === 'neon' || e.uretim === 'neonk', face = L.mode === 'front' || L.mode === 'both' || (neon && lit), all = g.d.join('');
    if (e.shadow.on) { const s = e.shadow; if (s.blur) defs.push(`<filter id="${id}s" x="-50%" y="-80%" width="200%" height="260%"><feGaussianBlur stdDeviation="${n(s.blur / 2)}"/></filter>`); const a = -(e.rot * Math.PI / 180); S.push(`<path d="${e.type === 'image' ? '' : all}" transform="translate(${n(s.dx * Math.cos(a) - s.dy * Math.sin(a))} ${n(s.dx * Math.sin(a) + s.dy * Math.cos(a))})" fill="${s.color}" fill-rule="evenodd" opacity="${s.op / 100}" ${s.blur ? `filter="url(#${id}s)"` : ''}/>`); }
    if (lit && (L.mode !== 'bulb')) { const big = L.mode === 'back' || L.mode === 'both' || neon, sd = (big ? 2.2 : 1) * (1 + L.power / 45) * Math.max(.5, Math.min(2.2, Math.min(g.box.h, 40) / 16)); defs.push(`<filter id="${id}g" x="-60%" y="-120%" width="220%" height="340%"><feGaussianBlur stdDeviation="${n(sd)}"/></filter>`); S.push(`<path d="${all}" fill="${L.color}" fill-rule="evenodd" filter="url(#${id}g)" opacity="${n((night ? 1 : .45) * (.4 + L.power / 170))}"/>`); }
    if (e.outline.on && e.type !== 'image') S.push(`<path d="${polyD(elOffset(g, e.outline.w))}" fill="${paint(defs, id + 'o', { ...e.fill, mode: 'solid', patt: 'none', color: e.outline.color }, e.outline.mat, g.box, images)}" fill-rule="evenodd"/>`);
    if (e.type === 'image') {
      const a = images[e.asset]; if (e.plate) S.push(`<path d="${all}" fill="${e.fill.color}"/>`);
      if (a) { defs.push(`<clipPath id="${id}c"><path d="${all}"/></clipPath>`); S.push(`<image href="${esc(a.src)}" x="${n(-e.w / 2)}" y="${n(-e.h / 2)}" width="${n(e.w)}" height="${n(e.h)}" preserveAspectRatio="none" clip-path="url(#${id}c)" ${e.flip ? 'transform="scale(-1 1)"' : ''}/>`); }
      else S.push(`<path d="${all}" fill="#C9CDD1"/>`);
    } else {
      if (e.depth > 1 && !neon && !o.flat) S.push(`<path d="${all}" transform="translate(${n(Math.min(e.depth, 20) * .09)} ${n(Math.min(e.depth, 20) * .09)})" fill="${e.side.same ? shade(e.fill.color, -.3) : shade(e.side.color, -.18)}" fill-rule="evenodd"/>`);
      const fp = paint(defs, id + 'f', e.fill, e.mat, g.box, images), dark = night && !face ? .55 : 1;
      if (e.uretim === 'neonk') { S.push(`<path d="${all}" fill="none" stroke="${e.fill.color}" stroke-width="${e.depth}" stroke-linejoin="round"/>`); if (lit) S.push(`<path d="${all}" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="${n(e.depth * .4)}" stroke-linejoin="round"/>`); }
      else g.groups.forEach((q, k) => { S.push(`<path d="${g.d[k]}" fill="${e.type === 'svg' && e.own ? q.color : fp}" fill-rule="evenodd"/>`); if (neon && lit) S.push(`<path d="${g.d[k]}" fill="#fff" opacity=".45" fill-rule="evenodd"/>`); if (dark < 1) S.push(`<path d="${g.d[k]}" fill="#04080F" opacity=".45" fill-rule="evenodd"/>`); });
      if (L.mode === 'side') S.push(`<path d="${all}" fill="none" stroke="${L.color}" stroke-width=".7"/>`);
      if (L.mode === 'bulb') { const r = L.bulbSize / 2; S.push(`<g fill="#FFF7E6" stroke="${L.color}" stroke-width="${n(r * .5)}">${bulbPoints(g, L).map(p => `<circle cx="${n(p[0])}" cy="${n(p[1])}" r="${n(r)}"/>`).join('')}</g>`); }
    }
    out.push(`<g data-id="${e.id}" transform="${tr}" opacity="${e.opacity / 100}" style="cursor:${e.locked ? 'default' : 'move'}">${S.join('')}<rect x="${n(g.box.x)}" y="${n(g.box.y)}" width="${n(g.box.w)}" height="${n(g.box.h)}" fill="transparent"/></g>`);
  });
  return { defs, body: out.join(''), P };
}
export function screws(b) { const m = Math.min(b.w, b.h) * .09 + .8, r = [[b.x + m, b.y + m], [b.x + b.w - m, b.y + m], [b.x + m, b.y + b.h - m], [b.x + b.w - m, b.y + b.h - m]]; if (b.w > 150) r.push([b.x + b.w / 2, b.y + m], [b.x + b.w / 2, b.y + b.h - m]); return r; }

/** Üretim çizimi: 1:1 ölçek, mm. Her katman ayrı grup. */
export function productionSVG(st, assets) {
  const b = signBounds(st, assets), m = 5, X = b.x - m, Y = b.y - m, W = b.w + 2 * m, H = b.h + 2 * m, P = panelGeom(st, assets), o = [];
  const G = (id, d, c) => o.push(`<g id="${id}"><path d="${d}" fill="none" stroke="${c}" stroke-width="0.05" fill-rule="evenodd"/></g>`);
  if (P) { G('ZEMIN_KESIM', P.d, '#000000'); if (st.panel.border.on) G('ZEMIN_CERCEVE', polyD(offset(P.polys, -st.panel.border.w, true)), '#777777'); if (st.panel.vida !== 'yok') G('ZEMIN_VIDA', screws(P.box).map(([x, y]) => cmdsD(shapeContours('ellipse', .6, .6).map(k => k.map(c => c.map((v, i) => i ? v + (i % 2 ? x : y) : v))))).join(''), '#00AA00'); }
  st.els.forEach((e, i) => {
    if (e.hidden) return; const g = elGeom(e, assets); if (!g) return; const id = String(i + 1).padStart(2, '0') + '_' + e.type.toUpperCase();
    if (e.outline.on) G(id + '_KONTUR', polyD(place(elOffset(g, e.outline.w), e)), '#0000FF');
    G(id + '_' + e.uretim.toUpperCase(), g.groups.map(q => q.exact ? cmdsD(placeCmds(q.c, e)) : polyD(place(q.polys, e))).join(''), '#FF0000');
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="${(W * 10).toFixed(2)}mm" height="${(H * 10).toFixed(2)}mm" viewBox="${n(X)} ${n(Y)} ${n(W)} ${n(H)}">\n<title>${esc(st.name || 'Tabela')} - olcek 1:1</title>\n${o.join('\n')}\n</svg>`;
}
