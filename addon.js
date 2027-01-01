// Maşına əlavələr: açılan qapılar, nömrə nişanı, oyunçunun çəkdiyi naxış, kir, qaraj otaqları
import * as THREE from 'three';

export const LVW = 12, LVH = 6, LVC = ['', '#ffffff', '#0b0d10', '#e02c2c', '#ff8a1f', '#ffd21f', '#18a04a', '#1f6bff', '#8f3bff', '#ff5fb0'];
export const cleanPlate = s => String(s || '').toUpperCase().replace(/[^0-9A-ZƏĞİÖŞÜÇА-ЯЁ -]/g, '').slice(0, 8), cleanLiv = s => (typeof s === 'string' && s.length === LVW * LVH && /^\d+$/.test(s) && /[1-9]/.test(s) ? s : '');
export const ROOMS = [['Stadion', 0], ['Neon qaraj', 1500], ['Usta emalatxanası', 2500], ['Yarış boksu', 4000], ['Qızıl zal', 7000]];

// Kuzovun bir tərəfinin relyefi: şəbəkənin hər nöqtəsində səth haradadır. Üçbucaqlar bir dəfə gəzilir
function relief(geo, ax, sign, u0, u1, v0, v1, nu, nv) {
  const P = geo.attributes.position, I = geo.index, n = I ? I.count : P.count, D = new Float32Array((nu + 1) * (nv + 1)).fill(-9), us = (u1 - u0) / nu, vs = (v1 - v0) / nv, g = (i, k) => (k === 0 ? P.getX(i) : k === 1 ? P.getY(i) : P.getZ(i)), U = ax ? 0 : 2;
  for (let q = 0; q < n; q += 3) {
    const a = I ? I.getX(q) : q, b = I ? I.getX(q + 1) : q + 1, c = I ? I.getX(q + 2) : q + 2, d0 = g(a, ax ? 2 : 0) * sign, d1 = g(b, ax ? 2 : 0) * sign, d2 = g(c, ax ? 2 : 0) * sign; if (d0 < 0 && d1 < 0 && d2 < 0) continue;
    const ua = (g(a, U) - u0) / us, ub = (g(b, U) - u0) / us, uc = (g(c, U) - u0) / us, va = (P.getY(a) - v0) / vs, vb = (P.getY(b) - v0) / vs, vc = (P.getY(c) - v0) / vs, x0 = Math.max(0, Math.ceil(Math.min(ua, ub, uc))), x1 = Math.min(nu, Math.floor(Math.max(ua, ub, uc))), y0 = Math.max(0, Math.ceil(Math.min(va, vb, vc))), y1 = Math.min(nv, Math.floor(Math.max(va, vb, vc))); if (x0 > x1 || y0 > y1) continue;
    const det = (vb - vc) * (ua - uc) + (uc - ub) * (va - vc); if (Math.abs(det) < 1e-9) continue; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const w0 = ((vb - vc) * (x - uc) + (uc - ub) * (y - vc)) / det, w1 = ((vc - va) * (x - uc) + (ua - uc) * (y - vc)) / det, w2 = 1 - w0 - w1; if (w0 < -.001 || w1 < -.001 || w2 < -.001) continue; const d = d0 * w0 + d1 * w1 + d2 * w2, k = y * (nu + 1) + x; if (d > D[k]) D[k] = d; }
  }
  return D;
}
// Relyefin üstündə uzanan nazik təbəqə
function patch(D, ax, sign, u0, u1, v0, v1, nu, nv, off, min) {
  const p = [], uv = [], id = []; let ok = 0; const at = (x, y) => D[y * (nu + 1) + x]; for (let y = 0; y <= nv; y++) for (let x = 0; x <= nu; x++) { const d = at(x, y), u = u0 + (u1 - u0) * x / nu, v = v0 + (v1 - v0) * y / nv; p.push(...(ax ? [u, v, (d + off) * sign] : [(d + off) * sign, v, u])); uv.push(ax ? (sign < 0 ? 1 - x / nu : x / nu) : sign > 0 ? 1 - x / nu : x / nu, y / nv); if (d > min) ok++; }
  const w = nu + 1; for (let y = 0; y < nv; y++) for (let x = 0; x < nu; x++) { const a = y * w + x, q = [a, a + 1, a + w, a + w + 1].map(i => D[i]); if (Math.min(...q) < min || Math.max(...q) - Math.min(...q) > .34) continue; id.push(a, a + 1, a + w, a + 1, a + w + 1, a + w); }
  if (!id.length || ok < 4) return null; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(id); g.computeVertexNormals(); return g;
}
function canvas(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }

