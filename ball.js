// Top: 8 dizayn. Naxış, tikiş və səth toxuması bir dəfə teksturaya hesablanır; zərbədə top əzilir.
import * as THREE from 'three';

function centers() { // 12 beşbucaqlı + 20 altıbucaqlı panel
  const f = (1 + Math.sqrt(5)) / 2, v = [];
  for (const a of [-1, 1]) for (const b of [-f, f]) v.push([0, a, b], [a, b, 0], [b, 0, a]);
  const p = v.map(q => new THREE.Vector3(...q).normalize()), h = [];
  for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) for (let k = j + 1; k < 12; k++) if (p[i].dot(p[j]) > .4 && p[j].dot(p[k]) > .4 && p[i].dot(p[k]) > .4) h.push(p[i].clone().add(p[j]).add(p[k]).normalize());
  return [...p, ...h];
}
let C;
// [beşbucaqlı, altıbucaqlı, tikiş işıqlılığı, metallıq, kələ-kötürlük, laklılıq]
const SKIN = [
  { a: [22, 26, 34], b: [240, 242, 244] }, { a: [240, 243, 247], b: [246, 248, 250], swirl: [[0, 150, 220], [240, 60, 40], [10, 160, 90]] },
  { a: [18, 26, 64], b: [226, 232, 246], star: 1 }, { a: [178, 120, 22], b: [240, 184, 60], metal: .9, rough: .24 },
  { a: [104, 62, 30], b: [128, 78, 38], rough: .7, coat: .1 }, { basket: 1, rough: .75, coat: 0 }, { beach: 1, rough: .3 }, { a: [16, 18, 22], b: [30, 33, 38], weave: 1, metal: .4, rough: .35, glow: [30, 120, 255] },
  { a: [255, 40, 190], b: [18, 20, 46], weave: 1, rough: .3, glow: [20, 240, 255] }, { a: [120, 200, 240], b: [214, 240, 252], rough: .08, coat: 1 }, { melon: 1, rough: .35 }, { moon: 1, rough: .95, coat: 0 },
];

