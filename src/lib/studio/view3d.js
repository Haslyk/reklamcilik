import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';

const V = THREE, C = (h) => new V.Color(h);
const rnd = (s) => () => (s = s * 16807 % 2147483647) / 2147483647;

/* ---------- duvar dokuları ---------- */
function wallTex(kind, color, shade) {
  const S = 1024, c = document.createElement('canvas'), b = document.createElement('canvas'); c.width = c.height = b.width = b.height = S;
  const x = c.getContext('2d'), y = b.getContext('2d'), r = rnd(11); x.fillStyle = color; x.fillRect(0, 0, S, S); y.fillStyle = '#808080'; y.fillRect(0, 0, S, S);
  const speck = (n, a, m) => { for (let i = 0; i < n; i++) { const k = r() > .5, px = r() * S, py = r() * S, q = r() * m; x.fillStyle = k ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`; x.fillRect(px, py, q, q); y.fillStyle = k ? `rgba(255,255,255,${a * 4})` : `rgba(0,0,0,${a * 4})`; y.fillRect(px, py, q, q); } };
  let size = 300, bump = .6;
  if (kind === 'tugla') {
    size = 200; bump = 2.2; x.fillStyle = '#B9AFA2'; x.fillRect(0, 0, S, S); y.fillStyle = '#404040'; y.fillRect(0, 0, S, S); const rows = 28, bh = S / rows, cols = 10, bw = S / cols;
    for (let j = 0; j < rows; j++) for (let i = -1; i < cols; i++) { const q = i === -1 || i === cols - 1 ? 0 : (r() - .5) * .3, px = i * bw + (j % 2 ? bw / 2 : 0); x.fillStyle = shade(color, q); x.fillRect(px + 3, j * bh + 3, bw - 6, bh - 6); y.fillStyle = `rgb(${[0, 0, 0].map(() => 180 + q * 100 | 0)})`; y.fillRect(px + 3, j * bh + 3, bw - 6, bh - 6); }
    speck(9000, .06, 5);
  } else if (kind === 'ahsap') {
    size = 200; bump = 1.6; const nP = 12, w = S / nP;
    for (let i = 0; i < nP; i++) { x.fillStyle = shade(color, (r() - .5) * .28); x.fillRect(i * w, 0, w, S); for (let k = 0; k < 16; k++) { x.strokeStyle = `rgba(30,15,5,${r() * .16})`; x.lineWidth = 1 + r() * 2; const q = i * w + r() * w; x.beginPath(); x.moveTo(q, 0); x.bezierCurveTo(q + 8, S * .3, q - 8, S * .6, q, S); x.stroke(); } x.fillStyle = 'rgba(0,0,0,.6)'; x.fillRect(i * w, 0, 4, S); y.fillStyle = '#101010'; y.fillRect(i * w, 0, 5, S); }
  } else if (kind === 'kompozit') {
    size = 250; bump = 1.5; for (const q of [0, S / 2]) { x.fillStyle = 'rgba(0,0,0,.45)'; x.fillRect(q, 0, 5, S); x.fillRect(0, q, S, 5); y.fillStyle = '#000'; y.fillRect(q, 0, 6, S); y.fillRect(0, q, S, 6); }
  } else if (kind === 'tas') {
    size = 260; bump = 2.6; x.fillStyle = shade(color, -.45); x.fillRect(0, 0, S, S); y.fillStyle = '#202020'; y.fillRect(0, 0, S, S); const rows = 10, h = S / rows;
    for (let j = 0; j < rows; j++) { let p = 0; while (p < S) { let w = 90 + r() * 170; if (S - p - w < 70) w = S - p; const q = (r() - .5) * .35; x.fillStyle = shade(color, q); x.beginPath(); x.roundRect ? x.roundRect(p + 5, j * h + 5, w - 10, h - 10, 14) : x.rect(p + 5, j * h + 5, w - 10, h - 10); x.fill(); y.fillStyle = `rgb(${[0, 0, 0].map(() => 170 + q * 160 | 0)})`; y.fillRect(p + 7, j * h + 7, w - 14, h - 14); p += w; } }
    speck(16000, .06, 9);
  } else if (kind === 'mermer') {
    size = 300; bump = 0; for (let i = 0; i < 26; i++) { x.strokeStyle = `rgba(90,95,105,${.05 + r() * .18})`; x.lineWidth = .5 + r() * 4; x.beginPath(); let px = r() * S, py = 0; x.moveTo(px, py); while (py < S) { px += (r() - .35) * 90; py += 30 + r() * 60; x.lineTo(px, py); } x.stroke(); } x.strokeStyle = 'rgba(0,0,0,.14)'; x.strokeRect(0, 0, S, S);
  } else if (kind === 'beton') { bump = 1; speck(14000, .035, 10); x.fillStyle = 'rgba(0,0,0,.22)'; for (const q of [0, S / 2]) { x.fillRect(0, q, S, 3); x.fillRect(q, 0, 3, S); } for (const a of [90, 420, 600, 930]) for (const d of [90, 420, 600, 930]) { x.beginPath(); x.arc(a, d, 9, 0, 7); x.fill(); } }
  else speck(26000, .035, 7);
  const mk = (cv, srgb) => { const t = new V.CanvasTexture(cv); t.wrapS = t.wrapT = V.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = V.SRGBColorSpace; return t; };
  return { map: mk(c, true), bump: bump ? mk(b) : null, size, bs: bump };
}

export class View3D {
  constructor(canvas, G, M, R2) {
    this.G = G; this.M = M; this.R2 = R2; this.canvas = canvas;
    const r = this.r = new V.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: false, powerPreference: 'high-performance' });
    r.shadowMap.enabled = true; r.shadowMap.type = V.PCFShadowMap; r.toneMapping = V.NeutralToneMapping; r.outputColorSpace = V.SRGBColorSpace;
    this.scene = new V.Scene(); this.cam = new V.PerspectiveCamera(38, 1, 5, 12000);
    const pm = new V.PMREMGenerator(r); this.env = pm.fromScene(new RoomEnvironment(), .04).texture; this.scene.environment = this.env; pm.dispose();
    this.ctl = new OrbitControls(this.cam, canvas); Object.assign(this.ctl, { enableDamping: true, dampingFactor: .08, maxPolarAngle: Math.PI * .56, minDistance: 25 });
    this.ctl.addEventListener('change', () => this.dirty = 3);
    this.rt = new V.WebGLRenderTarget(4, 4, { type: V.HalfFloatType, samples: 4 }); this.comp = new EffectComposer(r, this.rt);
    this.comp.addPass(new RenderPass(this.scene, this.cam)); this.bloom = new UnrealBloomPass(new V.Vector2(256, 256), .4, .55, 1); this.comp.addPass(this.bloom); this.comp.addPass(new OutputPass());
    this.opt = { lights: true, dims: false, human: true, spin: false }; this.dirty = 3; this.t0 = performance.now();
  }
  size(w, h, pr) { this.r.setPixelRatio(pr || Math.min(devicePixelRatio, 2)); this.r.setSize(w, h, false); this.comp.setPixelRatio(this.r.getPixelRatio()); this.comp.setSize(w, h); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); this.dirty = 3; }
  tex(cv, b) { const t = new V.CanvasTexture(cv); t.colorSpace = V.SRGBColorSpace; t.anisotropy = 8; if (b) { t.repeat.set(1 / b.w, 1 / b.h); t.offset.set(-b.x / b.w, 1 + b.y / b.h); } return t; }
  /** malzeme: b = kutu (y aşağı), dokular konum UV'siyle eşlenir */
  mat(fill, mat, b, o = {}) {
    const m = this.M.MATS[mat], tx = b && this.M.needsTex(fill, mat, false);
    const p = new V.MeshPhysicalMaterial({ color: tx ? '#ffffff' : (m.s ? m.c : fill.color), metalness: m.m, roughness: m.r, clearcoat: m.cc ? .35 : 0, specularIntensity: m.m ? 1 : .45, clearcoatRoughness: .08, envMapIntensity: m.m ? 1.25 : .35, side: o.two ? V.DoubleSide : V.FrontSide });
    if (tx) p.map = this.tex(this.M.fillCanvas(fill, mat, b.w, b.h, this.images), b);
    if (m.br) p.anisotropy = .8;
    if (o.opacity < 100) { p.transparent = true; p.opacity = o.opacity / 100; }
    return p;
  }
  glow(m, color, power, anim, o = {}) { // ışıklı yüzey
    if (o.tint) { m.emissive = C(color); m.emissiveMap = m.map; if (!m.map) m.emissive.multiply(m.color); } else m.emissive = C(color);
    const base = o.base ?? 1; this.lit.push({ m, k: base * power / 70, anim: anim || 'sabit', hiz: o.hiz || 5, i: o.i || 0, n: o.n || 1, color: m.emissive.clone(), set: v => { m.emissiveIntensity = v; } }); return m;
  }
  shapes(polys) { return this.G.nest(polys).map(n => { const s = new V.Shape(n.outer.map(p => new V.Vector2(p[0], -p[1]))); s.holes = n.holes.map(h => new V.Path(h.map(p => new V.Vector2(p[0], -p[1])))); return s; }); }
  extrude(shape, depth, bevel = 0) {
    bevel = Math.min(bevel, depth * .45); const g = new V.ExtrudeGeometry(shape, { depth: Math.max(.01, depth - 2 * bevel), bevelEnabled: bevel > 0, bevelSize: bevel, bevelOffset: -bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 1 });
    if (bevel) g.translate(0, 0, bevel); const q = depth > .4 ? toCreasedNormals(g, .55) : g; if (!q.groups.length) g.groups.forEach(a => q.addGroup(a.start, a.count, a.materialIndex)); return q;
  }
  add(par, geo, mat, z = 0, cast = true) { const m = new V.Mesh(geo, mat); m.position.z = z; m.castShadow = cast; m.receiveShadow = true; par.add(m); return m; }
  /** siluetten bulanık düzlem (gölge/halo). clip: yerel koordinatta kırpma konturları */
  blurPlane(polys, box, blur, color, op, additive, clip, dx = 0, dy = 0) {
    const pad = blur * 2.4 + 1, w = box.w + 2 * pad, h = box.h + 2 * pad, s = Math.min(1024 / Math.max(w, h), 10), c = document.createElement('canvas'); c.width = Math.max(8, w * s | 0); c.height = Math.max(8, h * s | 0);
    const x = c.getContext('2d'), X = p => (p - box.x + pad) * s, Y = p => (p - box.y + pad) * s, trace = (ps, off) => { x.beginPath(); for (const p of ps) { p.forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](X(q[0]) + off, Y(q[1]))); x.closePath(); } };
    if (clip) { x.save(); x.beginPath(); for (const p of clip) { p.forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](X(q[0] + dx), Y(q[1] + dy))); x.closePath(); } x.clip('evenodd'); }
    const F = c.width * 2; x.fillStyle = '#fff'; x.shadowColor = color; x.shadowOffsetX = F; const pass = additive ? [1.9, .9, .35] : [1];
    for (const k of pass) { x.shadowBlur = blur * 2 * s * k; trace(polys, -F); x.globalAlpha = 1 / pass.length + (additive ? .15 : 0); x.fill('evenodd'); }
    if (clip) x.restore();
    const t = new V.CanvasTexture(c); t.colorSpace = V.SRGBColorSpace; const m = new V.MeshBasicMaterial({ map: t, transparent: true, opacity: op, depthWrite: false, blending: additive ? V.AdditiveBlending : V.NormalBlending, toneMapped: true, polygonOffset: true, polygonOffsetFactor: -2 });
    const me = new V.Mesh(new V.PlaneGeometry(w, h), m); me.position.set(box.x + box.w / 2, -(box.y + box.h / 2), 0); return me;
  }
  tube(polys, r, mat, par, z) { for (const p of polys) { if (p.length < 3) continue; const pts = p.map(q => new V.Vector3(q[0], -q[1], 0)); let L = 0; pts.forEach((a, i) => L += a.distanceTo(pts[(i + 1) % pts.length])); const cv = new V.CurvePath(); pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length]; if (a.distanceTo(b) > .01) cv.add(new V.LineCurve3(a, b)); }); const sm = new V.CatmullRomCurve3(cv.getSpacedPoints(Math.max(8, Math.min(700, Math.round(L / Math.max(.5, r * 1.2))))).slice(0, -1), true, 'catmullrom', .3); this.add(par, new V.TubeGeometry(sm, Math.max(12, Math.min(900, Math.round(L / Math.max(.4, r)))), r, 8, true), mat, z); } }

  buildFace(st, dbl) { // panel ön yüzü z=0; öğeler +z
    const g = new V.Group(), G = this.G, P = G.panelGeom(st, this.assets), p = st.panel;
    if (P) {
      const f = this.mat(p.fill, p.mat, P.box, { opacity: p.opacity }), sd = this.mat({ ...p.fill, mode: 'solid', patt: 'none', color: p.sideSame ? p.fill.color : p.side }, p.sideSame && !this.M.MATS[p.mat].wood ? p.mat : 'saten', null, { opacity: p.opacity });
      if (p.light.inner) this.glow(f, p.light.color, p.light.power, 'sabit', { tint: true, base: 1.05 });
      const D = dbl ? p.d / 2 : p.d; for (const s of this.shapes(P.polys)) this.add(g, this.extrude(s, D, p.d > 1.5 ? .15 : 0), [f, sd], -D);
      if (p.derz > 1) for (let i = 1; i < p.derz; i++) { const m = this.add(g, new V.BoxGeometry(.35, P.box.h, .06), new V.MeshBasicMaterial({ color: '#0a0a0a' }), .02, false); m.position.x = P.box.x + P.box.w * i / p.derz; m.position.y = -(P.box.y + P.box.h / 2); }
      if (p.border.on) { const inn = G.offset(P.polys, -p.border.w, true), bm = this.mat({ ...p.fill, mode: 'solid', patt: 'none', color: p.border.color }, p.border.mat, null); for (const s of this.shapes([...P.polys, ...inn])) this.add(g, this.extrude(s, Math.max(.08, p.border.depth), p.border.depth > .6 ? .15 : 0), bm, 0); }
      if (p.vida !== 'yok') for (const [x, y] of this.R2.screws(P.box)) { const d = p.vida === 'distans', gap = d && !dbl ? st.scene.gap + p.d : 0, m = this.add(g, new V.CylinderGeometry(d ? 1 : .5, d ? 1 : .5, .5 + gap, 24).rotateX(Math.PI / 2), this.mat(p.fill, p.vidaC, null), .25 - gap / 2); m.position.x = x; m.position.y = -y; }
    }
    const hasP = !!P, wallGlow = [];
    st.els.forEach((e, idx) => {
      if (e.hidden) return; const q = G.elGeom(e, this.assets); if (!q || !q.polys.length) return;
      const eg = new V.Group(); eg.position.set(e.x, -e.y, 0); eg.rotation.z = -G.rad(e.rot); g.add(eg);
      const lay = idx * .012, L = e.light, lit = L.mode !== 'none', neon = e.uretim === 'neon' || e.uretim === 'neonk', a = -G.rad(e.rot), ca = Math.cos(a), sa = Math.sin(a), loc = ps => ps.map(k => k.map(c => { const x = c[0] - e.x, y = c[1] - e.y; return [x * ca - y * sa, x * sa + y * ca]; }));
      const flat = e.uretim === 'folyo', gap = flat ? 0 : e.gap, clip = hasP ? loc(P.polys) : null, back = hasP ? .04 + lay * .3 : -(st.scene.gap || 0) + .3;
      if (e.shadow.on && e.type !== 'image') { const s = e.shadow, dx = s.dx * ca - s.dy * sa, dy = s.dx * sa + s.dy * ca, m = this.blurPlane(q.polys, q.box, s.blur, s.color, s.op / 100, false, clip, dx, dy); m.position.x += dx; m.position.y -= dy; m.position.z = back + .03 + lay * .3; if (hasP || !dbl) eg.add(m); }
      let z = gap + lay;
      if (e.outline.on && e.type !== 'image') { const om = this.mat({ ...e.fill, mode: 'solid', patt: 'none', color: e.outline.color }, e.outline.mat, null), d = flat ? .05 : e.outline.depth; if (e.outline.lit && lit) this.glow(om, L.color, L.power, L.anim, { tint: true, base: .9, hiz: L.hiz }); for (const s of this.shapes(G.elOffset(q, e.outline.w))) this.add(eg, this.extrude(s, d), om, z); z += d; }
      const face = L.mode === 'front' || L.mode === 'both';
      if (e.type === 'image') {
        const im = this.images[e.asset]; if (e.plate || e.depth > .1) for (const s of this.shapes(q.polys)) this.add(eg, this.extrude(s, e.depth, Math.min(e.bevel, .3)), this.mat({ ...e.fill, mode: 'solid', patt: 'none' }, 'saten', null), z);
        if (im) { const cv = document.createElement('canvas'), k = Math.min(1, 2048 / Math.max(im.width, im.height)); cv.width = im.width * k; cv.height = im.height * k; const cx = cv.getContext('2d'); if (e.flip) { cx.translate(cv.width, 0); cx.scale(-1, 1); } cx.drawImage(im, 0, 0, cv.width, cv.height); const m = new V.MeshPhysicalMaterial({ map: this.tex(cv, q.box), transparent: true, opacity: e.opacity / 100, roughness: .5, envMapIntensity: .5, alphaTest: .02 }); if (face || (p.light.inner && hasP)) this.glow(m, '#ffffff', face ? L.power : p.light.power, 'sabit', { tint: true, base: .95 }); for (const s of this.shapes(q.polys)) this.add(eg, new V.ShapeGeometry(s), m, z + (e.plate || e.depth > .1 ? e.depth : 0) + .05, false); }
      } else {
        const depth = e.depth, sideFill = { ...e.fill, mode: 'solid', patt: 'none', color: e.side.same ? e.fill.color : e.side.color }, sideMat = e.side.same ? e.mat : e.side.mat;
        q.groups.forEach(gr => {
          const fl = e.type === 'svg' && e.own ? { ...e.fill, mode: 'solid', patt: 'none', color: gr.color } : e.fill, sh = this.shapes(gr.polys);
          if (e.uretim === 'neonk') { const m = this.mat({ ...fl, mode: 'solid', patt: 'none' }, 'saten', null); if (lit) this.glow(m, L.color, L.power, L.anim, { base: 3, hiz: L.hiz }); this.tube(gr.polys, depth / 2, m, eg, z + depth / 2); return; }
          let shared; sh.forEach((s, i) => {
            const own = lit && L.anim === 'kayan'; if (!shared || own) {
              const f = this.mat(fl, e.mat, q.box, { opacity: e.opacity }), sd = this.mat(sideFill, sideMat, null, { opacity: e.opacity }), o = { i, n: sh.length, hiz: L.hiz };
              if (neon) { if (lit) { f.color.set(L.color); this.glow(f, '#' + C(L.color).lerp(C('#ffffff'), .35).getHexString(), L.power, L.anim, { ...o, base: 2 }); this.glow(sd, L.color, L.power, L.anim, { ...o, base: 1.5 }); } }
              else { if (face) this.glow(f, L.color, L.power, L.anim, { ...o, tint: true, base: 1.5 }); if (L.mode === 'side') this.glow(sd, L.color, L.power, L.anim, { ...o, base: 1.5 }); }
              if (flat && hasP && p.light.inner) { f.emissive = f.color.clone(); if (f.map) { f.emissiveMap = f.map; f.emissive.set('#fff'); } this.lit.push({ m: f, k: p.light.power / 70, anim: 'sabit', i: 0, n: 1, hiz: 5, color: f.emissive.clone(), set: v => f.emissiveIntensity = v }); }
              shared = [f, sd];
            }
            this.add(eg, this.extrude(s, depth, neon ? depth * .38 : e.uretim === 'kutu' || e.uretim === 'kesim' ? e.bevel : 0), shared, z, !flat);
          });
        });
        if (L.mode === 'bulb') { const pts = this.R2.bulbPoints(q, L), bm = new V.MeshStandardMaterial({ color: '#fff3d6', roughness: .3 }); this.glow(bm, L.color, L.power, L.anim === 'kayan' ? 'yanson' : L.anim, { base: 3, hiz: L.hiz }); const im = new V.InstancedMesh(new V.SphereGeometry(L.bulbSize / 2, 12, 8), bm, pts.length), mt = new V.Matrix4(); pts.forEach((c, i) => im.setMatrixAt(i, mt.makeTranslation(c[0], -c[1], z + depth + L.bulbSize * .25))); eg.add(im); }
        if (lit && (hasP || !dbl)) {
          const big = L.mode === 'back' || L.mode === 'both' || neon, op = big ? 1 : L.mode === 'bulb' ? .5 : .38, bl = (big ? 3 + gap * 1.4 : 5) + Math.min(q.box.h, 60) * .12, m = this.blurPlane(big ? G.elOffset(q, big ? .6 : 0) : q.polys, q.box, bl, L.color, 1, true, clip);
          m.position.z = back + .02 + lay * .3; eg.add(m); this.lit.push({ halo: 1, m: m.material, k: op * L.power / 70, anim: L.anim === 'kayan' ? 'sabit' : L.anim, hiz: L.hiz, i: 0, n: 1, color: null, set: v => m.material.opacity = Math.min(1, v) });
        }
      }
    });
    return { g, P, box: G.signBounds(st, this.assets) };
  }

  build(st, assets, images) {
    this.clear(); this.st = st; this.assets = assets; this.images = images; this.lit = []; this.spots = []; this.root = new V.Group(); this.scene.add(this.root);
    const s = st.scene, p = st.panel, mount = s.mount, dbl = (p.cift || mount === 'cikma') && mount !== 'duvar', F = this.buildFace(st, dbl), b = F.box, B = this.box = b, W = b.w, H = b.h, D = p.on ? p.d : 0;
    const sign = this.sign = new V.Group(); F.g.position.set(-(b.x + W / 2), b.y + H / 2, 0); const gapEl = Math.max(0, ...st.els.map(e => e.gap || 0));
    if (dbl) { const half = p.on ? D / 2 : .5; const a = new V.Group(); a.add(F.g); F.g.position.z = half; sign.add(a); const F2 = this.buildFace(st, dbl); F2.g.position.set(-(b.x + W / 2), b.y + H / 2, half); const c = new V.Group(); c.add(F2.g); c.rotation.y = Math.PI; sign.add(c); } else sign.add(F.g);
    this.root.add(sign);
    const metal = (c) => new V.MeshStandardMaterial({ color: c, metalness: .5, roughness: .45 }), box = (w, h, d, m, x, y, z, par = this.root) => { const q = new V.Mesh(new V.BoxGeometry(w, h, d), m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; par.add(q); return q; }, rod = (r, l, m, x, y, z, ax, par = this.root) => { const g = new V.CylinderGeometry(r, r, l, 16); if (ax === 'x') g.rotateZ(Math.PI / 2); if (ax === 'z') g.rotateX(Math.PI / 2); const q = new V.Mesh(g, m); q.position.set(x, y, z); q.castShadow = true; par.add(q); return q; };
    const mh = s.mountH, leg = metal(s.legC); let cy = mh + H / 2, wallZ = 0, wallH = Math.max(mh + H + 160, 520), wallOn = true, foto = s.wall === 'foto' && images[s.photo];
    const back = dbl ? D / 2 : D;
    if (mount === 'duvar') sign.position.set(0, cy, s.gap + D);
    else if (mount === 'cikma') { sign.rotation.y = -Math.PI / 2 + .0001; sign.position.set(0, cy, W / 2 + s.arm); for (const y of H > 40 ? [H * .3, -H * .3] : [0]) rod(1.3, s.arm + W * .06, leg, 0, cy + y, (s.arm + W * .06) / 2, 'z'); box(6, H * .8, 1.2, leg, 0, cy, .6); }
    else if (mount === 'aski') { sign.position.set(0, cy, Math.max(70, D + 40)); const z = sign.position.z, y = cy + H / 2; for (const x of [-W * .36, W * .36]) rod(.5, s.hang, leg, x, y + s.hang / 2, z - (dbl ? 0 : D / 2)); box(Math.max(W * 1.5, 300), 14, 180, new V.MeshStandardMaterial({ color: '#CFCac0', roughness: .9 }), 0, y + s.hang + 7, 90); wallH = y + s.hang + 14; }
    else if (mount === 'ayak') { sign.position.set(0, cy, 0); wallZ = -320; const n = s.legs, r = Math.max(2, Math.min(6, H * .04)); for (let i = 0; i < n; i++) { const x = n === 1 ? 0 : -W * .38 + W * .76 * i / (n - 1), z = dbl ? 0 : -D - r; rod(r, mh + H * (dbl ? .02 : .9), leg, x, (mh + H * (dbl ? .02 : .9)) / 2, z); rod(r * 2.4, 2, leg, x, 1, z); } }
    else if (mount === 'totem') { sign.position.set(0, cy, 0); wallZ = -420; box(W * .82, mh, Math.max(D * .7, 8), leg, 0, mh / 2, dbl ? 0 : -D / 2); box(W * 1.25, 6, Math.max(D * 2.4, 50), new V.MeshStandardMaterial({ color: '#8f8f8c', roughness: .95 }), 0, 3, dbl ? 0 : -D / 2); }
    else if (mount === 'cati') { wallH = mh; sign.position.set(0, cy + 14, 0); wallZ = 25; const n = Math.max(2, Math.round(W / 90) + 1); for (let i = 0; i < n; i++) { const x = -W * .46 + W * .92 * i / (n - 1); rod(2, H + 14, leg, x, mh + (H + 14) / 2, -D - gapEl - 6); const q = rod(1.6, Math.hypot(H * .8, 60), leg, x, mh + H * .4, -D - 36); q.rotation.x = Math.atan2(60, H * .8); } box(Math.max(W * 1.5, 500), 10, 300, new V.MeshStandardMaterial({ color: '#77797b', roughness: .95 }), 0, mh - 5, wallZ - 150); }
    if (s.rail || mount === 'cati' || (!p.on && (mount === 'ayak' || mount === 'aski' || mount === 'totem'))) { const rm = metal(s.railC); for (const y of H > 14 ? [H * .22, -H * .22] : [0]) box(W * 1.01, Math.min(5, H * .08), 2.5, rm, 0, y, dbl ? 0 : -D - 1.25 - (p.on ? 0 : .1), sign); if (mount === 'duvar') sign.position.z = Math.max(sign.position.z, D + 2.6); }
    this.gz = sign.position.z;
    /* duvar */
    const ext = Math.max(1100, W * 3.4), wt = foto ? null : wallTex(s.wall === 'foto' ? 'siva' : s.wall, s.wallC, this.M.shade);
    if (foto) { const im = images[s.photo], w = s.photoW, h = w * im.height / im.width, t = new V.Texture(im); t.colorSpace = V.SRGBColorSpace; t.needsUpdate = true; t.anisotropy = 8; const m = new V.Mesh(new V.PlaneGeometry(w, h), new V.MeshStandardMaterial({ map: t, roughness: 1, envMapIntensity: .75 })); m.receiveShadow = true; m.position.set(-s.photoX, cy + s.photoY, wallZ); this.root.add(m); this.photo = { w, h, m }; }
    else { const g = new V.PlaneGeometry(ext, wallH); wt.map.repeat.set(ext / wt.size, wallH / wt.size); if (wt.bump) wt.bump.repeat.copy(wt.map.repeat); const m = new V.Mesh(g, new V.MeshStandardMaterial({ map: wt.map, bumpMap: wt.bump, bumpScale: wt.bs, roughness: s.wall === 'mermer' ? .25 : s.wall === 'kompozit' ? .5 : .95, envMapIntensity: .5 })); m.position.set(0, wallH / 2, wallZ); m.receiveShadow = true; this.root.add(m); }
    if (!foto) { // zemin + kaldırım
      const fl = new V.Mesh(new V.PlaneGeometry(6000, 6000), new V.MeshStandardMaterial({ color: '#8b8a86', roughness: .95, envMapIntensity: .4 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; this.root.add(fl);
      if (s.shop && mh >= 190 && !['totem', 'ayak'].includes(mount)) this.shop(Math.max(380, Math.min(ext * .8, W * 1.12)), Math.min(mh - 25, 260), wallZ, box);
      if (s.human) { const ic = this.G.ICONS.find(i => i.id === 'human-male-female'); if (ic) this.person(-(s.shop && mh >= 190 && !['totem', 'ayak'].includes(mount) ? Math.max(380, Math.min(ext * .8, W * 1.12)) / 2 + 42 : W / 2 + (W < 160 ? 95 : 50)), Math.max(55, wallZ + 55)); }
    }
    /* projektörler */
    for (let i = 0; i < s.spots && mount !== 'cikma'; i++) { const x = -W / 2 + W * (i + .5) / s.spots, y = sign.position.y + H / 2 + 16, z = this.gz + 34, bm = metal(s.spotBody); rod(.9, z - wallZ, bm, x, y + 5, (z + wallZ) / 2, 'z'); const c = new V.Mesh(new V.CylinderGeometry(3, 8, 13, 24, 1, true), Object.assign(bm.clone(), { side: V.DoubleSide })); c.position.set(x, y, z); c.rotation.x = .75; c.castShadow = true; this.root.add(c); const bu = new V.Mesh(new V.SphereGeometry(3, 16, 12), new V.MeshStandardMaterial({ color: '#fff' })); bu.position.set(x, y - 3, z - 2); this.root.add(bu); this.glow(bu.material, s.spotC, 70, 'sabit', { base: 2.5 });
      const l = new V.SpotLight(s.spotC, 0, 0, .95, .8, 1.2); l.position.set(x, y - 3, z); l.target.position.set(x, sign.position.y - H * .25, this.gz - 4); this.root.add(l, l.target); this.spots.push(l); }
    if (p.on && p.light.edge && mount === 'duvar') { const m = this.blurPlane(F.P.polys, F.P.box, 9 + s.gap * 1.5, p.light.color, 1, true); m.position.x -= b.x + W / 2; m.position.y += cy + (b.y + H / 2) ; m.position.z = .4; this.root.add(m); this.lit.push({ halo: 1, m: m.material, k: 1.2 * p.light.power / 70, anim: 'sabit', hiz: 5, i: 0, n: 1, set: v => m.material.opacity = Math.min(1, v) }); }
    /* ışıklar */
    this.hemi = new V.HemisphereLight('#dfeaff', '#8a8072', 1); this.sun = new V.DirectionalLight('#fff3df', 3); const sc = Math.max(W, H, 260); this.sun.position.set(-sc * .75, cy + sc * 1.1, this.gz + sc * 1.5); this.sun.target.position.set(0, cy * .75, 0); this.sun.castShadow = true; const q = this.sun.shadow; q.mapSize.set(2048, 2048); const e = Math.max(W * .75, 330, H); Object.assign(q.camera, { left: -e, right: e, top: e, bottom: -e, near: 1, far: sc * 6 + 1500 }); q.bias = -.0004; q.normalBias = .4; q.radius = 3; this.root.add(this.hemi, this.sun, this.sun.target);
    const cols = []; if (p.on && p.light.inner) cols.push([C(p.fill.color).multiply(C(p.light.color)), W * H]); st.els.forEach(e => { if (!e.hidden && e.light.mode !== 'none') { const g = this.G.elGeom(e, assets); if (g) cols.push([C(e.light.color), g.box.w * g.box.h * .5 * e.light.power / 70]); } });
    this.fillL = []; if (cols.length) { const tot = cols.reduce((a, c) => a + c[1], 0), col = new V.Color(0, 0, 0); cols.forEach(c => col.add(c[0].clone().multiplyScalar(c[1] / tot))); for (const x of W > 160 ? [-W * .3, W * .3] : [0]) { const l = new V.PointLight(col, 0, 0, 1.4); l.position.set(x, sign.position.y - H * .1, this.gz + Math.max(50, H * .8)); l.userData.k = Math.min(3, .5 + Math.sqrt(tot) / 90) / (W > 160 ? 2 : 1); this.root.add(l); this.fillL.push(l); } }
    this.dims(W, H, D + Math.max(0, ...st.els.filter(e => !e.hidden).map(e => (e.gap || 0) + e.depth)), dbl);
    this.cy = sign.position.y; this.setNight(s.night); this.setOpt({}); this.dirty = 4;
  }
  person(x, z) { const m = new V.MeshStandardMaterial({ color: '#5d6a74', roughness: .9 }), g = new V.Group(), cap = (r, l, px, py, rz = 0, pz = 0) => { const q = new V.Mesh(new V.CapsuleGeometry(r, l, 6, 14), m); q.position.set(px, py, pz); q.rotation.z = rz; q.castShadow = true; g.add(q); return q; }; const h = new V.Mesh(new V.SphereGeometry(10.5, 24, 18), m); h.scale.y = 1.2; h.position.y = 162; h.castShadow = true; g.add(h); cap(4.5, 6, 0, 147); const t = cap(15, 34, 0, 116); t.scale.set(1.12, 1, .62); const hp = cap(12, 8, 0, 90); hp.scale.set(1.15, 1, .75); cap(7.2, 70, -7.6, 44, -.02); cap(7.2, 70, 7.6, 44, .02); cap(4.6, 50, -22, 107, -.09); cap(4.6, 50, 22, 107, .09); for (const x of [-9, 9]) { const f = cap(4, 14, x, 4, 0, 5); f.rotation.x = Math.PI / 2; } g.position.set(x, 0, z); g.rotation.y = .4; this.root.add(g); this.human = g; }
  shop(w, h, z, box) {
    const fr = new V.MeshStandardMaterial({ color: '#23282D', roughness: .5, metalness: .4 }), dep = 70, inn = new V.MeshStandardMaterial({ color: '#d9cfbe', roughness: .9, emissive: '#ffdcae', emissiveIntensity: .1, envMapIntensity: .3 }); inn.color.set('#4b463f'); this.inn = inn;
    const back = new V.Mesh(new V.PlaneGeometry(w, h), inn); back.position.set(0, h / 2, z + .5); this.root.add(back);
    const sh = new V.MeshStandardMaterial({ color: '#7c5f45', roughness: .8 }), r = rnd(5), dw = Math.min(110, w * .3); for (const y of [h * .3, h * .52, h * .74]) { for (let x = -w / 2 + 18; x < w / 2 - dw - 20; x += 15 + r() * 12) box(6 + r() * 7, 10 + r() * 18, .8, new V.MeshStandardMaterial({ color: ['#9a7b5c', '#c2a47e', '#6f7d86', '#a89a88', '#59656e'][r() * 5 | 0], roughness: .8 }), x, y + 13, z + 1.2); box(w - dw - 30, 2, 1.6, sh, -dw / 2, y, z + 1.4); }
    const gl = new V.MeshPhysicalMaterial({ color: '#9fb4bd', roughness: .04, metalness: .1, transparent: true, opacity: .28, envMapIntensity: 1.6 }), g = new V.Mesh(new V.PlaneGeometry(w, h), gl); g.position.set(0, h / 2, z + 3.4); this.root.add(g);
    const n = Math.max(2, Math.round((w - dw) / 130)); for (let i = 0; i <= n; i++) box(5, h, 6, fr, -w / 2 + (w - dw) * i / n, h / 2, z + 3); box(5, h, 6, fr, w / 2, h / 2, z + 3); box(w + 5, 6, 6, fr, 0, h, z + 3); box(w - dw, 30, 6, fr, -dw / 2, 15, z + 3); box(dw, 5, 6, fr, w / 2 - dw / 2, 2.5, z + 3); box(dw, 5, 6, fr, w / 2 - dw / 2, h * .82, z + 3); box(2.5, 60, 4, new V.MeshStandardMaterial({ color: '#c8ccd0', metalness: 1, roughness: .25 }), w / 2 - dw + 14, h * .42, z + 8);
  }
  dims(W, H, D, dbl) {
    const g = this.dg = new V.Group(), m = new V.LineBasicMaterial({ color: '#E0321F', depthTest: false }), z = 2 + Math.max(0, ...this.st.els.map(e => (e.gap || 0) + e.depth)) + (dbl ? this.st.panel.d / 2 : 0), o = Math.max(6, Math.min(W, H) * .1), k = Math.max(5, Math.min(26, Math.max(W, H) * .045));
    const line = (a, b, t) => { const L = new V.LineSegments(new V.BufferGeometry().setFromPoints([a, b, a.clone().add(t), a.clone().sub(t), b.clone().add(t), b.clone().sub(t)]), m); L.renderOrder = 9; g.add(L); };
    const lab = (s, p) => { const c = document.createElement('canvas'); c.width = 384; c.height = 96; const x = c.getContext('2d'); x.fillStyle = '#E0321F'; x.fillRect(0, 0, 384, 96); x.fillStyle = '#fff'; x.font = '700 54px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, 192, 50); const t = new V.CanvasTexture(c); t.colorSpace = V.SRGBColorSpace; const q = new V.Sprite(new V.SpriteMaterial({ map: t, depthTest: false, toneMapped: false })); q.scale.set(k * 3.2, k * .8, 1); q.position.copy(p); q.renderOrder = 10; g.add(q); }, v = (x, y, zz) => new V.Vector3(x, y, zz), f = n => (Math.round(n * 10) / 10).toLocaleString('tr-TR') + ' cm';
    line(v(-W / 2, H / 2 + o, z), v(W / 2, H / 2 + o, z), v(0, o * .3, 0)); lab(f(W), v(0, H / 2 + o, z)); line(v(W / 2 + o, -H / 2, z), v(W / 2 + o, H / 2, z), v(o * .3, 0, 0)); lab(f(H), v(W / 2 + o, 0, z)); line(v(-W / 2 - o * .4, -H / 2 - o * .4, z), v(-W / 2 - o * .4, -H / 2 - o * .4, z - D), v(0, o * .3, 0)); lab('derinlik ' + f(D), v(-W / 2 - o * .4, -H / 2 - o - k * .4, z)); this.sign.add(g);
  }
  setNight(n) {
    this.night = n; const c = document.createElement('canvas'); c.width = 8; c.height = 256; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 256); (n ? ['#050A14', '#0E1A2B', '#22324a'] : ['#7FB2DC', '#BBD6EA', '#F1F1EC']).forEach((k, i) => g.addColorStop(i / 2, k)); x.fillStyle = g; x.fillRect(0, 0, 8, 256); this.scene.background?.dispose?.(); const t = new V.CanvasTexture(c); t.colorSpace = V.SRGBColorSpace; this.scene.background = t;
    this.hemi.intensity = n ? .16 : .55; this.hemi.color.set(n ? '#8fb0ff' : '#e6eeff'); this.sun.intensity = n ? .16 : 1.75; this.sun.color.set(n ? '#9db8ff' : '#fff1dc'); this.scene.environmentIntensity = n ? .13 : .5; this.r.toneMappingExposure = n ? 1.05 : 1; if (this.inn) this.inn.emissiveIntensity = n ? .32 : .05; this.bloom.enabled = n; this.bloom.strength = .17; this.bloom.radius = .5; this.setOpt({});
  }
  setOpt(o) { Object.assign(this.opt, o); const on = this.opt.lights; if (this.dg) this.dg.visible = this.opt.dims; if (this.human) this.human.visible = this.opt.human; this.ctl.autoRotate = this.opt.spin; this.ctl.autoRotateSpeed = 1.2; this.spots.forEach(l => { l.intensity = on ? (this.night ? 260 : 60) : 0; }); this.anim(0); this.dirty = 3; }
  anim(t) {
    const on = this.opt.lights, N = this.night; let moving = false, avg = 1;
    for (const L of this.lit) { let f = 1; const sp = L.hiz / 5; if (L.anim !== 'sabit') moving = true; if (L.anim === 'nefes') f = .35 + .65 * (.5 + .5 * Math.sin(t * 1.8 * sp)); else if (L.anim === 'yanson') f = (t * .9 * sp) % 1 < .6 ? 1 : .04; else if (L.anim === 'kayan') { const c = (t * 2.2 * sp) % (L.n + 3); f = c > L.i ? 1 : .05; } else if (L.anim === 'rgb') { const c = C('#fff').setHSL((t * .09 * sp) % 1, 1, .55); if (L.halo) L.m.color.copy(c); else L.m.emissive.copy(c); } L.set(on ? f * L.k * (L.halo ? (N ? .75 : .22) : (N ? .8 : .3)) : 0); avg = Math.min(avg, L.anim === 'kayan' ? 1 : f); }
    for (const l of this.fillL || []) l.intensity = on && N ? 95 * l.userData.k * avg : 0; return moving && on;
  }
  viewTo(name, now) {
    const W = this.box.w, H = this.box.h, mt = this.st.scene.mount, a = this.cam.aspect, tan = Math.tan(this.cam.fov * Math.PI / 360), fit = (w, h) => Math.max(h / 2 / tan, w / 2 / tan / a), d = fit(W * 1.25, H * 1.6) + 20, zc = mt === 'cikma' ? this.sign.position.z : this.gz, t = new V.Vector3(0, this.cy, zc * .6), p = new V.Vector3();
    const all = this.cy + H / 2 + 40, D2 = fit(Math.max(W * 1.35 + (this.human && !this.inn && W > 160 ? 170 : 0), this.inn ? 560 : 420), all * 1.2);
    if (mt === 'cikma') { const q = { on: [-d, 0, .2], sol: [-d * .8, 0, d * .6], sag: [d * .8, 0, d * .6], yaya: null, yakin: [-d * .6, H * .05, d * .15] }[name]; t.z = zc; if (q) p.set(q[0], this.cy + q[1], zc + q[2]); else if (name === 'yaya') p.set(-d * .9, 160, zc + d * .9); }
    else { if (name === 'on') p.set(0, this.cy, zc + d); if (name === 'sol') p.set(-d * .78, this.cy + H * .1, zc + d * .68); if (name === 'sag') p.set(d * .78, this.cy + H * .1, zc + d * .68); if (name === 'yaya') p.set(-W * .3, 160, zc + Math.max(d * 1.05, 260)); if (name === 'yakin') { t.set(-W * .22, this.cy, zc); p.set(-W * .22 - d * .22, this.cy - H * .12, zc + Math.max(d * .3, 30)); } }
    if (name === 'genel' && W < 160 && !this.inn && mt === 'duvar') { const q = fit(Math.max(W * 2.6, 230), Math.max(H * 2.4, 125)); t.set(-W * .25 - 18, this.cy - 10, 0); p.set(-q * .28, this.cy + 6, zc + q * .97); } else if (name === 'genel') { t.y = all * .46; t.z = 0; p.set(mt === 'cikma' ? -D2 * .55 : -D2 * .3, all * .52, zc + D2 * (mt === 'cikma' ? .8 : .97)); }
    if (this.st.scene.wall === 'foto' && this.photo && name === 'genel') { const f = this.photo; t.set(f.m.position.x, f.m.position.y, 0); p.set(f.m.position.x - f.w * .06, f.m.position.y, fit(f.w * .97, f.h * .97)); }
    this.cam.near = Math.max(1, d / 200); this.cam.far = 14000; this.cam.updateProjectionMatrix(); this.ctl.maxDistance = Math.max(D2 * 1.8, 900);
    if (now) { this.cam.position.copy(p); this.ctl.target.copy(t); this.ctl.update(); this.go = null; } else this.go = { p, t, p0: this.cam.position.clone(), t0: this.ctl.target.clone(), s: performance.now() }; this.dirty = 3;
  }
  render() { this.comp.render(); }
  start() { this.on = true; const L = () => { if (!this.on) return; this.raf = requestAnimationFrame(L); const n = performance.now(); if (this.go) { let k = Math.min(1, (n - this.go.s) / 700); k = 1 - Math.pow(1 - k, 3); this.cam.position.lerpVectors(this.go.p0, this.go.p, k); this.ctl.target.lerpVectors(this.go.t0, this.go.t, k); if (k >= 1) this.go = null; this.dirty = 3; } this.ctl.update(); if (this.anim((n - this.t0) / 1000)) this.dirty = 1; if (this.dirty > 0) { this.dirty--; this.render(); } }; L(); }
  stop() { this.on = false; cancelAnimationFrame(this.raf); }
  shot(type = 'image/png', q) { this.render(); return this.canvas.toDataURL(type, q); }
  clear() { if (!this.root) return; this.root.traverse(o => { o.geometry?.dispose(); (Array.isArray(o.material) ? o.material : o.material ? [o.material] : []).forEach(m => { for (const k of ['map', 'bumpMap', 'emissiveMap']) m[k]?.dispose(); m.dispose(); }); if (o.isLight) o.shadow?.map?.dispose(); }); this.scene.remove(this.root); this.root = this.human = this.inn = this.dg = this.photo = null; }
  dispose() { this.stop(); this.clear(); this.env.dispose(); this.ctl.dispose(); this.comp.dispose(); this.rt.dispose(); this.r.dispose(); }
}
/** SVG metni -> {w,h,groups:[{color,polys}]}; yalnızca geometri alınır */
export function parseSVG(text) {
  const d = new SVGLoader().parse(text), groups = []; let a = Infinity, b = Infinity, c = -Infinity, e = -Infinity;
  for (const p of d.paths) { const s = p.userData.style || {}; if (s.fill === 'none' || s.fillOpacity === 0 || s.opacity === 0) continue; const polys = p.subPaths.map(q => q.getPoints(28).map(v => [v.x, v.y])).map(q => { if (q.length > 1 && Math.hypot(q[0][0] - q.at(-1)[0], q[0][1] - q.at(-1)[1]) < 1e-6) q.pop(); return q; }).filter(q => q.length > 2); if (!polys.length) continue; const col = String(s.fill || '').startsWith('url') ? '#888888' : '#' + p.color.getHexString(); groups.push({ color: col, polys }); for (const q of polys) for (const v of q) { a = Math.min(a, v[0]); b = Math.min(b, v[1]); c = Math.max(c, v[0]); e = Math.max(e, v[1]); } }
  if (!groups.length) return null; const n = groups.reduce((s, g) => s + g.polys.reduce((k, q) => k + q.length, 0), 0); if (n > 60000) return null;
  const k = 1000 / Math.max(c - a, e - b); groups.forEach(g => g.polys = g.polys.map(p => p.map(v => [+((v[0] - a) * k).toFixed(2), +((v[1] - b) * k).toFixed(2)]))); return { w: +((c - a) * k).toFixed(2), h: +((e - b) * k).toFixed(2), groups };
}
if (typeof window !== 'undefined') { window.ATS3D = { View3D, parseSVG }; }