export class Addon {
  constructor(v, tier) { this.v = v; this.lam = tier.mat === 'lam'; this.G = []; this.g = new THREE.Group(); v.body.add(this.g); const b = v.b.geo; b.boundingBox || b.computeBoundingBox(); this.box = b.boundingBox; this.a = 0; this.to = 0; }
  mat(o) { const m = this.lam ? new THREE.MeshLambertMaterial(o) : new THREE.MeshStandardMaterial({ roughness: .38, metalness: .15, ...o }); m.side = THREE.DoubleSide; this.G.push(m); return m; }
  add(g, m, p = this.g) { this.G.push(g); const o = new THREE.Mesh(g, m); p.add(o); return o; }
  plate(text) { const T = canvas(256, 64, x => { x.fillStyle = '#f4f6f8'; x.fillRect(0, 0, 256, 64); x.lineWidth = 6; x.strokeStyle = '#14181e'; x.strokeRect(4, 4, 248, 56); x.fillStyle = '#0b4dff'; x.fillRect(7, 7, 24, 50); x.fillStyle = '#10151d'; x.font = '800 46px "Barlow Condensed",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 142, 35, 208); }); this.G.push(T); const m = this.mat({ map: T }), geo = this.v.b.geo; for (const s of [-1, 1]) { let best = null; for (const y of [.42, .34, .52, .62]) { const D = relief(geo, 1, s, -.27, .27, y - .07, y + .07, 4, 2), d = [...D].filter(x => x > .5).sort((a, b) => b - a); if (d.length < 8) continue; const z = d[0], flat = z - d[d.length - 1]; if (!best || flat < best.f - .03) best = { y, z, f: flat }; } if (!best) continue; const o = this.add(new THREE.BoxGeometry(.56, .14, .02), m); o.position.set(0, best.y, (best.z + .012) * s); if (s < 0) o.rotation.y = Math.PI; } }
  livery(s) { const T = canvas(LVW * 16, LVH * 16, x => { for (let k = 0; k < s.length; k++) if (+s[k]) { x.fillStyle = LVC[+s[k]]; x.fillRect(k % LVW * 16, (k / LVW | 0) * 16, 16, 16); } }); T.magFilter = THREE.NearestFilter; this.G.push(T); const m = this.mat({ map: T, transparent: true, alphaTest: .5 }), z0 = this.box.min.z * .62, z1 = this.box.max.z * .62, y0 = .24, y1 = Math.min(1.5, Math.max(.84, this.box.max.y * .66)); m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -2; for (const s of [-1, 1]) { const D = relief(this.v.b.geo, 0, s, z0, z1, y0, y1, 48, 18), g = patch(D, 0, s, z0, z1, y0, y1, 48, 18, .007, .3); if (g) this.add(g, m).renderOrder = 1; } }
  // Qapılar: kuzovun üstündən götürülmüş panel ön qırağından açılır, altında salon görünür
  doors(on, now) {
    this.to = on ? 1 : 0; if (on && !this.D) { this.D = []; const zf = this.box.max.z * .32, zb = zf - 1.12, y0 = .27, y1 = Math.min(1.35, Math.max(.8, this.box.max.y * .6)), pm = this.mat({ color: this.v.paint, ...(this.lam ? {} : { roughness: .3, metalness: .3 }) }), T = canvas(128, 96, x => { x.fillStyle = '#0d0f13'; x.fillRect(0, 0, 128, 96); x.fillStyle = '#23272f'; x.beginPath(); x.moveTo(38, 92); x.lineTo(34, 60); x.lineTo(82, 56); x.lineTo(88, 92); x.fill(); x.beginPath(); x.moveTo(26, 62); x.lineTo(18, 6); x.lineTo(40, 6); x.lineTo(52, 60); x.fill(); x.fillStyle = '#c9342b'; x.fillRect(42, 60, 34, 4); x.fillRect(27, 14, 4, 40); x.strokeStyle = '#3a414c'; x.lineWidth = 5; x.beginPath(); x.arc(104, 38, 15, 0, 7); x.stroke(); }); this.G.push(T); const im = this.mat({ map: T }), tm = this.mat({ color: 0x1b1e25 });
      for (const s of [-1, 1]) { const D = relief(this.v.b.geo, 0, s, zb, zf, y0, y1, 14, 8), hole = patch(D, 0, s, zb + .03, zf - .03, y0 + .03, y1 - .03, 14, 8, .006, .3), pan = patch(D, 0, s, zb, zf, y0, y1, 14, 8, .014, .3); if (!pan || !hole) continue; const x = Math.max(...D), h = this.add(hole, im), H = new THREE.Group(), p = this.add(pan, pm, H), q = this.add(pan.clone().scale(1, .96, 1), tm, H); H.position.set(x * s, 0, zf); p.position.set(-x * s, 0, -zf); q.position.set(-x * s - s * .035, .015, -zf); this.g.add(H); this.D.push({ H, h, s }); } if (now) this.a = 1; this.step(0, true); }
  }
  step(dt, force) { if (!this.D || (!force && this.a === this.to)) return; this.a += Math.sign(this.to - this.a) * Math.min(Math.abs(this.to - this.a), dt * 1.9); const k = this.a * this.a * (3 - 2 * this.a); for (const d of this.D) { d.H.rotation.y = -d.s * k * 1.12; d.H.visible = d.h.visible = this.a > .001; } }
  dispose() { this.g.removeFromParent(); this.G.forEach(o => o.dispose()); }
}
// Kir: rənglər torpağa tərəf çəkilir, lakın parıltısı itir. 0 təmiz, 1 palçıq içində
const MUD = new THREE.Color(0x7a6444);
export function soil(v, k) { const u = v.u; if (!u) return; v.c0 ??= { c: u.uC.value.map(c => c.clone()), r: [...u.uR.value], q: u.uCoat.value }; u.uC.value.forEach((c, i) => c.copy(v.c0.c[i]).lerp(MUD, k * .66)); for (let i = 0; i < u.uR.value.length; i++) u.uR.value[i] = Math.min(1, v.c0.r[i] + k * .55); u.uCoat.value = v.c0.q * (1 - k * .9); }

// Qaraj otağı: maşının ətrafında döşəmə, işıqlar və əşyalar. Alçaqdır ki, kameranı bağlamasın
export class Room {
  constructor(scene) { this.scene = scene; this.k = 0; }
  set(k, lite) {
    if (this.k === k && this.g) return; this.clear(); this.k = k; if (!k) return; const g = this.g = new THREE.Group(), S = lite ? 28 : 64, A = (geo, c, x, y, z, e = 0, o = {}) => { const m = new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: e, ...o }), q = new THREE.Mesh(geo, m); q.position.set(x, y, z); g.add(q); return q; }, disc = (r0, r1, c, y, e) => A(new THREE.RingGeometry(r0, r1, S).rotateX(-Math.PI / 2), c, 0, y, 0, e), P = [[0x10131c, 0x21e0ff, 0xff2fb0], [0x4a4f57, 0xffa21f, 0xffa21f], [0x2b2f36, 0xffffff, 0xe02c2c], [0x1c160a, 0xffc94a, 0xfff0c0]][k - 1]; disc(0, 5.2, P[0], .025, .05).receiveShadow = true; disc(5.05, 5.25, P[1], .035, 1); disc(3.5, 3.58, P[2], .034, .8);
    const tyre = (x, z, n) => { for (let i = 0; i < n; i++) A(new THREE.TorusGeometry(.33, .13, 8, S >> 1).rotateX(Math.PI / 2), 0x14161a, x, .15 + i * .25, z); }, box = (x, z, w, h, d, c, e = 0) => A(new THREE.BoxGeometry(w, h, d), c, x, h / 2, z, e), ring = (n, f) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283; f(Math.sin(a) * 4.4, Math.cos(a) * 4.4, i, a); } };
    if (k === 1) ring(10, (x, z, i, a) => { const b = box(x, z, .1, .72, .1, i & 1 ? P[1] : P[2], 1); b.rotation.y = a; }); if (k === 2) { tyre(-3.9, -2, 3); tyre(3.7, 2.6, 2); box(3.8, -2.4, 1.3, .8, .6, 0xc22626); box(3.8, -2.4, 1.32, .05, .62, 0xdddddd, .1).position.y = .5; box(-3.6, 2.6, .7, .7, .7, 0x7a5a32); box(-3.1, 3.2, .5, .5, .5, 0x8d6a3c); for (const s of [-1, 1]) box(s * 1.25, 0, .3, .09, 4.4, 0xffa21f, .15); } if (k === 3) { ring(8, (x, z, i) => { A(new THREE.ConeGeometry(.2, .62, 14), 0xff6a1c, x, .31, z, .25); }); for (let i = -4; i < 5; i++) for (let j = 0; j < 2; j++) box(i * .5, -4.3 - j * .4 + .2, .5, .06, .4, (i + j) & 1 ? 0xffffff : 0x111111, .1); tyre(-3.9, 1.6, 4); tyre(-3.9, .7, 4); box(3.9, 1.2, .5, .9, .9, 0xe02c2c); } if (k === 4) { ring(8, (x, z) => { A(new THREE.CylinderGeometry(.09, .13, .8, 14), P[1], x, .4, z, .35); A(new THREE.SphereGeometry(.15, 16, 10), P[2], x, .92, z, .9); }); disc(4.3, 4.36, P[1], .036, .9); }
    this.scene.add(g);
  }
  place(p, on) { if (!this.g) return; this.g.visible = on; if (on) this.g.position.set(p.x, 0, p.z); }
  clear() { if (!this.g) return; this.g.removeFromParent(); this.g.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); this.g = null; }
}