function textures(skin, W) {
  C ||= centers(); const H = W / 2, S = SKIN[skin], col = new ImageData(W, H), bump = new ImageData(W, H), d0 = col.data, d1 = bump.data;
  const cx = C.map(c => c.x), cy = C.map(c => c.y), cz = C.map(c => c.z), sm = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const th = (y + .5) / H * Math.PI, ph = (x + .5) / W * Math.PI * 2, st = Math.sin(th), nx = -Math.cos(ph) * st, ny = Math.cos(th), nz = Math.sin(ph) * st, o = (y * W + x) * 4;
    let r, g, b, hgt; const n = (Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1;
    if (S.basket) {
      const e = Math.min(Math.abs(nx), Math.abs(ny), Math.abs(nz * nz * .55 + .12 - ny * ny), 1), s = sm(.012, .026, e); r = 206 * s + 20; g = 96 * s + 16; b = 34 * s + 14; hgt = 90 * s + 70 + (((x >> 2) + (y >> 2)) & 1 ? 26 : 0);
    } else if (S.beach) {
      const k = Math.floor((x / W) * 6) % 6, c = [[238, 40, 52], [250, 250, 250], [18, 104, 230], [250, 250, 250], [255, 196, 0], [250, 250, 250]][ny > .95 || ny < -.95 ? 1 : k]; [r, g, b] = c; hgt = 160;
    } else if (S.melon) {
      const k = Math.sin(ph * 10 + Math.sin(ny * 9) * .5 + Math.sin(ny * 23) * .3), d = k > .25 ? 1 : 0; r = d ? 24 : 96; g = d ? 78 : 170; b = d ? 30 : 62; hgt = 170;
    } else if (S.moon) {
      let v = 178 + 22 * Math.sin(nx * 4 + Math.sin(nz * 5)) * Math.sin(ny * 5); hgt = 150; for (let i = 0; i < 32; i++) { const d = 1 - (nx * cx[i] + ny * cy[i] + nz * cz[i]), rr = .006 + (i * 7 % 11) * .0028, e = d / rr; if (e < 1) { v *= .72; hgt = 60 + 60 * e; } else if (e < 1.5) { v += 30 * (1.5 - e); hgt = 240 - 180 * (e - 1); } } r = v; g = v * .99; b = v * .95;
    } else {
      let a = -9, q = -9, pent = 0, id = 0;
      for (let i = 0; i < 32; i++) { const d = nx * cx[i] + ny * cy[i] + nz * cz[i] - (i < 12 ? .0145 : 0); if (d > a) { q = a; a = d; pent = i < 12; id = i; } else if (d > q) q = d; } // beşbucaqlılar bir az kiçikdir
      const e = a - q, seam = sm(0, .018, e), puff = Math.min(1, e / .11), s = .25 + .75 * seam, base = pent ? S.a : S.b; [r, g, b] = base;
      if (S.swirl) { const w = Math.sin(nx * 5 + ny * 3 + Math.sin(nz * 4) * 1.6), w2 = Math.sin(ny * 6 - nz * 4 + 1); if (w > .55 && w < .92) [r, g, b] = S.swirl[id % 3]; else if (w2 > .82) [r, g, b] = [20, 26, 40]; }
      if (S.star && pent) { const c = C[id], ux = nx - c.x * a, uy = ny - c.y * a, uz = nz - c.z * a, l = Math.hypot(ux, uy, uz); if (l < .13) { r = 250; g = 206; b = 70; } }
      if (S.weave) { const k = ((x >> 3) + (y >> 3)) & 1 ? 1.5 : .75; r *= k; g *= k; b *= k; if (seam < .5) [r, g, b] = S.glow.map(v => v * 4); }
      r *= s; g *= s; b *= s; hgt = 255 * (.35 * seam + .55 * Math.sqrt(puff)) + (((x * 7 + y * 13) % 11) < 3 ? 6 : 0);
    }
    const dirt = 1 - .06 * Math.max(0, Math.sin(nx * 7 + 2) * Math.sin(nz * 9)); d0[o] = r * dirt + n * 4; d0[o + 1] = g * dirt + n * 4; d0[o + 2] = b * dirt + n * 4; d1[o] = d1[o + 1] = d1[o + 2] = hgt + n * 3; d0[o + 3] = d1[o + 3] = 255;
  }
  const mk = d => { const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').putImageData(d, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4; return t; };
  const c = mk(col); c.colorSpace = THREE.SRGBColorSpace; return [c, mk(bump)];
}

const TR = 26; // izin parça sayı
export class BallView {
  constructor(skin, R, tier) {
    const [map, bumpMap] = textures(skin, tier.flat ? 256 : [256, 512, 1024][tier.car]), S = SKIN[skin]; this.R = R;
    const o = { map, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: S.weave ? .5 : .07 };
    this.mat = tier.mat === 'lam' ? new THREE.MeshLambertMaterial(o) : tier.mat === 'std' ? new THREE.MeshStandardMaterial({ ...o, bumpMap, bumpScale: 5, roughness: S.rough ?? .42, metalness: S.metal ?? 0 }) : new THREE.MeshPhysicalMaterial({ ...o, bumpMap, bumpScale: 5, roughness: S.rough ?? .42, metalness: S.metal ?? 0, clearcoat: S.coat ?? .4, clearcoatRoughness: .25 });
    const seg = [20, 36, 56][tier.car];
    this.mesh = new THREE.Mesh(new THREE.SphereGeometry(R, seg, seg * .66 | 0), this.mat); this.mesh.castShadow = tier.shadow; this.mesh.receiveShadow = tier.mat === 'phys';
    this.sq = new THREE.Group(); this.sq.add(this.mesh); // əzilmə bu qrupun ölçüsü ilə verilir
    // Top havada olanda düşəcəyi yeri göstərən halqa və yumşaq kölgə
    const flat = (g, m) => { const x = new THREE.Mesh(g.rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false, ...m })); x.renderOrder = 3; return x; };
    this.ring = flat(new THREE.RingGeometry(R * .92, R * 1.06, 40), { color: 0xffffff, opacity: .5 }); this.dot = flat(new THREE.CircleGeometry(R * .95, 24), { color: 0, opacity: .3 });
    this.mark = flat(new THREE.RingGeometry(R * .7, R * .82, 6), { color: 0xffd23c, opacity: .8 }); // proqnoz: haraya düşəcək
    this.tp = new Float32Array((TR + 1) * 6); this.ta = new Float32Array((TR + 1) * 2); this.hist = [];
    const g = this.tg = new THREE.BufferGeometry(), idx = []; for (let i = 0; i < TR; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
    g.setAttribute('position', new THREE.BufferAttribute(this.tp, 3)); g.setAttribute('a', new THREE.BufferAttribute(this.ta, 1)); g.setIndex(idx);
    this.tc = { value: new THREE.Color(1, 1, 1) };
    this.trail = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { c: this.tc }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'attribute float a;varying float v;void main(){v=a;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 c;varying float v;void main(){gl_FragColor=vec4(c*v,1.);}' }));
    this.trail.frustumCulled = false; this.trail.renderOrder = 7; this.maps = [map, bumpMap];
    this._q = new THREE.Quaternion(); this._a = new THREE.Vector3(); this._c = new THREE.Vector3(); this.s = 0; this.sv = 0; this.ax = new THREE.Vector3(0, 1, 0); this.showMark = true;
  }
  addTo(s) { this.scene = s; s.add(this.sq, this.ring, this.dot, this.mark, this.trail); return this; }
  dispose() { this.scene.remove(this.sq, this.ring, this.dot, this.mark, this.trail); for (const m of [this.mesh, this.ring, this.dot, this.mark, this.trail]) { m.geometry.dispose(); m.material.dispose(); } this.maps.forEach(m => m.dispose()); }
  set visible(v) { this.sq.visible = v; } get visible() { return this.sq.visible; }
  squash(x, y, z, p) { const l = Math.hypot(x, y, z); if (l > .1) { this.ax.set(x / l, y / l, z / l); this.sv -= Math.min(9, p * .22); } }
  update(ball, pos, dt, cam, grav = 13) {
    const m = this.mesh, h = Math.min(dt, .033), R = this.R, w = ball.w, l = Math.hypot(w[0], w[1], w[2]);
    if (l > .01) m.quaternion.premultiply(this._q.setFromAxisAngle(this._a.set(...w).divideScalar(l), l * dt)).normalize();
    // Yay kimi əzilib-açılma
    this.sv += (-this.s * 900 - this.sv * 22) * h; this.s = Math.max(-.24, Math.min(.18, this.s + this.sv * h));
    this.sq.position.copy(pos);
    if (Math.abs(this.s) > .002) { // əzilmə oxu istənilən istiqamətdə: M = I + s·a·aᵀ
      const a = this.ax, s = this.s, k = 1 - s * .4, e = s * 1.4; this.sq.matrixAutoUpdate = false;
      this.sq.matrix.set(k + e * a.x * a.x, e * a.x * a.y, e * a.x * a.z, pos.x, e * a.y * a.x, k + e * a.y * a.y, e * a.y * a.z, pos.y, e * a.z * a.x, e * a.z * a.y, k + e * a.z * a.z, pos.z, 0, 0, 0, 1); this.sq.matrixWorldNeedsUpdate = true;
    } else this.sq.matrixAutoUpdate = true;
    const up = pos.y - R, vis = this.visible;
    this.ring.position.set(pos.x, .05, pos.z); this.ring.material.opacity = Math.min(.55, up * .25); this.ring.scale.setScalar(1 + up * .035); this.ring.visible = vis && up > .15;
    this.dot.position.set(pos.x, .045, pos.z); this.dot.material.opacity = .42 / (1 + up * .2); this.dot.visible = vis;
    const v = ball.v, t = (v[1] + Math.sqrt(Math.max(0, v[1] * v[1] + 2 * grav * Math.max(0, up)))) / grav; this.mark.visible = vis && this.showMark && up > 2.5;
    if (this.mark.visible) { this.mark.position.set(pos.x + v[0] * t * .93, .055, pos.z + v[2] * t * .93); this.mark.rotation.y += dt * 2; }
    // Sürətli topun arxasında kameraya baxan lent
    const sp = Math.hypot(v[0], v[1], v[2]), H = this.hist; if (dt > 0) { H.unshift([pos.x, pos.y, pos.z, Math.max(0, Math.min(1, (sp - 20) / 25))]); if (H.length > TR + 1) H.length = TR + 1; }
    this.trail.visible = vis && H.length > 2 && H.some(e => e[3] > 0); if (!this.trail.visible) return;
    for (let i = 0; i <= TR; i++) {
      const e = H[Math.min(i, H.length - 1)], n = H[Math.min(i + 1, H.length - 1)], d = this._a.set(e[0] - n[0], e[1] - n[1], e[2] - n[2]), c = this._c.set(cam.x - e[0], cam.y - e[1], cam.z - e[2]).cross(d), q = c.length() || 1, r = R * .8 * (1 - i / TR) * Math.min(1, Math.hypot(cam.x - e[0], cam.y - e[1], cam.z - e[2]) / 16) / q, o = i * 6;
      this.tp[o] = e[0] + c.x * r; this.tp[o + 1] = e[1] + c.y * r; this.tp[o + 2] = e[2] + c.z * r; this.tp[o + 3] = e[0] - c.x * r; this.tp[o + 4] = e[1] - c.y * r; this.tp[o + 5] = e[2] - c.z * r; this.ta[i * 2] = this.ta[i * 2 + 1] = e[3] * .35 * (1 - i / TR);
    }
    this.tg.attributes.position.needsUpdate = this.tg.attributes.a.needsUpdate = true;
  }
  clear() { this.hist.length = 0; this.s = this.sv = 0; }
}
