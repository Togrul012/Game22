// Stadionlar: tribunalar, dam və ya projektor dirəkləri, mənzərə, hava, ot, qapılar, ekranlar. Görünüşü data.js-dəki STADIUMS təyin edir.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { ARENA, PADS } from './physics.js';
import { TEAM, WEATHERS, STADIUMS } from './data.js';
import { t as tr, upper } from './i18n.js';

const PI = Math.PI; let W, L, R, GW, GH, GD, SW, SL, SR, TIERS; // SW, SL, SR: tribunanın daxili konturu
const FONT = '"Barlow Condensed", "Arial Narrow", Arial, sans-serif';
function dims(st) { ({ W, L, R, GW, GH, GD } = ARENA); SW = W + 7; SL = L + 8.5; SR = R + 7; TIERS = ALL.slice(0, st.n).map(t => ({ ...t })); if (st.rows) TIERS[0].rows = st.rows; }
let seed = 4242; const rng = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

export function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const measure = pts => { let s = 0; pts[0].s = 0; for (let i = 1; i < pts.length; i++) { s += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z); pts[i].s = s; } return pts; };
// Yumru künclü düzbucaqlı boyunca nöqtələr; d = meydandan kənara məsafə. part ±1: yalnız uzun yan tərəf
function path(hw, hl, r, d, seg = 10, part = 0) {
  const pts = [], cx = hw - r, cz = hl - r, rr = r + d, put = (sx, sz, a) => { const x = Math.cos(a), z = Math.sin(a); pts.push({ x: sx * cx + x * rr, z: sz * cz + z * rr, nx: x, nz: z }); };
  if (part) { const A = .7; for (let i = 0; i <= seg; i++) put(part, -part, part > 0 ? -A + A * i / seg : PI - A + A * i / seg); for (let i = 0; i <= seg; i++) put(part, part, part > 0 ? A * i / seg : PI + A * i / seg); return measure(pts); }
  for (const [sx, sz, a0] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) for (let i = 0; i <= seg; i++) put(sx, sz, (a0 + i / seg) * PI / 2);
  pts.push({ ...pts[0] }); return measure(pts);
}
function along(p, s) {
  let i = 1; while (i < p.length - 1 && p[i].s < s) i++;
  const a = p[i - 1], b = p[i], k = b.s > a.s ? Math.max(0, Math.min(1, (s - a.s) / (b.s - a.s))) : 0, m = (u, v) => u + (v - u) * k, nx = m(a.nx, b.nx), nz = m(a.nz, b.nz), l = Math.hypot(nx, nz) || 1;
  return { x: m(a.x, b.x), z: m(a.z, b.z), nx: nx / l, nz: nz / l };
}
const mesh3 = (pos, uv, idx) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; };

const ALL = [{ d0: 0, y0: 2.4, rows: 18, dd: .95, dy: .5, part: [0] }, { d0: 18.4, y0: 15.6, rows: 12, dd: .95, dy: .66, part: [0] }, { d0: 31.3, y0: 28.6, rows: 14, dd: .95, dy: .76, part: [0] }, { d0: 46.1, y0: 44.3, rows: 16, dd: .95, dy: .86, part: [1, -1] }];
const ROOF = 68, DIN = 21; // DIN: damın meydana baxan kənarı
// Profil [[d, y], ...] xətt boyunca çəkilir
function sweep(prof, seg, parts = [0], hw = SW, hl = SL, r = SR) {
  const pos = [], uv = [], idx = [];
  for (const part of parts) { let v = 0;
    for (let k = 0; k < prof.length - 1; k++) {
      const A = path(hw, hl, r, prof[k][0], seg, part), B = path(hw, hl, r, prof[k + 1][0], seg, part), len = Math.hypot(prof[k + 1][0] - prof[k][0], prof[k + 1][1] - prof[k][1]), o = pos.length / 3;
      A.forEach((a, i) => { pos.push(a.x, prof[k][1], a.z, B[i].x, prof[k + 1][1], B[i].z); uv.push(a.s, v, a.s, v + len); if (i) { const p = o + i * 2; idx.push(p - 2, p - 1, p, p, p - 1, p + 1); } });
      v += len;
    } }
  return mesh3(pos, uv, idx);
}
const steps = t => { const p = [[t.d0, t.y0]]; for (let i = 0; i < t.rows; i++) p.push([t.d0 + (i + 1) * t.dd, t.y0 + i * t.dy], [t.d0 + (i + 1) * t.dd, t.y0 + (i + 1) * t.dy]); return p; };
const TM = `#include <tonemapping_fragment>
#include <colorspace_fragment>`;

export class Stadium {
  // tier: { seg, px (ot xəritəsi px/m), mat, crowd (0..1), grass, fall, sky }
  constructor(scene, tier, weather, arena = 0) {
    seed = 4242; this.tier = tier; this.scene = scene; this.group = new THREE.Group(); scene.add(this.group); this.w = WEATHERS[weather]; this.trash = [];
    this.time = { value: 0 }; this.cheer = { value: 0 }; this.cheerCol = { value: new THREE.Color(1, 1, 1) }; this.amb = { value: new THREE.Vector3(...this.w.crowd) }; this.flash = { value: 0 }; this.lampK = { value: this.w.lamp };
    this.nextFlash = 4; this.noiseTex();
    this.make(arena);
    this.group.traverse(o => { if (o.isMesh && !o.userData.live) { o.updateMatrix(); o.matrixAutoUpdate = false; } if (o.isMesh && !o.material.transparent && o !== this.dome) o.renderOrder = 5; }); this.dome.renderOrder = 50; // yaxındakılar əvvəl çəkilir: arxada qalan piksellər boş yerə hesablanmır
  }
  make(arena) {
    this.st = STADIUMS[arena]; this.sign = upper(tr(this.st.name)); dims(this.st); this.sky(); this.pitch(); this.stands(); this.crowd(); this.boards(); this.roof(); this.goals(); this.pads(); this.screens(); this[this.st.bg](); const n0 = this.group.children.length; this.flags(); this.extra = this.group.children.slice(n0); if (this.tier.fx) this.blimp(); this.birds(14); if (this.tier.grass && this.st.surf === 'grass') this.grass3d(); if (this.w.rain || this.w.snow) this.fall();
  }
  dispose() { this.scene.remove(this.group); this.group.traverse(o => { o.geometry?.dispose(); if (o.isInstancedMesh) o.dispose(); const m = o.material; if (m) { for (const k of ['map', 'normalMap', 'emissiveMap', 'alphaMap']) m[k]?.dispose(); m.dispose(); } }); this.trash.forEach(t => t.dispose()); }
  add(geo, mat, live) { const m = new THREE.Mesh(geo, mat); if (live) m.userData.live = true; this.group.add(m); return m; }
  mat(o) { if (this.tier.mat !== 'lam') return new THREE.MeshStandardMaterial(o); const { metalness, roughness, envMapIntensity, normalMap, normalScale, ...r } = o; return new THREE.MeshLambertMaterial(r); }
  inst(geo, mat, list, live) { const m = new THREE.InstancedMesh(geo, mat, list.length); list.forEach((x, i) => m.setMatrixAt(i, x)); m.frustumCulled = false; if (live) m.userData.live = true; this.group.add(m); return m; }

  noiseTex() { // təkrarlanan küy: buludlar, göl ləkələri, alov
    const N = 256, d = new Uint8Array(N * N * 4), g = [8, 16, 32, 64, 128].map(n => ({ n, a: Float32Array.from({ length: n * n }, rng) }));
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let v = 0, w = .5; for (const { n, a } of g) { const u = x / N * n, t = y / N * n, i = u | 0, j = t | 0, fx = u - i, fy = t - j, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy), A = (p, q) => a[(q % n) * n + p % n]; v += w * ((A(i, j) * (1 - sx) + A(i + 1, j) * sx) * (1 - sy) + (A(i, j + 1) * (1 - sx) + A(i + 1, j + 1) * sx) * sy); w *= .5; } const o = (y * N + x) * 4; d[o] = d[o + 1] = d[o + 2] = v / .97 * 255; d[o + 3] = 255; }
    const t = this.noise = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; this.trash.push(t);
  }

  sky() {
    const w = this.w, V = c => ({ value: new THREE.Color(c) }), sun = new THREE.Vector3(...w.pos).normalize(); if (!w.sun) sun.set(-.5, .42, .76).normalize();
    const m = this.skyM = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, defines: this.tier.sky ? { FULL: 1 } : {},
      uniforms: { top: V(w.top), hor: V(w.hor), star: { value: w.star }, cloud: { value: w.cloud }, aur: { value: w.aurora || 0 }, sun: { value: sun }, day: { value: w.sun || 0 }, kc: V(w.key[0]), n: { value: this.noise }, t: this.time, fl: this.flash },
      vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 d;uniform vec3 top,hor,sun,kc;uniform float star,cloud,aur,day,t,fl;uniform sampler2D n;
        float h(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,37.72)))*43758.55);}
        void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(hor,top,pow(y,.42));float sd=max(dot(v,sun),0.);
        #ifdef FULL
        if(star>.01){float hz=smoothstep(.02,.4,y),mw=smoothstep(.42,.0,abs(dot(v,vec3(.62,.38,-.69))+.1))*texture2D(n,v.xy*1.3+v.z).r;c+=mw*mw*hz*star*vec3(.1,.12,.24);for(int i=0;i<2;i++){float g=i==0?190.:85.;vec3 q=floor(v*g);float s=h(q+float(i)*17.);vec3 f=fract(v*g)-.5;c+=step(i==0?.99-mw*.012:.9955,s)*smoothstep(i==0?.4:.24,.0,length(f))*mix(vec3(1.,.82,.62),vec3(.66,.8,1.),fract(s*999.))*hz*(i==0?1.3:2.6)*star*(.75+.25*sin(t*3.+s*9e3));}}
        if(day<.5&&star>.05){float md=smoothstep(.99955,.99975,sd);c+=md*vec3(1.3,1.25,1.1)*(.7+.5*texture2D(n,v.xy*6.).r)+pow(sd,300.)*.18;}
        if(aur>.0){float a=0.;for(int i=0;i<4;i++){float k=float(i);float w=texture2D(n,vec2(v.x/(y+.25)*.12+k*.13+t*.004,k*.21+t*.002)).r;a+=smoothstep(.1,.0,abs(v.z/(y+.25)*.3-(w-.5)*2.2-k*.35+.4))*(.5+.5*texture2D(n,vec2(v.x*2.+k,.3+t*.01)).r);}c+=a*mix(vec3(.05,1.,.45),vec3(.5,.15,1.),y)*smoothstep(.05,.3,y)*.42;}
        vec2 p=v.xz/(y+.12)*.09;float cl=texture2D(n,p+t*.0011).r*.62+texture2D(n,p*2.7-t*.0017).r*.38;float cv=smoothstep(.72-cloud*.42,.95-cloud*.3,cl)*smoothstep(.0,.16,y);
        vec3 cc=mix(hor*.75+top*.2+.012,kc,day*(.35+.65*cl))*(1.-.35*cl*(1.-day));c=mix(c,cc,cv*.88);c+=fl*(.35+cv)*vec3(.6,.7,1.);
        #endif
        if(day>.5)c+=kc*(smoothstep(.9992,.9997,sd)*14.+pow(sd,90.)*.55+pow(sd,8.)*.16);
        gl_FragColor=vec4(c,1.);
        #ifdef BAKE
        gl_FragColor.rgb=sqrt(clamp(c*.25,0.,1.));
        #else
        ${TM}
        #endif
        }` });
    this.dome = this.add(new THREE.SphereGeometry(620, 32, 20), m);
  }

  // Telefon: ulduz, bulud və şimal işığı bir dəfə küp şəklinə çəkilir, sonra piksel başına yalnız bir oxunuş qalır. Adi 8 bitlik format (kvadrat kök ilə): kəsr formatlı küpləri hər telefon düzgün çəkmir
  bakeSky(renderer) {
    if (!this.tier.flat || this.tier.nobake) return; const rt = this.skyRT = new THREE.WebGLCubeRenderTarget(this.tier.car ? 768 : 512, { generateMipmaps: false }), cam = new THREE.CubeCamera(1, 2000, rt), sc = new THREE.Scene(), old = this.dome.material, tm = renderer.toneMapping;
    old.defines.FULL = old.defines.BAKE = 1; old.needsUpdate = true; sc.add(new THREE.Mesh(this.dome.geometry, old)); renderer.toneMapping = THREE.NoToneMapping; cam.update(renderer, sc); renderer.toneMapping = tm; this.trash.push(rt);
    this.dome.material = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { m: { value: rt.texture }, fl: this.flash }, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform samplerCube m;uniform float fl;varying vec3 d;void main(){vec3 c=textureCube(m,vec3(-d.x,d.yz)).rgb;c*=c*4.;c+=fl*vec3(.25,.3,.45);gl_FragColor=vec4(c,1.);
      ${TM}
      }` }); old.dispose(); this.skyM = null;
  }

  pitch() {
    const X = W + 3, Z = L + GD + 2.5, S = Math.min(this.tier.px, 4096 / Z, Math.sqrt((this.tier.flat ? 3.2e6 : this.tier.people > 5e4 ? 2e7 : this.tier.car === 2 ? 11e6 : 5e6) / (4 * X * Z))), snow = this.w.snow ? 1 : 0, wet = this.w.wet ? 1 : 0, st = this.st, turf = st.surf === 'grass', neon = st.surf === 'neon', glow = neon || st.surf === 'lava'; // S: 1 metrdə piksel
    const map = this.pitchMap = canvasTex(Math.round(X * 2 * S), Math.round(Z * 2 * S), (c, w, h) => {
      const x = v => (v + X) * S, z = v => (v + Z) * S;
      c.fillStyle = st.edge; c.fillRect(0, 0, w, h); // kənar zolaq
      c.save(); c.beginPath(); c.roundRect(x(-W - .3), z(-L - .3), (W + .3) * 2 * S, (L + .3) * 2 * S, (R + .3) * S); c.clip();
      const nz6 = Math.ceil(L / 6); for (let i = -nz6; i < nz6; i++) { c.fillStyle = i & 1 ? st.b : st.a; c.fillRect(0, z(i * 6), w, 6 * S + 1); }
      if (neon) { c.strokeStyle = 'rgba(70,110,255,.28)'; c.lineWidth = .08 * S; c.beginPath(); for (let i = -60; i <= 60; i++) { c.moveTo(x(i * 3), 0); c.lineTo(x(i * 3), h); c.moveTo(0, z(i * 3)); c.lineTo(w, z(i * 3)); } c.stroke(); }
      if (st.surf === 'court') { c.fillStyle = 'rgba(140,59,46,.9)'; c.beginPath(); c.arc(x(0), z(0), 11 * S, 0, 7); c.fill(); for (const s of [-1, 1]) c.fillRect(x(-19), s > 0 ? z(L - 16) : z(-L), 38 * S, 16 * S); c.strokeStyle = 'rgba(10,14,20,.35)'; c.lineWidth = Math.max(1, .05 * S); for (let i = 0; i < 26; i++) { let a = rng() * w, b = rng() * h; c.beginPath(); c.moveTo(a, b); for (let k = 0; k < 7; k++) c.lineTo(a += (rng() - .5) * 5 * S, b += (rng() - .4) * 4 * S); c.stroke(); } }
      const dots = (n, f) => { for (let i = 0; i < n; i++) f(rng() * w, rng() * h, rng()); }, crack = (n, col, lw, len, jit) => { c.strokeStyle = col; c.lineWidth = lw * S; for (let i = 0; i < n; i++) { let a = rng() * w, b = rng() * h, d = rng() * 6.3; c.beginPath(); c.moveTo(a, b); for (let k = 0; k < len; k++) { d += (rng() - .5) * jit; c.lineTo(a += Math.cos(d) * 1.4 * S, b += Math.sin(d) * 1.4 * S); } c.stroke(); } };
      if (st.surf === 'lava') { crack(46, 'rgba(255,70,8,.28)', .34, 9, 2); crack(46, 'rgba(255,170,50,.75)', .07, 9, 2); }
      if (st.surf === 'ice') { crack(70, 'rgba(255,255,255,.4)', .05, 12, .5); crack(26, 'rgba(255,255,255,.16)', .5, 8, 1); }
      if (st.surf === 'asphalt') { crack(26, 'rgba(8,10,12,.5)', .06, 8, 1.6); dots(26, (x, y, r) => { c.fillStyle = 'rgba(10,12,14,.16)'; c.fillRect(x, y, (3 + r * 6) * S, (2 + r * 3) * S); }); }
      if (st.surf === 'dust') dots(60, (x, y, r) => { const q = (.4 + r * r * 2.6) * S; c.fillStyle = 'rgba(30,32,38,.2)'; c.beginPath(); c.arc(x, y, q, 0, 7); c.fill(); c.strokeStyle = 'rgba(235,238,245,.22)'; c.lineWidth = q * .22; c.beginPath(); c.arc(x, y, q, .6, 3.6); c.stroke(); });
      if (st.surf === 'sand') { c.strokeStyle = 'rgba(110,76,30,.13)'; c.lineWidth = .16 * S; for (let y = 0; y < h; y += 1.1 * S) { c.beginPath(); for (let x = 0; x <= w; x += 2 * S) c.lineTo(x, y + Math.sin(x / S * .32 + y / S * .5) * .45 * S); c.stroke(); } }
      if (st.surf === 'candy') dots(900, (x, y, r) => { c.save(); c.translate(x, y); c.rotate(r * 40); c.globalAlpha = .55; c.fillStyle = ['#fff', '#ffe14d', '#59c8ff', '#8b5cf6', '#6fe3a0'][r * 997 % 5 | 0]; c.beginPath(); c.roundRect(0, 0, .7 * S, .2 * S, .1 * S); c.fill(); c.restore(); });
      if (turf) for (let i = -11; i < 11; i++) if (i & 1) { c.fillStyle = 'rgba(255,255,200,.045)'; c.fillRect(x(i * 8), 0, 8 * S, h); }
      for (let i = 0; i < (neon ? 0 : turf ? 1100 : 300); i++) { c.fillStyle = i & 1 ? 'rgba(20,50,8,.05)' : 'rgba(190,220,90,.035)'; c.beginPath(); c.ellipse(rng() * w, rng() * h, (1 + rng() * 4) * S, (.6 + rng() * 2.4) * S, rng() * 3, 0, 7); c.fill(); }
      if (turf) for (const s of [-1, 1]) for (let i = 0; i < 26; i++) { c.fillStyle = 'rgba(96,84,48,.055)'; c.beginPath(); c.ellipse(x((rng() - .5) * 12), z(s * (L - 2 - rng() * 6)), (1 + rng() * 2.5) * S, (.5 + rng()) * S, rng() * 3, 0, 7); c.fill(); } // qapı ağzında tapdanmış yer
      c.restore();
      c.strokeStyle = st.line; c.lineWidth = (neon ? .34 : .24) * Math.max(S, 7.5); if (neon) { c.shadowColor = '#20b8ff'; c.shadowBlur = S * .9; } const line = f => { c.beginPath(); f(); c.stroke(); };
      line(() => c.roundRect(x(-W + 1.2), z(-L + .01), (W - 1.2) * 2 * S, (L - .01) * 2 * S, (R - 1.2) * S)); line(() => { c.moveTo(x(-W + 1.2), z(0)); c.lineTo(x(W - 1.2), z(0)); });
      line(() => c.arc(x(0), z(0), 11 * S, 0, 7)); c.fillStyle = c.strokeStyle; c.beginPath(); c.arc(x(0), z(0), .4 * S, 0, 7); c.fill();
      c.save(); c.globalAlpha = .13; c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 ${5.2 * S}px ${FONT}`; for (const s of [-1, 1]) { c.save(); c.translate(x(s * 24), z(0)); c.rotate(-s * PI / 2); c.fillText(this.sign, 0, 0); c.restore(); } c.restore();
      for (const s of [-1, 1]) {
        c.fillStyle = c.strokeStyle; const box = (a, d) => line(() => { c.moveTo(x(-a), z(s * L)); c.lineTo(x(-a), z(s * (L - d))); c.lineTo(x(a), z(s * (L - d))); c.lineTo(x(a), z(s * L)); });
        box(19, 16); box(12.5, 6); c.beginPath(); c.arc(x(0), z(s * (L - 11.5)), .34 * S, 0, 7); c.fill();
        c.save(); c.beginPath(); s > 0 ? c.rect(0, 0, w, z(L - 16)) : c.rect(0, z(-L + 16), w, h); c.clip(); line(() => c.arc(x(0), z(s * (L - 11.5)), 8.5 * S, 0, 7)); c.restore();
        c.fillStyle = s > 0 ? '#7a3a16' : '#173a86'; c.fillRect(x(-GW), s > 0 ? z(L) : z(-L - GD), GW * 2 * S, GD * S); c.strokeRect(x(-GW), z(s * L), GW * 2 * S, .01); // qapının içi komanda rəngində
      }
      if (this.tier.flat) { // projektorların işıq ləkələri və kənarların kölgəsi
        const pool = (px, pz, r, col) => { const g = c.createRadialGradient(x(px), z(pz), 0, x(px), z(pz), r * S); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x(px - r), z(pz - r), r * 2 * S, r * 2 * S); }, k = this.w.lamp;
        c.globalCompositeOperation = 'source-over'; const e = c.createRadialGradient(w / 2, h / 2, h * .2, w / 2, h / 2, h * .62); e.addColorStop(0, 'rgba(0,6,14,0)'); e.addColorStop(1, `rgba(0,6,14,${(.22 + k * .3).toFixed(2)})`); c.fillStyle = e; c.fillRect(0, 0, w, h);
        c.globalCompositeOperation = 'lighter'; if (k > .3) for (const sx of [-1, 1]) for (const sz of [-1, 0, 1]) pool(sx * W * .45, sz * L * .62, 25, `rgba(120,140,110,${(.2 * k).toFixed(2)})`); c.globalCompositeOperation = 'source-over';
      }
    });
    // Ot teksturası: minlərlə xırda çubuq, sonra normal xəritəsi
    const N = this.tier.car === 2 ? 512 : 256, hc = document.createElement('canvas'); hc.width = hc.height = N; const h = hc.getContext('2d', { willReadFrequently: true });
    h.fillStyle = '#555'; h.fillRect(0, 0, N, N);
    for (let i = 0; i < N * N / 18; i++) {
      const x = rng() * N, y = rng() * N, a = rng() * 6.3, l = 5 + rng() * 11, v = 40 + rng() * 200 | 0; h.strokeStyle = `rgb(${v},${v},${v})`; h.lineWidth = 1 + rng() * 1.4;
      for (const ox of [0, -N, N]) for (const oy of [0, -N, N]) if (x + ox > -20 && x + ox < N + 20 && y + oy > -20 && y + oy < N + 20) { h.beginPath(); h.moveTo(x + ox, y + oy); h.lineTo(x + ox + Math.cos(a) * l, y + oy + Math.sin(a) * l); h.stroke(); }
    }
    const rep = t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = this.tier.car === 2 ? 8 : 4; this.trash.push(t); return t; }, detail = { value: rep(new THREE.CanvasTexture(hc)) }, o = { map, ...(neon ? { emissive: 0xffffff, emissiveMap: map, emissiveIntensity: .8 } : glow ? { emissive: 0xffffff, emissiveMap: map, emissiveIntensity: .5 } : {}), roughness: neon ? .3 : st.surf === 'ice' ? .16 : turf ? .96 : .97, metalness: 0, envMapIntensity: wet || st.surf === 'ice' ? 1 : .1 };
    if (this.tier.mat !== 'lam' && turf) {
      const src = h.getImageData(0, 0, N, N).data, nd = new ImageData(N, N), at = (x, y) => src[((y & N - 1) * N + (x & N - 1)) * 4];
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const o = (y * N + x) * 4, dx = (at(x - 1, y) - at(x + 1, y)) / 90, dy = (at(x, y - 1) - at(x, y + 1)) / 90, l = 1 / Math.hypot(dx, dy, 1); nd.data[o] = 127.5 + dx * l * 127; nd.data[o + 1] = 127.5 - dy * l * 127; nd.data[o + 2] = 127.5 + l * 127; nd.data[o + 3] = 255; }
      const nc = document.createElement('canvas'); nc.width = nc.height = N; nc.getContext('2d').putImageData(nd, 0, 0);
      o.normalMap = rep(new THREE.CanvasTexture(nc)); const k = N / 512 * 2.4; o.normalMap.repeat.set(X * 2 / k, Z * 2 / k); o.normalScale = new THREE.Vector2(.75, .75).multiplyScalar(wet ? .5 : 1);
    }
    const lg = new THREE.Color(0), cf = (hex, k) => new THREE.Color(hex).multiplyScalar(k / PI), w = this.w; lg.add(cf(w.key[0], w.key[1] * new THREE.Vector3(...w.pos).normalize().y)).add(cf(w.fill[0], w.fill[1] * .7)).add(cf(w.hemi[0], w.hemi[2] * 2)); if (glow) lg.addScalar(neon ? .75 : .5);
    // Telefonda işıq bir dəfə hesablanıb rəngə vurulur: meydan ekranın yarısını tutur, piksel başına hesablama ən bahalı yerdir
    const flat = this.tier.flat, hw = new THREE.Color(w.hor).lerp(new THREE.Color(w.lamp > .5 ? 0x9fb4d8 : w.top), .3), mat = flat ? new THREE.MeshBasicMaterial({ map, color: lg }) : this.mat(o), nz = { value: this.noise }, k = (N / 512 * 2.4).toFixed(2);
    mat.onBeforeCompile = s => {
      s.uniforms.uDetail = detail; s.uniforms.uNz = nz; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vG;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvG=position.xz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vG;uniform sampler2D uDetail,uNz;float puddle=0.;')
        // İki fərqli miqyas təkrarlanan naxışı gizlədir
        .replace('#include <map_fragment>', `#include <map_fragment>
          float ln0=smoothstep(.55,.8,min(diffuseColor.r,diffuseColor.b));float gd=texture2D(uDetail,vG/${k}).r;${neon ? '' : st.surf === 'ice' ? 'diffuseColor.rgb*=.94+gd*.12;' : !turf ? 'diffuseColor.rgb*=.8+gd*.4;' : flat ? 'diffuseColor.rgb*=(.34+gd*1.05)*vec3(1.,.86,.8);' : 'float ge=texture2D(uDetail,vG/9.7).r;diffuseColor.rgb*=(.36+gd+(ge-.45)*.55)*vec3(1.,.86,.8);'}
          ${snow ? 'float sn=smoothstep(.3,.62,texture2D(uNz,vG*.021).r+gd*.28);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.66,.71,.8)*(.72+gd*.5),sn*.93);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.03,.16,.5),ln0);' : ''}
          ${wet ? 'puddle=smoothstep(.56,.7,texture2D(uNz,vG*.027).r);diffuseColor.rgb*=mix(.72,.42,puddle);' + (flat ? `diffuseColor.rgb+=vec3(${hw.toArray().map(v => (v * .5).toFixed(3))})*puddle;` : '') : ''}`)
        .replace('#include <roughnessmap_fragment>', `float roughnessFactor=roughness;${wet ? 'roughnessFactor=mix(.42,.07,puddle);' : ''}`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${wet ? 'normal=normalize(mix(normal,normalize(vNormal),puddle*.93));' : ''}`);
    };
    mat.customProgramCacheKey = () => 'pitch' + snow + wet + N + st.surf + !!flat + (wet ? hw.getHexString() : '');
    const g = this.add(new THREE.PlaneGeometry(X * 2, Z * 2).rotateX(-PI / 2), mat); g.receiveShadow = true; this.grass = mat; this.pitchHalf = [X, Z];
    this.add(new THREE.PlaneGeometry(1400, 1400).rotateX(-PI / 2), this.mat({ color: snow ? 0x8d98a6 : st.ground ?? (this.w.sun ? 0x4a5148 : 0x101316), roughness: 1 })).position.y = -.1;
  }

  stands() {
    const conc = this.mat({ color: this.st.conc, roughness: .9, side: THREE.DoubleSide, envMapIntensity: .7 }), dark = this.mat({ color: 0x1a1f27, roughness: .7, metalness: .2, side: THREE.DoubleSide }), sg = this.tier.seg, [A, B, C] = TIERS, end = t => [t.d0 + t.rows * t.dd, t.y0 + t.rows * t.dy], [ad, ay] = end(A);
    if (this.tier.crowd >= .1) this.add(mergeGeometries(TIERS.map(t => sweep(steps(t), sg, t.part))), conc); this.stairs(end);
    const out = ([d, y], h = 2.2) => sweep([[d, y], [d + 1.2, y], [d + 1.2, y + h], [d + 1.4, y + h], [d + 1.4, 0]], sg), geo = [sweep([[0, 0], [0, A.y0 + .5]], sg)], rib = [], lit = [];
    // Hər mərtəbənin arxası: növbəti mərtəbəyə qədər keçid, onun qabağında LED lent, altında işıq zolağı
    TIERS.forEach((t, i) => { const [d, y] = end(t), N = TIERS[i + 1]; if (!N) { if (t.part[0] === 0) geo.push(out([d, y])); return; }
      if (N.part[0] !== 0) geo.push(out([d, y])); const e = N.part[0] ? 1.2 : 3; geo.push(sweep([[d + (N.part[0] ? 1.2 : 0), y + (N.part[0] ? 1 : 0)], [d + 3, y + .1 + (N.part[0] ? .9 : 0)], [d + 3, N.y0 - 2.4], [N.d0 - .25, N.y0 - 2.4]], sg, N.part));
      rib.push(sweep([[N.d0 - .27, N.y0 - 1.5], [N.d0 - .27, N.y0 + .3]], sg, N.part)); lit.push(sweep([[d + 2.8, N.y0 - 2.52], [d + (e > 2 ? 1.9 : 2), N.y0 - 2.52]], sg, N.part)); });
    const Q = TIERS.at(-1); if (Q.part[0]) { const [cd, cy] = end(Q), top = this.st.roof ? ROOF - 2 : cy + 3; // yalnız yanlarda olan üst mərtəbə: arxa divar və yan divarlar
      geo.push(sweep([[cd, cy], [cd + 1.5, cy], [cd + 1.5, top], [cd + 1.5, 0]], sg, Q.part), ...Q.part.flatMap(p => { const pr = [[Q.d0 - .2, 0], [Q.d0 - .2, Q.y0], [cd, cy], [cd + 1.5, cy + 3], [cd + 1.5, 0]], P = pr.map(([d]) => path(SW, SL, SR, d, 2, p)); return [0, P[0].length - 1].map(e => mesh3(pr.flatMap(([, y], i) => [P[i][e].x, y, P[i][e].z]), pr.flatMap(() => [0, 0]), [0, 1, 2, 0, 2, 3, 0, 3, 4])); })); }
    this.add(mergeGeometries(geo), dark); if (!B) return;
    this.add(mergeGeometries(rib), this.led([tr('NİTRO FIRTINASI'), this.sign, tr('KÜR NİTRO'), tr('XƏZƏR TURBO'), tr('QAFQAZ MOTORS')], '#0b1730', '#ffffff', 1.3, .7));
    this.add(mergeGeometries(lit), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.7, 1).multiplyScalar(this.w.sun ? .5 : 1), side: THREE.DoubleSide }));
    this.lodge(sg, ad, ay, B); if (C && C.part[0] === 0) this.lodge(sg, ...end(B), C);
  }
  lodge(sg, ad, ay, B) { // şüşə lojalar: işıqlı pəncərələr
    const box = canvasTex(512, 64, (c, w, h) => { for (let i = 0; i < 16; i++) { const v = .55 + rng() * .45; c.fillStyle = `rgb(${255 * v | 0},${205 * v | 0},${140 * v | 0})`; c.fillRect(i * 32, 0, 30, h); c.fillStyle = 'rgba(20,16,12,.8)'; for (let k = 0; k < 3; k++) { const x = i * 32 + 4 + rng() * 22; c.fillRect(x, 34, 5, 30); c.beginPath(); c.arc(x + 2.5, 29, 4, 0, 7); c.fill(); } c.fillStyle = '#12161c'; c.fillRect(i * 32 + 30, 0, 2, h); } });
    box.wrapS = THREE.RepeatWrapping; const lg = sweep([[ad + 2.95, ay + .4], [ad + 2.95, B.y0 - 2.6]], sg); { const u = lg.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) / 32, u.getY(i) / 1.2); } this.add(lg, new THREE.MeshBasicMaterial({ map: box, side: THREE.DoubleSide, color: new THREE.Color(1.3, 1.3, 1.3) }));
  }
  stairs() { // pilləkənlər
    const st = [], q = new THREE.Object3D();
    for (const t of TIERS) for (const part of t.part) { const p = path(SW, SL, SR, t.d0, 10, part), total = p.at(-1).s, run = t.rows * t.dd, rise = t.rows * t.dy, n = part ? 12 : 30; for (let i = 0; i < n; i++) { const a = along(p, (i + .5) / n * total); q.position.set(a.x + a.nx * run / 2, t.y0 + rise / 2 + .06, a.z + a.nz * run / 2); q.rotation.set(0, Math.atan2(a.nx, a.nz), 0, 'YXZ'); q.rotateX(-Math.atan2(rise, run)); q.scale.set(1, 1, Math.hypot(run, rise)); q.updateMatrix(); st.push(q.matrix.clone()); } }
    this.inst(new THREE.BoxGeometry(1.1, .12, 1), this.mat({ color: 0x7c838c, roughness: .9 }), st);
  }

  crowd() {
    let k = this.tier.crowd;
    if (k < .1) { // telefon: azarkeşlər tək təkrarlanan şəkildir, hər sütun öz ritmi ilə tullanır. Şəffaf təbəqə yoxdur
      // Şəkildə yalnız forma var: R işıqlıq, G geyim, B dəri. Rəngi şeyder hər yer üçün ayrıca seçir, ona görə naxış təkrarlanmır
      const N = 24, RW = 8, map = canvasTex(768, 512, (c, w, h) => {
        c.fillStyle = 'rgb(26,0,0)'; c.fillRect(0, 0, w, h); const shirt = v => `rgb(${v | 0},255,0)`, skin = v => `rgb(${v | 0},0,255)`, plain = v => `rgb(${v | 0},0,0)`;
        for (let r = 0; r < RW; r++) for (let i = 0; i < N; i++) {
          const x = i * 32 + 16 + (rng() - .5) * 4, y = r * 64 + 7 + rng() * 5, z = .82 + rng() * .22, up = rng(), b = 150 + rng() * 90; c.fillStyle = plain(50); c.fillRect(i * 32 + 3, r * 64 + 52, 26, 12); if (rng() < .1) { c.fillStyle = plain(70); c.beginPath(); c.roundRect(i * 32 + 5, r * 64 + 32, 22, 24, 4); c.fill(); continue; }
          const g = c.createLinearGradient(x - 12, 0, x + 12, 0); g.addColorStop(0, shirt(b * .55)); g.addColorStop(.42, shirt(b)); g.addColorStop(1, shirt(b * .5)); c.fillStyle = g; c.beginPath(); c.moveTo(x - 12 * z, y + 57); c.lineTo(x - 11 * z, y + 27); c.quadraticCurveTo(x - 9 * z, y + 20, x, y + 19); c.quadraticCurveTo(x + 9 * z, y + 20, x + 11 * z, y + 27); c.lineTo(x + 12 * z, y + 57); c.fill();
          c.lineCap = 'round'; const arm = (sx, on) => { c.lineWidth = 5.5 * z; c.strokeStyle = shirt(b * .72); c.beginPath(); c.moveTo(x + sx * 10 * z, y + 26); if (on) { c.lineTo(x + sx * 14 * z, y + 13); c.stroke(); c.lineWidth = 4 * z; c.strokeStyle = skin(205); c.beginPath(); c.moveTo(x + sx * 14 * z, y + 12); c.lineTo(x + sx * 12 * z, y + 1); } else { c.lineTo(x + sx * 12.5 * z, y + 44); c.stroke(); c.strokeStyle = skin(165); c.lineWidth = 4 * z; c.beginPath(); c.moveTo(x + sx * 12 * z, y + 45); c.lineTo(x + sx * 5 * z, y + 49); } c.stroke(); };
          arm(-1, up < .22); arm(1, up < .3); c.fillStyle = skin(150); c.fillRect(x - 3, y + 15, 6, 7); c.fillStyle = skin(225); c.beginPath(); c.ellipse(x, y + 11, 6.4 * z, 7.6 * z, 0, 0, 7); c.fill(); c.fillStyle = rng() < .22 ? shirt(b) : plain(18 + rng() * 60); c.beginPath(); c.ellipse(x, y + 8.5, 7.1 * z, 6.4 * z, 0, PI * .97, PI * 2.03); c.fill();
        } }, false);
      map.wrapS = map.wrapT = THREE.RepeatWrapping; map.anisotropy = 4; this.trash.push(map); const g = mergeGeometries(TIERS.map((t, ti) => { const q = sweep([[t.d0, t.y0 + .45], [t.d0 + t.rows * t.dd, t.y0 + t.rows * t.dy + .45]], this.tier.seg, t.part), u = q.attributes.uv, k = RW * Math.hypot(t.dd, t.dy), sh = new Float32Array(u.count); for (let i = 0; i < u.count; i++) { sh[i] = u.getY(i) > .01 ? .5 - ti * .06 : 1.12 - ti * .12; u.setXY(i, u.getX(i) / (N * .62), u.getY(i) / k); } q.setAttribute('sh', new THREE.BufferAttribute(sh, 1)); return q; }));
      this.add(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { map: { value: map }, t: this.time, cheer: this.cheer, cheerCol: this.cheerCol, amb: this.amb }, vertexShader: 'attribute float sh;varying vec2 u;varying float vS,vZ;void main(){u=uv;vS=sh;vZ=position.z;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: `uniform sampler2D map;uniform float t,cheer;uniform vec3 cheerCol,amb;varying vec2 u;varying float vS,vZ;void main(){vec2 id=floor(u*vec2(${N}.,${RW}.));float h=fract(sin(dot(id,vec2(12.98,78.23)))*4375.85),h2=fract(h*57.31),h3=fract(h*171.7);
          float j=max(0.,sin(t*(3.+h*3.+cheer*4.)+h*6.28))*(.006+cheer*.04)*step(.6-cheer*.55,h);vec4 m=texture2D(map,u-vec2(0.,j));
          vec3 o=h2<.62?vec3(.72,.72,.74):h2<.72?vec3(.05,.06,.08):h2<.8?vec3(.42,.02,.03):h2<.88?vec3(.55,.36,.04):h2<.94?vec3(.05,.2,.1):vec3(.2,.26,.34);vec3 s=h2<.52?mix(vec3(.008,.07,.95),vec3(1.,.1,.005),step(0.,vZ/60.+h3*1.1-.55)):o;
          s=mix(s,vec3(.045,.05,.06),.12+.42*h3)*(.6+.55*h);vec3 c=m.r*(s*m.g+mix(vec3(.6,.32,.2),vec3(.22,.1,.055),h3*h3)*m.b+vec3(.1)*max(0.,1.-m.g-m.b))*amb*vS*.95;c+=c*cheerCol*cheer*1.3;
          c+=step(.985,fract(h*7.3+t*(.07+cheer*.2)))*smoothstep(.12,.0,length((fract(u*vec2(${N}.,${RW}.))-.5)*vec2(.5,1.)))*vec3(3.5);gl_FragColor=vec4(c,1.);
          ${TM}
          }` })); return;
    }    // 8 pozalı atlas: R = işıqlıq, G = köynək maskası, B = dəri maskası
    const cell = 128, map = canvasTex(cell * 8, 256, c => {
      c.scale(2, 2);
      for (let i = 0; i < 8; i++) {
        c.save(); c.translate(i * 64 + 32, 0); const shirt = v => `rgb(${v},255,0)`, skin = v => `rgb(${v},0,255)`, plain = v => `rgb(${v},0,0)`;
        const limb = (x0, y0, x1, y1, w, s) => { c.strokeStyle = s; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); };
        c.fillStyle = plain(55); c.beginPath(); c.roundRect(-12, 86, 11, 42, 3); c.roundRect(1, 86, 11, 42, 3); c.fill(); c.fillStyle = plain(120); c.fillRect(-13, 122, 12, 6); c.fillRect(1, 122, 12, 6);
        const up = i % 4 === 1, one = i % 4 === 2;
        if (up) { limb(-13, 50, -22, 28, 8, shirt(165)); limb(13, 50, 22, 28, 8, shirt(165)); limb(-22, 28, -19, 9, 6, skin(200)); limb(22, 28, 19, 9, 6, skin(200)); }
        else if (one) { limb(-13, 50, -18, 72, 8, shirt(150)); limb(13, 50, 23, 30, 8, shirt(165)); limb(23, 30, 20, 10, 6, skin(200)); }
        else { limb(-13, 50, -17, 72, 8, shirt(150)); limb(13, 50, 17, 72, 8, shirt(150)); limb(-17, 72, -5, 78, 6, skin(170)); limb(17, 72, 5, 78, 6, skin(170)); }
        const g = c.createLinearGradient(-16, 0, 16, 0); g.addColorStop(0, shirt(130)); g.addColorStop(.45, shirt(225)); g.addColorStop(1, shirt(120)); c.fillStyle = g; c.beginPath(); c.roundRect(-16, 44, 32, 48, 9); c.fill();
        c.fillStyle = shirt(150); c.fillRect(-16, 78, 32, 12); if (i === 3 || i === 5) { c.fillStyle = plain(235); c.fillRect(-16, 58, 32, 7); }
        c.fillStyle = skin(215); c.fillRect(-5, 36, 10, 11); c.beginPath(); c.ellipse(0, 28, 10, 12, 0, 0, 7); c.fill(); c.fillStyle = skin(80); c.fillRect(-5, 27, 3, 2); c.fillRect(2, 27, 3, 2); c.fillRect(-3, 34, 6, 1.6);
        c.fillStyle = plain(30 + i * 9); c.beginPath(); c.ellipse(0, 21, 11, 8, 0, PI, 0); c.fill(); if (i & 1) c.fillRect(-11, 20, 22, 4); if (i === 0) { c.fillRect(-11, 20, 4, 20); c.fillRect(7, 20, 4, 20); }
        if (i > 5) { c.fillStyle = shirt(230); c.fillRect(-15, 40, 30, 8); c.fillStyle = plain(240); c.fillRect(-6, 40, 5, 8); } // şərf
        c.restore();
      }
    }, false); map.anisotropy = 1; this.trash.push(map);
    let seats = 0; for (const t of TIERS) for (const part of t.part) seats += path(SW, SL, SR, t.d0 + t.rows * t.dd / 2, 10, part).at(-1).s / .84 * t.rows; k = Math.min(k, (this.tier.people || 4e4) / seats); // böyük stadionda da çəkilən adam sayı cihazın gücündən çox olmur
    const rows = [], c = new THREE.Color(), tA = new THREE.Color(TEAM[0]), tB = new THREE.Color(TEAM[1]), others = ['#e8eaed', '#30343c', '#b3202c', '#d9b62e', '#6d7885', '#1f6e4a', '#efe3d0'].map(h => new THREE.Color(h));
    for (const t of TIERS) for (const part of t.part) for (let r = 0; r < t.rows; r++) {
      const p = path(SW, SL, SR, t.d0 + (r + .55) * t.dd, 10, part), total = p.at(-1).s, n = Math.floor(total / .84), st = part ? 12 : 30;
      for (let i = 0; i < n; i++) {
        const f = (i + .5) / n; if (Math.abs((f * st) % 1 - .5) < .045 || rng() < .08 || rng() > k) continue; // pilləkən və boş yerlər
        const a = along(p, f * total + (rng() - .5) * .16), side = a.z / 75 + (rng() - .5) * 1.1, m = rng(); // fanatlar öz qapısı arxasında toplaşır
        c.copy(m < .5 ? (side < 0 ? tA : tB) : others[rng() * others.length | 0]).lerp(new THREE.Color(.22, .23, .26), .1 + rng() * .28).multiplyScalar(.5 + rng() * .5); rows.push([a.x, t.y0 + r * t.dy, a.z, Math.atan2(-a.nx, -a.nz), c.r, c.g, c.b, rng()]);
      }
    }
    for (let i = rows.length - 1; i > 0; i--) { const j = rng() * (i + 1) | 0; [rows[i], rows[j]] = [rows[j], rows[i]]; } // sayı azaldanda bərabər seyrəlsin
    const g = new THREE.InstancedBufferGeometry(), wide = 1 + (1 - k) * .65, q = new THREE.PlaneGeometry(.95 * wide, 1.75).translate(0, .87, 0); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv);
    const A = new Float32Array(rows.length * 4), B = new Float32Array(rows.length * 4); rows.forEach((o, i) => { A.set(o.slice(0, 4), i * 4); B.set(o.slice(4), i * 4); });
    g.setAttribute('aPos', new THREE.InstancedBufferAttribute(A, 4)); g.setAttribute('aCol', new THREE.InstancedBufferAttribute(B, 4)); this.crowdMax = g.instanceCount = rows.length; this.crowdGeo = g; this.wave = { value: -9 };
    this.add(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { map: { value: map }, t: this.time, cheer: this.cheer, cheerCol: this.cheerCol, amb: this.amb, wave: this.wave },
      vertexShader: `attribute vec4 aPos,aCol;uniform float t,cheer,wave;varying vec2 vUv;varying vec3 vC;varying float vR,vS;
        void main(){float r=aCol.w,r2=fract(r*37.7),r3=fract(r*91.3),wild=step(r2,.12+cheer*.88);
        float jump=abs(sin(t*(3.2+r3*2.4+cheer*3.)+r*6.28))*wild*(.07+cheer*.42);
        // Meksika dalğası: meydanın ətrafında dövrə vurur
        float an=atan(aPos.z,aPos.x*1.45),wv=smoothstep(.42,.0,abs(an-wave));
        float pose=floor(r3*8.);if((cheer>.25&&r2<.8)||wv>.35)pose=mod(floor(r3*2.),2.)*4.+1.;
        vUv=vec2((uv.x+pose)/8.,uv.y);vC=aCol.rgb;vec3 p=position;p.x+=sin(t*1.7+r*20.)*.05*p.y;p.y+=jump+wv*.5;p*=.9+r3*.18;
        float a=aPos.w,c=cos(a),s=sin(a);vec3 w=vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c)+aPos.xyz;
        vS=.36+.24*smoothstep(66.,5.,aPos.y);float fl=fract(r*13.7+t*(.09+cheer*.25));vR=step(.985,fl)*step(.6,r3); // telefon işıqları
        gl_Position=projectionMatrix*modelViewMatrix*vec4(w,1.);}`,
      fragmentShader: `uniform sampler2D map;uniform float cheer;uniform vec3 cheerCol,amb;varying vec2 vUv;varying vec3 vC;varying float vR,vS;
        void main(){vec4 m=texture2D(map,vUv);if(m.a<.5)discard;float sh=step(.5,m.g)*step(m.b,.5),sk=step(.5,m.b);
        vec3 c=mix(vec3(.16,.13,.12),vec3(.62,.4,.29),sk);c=mix(c,vC,sh);float cx=fract(vUv.x*8.)-.5;c*=m.r*1.25*vS*amb*(.55+.5*smoothstep(0.,.75,vUv.y))*(1.08-1.5*abs(cx+.06));c+=c*cheerCol*cheer*.8;
        c+=vR*vec3(5.)*smoothstep(.09,.0,length((fract(vUv*vec2(8.,1.))-vec2(.5,.62))*vec2(.55,1.)));gl_FragColor=vec4(c,1.);
        ${TM}
        }` })).frustumCulled = false;
  }
  setCrowd(k) { if (this.crowdGeo) this.crowdGeo.instanceCount = Math.floor(this.crowdMax * k); }

  led(words, bg, fg, gain, speed, height = 1.8) { // sürüşən LED yazı
    const big = this.tier.car > 0 && !this.tier.flat, W0 = big ? 4096 : 2048, tex = canvasTex(W0, W0 / 32, (c, w, h) => {
      const s = h / 128; c.fillStyle = bg; c.fillRect(0, 0, w, h); c.textAlign = 'center'; c.textBaseline = 'middle';
      words.forEach((t, i) => { const x = (i + .5) * w / words.length; c.fillStyle = fg; c.font = `800 ${104 * s}px ${FONT}`; c.fillText(t, x, h * .55, w / words.length - 90 * s); c.fillStyle = i & 1 ? '#ff5a08' : '#2f74ff'; c.fillRect((i + 1) * w / words.length - 14 * s, 22 * s, 28 * s, h - 44 * s); });
      if (big) { c.fillStyle = 'rgba(0,0,0,.16)'; for (let x = 0; x < w; x += 4) c.fillRect(x, 0, 1, h); for (let y = 0; y < h; y += 4) c.fillRect(0, y, w, 1); }
    }); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; this.trash.push(tex);
    return new THREE.ShaderMaterial({ uniforms: { map: { value: tex }, t: this.time, cheer: this.cheer, cheerCol: this.cheerCol }, side: THREE.DoubleSide,
      vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform sampler2D map;uniform float t,cheer;uniform vec3 cheerCol;varying vec2 vUv;void main(){float h=${height.toFixed(2)};vec2 u=vec2((vUv.x+t*${speed.toFixed(2)})/(h*32.),fract(vUv.y/h+.0001));
        vec3 c=texture2D(map,u).rgb*${gain.toFixed(2)};c=mix(c,cheerCol*(1.2+1.4*step(.5,fract(vUv.x*.12-t*2.2))),step(.02,cheer)*min(1.,cheer*1.5));gl_FragColor=vec4(c,1.);
        ${TM}
        }` });
  }

  boards() { // meydanın kənarındakı LED lövhələr və şüşə: qapı ağzında açıqdır
    const sg = Math.max(8, this.tier.seg), wallGeo = (y0, y1) => {
      const pts = path(W, L, R, .02, sg), pos = [], uv = [], idx = [], quad = (a, b) => { const o = pos.length / 3; pos.push(a.x, y0, a.z, a.x, y1, a.z, b.x, y0, b.z, b.x, y1, b.z); uv.push(a.s, 0, a.s, y1 - y0, b.s, 0, b.s, y1 - y0); idx.push(o, o + 1, o + 2, o + 2, o + 1, o + 3); };
      for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i]; if (Math.abs(a.z - b.z) < .01 && Math.abs(a.x - b.x) > 20) { const s = Math.sign(b.x - a.x), len = v => a.s + Math.abs(v - a.x); quad(a, { x: -s * GW, z: a.z, s: len(-s * GW) }); quad({ x: s * GW, z: a.z, s: len(s * GW) }, b); } else quad(a, b); }
      return mesh3(pos, uv, idx);
    };
    this.add(wallGeo(.06, 1.25), this.led([tr('QOL!'), this.sign, tr('NİTRO FIRTINASI'), tr('ODLAR NİTRO')], '#071022', '#ffffff', 1.05, -1.1, 1.19));
    const rail = this.mat({ color: 0xdfe4ea, metalness: .8, roughness: .25, side: THREE.DoubleSide }); this.add(mergeGeometries([wallGeo(1.25, 1.33), wallGeo(5.4, 5.48)]), rail);
    if (this.tier.car > 0 && !this.tier.flat) this.add(wallGeo(1.33, 5.4), this.mat({ color: 0x9fc4ff, metalness: .2, roughness: .06, transparent: true, opacity: .07, side: THREE.DoubleSide, depthWrite: false })).renderOrder = 4;
    const posts = [], q = new THREE.Object3D(), pp = path(W, L, R, .08, 12), total = pp.at(-1).s; for (let i = 0; i < 84; i++) { const a = along(pp, i / 84 * total); if (Math.abs(a.x) < GW + .5 && Math.abs(a.z) > L - 1) continue; q.position.set(a.x, 3.35, a.z); q.rotation.y = Math.atan2(a.nx, a.nz); q.updateMatrix(); posts.push(q.matrix.clone()); }
    this.inst(new THREE.BoxGeometry(.07, 4.1, .1), rail, posts);
  }

  roof() {
    if (!this.st.roof) { this.towers(); return; }
    const y = ROOF, C = TIERS.at(-1), d1 = C.d0 + C.rows * C.dd + 4, sides = [1, -1], sg = this.tier.seg, steel = this.mat({ color: 0x2a3038, metalness: .6, roughness: .5, side: THREE.DoubleSide }), din = DIN;
    this.add(mergeGeometries([sweep([[din, y - 1.5], [din, y + .4], [d1, y + 3], [d1, y - 5], [d1 - .4, y + 1], [din, y - 1.5]], sg, sides),
      // Damı saxlayan fermalar və kənar dirəklər
      ...sides.flatMap(s => Array.from({ length: 11 }, (_, i) => { const z = (i / 5 - 1) * (L - 6), g = new THREE.BoxGeometry(d1 - din, 1.1, .35); return g.rotateZ(s * .04).translate(s * (SW + (din + d1) / 2), y - 1.2, z); }))]), steel);
    this.add(sweep([[din - .05, y - 1.3], [din - .05, y - .9]], sg, sides), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 2, 2.8), side: THREE.DoubleSide }));
    const q = new THREE.Object3D(), lamps = [], frames = [], hp = [], n = 18, aim = a => q.lookAt(a.x * .12, 0, a.z * .5); // damın kənarındakı projektorlar
    for (const part of sides) { const p = path(SW, SL, SR, din - .4, 10, part), total = p.at(-1).s; for (let i = 0; i < n; i++) { const a = along(p, (i + .5) / n * total); for (let r = 0; r < 2; r++) for (let k = -2; k <= 2; k++) { q.position.set(a.x + a.nz * k * 1.05, y + .9 + r * 1.05, a.z - a.nx * k * 1.05); aim(a); q.updateMatrix(); lamps.push(q.matrix.clone()); } q.position.set(a.x + a.nx * .25, y + 1.4, a.z + a.nz * .25); aim(a); q.updateMatrix(); frames.push(q.matrix.clone()); hp.push(a.x - a.nx, y + 1.2, a.z - a.nz); } }
    const lampK = Math.max(.12, this.w.lamp); this.inst(new THREE.CircleGeometry(.42, this.tier.car ? 14 : 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(9, 9.6, 11).multiplyScalar(lampK), fog: false }), lamps); this.inst(new THREE.BoxGeometry(5.7, 2.4, .2), steel, frames);
    if (this.tier.flat && !this.tier.car) return; const halo = canvasTex(128, 128, (c, w) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(235,242,255,.8)'); g.addColorStop(.2, 'rgba(190,212,255,.25)'); g.addColorStop(1, 'rgba(120,160,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w); }), hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.Float32BufferAttribute(hp, 3));
    this.halos = new THREE.Points(hg, new THREE.PointsMaterial({ map: halo, size: 26, transparent: true, opacity: .55 * this.w.lamp, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); this.halos.frustumCulled = false; this.halos.renderOrder = 60; this.group.add(this.halos); if (this.tier.flat && !this.tier.beam) return;
    const cone = new THREE.CylinderGeometry(1.4, 22, 116, 24, 1, true).translate(0, -58, 0).rotateX(-PI / 2), parts = []; for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1], [1, 0], [-1, 0]]) { q.position.set(sx * (SW + DIN - 2), y + 1, sz * (SL - 18)); q.lookAt(sx * 8, 0, sz * L / 3); q.updateMatrix(); parts.push(cone.clone().applyMatrix4(q.matrix)); }
    this.beams = this.add(mergeGeometries(parts), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { k: { value: this.w.lamp * (this.w.rain || this.w.snow ? .19 : .1) } },
      vertexShader: 'varying vec2 vUv;varying vec3 vN,vV;void main(){vUv=uv;vec4 p=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
      fragmentShader: 'uniform float k;varying vec2 vUv;varying vec3 vN,vV;void main(){float e=pow(clamp(abs(dot(normalize(vN+1e-5),normalize(vV+1e-5))),0.,1.),2.2);gl_FragColor=vec4(vec3(.62,.76,1.)*e*pow(max(vUv.y,0.),2.4)*k,1.);}' })); this.beams.renderOrder = 5;
  }

  towers() { // damsız stadion: dörd projektor dirəyi
    const T1 = TIERS.at(-1), D = T1.d0 + T1.rows * T1.dd + 5, H = 30 + this.st.n * 9, q = new THREE.Object3D(), pole = [], fr = [], lamps = [], hp = [], sg = this.tier.car ? 10 : 6;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const x = sx * (SW - SR + (SR + D) * .72), z = sz * (SL - SR + (SR + D) * .72); pole.push(new THREE.CylinderGeometry(.45, 1.1, H, sg).translate(x, H / 2, z)); q.position.set(x, H + 1.5, z); q.lookAt(0, 0, sz * L * .3); q.updateMatrix(); fr.push(new THREE.BoxGeometry(9, 5.4, .5).translate(0, 0, -.4).applyMatrix4(q.matrix));
      for (let i = 0; i < 5; i++) for (let k = 0; k < 3; k++) { const m = new THREE.Matrix4().makeTranslation((i - 2) * 1.7, (k - 1) * 1.65, 0); lamps.push(q.matrix.clone().multiply(m)); } hp.push(x * .985, H + 1.5, z * .985); }
    const steel = this.mat({ color: 0x59626d, metalness: .6, roughness: .5 }); this.add(mergeGeometries([...pole, ...fr]), steel); this.inst(new THREE.CircleGeometry(.7, this.tier.car ? 14 : 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(9, 9.6, 11).multiplyScalar(Math.max(.12, this.w.lamp)), fog: false }), lamps);
    if ((this.tier.flat && !this.tier.car) || this.w.lamp < .1) return; const halo = canvasTex(128, 128, (c, w) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(235,242,255,.8)'); g.addColorStop(.2, 'rgba(190,212,255,.25)'); g.addColorStop(1, 'rgba(120,160,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w); }), hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.Float32BufferAttribute(hp, 3));
    this.halos = new THREE.Points(hg, new THREE.PointsMaterial({ map: halo, size: 46, transparent: true, opacity: .7 * this.w.lamp, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); this.halos.frustumCulled = false; this.halos.renderOrder = 6; this.group.add(this.halos);
  }

  goals() {
    const white = this.mat({ color: 0xf4f7fa, roughness: .25, metalness: .1, emissive: 0xffffff, emissiveIntensity: .12 }), net = canvasTex(128, 128, (c, w) => { c.clearRect(0, 0, w, w); c.strokeStyle = '#fff'; c.lineWidth = 9; c.beginPath(); for (const o of [0, 64, 128]) { c.moveTo(32 + o, 0); c.lineTo(o, 32); c.lineTo(o, 96); c.lineTo(32 + o, 128); } c.stroke(); c.strokeRect(0, 0, w, w); });
    net.wrapS = net.wrapT = THREE.RepeatWrapping; const cy = (r, len, x, y, z, ax) => { const g = new THREE.CylinderGeometry(r, r, len, this.tier.car ? 14 : 8); if (ax === 'x') g.rotateZ(PI / 2); if (ax === 'z') g.rotateX(PI / 2); return g.translate(x, y, z); }; this.netU = [];
    for (const s of [-1, 1]) {
      const col = new THREE.Color(TEAM[s > 0 ? 1 : 0]), z = s * L, zb = s * (L + GD), zm = s * (L + GD / 2);
      this.add(mergeGeometries([cy(.18, GH + .1, -GW, GH / 2, z), cy(.18, GH + .1, GW, GH / 2, z), cy(.18, GW * 2 + .36, 0, GH, z, 'x'), cy(.07, GH, -GW, GH / 2, zb), cy(.07, GH, GW, GH / 2, zb), cy(.07, GW * 2, 0, GH, zb, 'x'), cy(.07, GD, -GW, GH, zm, 'z'), cy(.07, GD, GW, GH, zm, 'z')]), white).castShadow = this.tier.shadow;
      this.add(mergeGeometries([cy(.06, GW * 2 + .8, 0, GH + .36, z, 'x'), cy(.06, GH + .3, -GW - .4, GH / 2 + .15, z), cy(.06, GH + .3, GW + .4, GH / 2 + .15, z)]), new THREE.MeshBasicMaterial({ color: col.clone().multiplyScalar(3.4) }));
      const pl = (w, h, m) => { const g = new THREE.PlaneGeometry(w, h, Math.round(w * 1.3), Math.round(h * 1.3)), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / .46, uv.getY(i) * h / .46); return m(g); };
      const g = mergeGeometries([pl(GW * 2, GH, g => g.translate(0, GH / 2, zb)), pl(GD, GH, g => g.rotateY(PI / 2).translate(-GW, GH / 2, zm)), pl(GD, GH, g => g.rotateY(PI / 2).translate(GW, GH / 2, zm)), pl(GW * 2, GD, g => g.rotateX(PI / 2).translate(0, GH, zm))]);
      const hit = { value: new THREE.Vector4(), dir: { value: new THREE.Vector3() } }; this.netU.push(hit); const m = this.mat({ map: net, color: 0xffffff, emissive: 0xffffff, emissiveMap: net, emissiveIntensity: .18, transparent: true, side: THREE.DoubleSide, depthWrite: false, roughness: .9 });
      m.onBeforeCompile = sh => { sh.uniforms.uHit = hit; sh.uniforms.uDir = hit.dir; sh.uniforms.uT = this.time; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform vec4 uHit;uniform vec3 uDir;uniform float uT;').replace('#include <begin_vertex>', `vec3 transformed=position;float hd=distance(position,uHit.xyz);
        float ed=smoothstep(${L.toFixed(2)},${(L + 1.6).toFixed(2)},abs(position.z))*(.35+.65*smoothstep(0.,1.,position.y));transformed+=uDir*uHit.w*ed*exp(-hd*hd*.075)*(.35+.65*cos(uT*13.-hd*.9))*1.9;transformed.y+=uHit.w*ed*.22*sin(uT*17.+position.x*2.1+position.z*1.7);transformed.z+=.05*ed*sin(uT*1.3+position.x*.8+position.y);`); }; // top dəyəndə tor dalğalanır
      m.customProgramCacheKey = () => 'net'; this.add(g, m).renderOrder = 3;
    }
  }
  shakeNet(x, y, z, v, k = 1) { const u = this.netU[z > 0 ? 1 : 0]; if (!u) return; if (v && Math.hypot(...v) > .5) u.dir.value.set(...v).normalize(); else u.dir.value.set(0, 0, Math.sign(z)); u.value.set(x, y, z, Math.max(u.value.w, Math.min(1.25, k))); }

  pads() {
    const sg = this.tier.car ? 28 : 12, o = this._o = new THREE.Object3D(), M = PADS.map(([x, z, big]) => { o.position.set(x, 0, z); o.scale.setScalar(big ? 1.7 : .85); o.updateMatrix(); return o.matrix.clone(); });
    const base = this.inst(new THREE.CylinderGeometry(1, 1.12, .09, sg).translate(0, .045, 0), this.mat({ color: 0x5a626e, metalness: .45, roughness: .4 }), M); base.receiveShadow = true;
    this.padGlow = this.inst(new THREE.CylinderGeometry(.72, .72, .04, sg).translate(0, .1, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1, .06) }), M, true);
    // Böyük yastıqların üstündə nitro balonu
    const can = mergeGeometries([new THREE.CapsuleGeometry(.36, .7, 4, sg / 2 | 0), new THREE.CylinderGeometry(.13, .13, .22, 10).translate(0, .8, 0), new THREE.TorusGeometry(.2, .04, 5, 12).rotateX(PI / 2).translate(0, .92, 0)]);
    this.padOrb = this.inst(can, this.mat({ color: 0xff8a12, emissive: 0xff6a00, emissiveIntensity: .8, roughness: .15, metalness: .3 }), M.slice(0, 6), true); this.padOrb.castShadow = this.tier.shadow; this.padState = new Int8Array(PADS.length).fill(-1);
  }
  hidePads(v) { this.padGlow.visible = this.padOrb.visible = !v; }

  screens() {
    this.sc = document.createElement('canvas'); this.sk = this.tier.flat ? .5 : 1; this.sc.width = 1024 * this.sk; this.sc.height = 384 * this.sk; this.scKey = '';
    this.stex = new THREE.CanvasTexture(this.sc); this.stex.colorSpace = THREE.SRGBColorSpace; this.stex.generateMipmaps = false; this.stex.minFilter = THREE.LinearFilter;
    const F = TIERS.filter(t => t.part.length === 1).at(-1), fd = F.d0 + F.rows * F.dd, fh = F.y0 + F.rows * F.dy, K = this.st.n > 2 ? 1.6 : this.st.n > 1 ? 1.25 : 1, frame = this.mat({ color: 0x14171c, roughness: .5, metalness: .5 }), m = new THREE.MeshBasicMaterial({ map: this.stex, color: new THREE.Color(1.35, 1.35, 1.35) }), fr = [], sc = [], put = (g, l, x, y, z, ry, rx = 0) => l.push(g.rotateX(rx).rotateY(ry).translate(x, y, z));
    for (const s of [-1, 1]) { // tribunaların arxasında iki nəhəng ekran, dayaqları ilə
      const z = s * (SL + fd + 4), r = s > 0 ? PI : 0, y = fh + 5 + 6.8 * K; put(new THREE.BoxGeometry(35 * K, 13.6 * K, 1), fr, 0, y, z + s * .6, r, .08); put(new THREE.PlaneGeometry(33.6 * K, 12.6 * K), sc, 0, y, z, r, .08); for (const x of [-12 * K, 12 * K]) fr.push(new THREE.BoxGeometry(1.4, y - 6, 1.4).translate(x, y / 2 - 3, z + s * 1.8));
    }
    // Meydanın üstündə dördtərəfli ekran
    if (this.st.roof) { const Y = ROOF - 14, B = SW + DIN, len = B - 12; fr.push(new THREE.BoxGeometry(27, 11, 15).translate(0, Y, 0)); for (const s of [-1, 1]) { put(new THREE.PlaneGeometry(26.2, 9.8), sc, 0, Y, s * 7.55, s > 0 ? 0 : PI); put(new THREE.PlaneGeometry(14.4, 5.4), sc, s * 13.55, Y, 0, s * PI / 2); for (const z of [-5, 5]) fr.push(new THREE.BoxGeometry(len, .16, .16).rotateZ(s * 7 / len).translate(s * (B + 12) / 2, Y + 9, z)); } }
    this.add(mergeGeometries(fr), frame); this.add(mergeGeometries(sc), m);
  }
  setScreen(a, b, time, note, col) {
    const key = a + ':' + b + time + note; if (key === this.scKey) return; this.scKey = key; const c = this.sc.getContext('2d'), w = 1024, h = 384; c.setTransform(this.sk, 0, 0, this.sk, 0, 0); c.textAlign = 'center'; c.textBaseline = 'middle';
    if (note) { c.fillStyle = col || '#060a14'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = `800 300px ${FONT}`; c.fillText(note, w / 2, h * .55, w - 60); }
    else { c.fillStyle = '#060a14'; c.fillRect(0, 0, w, h); c.fillStyle = '#0b4dff'; c.fillRect(0, 0, 300, h); c.fillStyle = '#ff5a08'; c.fillRect(w - 300, 0, 300, h); c.fillStyle = '#fff'; c.font = `800 330px ${FONT}`; c.fillText(a, 150, h * .55); c.fillText(b, w - 150, h * .55); c.font = `800 190px ${FONT}`; c.fillText(time, w / 2, h * .54, 380); }
    this.stex.needsUpdate = true;
  }

  city() { // Bakının siluetinə bənzər şəhər: üç alov qüllə, teleqüllə, evlər
    const day = this.w.sun ? 1 : 0, win = canvasTex(128, 256, (c, w, h) => { c.fillStyle = day ? '#d8d2c6' : '#0b0f16'; c.fillRect(0, 0, w, h); for (let y = 0; y < 32; y++) for (let x = 0; x < 12; x++) if (rng() < (day ? .9 : .42)) { c.fillStyle = day ? '#5f7488' : ['#ffd99a', '#fff0cf', '#a9c8ff'][rng() * 3 | 0]; c.globalAlpha = .4 + rng() * .6; c.fillRect(x * 10.6 + 3, y * 8 + 2, 6, 4); } });
    const mat = day ? this.mat({ color: 0xffffff, roughness: .9, map: win }) : new THREE.MeshBasicMaterial({ map: win, color: new THREE.Color(.75, .75, .85) }), q = new THREE.Object3D(), M = [];
    for (let i = 0; i < 110; i++) { const a = rng() * PI * 2, r = 250 + rng() * 210, h = 25 + rng() ** 2 * 95; if (Math.abs(Math.cos(a)) > .82) continue; q.position.set(Math.cos(a) * r, h / 2, Math.sin(a) * r); q.rotation.y = rng() * 3; q.scale.set(14 + rng() * 18, h, 14 + rng() * 18); q.updateMatrix(); M.push(q.matrix.clone()); }
    this.inst(new THREE.BoxGeometry(1, 1, 1), mat, M);
    const fl = [], tower = (x, z, h, rot) => { const pos = [], uv = [], idx = [], n = 14, k = 16; for (let i = 0; i <= k; i++) { const t = i / k, r = 15 * (1 - .15 * t) * Math.sqrt(Math.max(0, 1 - t ** 3.2)) + .1, bend = 13 * t * t; for (let j = 0; j <= n; j++) { const a = j / n * PI * 2, px = Math.cos(a) * r + bend, pz = Math.sin(a) * r * .62; pos.push(x + px * Math.cos(rot) - pz * Math.sin(rot), t * h, z + px * Math.sin(rot) + pz * Math.cos(rot)); uv.push(j / n, t); if (i && j) { const o = i * (n + 1) + j; idx.push(o, o - 1, o - n - 1, o - 1, o - n - 2, o - n - 1); } } } fl.push(mesh3(pos, uv, idx)); };
    tower(-62, 290, 165, 0); tower(0, 335, 190, 2.2); tower(66, 285, 150, 3.4);
    this.add(mergeGeometries(fl), new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { t: this.time, n: { value: this.noise }, day: { value: day }, hor: { value: new THREE.Color(this.w.hor) }, cheer: this.cheer, cheerCol: this.cheerCol }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform float t,day,cheer;uniform vec3 hor,cheerCol;uniform sampler2D n;varying vec2 u;void main(){float f=texture2D(n,vec2(u.x*1.5,u.y*1.1-t*.09)).r+texture2D(n,vec2(u.x*3.,u.y*2.-t*.17)).r*.5;float k=smoothstep(.62,1.05,f+.42-u.y*.55);
        vec3 c=mix(vec3(.02,.03,.05)+hor*.25,mix(vec3(1.7,.16,.02),vec3(2.3,1.1,.18),smoothstep(.75,1.2,f+.2-u.y*.3)),k);c=mix(c,cheerCol*2.*k+c*.3,min(1.,cheer*1.4));vec2 g=abs(fract(u*vec2(26.,52.))-.5);c*=.55+.45*step(max(g.x,g.y),.4);c=mix(c,vec3(.32,.42,.52)*(.7+.5*u.x)+hor*.2,day*.85);gl_FragColor=vec4(c,1.);
        ${TM}
        }` }));
    const tv = [new THREE.CylinderGeometry(3, 7, 130, 10).translate(0, 65, 0), new THREE.SphereGeometry(10, 14, 8).scale(1, .55, 1).translate(0, 128, 0), new THREE.CylinderGeometry(.6, 2.4, 80, 6).translate(0, 170, 0)]; this.add(mergeGeometries(tv).translate(-40, 0, -330), day ? this.mat({ color: 0xd0d4d8 }) : new THREE.MeshBasicMaterial({ color: 0x31406b }));
    this.beacon = this.add(new THREE.SphereGeometry(2, 8, 6).translate(-40, 211, -330), new THREE.MeshBasicMaterial({ color: new THREE.Color(8, .3, .2), fog: false }));
  }

  // Mənzərə üçün yer: tribunaların xaricində oval; r = əlavə məsafə
  out(a, r) { const T1 = TIERS.at(-1), D = T1.d0 + T1.rows * T1.dd; return [Math.cos(a) * (SW + D + 14 + r), Math.sin(a) * (SL + D + 34 + r)]; }
  many(geo, mat, n, r0, r1, f) { const o = new THREE.Object3D(), M = []; for (let i = 0; i < n; i++) { const a = rng() * PI * 2, [x, z] = this.out(a, r0 + rng() * (r1 - r0)); o.position.set(x, 0, z); o.rotation.set(0, rng() * 6.3, 0); o.scale.setScalar(1); if (f) f(o, rng(), a); o.updateMatrix(); M.push(o.matrix.clone()); } return this.inst(geo, mat, M); }

  sea() { // Xəzər: dalğalı su, palmalar, neft buruqları, gəmilər
    const day = this.w.sun ? 1 : 0; this.water(26, day ? 0x0d5f7a : 0x06202e); this.palms(this.tier.flat ? 26 : 44, 2, 12); this.rigs(day);
  }
  water(near, hex) {
    const w = this.w, sky = new THREE.Color(w.hor), deep = new THREE.Color(hex);
    const ring = new THREE.RingGeometry(1, 6, 64, 1).rotateX(-PI / 2), p = ring.attributes.position, T1 = TIERS.at(-1), D = T1.d0 + T1.rows * T1.dd; for (let i = 0; i < p.count; i++) { const l = Math.hypot(p.getX(i), p.getZ(i)); if (l < 1.5) p.setXYZ(i, p.getX(i) * (SW + D + near), 0, p.getZ(i) * (SL + D + near + 20)); else p.setXYZ(i, p.getX(i) * 100, 0, p.getZ(i) * 100); }
    this.add(ring, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { t: this.time, n: { value: this.noise }, s: { value: sky }, d: { value: deep } }, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform float t;uniform sampler2D n;uniform vec3 s,d;varying vec3 p;void main(){float a=texture2D(n,p.xz*.011+t*.012).r+texture2D(n,p.zx*.027-t*.017).r;float dist=length(p.xz-cameraPosition.xz);vec3 c=mix(d,s,smoothstep(60.,520.,dist)*.8);c+=s*smoothstep(1.12,1.4,a)*.5;gl_FragColor=vec4(c,1.);
        ${TM}
        }` })).position.y = .15;
  }
  palms(n, r0, r1) {
    const trunk = [], leaf = []; { let x = 0; for (let i = 0; i < 5; i++) { trunk.push(new THREE.CylinderGeometry(.34 - i * .03, .4 - i * .03, 4.6, 6).rotateZ(-.03 * i).translate(x, 2.2 + i * 4.4, 0)); x += .12 * i + .1; } for (let i = 0; i < 9; i++) { const g = new THREE.PlaneGeometry(1.5, 7, 1, 4).translate(0, 3.5, 0), q = g.attributes.position; for (let j = 0; j < q.count; j++) { const v = q.getY(j) / 7; q.setX(j, q.getX(j) * (1 - v * .8)); q.setZ(j, v * v * 4.4); } leaf.push(g.rotateX(.75 + (i % 3) * .22).rotateY(i * PI * 2 / 9).translate(x, 22, 0)); } }
    const seedAt = seed, spot = (o, k) => { o.scale.setScalar(.8 + k * .5); }; this.many(mergeGeometries(trunk), this.mat({ color: 0x6d5538, roughness: 1 }), n, r0, r1, spot); seed = seedAt; this.many(mergeGeometries(leaf), this.sway(this.mat({ color: 0x2f6a33, side: THREE.DoubleSide, roughness: .8 }), .5), n, r0, r1, spot);
  }
  rigs(day) {
    const rig = [new THREE.BoxGeometry(34, 3, 24).translate(0, 14, 0), new THREE.BoxGeometry(12, 9, 10).translate(-9, 20, 0)]; for (const x of [-13, 13]) for (const z of [-9, 9]) rig.push(new THREE.CylinderGeometry(1.1, 1.1, 16, 6).translate(x, 6, z)); for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2; rig.push(new THREE.CylinderGeometry(.35, .5, 52, 4).rotateZ(Math.cos(a) * .1).rotateX(-Math.sin(a) * .1).translate(8 + Math.cos(a) * 3.4, 41, Math.sin(a) * 3.4)); } for (let i = 0; i < 6; i++) rig.push(new THREE.BoxGeometry(9 - i * 1.2, .4, 9 - i * 1.2).translate(8, 22 + i * 7.5, 0));
    this.many(mergeGeometries(rig), this.mat({ color: 0x8b5a34, metalness: .4, roughness: .7 }), 7, 150, 290, o => { o.scale.setScalar(1.15); }); this.beaconAt(0, 74, -330);
    const ship = [new THREE.BoxGeometry(9, 6, 54).translate(0, 3, 0), new THREE.BoxGeometry(8, 12, 9).translate(0, 11, -18)]; for (let i = 0; i < 8; i++) ship.push(new THREE.BoxGeometry(7, 4 + (i % 3) * 2, 4).translate(0, 8 + (i % 3), -8 + i * 4.4)); this.many(mergeGeometries(ship), this.mat({ color: day ? 0xb04a38 : 0x5a4a58, roughness: .7 }), 4, 200, 320);
  }
  beaconAt(x, y, z) { this.beacon = this.add(new THREE.SphereGeometry(2, 8, 6).translate(x, y, z), new THREE.MeshBasicMaterial({ color: new THREE.Color(8, .3, .2), fog: false })); }

  rock(s, jag) { const g = new THREE.CylinderGeometry(.62, 1, 1, s, 5).translate(0, .5, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), k = 1 + jag * (Math.sin(a * 3 + y * 7) * .5 + Math.sin(a * 5 - y * 11) * .35 + ((y * 5 | 0) & 1 ? .22 : 0)); p.setXYZ(i, x * k, y + (y > .9 ? jag * .12 * Math.sin(a * 4) : 0), z * k); } g.computeVertexNormals(); return g; }
  desert() { // Qobustan: laylı qayalar
    const col = this.w.sun ? 0xb98a5a : 0x6b5038, m = this.mat({ color: 0xffffff, roughness: 1 }), tint = (I, k) => { const c = new THREE.Color(); for (let i = 0; i < I.count; i++) I.setColorAt(i, c.set(col).multiplyScalar(k * (.75 + rng() * .5))); };
    tint(this.many(this.rock(this.tier.flat ? 12 : 22, .16), m, 26, 60, 300, (o, k) => { o.scale.set(28 + k * 50, 26 + rng() * 74, 28 + rng() * 46); }), 1); tint(this.many(this.rock(9, .3), m, 46, 0, 40, (o, k) => { o.scale.set(4 + k * 6, 6 + rng() * 15, 4 + rng() * 6); }), .9);
  }

  mount(tr = 110, tn = this.tier.flat ? 110 : 260) { // Şahdağ: qarlı silsilə və şam ağacları
    const day = this.w.sun ? 1 : .42, seg = this.tier.flat ? 72 : 128, pos = [], col = [], idx = [], rk = new THREE.Color(0x4c5560).multiplyScalar(day), sn = new THREE.Color(0xeaf2fb).multiplyScalar(day), c = new THREE.Color(), H = Array.from({ length: seg }, (_, i) => { const a = i / seg * PI * 2; return 120 + 55 * Math.sin(a * 3 + 1) + 38 * Math.sin(a * 7) + rng() * 62; });
    for (let i = 0; i <= seg; i++) for (let j = 0; j <= 6; j++) { const a = i / seg * PI * 2, k = j / 6, h = H[i % seg] * k ** 1.25 * (1 - .12 * rng()), r = 560 - 190 * (1 - k) - rng() * 14 * (j % 6 ? 1 : 0); pos.push(Math.cos(a) * r, h - 2, Math.sin(a) * r); c.copy(h > 62 + rng() * 34 ? sn : rk); if (this.w.snow) c.lerp(sn, .6); col.push(c.r, c.g, c.b); if (i && j) { const o = i * 7 + j; idx.push(o, o - 1, o - 8, o, o - 8, o - 7); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); const q = g.toNonIndexed(); q.computeVertexNormals(); this.add(q, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: 0x20283a, emissiveIntensity: .5 }));
    const tree = mergeGeometries([[4.6, 11, 9], [3.7, 10, 15.5], [2.6, 9, 22]].map(([r, h, y]) => new THREE.ConeGeometry(r, h, 7).translate(0, y, 0)).concat(new THREE.CylinderGeometry(.6, .8, 6, 5).translate(0, 3, 0))); this.many(tree, this.sway(this.mat({ color: this.w.snow ? 0x9fb4ba : 0x1f4a30, roughness: 1 }), .6), tn, 0, tr, (o, k) => { o.scale.set(.8 + k * .5, .8 + rng() * .7, .8 + k * .5); });
  }

  neon() { // gələcəyin şəhəri: işıqlı torlu qüllələr və nəhəng halqalar
    const win = canvasTex(128, 256, (c, w, h) => { c.fillStyle = '#060816'; c.fillRect(0, 0, w, h); for (let y = 0; y < 32; y++) for (let x = 0; x < 8; x++) if (rng() < .3) { c.fillStyle = ['#36e6ff', '#ff3fd2', '#7a5cff', '#e8f4ff'][rng() * 4 | 0]; c.globalAlpha = .35 + rng() * .65; c.fillRect(x * 16 + 2, y * 8 + 2, 12, 3); } c.globalAlpha = 1; c.fillStyle = '#36e6ff'; c.fillRect(0, 0, 3, h); c.fillStyle = '#ff3fd2'; c.fillRect(w - 3, 0, 3, h); });
    this.many(new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0), new THREE.MeshBasicMaterial({ map: win, color: new THREE.Color(1.3, 1.3, 1.3) }), 90, 70, 280, (o, k) => { o.scale.set(14 + k * 16, 50 + rng() ** 2 * 150, 14 + rng() * 16); });
    const ring = c => new THREE.MeshBasicMaterial({ color: new THREE.Color(...c), fog: false }); [[[.3, 3.2, 4], -1, 62], [[4, .4, 3], 1, 62]].forEach(([c, s, r]) => { this.add(new THREE.TorusGeometry(r, 1.3, 6, this.tier.flat ? 40 : 90).translate(0, 60, s * 290), ring(c)); this.add(new THREE.TorusGeometry(r * .72, .8, 6, this.tier.flat ? 36 : 80).translate(0, 60, s * 291), ring(c)); });
  }

  blocks() { // məhəllə: yaşayış binaları, ağaclar, məftil hasar
    const day = this.w.sun ? 1 : 0, win = canvasTex(256, 256, (c, w, h) => { c.fillStyle = day ? '#c9bfae' : '#3b3a40'; c.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const on = rng() < .55; c.fillStyle = day ? '#50667a' : on ? ['#ffd08a', '#ffe9c2', '#bcd2ff'][rng() * 3 | 0] : '#14171d'; c.fillRect(x * 32 + 7, y * 32 + 6, 18, 17); if (x % 4 === 1) { c.fillStyle = day ? '#9c9282' : '#2a2a30'; c.fillRect(x * 32 + 2, y * 32 + 20, 28, 9); if (rng() < .5) { c.fillStyle = ['#c0392b', '#2e86c1', '#f4d03f'][rng() * 3 | 0]; c.fillRect(x * 32 + 5, y * 32 + 17, 7, 9); } } } }); win.wrapS = win.wrapT = THREE.RepeatWrapping;
    const mk = (w, h, d) => { const g = new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0), u = g.attributes.uv; for (let i = 0; i < u.count; i++) { const side = i < 8; u.setXY(i, u.getX(i) * (side ? d : w) / 26, i >= 8 && i < 16 ? 0 : u.getY(i) * h / 26); } return g; }, mat = day ? this.mat({ map: win, roughness: .9 }) : this.mat({ map: win, emissive: 0xffffff, emissiveMap: win, emissiveIntensity: .35, roughness: .9 }), list = [], T1 = TIERS[0], D = T1.d0 + T1.rows * T1.dd + 16;
    for (const s of [-1, 1]) for (let i = -2; i <= 2; i++) { list.push(mk(16, 30 + ((i * 7 + s * 3 + 30) % 4) * 6, 40).translate(s * (SW + D + 14 + (i & 1) * 10), 0, i * 50)); list.push(mk(40, 34 + ((i * 5 + s + 30) % 5) * 5, 16).translate(i * 48, 0, s * (SL + D + 40 + (i & 1) * 12))); } this.add(mergeGeometries(list), mat);
    this.many(new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0), this.mat({ color: day ? 0xa9a294 : 0x2c2e36, roughness: 1 }), 40, 110, 260, (o, k) => { o.scale.set(20 + k * 20, 30 + rng() * 40, 18); });
    const tree = mergeGeometries([new THREE.CylinderGeometry(.4, .6, 9, 6).translate(0, 4.5, 0).toNonIndexed(), new THREE.IcosahedronGeometry(4.6, 1).scale(1, 1.15, 1).translate(0, 12, 0), new THREE.IcosahedronGeometry(3.2, 1).translate(2.4, 9.5, 1)]); this.many(tree, this.sway(this.mat({ color: this.w.snow ? 0xb9c6cc : 0x2f5a2c, roughness: 1 }), .8), 34, -9, 6);
    const net = canvasTex(64, 64, (c, w) => { c.clearRect(0, 0, w, w); c.strokeStyle = '#c8d0d8'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 0); c.lineTo(w, w); c.moveTo(w, 0); c.lineTo(0, w); c.stroke(); }); net.wrapS = net.wrapT = THREE.RepeatWrapping; const fg = sweep([[-6.6, 1.3], [-6.6, 8.5]], this.tier.seg), u = fg.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) / .9, u.getY(i) / .9); if (!this.tier.flat) this.add(fg, this.mat({ map: net, transparent: true, opacity: .4, side: THREE.DoubleSide, depthWrite: false })).renderOrder = 4;
  }

  flags() {
    const F = TIERS.filter(t => t.part.length === 1).at(-1), fy = F.y0 + F.rows * F.dy + 4.06, p = path(SW, SL, SR, F.d0 + F.rows * F.dd + 1.65, 10), total = p.at(-1).s, q = new THREE.Object3D(), M = [], P = [], cols = [0x0b4dff, 0xffffff, 0xff5a08, 0x00a9a5].map(c => new THREE.Color(c)), n = 60;
    for (let i = 0; i < n; i++) { const a = along(p, (i + .5) / n * total); if (Math.abs(a.nx) > .75) continue; q.position.set(a.x, fy, a.z); q.rotation.y = .4; q.updateMatrix(); P.push(q.matrix.clone()); q.position.y = fy + 2.3; q.updateMatrix(); M.push(q.matrix.clone()); }
    this.inst(new THREE.CylinderGeometry(.05, .06, 6.6, 5), this.mat({ color: 0xcfd5dc, metalness: .7, roughness: .3 }), P); const m = this.mat({ color: 0xffffff, side: THREE.DoubleSide, roughness: .9 });
    m.onBeforeCompile = s => { s.uniforms.uT = this.time; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;').replace('#include <begin_vertex>', 'vec3 transformed=position;float fp=float(gl_InstanceID)*1.7;transformed.z+=sin(position.x*2.2-uT*6.+fp)*.17*position.x;transformed.y+=sin(position.x*1.6-uT*5.+fp)*.06*position.x;'); }; m.customProgramCacheKey = () => 'flag';
    const f = this.inst(new THREE.PlaneGeometry(3, 1.7, 8, 1).translate(1.5, .1, 0), m, M); M.forEach((_, i) => f.setColorAt(i, cols[i % 4]));
  }

  blimp() {
    const t = canvasTex(1024, 256, (c, w, h) => { c.fillStyle = '#f3f5f8'; c.fillRect(0, 0, w, h); c.fillStyle = '#0b4dff'; c.fillRect(0, 0, w, 46); c.fillStyle = '#ff5a08'; c.fillRect(0, h - 46, w, 46); c.fillStyle = '#10151d'; c.font = `800 120px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; for (const x of [w * .25, w * .75]) c.fillText(tr('NİTRO FIRTINASI'), x, h * .53, 430); });
    const b = this.blimpG = new THREE.Group(), hull = new THREE.Mesh(new THREE.SphereGeometry(6, 28, 16).scale(2.5, 1, 1), this.mat({ map: t, roughness: .4, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: this.w.sun ? 0 : .35 })), dk = this.mat({ color: 0x1f2530 });
    b.add(hull, new THREE.Mesh(mergeGeometries([new THREE.BoxGeometry(5, 1.4, 1.6).translate(0, -6.4, 0), new THREE.BoxGeometry(3, 8, .25).translate(-13.2, 0, 0), new THREE.BoxGeometry(3, .25, 8).translate(-13.2, 0, 0)]), dk)); b.traverse(o => { o.userData.live = true; }); this.group.add(b);
  }

  grass3d() { // kameranın ətrafında əsl ot çubuqları, kamera ilə birlikdə sürüşür
    const N = this.tier.grass, S = N > 6e4 ? 46 : 34, g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-.012, 0, 0, .012, 0, 0, .004, 1, .03, .05, 0, .05, .072, 0, .045, .085, .8, .09, -.06, 0, .03, -.04, 0, .045, -.085, .7, .02], 3)); const a = new Float32Array(N * 4); for (let i = 0; i < N * 4; i++) a[i] = Math.random(); g.setAttribute('a', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = N;
    const [X, Z] = this.pitchHalf; this.gu = { cam: { value: new THREE.Vector3() }, map: { value: this.pitchMap }, t: this.time, gain: { value: (this.w.key[1] * .75 + this.w.fill[1] * .6 + this.w.hemi[2] * 2) / PI * (this.w.wet ? .72 : 1) }, nz: { value: this.noise }, sn: { value: this.w.snow || 0 } };
    this.add(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: this.gu, vertexShader: `attribute vec4 a;uniform vec3 cam;uniform float t;varying vec2 g;varying float h,f;void main(){vec2 p=mod(a.xy*${S}.-cam.xz,${S}.)-${S / 2}.+cam.xz;float d=distance(p,cam.xz)/${S / 2}.;f=smoothstep(1.,.55,d);
        vec2 q=max(abs(p)-vec2(${(W - R).toFixed(1)},${(L - R).toFixed(1)}),0.);f*=step(length(q),${(R - .3).toFixed(1)});float an=a.z*6.28,hh=(.055+.075*a.w)*f,ca=cos(an),sa=sin(an);vec3 w=vec3(position.x*ca-position.z*sa,position.y*hh,position.x*sa+position.z*ca)*vec3(1.4,1.,1.4);w.xz+=position.y*(vec2(cos(an*3.),sin(an*3.))*.05+.03*sin(t*1.8+p*.6));h=position.y;g=p;gl_Position=projectionMatrix*viewMatrix*vec4(w+vec3(p.x,0.,p.y),f>.02?1.:0.);}`,
      fragmentShader: `uniform sampler2D map,nz;uniform float gain,sn;varying vec2 g;varying float h,f;void main(){vec3 c=texture2D(map,vec2(g.x/${(X * 2).toFixed(1)}+.5,.5-g.y/${(Z * 2).toFixed(1)})).rgb;c*=vec3(1.,.97,.85)*gain*(.72+.5*h);if(sn>0.)c=mix(c,vec3(.6,.66,.76)*gain,smoothstep(.35,.6,texture2D(nz,g*.021).r)*.8);gl_FragColor=vec4(c,1.);
        ${TM}
        }` }), true).frustumCulled = false;
  }

  fall() { // yağış və qar: hissəciklər kameranın ətrafındakı qutuda dövr edir
    const w = this.w, snow = !!w.snow, N = Math.floor(this.tier.fall * (w.rain > 1 ? 1.5 : 1)), g = new THREE.InstancedBufferGeometry(); if (!N) return; g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, -1, 1, 0, 1, 1, 0], 3)); g.setIndex([0, 1, 2, 2, 1, 3]);
    const a = new Float32Array(N * 4); for (let i = 0; i < N * 4; i++) a[i] = Math.random(); g.setAttribute('a', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = N; this.fu = { cam: { value: new THREE.Vector3() }, t: this.time };
    const m = this.add(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: this.fu,
      vertexShader: `attribute vec4 a;uniform vec3 cam;uniform float t;varying vec2 u;varying float k;void main(){vec3 S=vec3(44.,24.,44.);vec3 o=a.xyz*S;${snow ? 'o.y-=t*(1.6+a.w*1.4);o.x+=sin(t*.9+a.w*30.)*1.2+t*1.1;o.z+=cos(t*.7+a.w*20.)*1.1;' : 'o.y-=t*(30.+a.w*8.);o.x+=t*4.;'}vec3 c=vec3(cam.x,cam.y,cam.z);vec3 p=mod(o-c,S)-S*.5+c;
        vec3 v=normalize(cam-p),r=normalize(cross(vec3(0.,1.,0.),v));u=position.xy;float d=distance(cam,p);k=smoothstep(22.,8.,d)*smoothstep(.8,2.5,d)*step(0.,p.y);${snow ? 'vec3 up=cross(v,r);float s=.035+.035*a.w;p+=r*position.x*s+up*(position.y*2.-1.)*s;' : 'p+=r*position.x*.011+vec3(-.13,1.,0.)*position.y*(.7+a.w*.5);'}gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader: `varying vec2 u;varying float k;void main(){${snow ? 'float a=smoothstep(1.,.2,length(vec2(u.x,u.y*2.-1.)))*.85;' : 'float a=(1.-abs(u.x))*u.y*.42;'}gl_FragColor=vec4(vec3(.75,.85,1.)*a*k,1.);}` }), true); m.frustumCulled = false; m.renderOrder = 10;
  }

  // Külək: ağacın yuxarısı yırğalanır, gücü havadan asılıdır
  sway(m, k = 1) {
    const u = { value: (this.w.wind ?? .5) * k }, T = this.time; m.onBeforeCompile = s => { s.uniforms.uWk = u; s.uniforms.uT = T; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uWk,uT;').replace('#include <begin_vertex>', `vec3 transformed=position;
      #ifdef USE_INSTANCING
      {float ph=instanceMatrix[3].x*.21+instanceMatrix[3].z*.17,h=max(0.,position.y-1.),g=.6+.4*sin(uT*.43+ph*.3),q=pow(h,1.25)*.022*uWk;transformed.x+=q*g*(1.1+sin(uT*1.7+ph));transformed.z+=q*.7*sin(uT*1.3+ph*1.4);transformed.xz+=uWk*.012*h*sin(uT*7.+position.yx*2.+ph);}
      #endif`); }; m.customProgramCacheKey = () => 'sway'; return m;
  }
  birds(n) { // quş dəstəsi: qanad çalma və uçuş şeyderdədir, hamısı bir çəkilişdir
    if (this.w.rain || !this.tier.car) return; const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, .55, 0, 0, -.5, .5, .05, 0, 0, 0, .55, -.5, .05, 0, 0, 0, -.5, .5, .05, 0, .1, 0, -.35, 1.35, .1, -.3, -.5, .05, 0, -1.35, .1, -.3, -.1, 0, -.35], 3)); g.instanceCount = n;
    const a = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const k = i / 7 | 0; a.set([k * 2.1 + (i % 7) * .035, 34 + k * 9 + rng() * 5, 60 + k * 32 + (i % 7) * 2.4 * (i & 1 ? 1 : -1), rng() * 6], i * 4); } g.setAttribute('a', new THREE.InstancedBufferAttribute(a, 4)); this.birdU = { value: 0 };
    const m = this.add(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { t: this.birdU, c: { value: new THREE.Color(this.w.sun ? 0x20262e : 0x39424f) } }, vertexShader: 'attribute vec4 a;uniform float t;void main(){float w=.085*(60./a.z),q=a.x+t*w,f=sin(t*7.5+a.w)*smoothstep(-.5,.6,sin(t*.7+a.w));vec3 p=position*1.15;p.y+=abs(position.x)*f*.75;float s=sin(q),k=cos(q);vec2 d=vec2(-s,k),r=vec2(k,s);vec3 o=vec3(0.,p.y,0.);o.xz=r*p.x+d*p.z;o+=vec3(k*a.z,a.y+sin(t*.5+a.w)*1.6,s*a.z*1.35);gl_Position=projectionMatrix*viewMatrix*vec4(o,1.);}', fragmentShader: `uniform vec3 c;void main(){gl_FragColor=vec4(c,1.);
      ${TM}
      }` }), true); m.frustumCulled = false;
  }
  knock() {}

  lite() { for (const o of this.extra) o.visible = false; if (this.blimpG) this.blimpG.visible = false; }
  update(t, dt, pads, cam) { // qaytarır: ildırım çaxanda true
    this.time.value = t % 3600; this.cheer.value = Math.max(0, this.cheer.value - dt * .22); let boom = false;
    if (this.wave) { const c = t % 34; this.wave.value = c < 9 ? -PI - .5 + c / 9 * (PI * 2 + 1) : -9; }
    for (const n of this.netU) n.value.w *= Math.exp(-1.5 * dt); if (this.birdU) this.birdU.value = t % 3600; if (this.spinner) this.spinner.rotation.z = t * .12; if (this.floaters) this.floaters.position.y = Math.sin(t * .35) * 3; if (this.beacon) this.beacon.visible = t % 2 < 1; if (cam) { this.gu?.cam.value.copy(cam); this.fu?.cam.value.copy(cam); }
    if (this.w.storm) { this.flash.value *= Math.exp(-7 * dt); if ((this.nextFlash -= dt) < 0) { this.nextFlash = Math.random() < .35 ? .16 : 5 + Math.random() * 9; this.flash.value = 1.2 + Math.random(); boom = this.nextFlash > 1; } }
    if (this.blimpG) { const a = t * .021; this.blimpG.position.set(Math.cos(a) * (SW + 60), 84 + Math.sin(t * .2) * 1.5, Math.sin(a) * (SL + 100)); this.blimpG.rotation.y = -Math.atan2(Math.cos(a) * (SL + 100), -Math.sin(a) * (SW + 60)); }
    const o = this._o; let dirty = false;
    for (let i = 0; i < PADS.length; i++) {
      const on = pads[i] > 0 ? 0 : 1, [x, z, big] = PADS[i];
      if (on !== this.padState[i]) { this.padState[i] = on; o.position.set(x, 0, z); o.rotation.set(0, 0, 0); o.scale.setScalar((big ? 1.7 : .85) * (on ? 1 : .3)); if (!on) o.position.y = .07; o.updateMatrix(); this.padGlow.setMatrixAt(i, o.matrix); dirty = true; }
      if (i < 6) { o.position.set(x, 1.6 + Math.sin(t * 2 + i) * .15, z); o.scale.setScalar(on ? 1 : .0001); o.rotation.set(.25, t * 1.5, 0); o.updateMatrix(); this.padOrb.setMatrixAt(i, o.matrix); }
    }
    if (dirty) this.padGlow.instanceMatrix.needsUpdate = true; this.padOrb.instanceMatrix.needsUpdate = true; return boom;
  }
}

// ---------- Yeni stadionların mənzərəsi ----------
// Rəng təpələrdə saxlanır, ona görə rəngarəng əşya da tək çəkilişdir
const tint = (g, hex) => { const q = g.index ? g.toNonIndexed() : g, n = q.attributes.position.count, a = new Float32Array(n * 3), c = new THREE.Color(hex); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } q.setAttribute('color', new THREE.BufferAttribute(a, 3)); return q; };
const kit = parts => mergeGeometries(parts.map(([g, c]) => tint(g, c))), bx = (w, h, d, x, y, z, ry = 0) => new THREE.BoxGeometry(w, h, d).rotateY(ry).translate(x, y, z), cl = (a, b, h, x, y, z, s = 10) => new THREE.CylinderGeometry(a, b, h, s).translate(x, y, z), cn = (r, h, x, y, z, s = 10) => new THREE.ConeGeometry(r, h, s).translate(x, y, z), ball = (r, x, y, z, d = 1) => new THREE.IcosahedronGeometry(r, d).translate(x, y, z);
const link = (a, b, r, s = 5) => { const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A); return new THREE.CylinderGeometry(r, r, d.length(), s).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())).translate(...A.addScaledVector(d, .5).toArray()); };
Object.assign(Stadium.prototype, {
  // Uzaq mənzərə həmişə sadə materialdadır: şeyder tez yığılır, bütün stadionlarda eyni proqram işləyir
  smat({ roughness, metalness, envMapIntensity, ...o }) { const m = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, ...o }); if (!this.tier.flat && this.tier.mat !== 'lam') m.color.multiplyScalar(1.35); return m; },
  vmat(o = {}) { return this.smat({ color: 0xffffff, vertexColors: true, ...o }); },
  far() { const T1 = TIERS.at(-1); return T1.d0 + T1.rows * T1.dd; },
  hills(n, r0, r1, hex, h, w = 60) { const I = this.many(new THREE.SphereGeometry(1, 14, 7, 0, PI * 2, 0, PI / 2), this.smat({ color: 0xffffff, roughness: 1 }), n, r0, r1, (o, k) => { o.scale.set(w * (.6 + k), h * (.5 + rng()), w * (.6 + rng())); }), c = new THREE.Color(); for (let i = 0; i < n; i++) I.setColorAt(i, c.set(hex).multiplyScalar(.8 + rng() * .35)); return I; },
  glowTex(sun, night, list, p, cw = 8, ch = 16) { return canvasTex(128, 256, (c, w, h) => { const day = this.w.sun; c.fillStyle = day ? sun : night; c.fillRect(0, 0, w, h); const a = w / cw, b = h / ch; for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) if (rng() < (day ? .95 : p)) { c.fillStyle = day ? '#58708a' : list[rng() * list.length | 0]; c.globalAlpha = .5 + rng() * .5; c.fillRect(x * a + a * .2, y * b + b * .2, a * .6, b * .55); } }); },

  castle() { // İçərişəhər: bürclü divar, qədim qüllə, daş evlər
    const D = this.far() + 12, sg = this.tier.seg, stone = 0xc4a878, q = new THREE.Object3D(), M = [], tw = [], p = path(SW, SL, SR, D + 1, 12), total = p.at(-1).s; this.add(sweep([[D, 0], [D, 17], [D + 4, 17], [D + 4, 0]], sg), this.smat({ color: stone, roughness: 1, side: THREE.DoubleSide }));
    for (let s = 0; s < total; s += 4) { const a = along(p, s); q.position.set(a.x, 18, a.z); q.rotation.y = Math.atan2(a.nx, a.nz); q.updateMatrix(); M.push(q.matrix.clone()); } this.inst(new THREE.BoxGeometry(2.2, 2.4, 1.6), this.smat({ color: stone, roughness: 1 }), M);
    for (let i = 0; i < 18; i++) { const a = along(p, (i + .5) / 18 * total); q.position.set(a.x + a.nx * 2, 0, a.z + a.nz * 2); q.rotation.y = Math.atan2(a.nx, a.nz); q.updateMatrix(); tw.push(q.matrix.clone()); }
    const T = [[cl(5.4, 6.2, 24, 0, 12, 0, 14), stone], [cl(6.4, 5.4, 2, 0, 25, 0, 14), 0xb39565], [bx(1.2, 5, .6, 0, 14, -5.8), 0x2a2018]]; for (let i = 0; i < 8; i++) { const a = i * PI / 4; T.push([bx(1.9, 2.4, 1.2, Math.sin(a) * 5.7, 27, Math.cos(a) * 5.7, a), stone]); } this.inst(kit(T), this.vmat(), tw);
    const z = -(SL + D + 62), Q = [[cl(17, 18.5, 88, 0, 44, z, 28), 0xb99a68], [bx(15, 88, 26, 17, 44, z), 0xae9060], [cl(18, 17, 3, 0, 89, z, 28), 0x9d8154]]; for (let i = 0; i < 9; i++) Q.push([new THREE.TorusGeometry(17.7 - i * .12, .5, 4, 28).rotateX(PI / 2).translate(0, 8 + i * 9, z), 0xa38757]); for (let i = 0; i < 6; i++) Q.push([bx(1.6, 4, 1, -5 + (i % 2) * 6, 20 + i * 11, z + 17.6), 0x231a10]); this.add(kit(Q), this.vmat());
    const H = kit([[bx(1, 1, 1, 0, .5, 0), 0xcdb285], [bx(1.06, .06, 1.06, 0, 1, 0), 0x8a6c44], [bx(.16, .26, 1.02, -.24, .6, 0), 0x3a2a1a], [bx(.16, .26, 1.02, .24, .6, 0), 0x3a2a1a]]); this.many(H, this.vmat(), 90, 18, 170, (o, k) => { o.scale.set(14 + k * 12, 16 + rng() * 26, 14 + rng() * 10); });
    this.many(kit([[cl(7, 7, 14, 0, 7, 0, 12), 0xc9b081], [new THREE.SphereGeometry(7.4, 14, 7, 0, PI * 2, 0, PI / 2).translate(0, 14, 0), 0x4c8d8b], [cl(.3, .3, 6, 0, 23, 0, 5), 0xd8b24a], [cl(1.5, 1.9, 46, 11, 23, 0, 8), 0xc4a878], [cn(2.2, 6, 11, 49, 0, 8), 0x4c8d8b]]), this.vmat(), 6, 40, 120, o => o.scale.setScalar(1.25)); this.palms(14, 0, 8);
  },

  cone(x, z, r, h, top, seg) { // vulkan konusu: üstü çökük, yamacı qırışlı
    const g = new THREE.CylinderGeometry(top, r, h, seg, 14, true), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const px = p.getX(i), pz = p.getZ(i), y = p.getY(i) / h + .5, a = Math.atan2(pz, px), k = (1 - .32 * Math.sin(y * PI)) * (1 + .06 * Math.sin(a * 9 + y * 5) + .04 * Math.sin(a * 17 - y * 9)); p.setXYZ(i, px * k, p.getY(i) + (y > .99 ? 4 * Math.sin(a * 5) : 0), pz * k); } g.computeVertexNormals(); return g.translate(x, h / 2 - 1, z);
  },
  volcano() {
    const day = this.w.sun ? 1 : 0, LAVA = `float lv(vec2 q,float t){float a=texture2D(n,q+vec2(0.,t)).r,b=texture2D(n,q*2.7-vec2(t*.6,t*1.3)).r;return a*.62+b*.38;}`, near = this.far() + 24, ring = new THREE.RingGeometry(1, 6, 64, 1).rotateX(-PI / 2), p = ring.attributes.position; for (let i = 0; i < p.count; i++) { const l = Math.hypot(p.getX(i), p.getZ(i)); if (l < 1.5) p.setXYZ(i, p.getX(i) * (SW + near), 0, p.getZ(i) * (SL + near + 20)); else p.setXYZ(i, p.getX(i) * 100, 0, p.getZ(i) * 100); }
    this.add(ring, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { t: this.time, n: { value: this.noise } }, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform float t;uniform sampler2D n;varying vec3 p;${LAVA}void main(){float f=lv(p.xz*.012,t*.004),d=length(p.xz-cameraPosition.xz);float k=smoothstep(.5,.36,abs(f-.5)*3.2+.28);vec3 c=mix(vec3(.035,.02,.018),mix(vec3(1.3,.12,.01),vec3(2.6,1.05,.15),smoothstep(.3,.9,k)),k);c=mix(c,vec3(.3,.07,.03),smoothstep(120.,560.,d)*.7);gl_FragColor=vec4(c,1.);
      ${TM}
      }` })).position.y = .15;
    const sg = this.tier.flat ? 36 : 72, cone = mergeGeometries([this.cone(0, -400, 210, 200, 34, sg), this.cone(-250, -300, 90, 80, 14, sg), this.cone(230, 330, 130, 120, 20, sg)]);
    this.add(cone, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { t: this.time, n: { value: this.noise }, day: { value: day }, hor: { value: new THREE.Color(this.w.hor) } }, vertexShader: 'varying vec2 u;varying vec3 m,p;void main(){u=uv;m=normal;p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform float t,day;uniform vec3 hor;uniform sampler2D n;varying vec2 u;varying vec3 m,p;${LAVA}void main(){float r=texture2D(n,p.xz*.013+p.y*.009).r;vec3 c=mix(vec3(.05,.04,.04),vec3(.2,.16,.14),r)*(.5+day*.9)*(.7+.4*normalize(m).x);float s=texture2D(n,vec2(u.x*5.,u.y*.35)).r,k=smoothstep(.58,.68,s+u.y*.12)*smoothstep(.08,.4,u.y);float f=lv(vec2(u.x*8.,u.y*2.),t*.02);c=mix(c,mix(vec3(1.6,.14,.01),vec3(3.2,1.3,.2),f),k);c+=vec3(2.2,.5,.06)*smoothstep(.93,1.,u.y);c=mix(c,hor*.6+vec3(.1,.02,0.),.22);gl_FragColor=vec4(c,1.);
      ${TM}
      }` }));
    const I = this.many(this.rock(this.tier.flat ? 8 : 14, .34), this.smat({ color: 0xffffff, roughness: 1 }), 60, 0, 210, (o, k) => { const r = rng(); o.scale.set(6 + k * 22, 8 + r * r * 60, 6 + rng() * 20); }), c = new THREE.Color(); for (let i = 0; i < 60; i++) I.setColorAt(i, c.set(0x4a3f3b).multiplyScalar(.6 + rng() * .6));
    const smoke = canvasTex(64, 64, (c, w) => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w); }), sp = [], sc = [], k = new THREE.Color(); for (let i = 0; i < 46; i++) { const y = i / 46; sp.push((rng() - .5) * (30 + y * 120) + y * y * 170, 200 + y * 230, -400 + (rng() - .5) * (30 + y * 90)); k.set(0x8a3a18).lerp(new THREE.Color(day ? 0x6c6460 : 0x2a2526), Math.min(1, y * 2.6)); sc.push(k.r, k.g, k.b); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(sc, 3)); const P = new THREE.Points(g, new THREE.PointsMaterial({ map: smoke, size: 120, vertexColors: true, transparent: true, depthWrite: false, fog: false })); P.renderOrder = 55; P.frustumCulled = false; this.group.add(P);
  },

  moon() { // kraterlər, yaşayış günbəzləri, raket və göydə Yer
    this.hills(40, 80, 330, 0x8b8e95, 34, 50); this.many(new THREE.TorusGeometry(1, .22, 6, 26).rotateX(PI / 2).scale(1, .7, 1), this.smat({ color: 0x8d9097, roughness: 1 }), 46, 0, 240, (o, k) => o.scale.setScalar(5 + k * k * 34));
    const dome = kit([[new THREE.SphereGeometry(12, 20, 9, 0, PI * 2, 0, PI / 2), 0xe8edf4], [new THREE.TorusGeometry(12, .8, 5, 24).rotateX(PI / 2).translate(0, .8, 0), 0xff7a1f], [cl(3, 3, 18, 0, 3, 13, 10).rotateX(0), 0xbfc6d0], [bx(5, 4, 8, 15, 2, 0), 0xcfd5dd], [cl(.25, .25, 14, 0, 18, 0, 4), 0xdde2e8]]); this.many(dome, this.vmat({ metalness: .2, roughness: .45 }), 12, 4, 90, (o, k) => o.scale.setScalar(.8 + k * .8));
    this.many(mergeGeometries([0, 1, 2, 3, 4, 5].map(i => new THREE.SphereGeometry(12.15, 3, 3, i * PI / 3, .5, 1, .32))), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.25, .6), side: THREE.DoubleSide }), 1, 6, 8);
    const panel = kit([[cl(.4, .4, 8, 0, 4, 0, 5), 0xaab2bd], [new THREE.BoxGeometry(14, .3, 7).rotateX(.6).translate(0, 9, 0), 0x1a3a8c]]); this.many(panel, this.vmat({ metalness: .5, roughness: .3 }), 26, 2, 60);
    const z = -(SL + this.far() + 80), R = [[cl(7, 8, 62, 0, 42, z, 20), 0xf2f5f8], [cn(7, 22, 0, 84, z, 20), 0xff5a08], [cl(5, 8.4, 9, 0, 7, z, 16), 0x3b4048], [new THREE.TorusGeometry(7.3, .7, 5, 24).rotateX(PI / 2).translate(0, 58, z), 0x0b4dff]]; for (let i = 0; i < 4; i++) { const a = i * PI / 2 + .78; R.push([bx(1, 22, 10, Math.sin(a) * 10, 14, z + Math.cos(a) * 10, a), 0x0b4dff]); } R.push([bx(5, 92, 5, 24, 46, z), 0x8a3a2a], [bx(16, 2, 3, 15, 66, z), 0x8a3a2a]); this.add(kit(R), this.vmat({ metalness: .3, roughness: .4 })); this.beaconAt(24, 94, z);
    const et = canvasTex(512, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#dfeefa'); g.addColorStop(.16, '#1d5fae'); g.addColorStop(.84, '#1a55a0'); g.addColorStop(1, '#eef6fc'); c.fillStyle = g; c.fillRect(0, 0, w, h); for (let i = 0; i < 15; i++) { const x = rng() * w, y = h * (.2 + rng() * .6); c.fillStyle = i & 1 ? '#3d7a3a' : '#8a7a46'; for (let k = 0; k < 16; k++) { c.beginPath(); c.arc(x + (rng() - .5) * 80, y + (rng() - .5) * 50, 5 + rng() * 14, 0, 7); c.fill(); } } c.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 90; i++) { c.beginPath(); c.ellipse(rng() * w, rng() * h, 10 + rng() * 30, 2 + rng() * 5, rng() - .5, 0, 7); c.fill(); } });
    this.add(new THREE.SphereGeometry(62, 36, 22).rotateZ(.4).translate(-190, 250, -440), new THREE.MeshBasicMaterial({ map: et, fog: false, color: new THREE.Color(1.15, 1.15, 1.15) }));
  },

  pyramids() {
    const tex = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#d8b273'; c.fillRect(0, 0, w, h); for (let y = 0; y < 32; y++) for (let x = 0; x < 17; x++) { const v = 195 + rng() * 45; c.fillStyle = `rgb(${v | 0},${v * .82 | 0},${v * .54 | 0})`; c.fillRect(x * 16 - (y & 1) * 8 + 1, y * 8 + 1, 14, 6); } }), side = (r, h, x, z, ry) => { const pos = [], uv = [], idx = []; for (let i = 0; i < 4; i++) { const a = i * PI / 2 + ry, b = a + PI / 2, o = pos.length / 3; pos.push(x + Math.cos(a) * r, 0, z + Math.sin(a) * r, x + Math.cos(b) * r, 0, z + Math.sin(b) * r, x, h, z); uv.push(0, 0, r / 26, 0, r / 52, h / 26); idx.push(o, o + 2, o + 1); } return mesh3(pos, uv, idx); }; tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    this.add(mergeGeometries([side(150, 145, -40, -390, .5), side(120, 115, 170, -330, .7), side(80, 74, -200, -300, .4), side(140, 135, 90, 400, .6), side(90, 84, -120, 330, .5), side(110, 100, 330, 60, .7), side(120, 112, -350, -40, .6)]), this.smat({ map: tex, roughness: 1, side: THREE.DoubleSide }));
    this.hills(44, 40, 330, 0xc9a05c, 16, 54); this.palms(26, 0, 30); const ob = kit([[bx(5, 2, 5, 0, 1, 0), 0xb08c54], [new THREE.CylinderGeometry(1.3, 2.4, 34, 4).rotateY(PI / 4).translate(0, 19, 0), 0xc8a263], [new THREE.ConeGeometry(1.5, 4, 4).rotateY(PI / 4).translate(0, 38, 0), 0xffcf4a]]); this.many(ob, this.vmat(), 14, 2, 26);
    const z = -(SL + this.far() + 52), S = [[bx(13, 9, 40, 0, 8, z - 12), 0xc09a5c], [bx(5, 5, 24, -6, 2.5, z + 16), 0xb8925a], [bx(5, 5, 24, 6, 2.5, z + 16), 0xb8925a], [bx(10, 14, 10, 0, 17, z + 6), 0xc8a263], [ball(7, 0, 27, z + 6, 2), 0xd0aa6a], [bx(17, 13, 6, 0, 24, z + 1), 0x3568a8], [bx(17.4, 2, 6.4, 0, 27, z + 1), 0xffcf4a], [bx(17.4, 2, 6.4, 0, 21, z + 1), 0xffcf4a], [bx(2.4, 6, 2, 0, 18, z + 12), 0xffcf4a]]; this.add(kit(S), this.vmat());
  },

  sakura() { // çiçəkli albalılar, paqodalar, qırmızı darvazalar, qarlı zirvə
    const tree = [[link([0, 0, 0], [.6, 7, 0], .7), 0x4a3228], [link([.6, 6, 0], [-3, 11, 1], .4), 0x4a3228], [link([.6, 6, 0], [4, 11, -1], .4), 0x4a3228]]; for (const [r, x, y, z, c] of [[4.4, -3.4, 12, 1, 0xf7b4cb], [4.8, 3.6, 12.6, -1, 0xf39bbb], [4.6, .3, 15.4, 0, 0xffcfdd], [3.4, .6, 11.4, 3.6, 0xfac0d3], [3.4, 0, 11.6, -3.8, 0xee8fb2]]) tree.push([ball(r, x, y, z).scale(1, .82, 1), c]); this.many(kit(tree), this.vmat({ roughness: 1 }), this.tier.flat ? 70 : 150, 0, 70, (o, k) => o.scale.setScalar(.8 + k * .6));
    const pg = []; for (let i = 0; i < 5; i++) { const s = 1 - i * .13, y = i * 9; pg.push([bx(13 * s, 6.4, 13 * s, 0, y + 3.6, 0), 0xf0e6d6], [bx(13.6 * s, .8, 13.6 * s, 0, y + 1, 0), 0xb0322a], [new THREE.CylinderGeometry(7 * s, 14.5 * s, 3.4, 4).rotateY(PI / 4).translate(0, y + 8, 0), 0x35424e]); for (const a of [-1, 1]) for (const b of [-1, 1]) pg.push([bx(.9, 6.4, .9, a * 6.5 * s, y + 3.6, b * 6.5 * s), 0xb0322a]); } pg.push([cl(.3, .5, 12, 0, 52, 0, 6), 0xd8b24a]); this.many(kit(pg), this.vmat(), 6, 16, 80, o => o.scale.setScalar(1.15));
    const z = SL + this.far() + 40, tor = s => [[cl(1.2, 1.4, 26, -13, 13, s * z, 10), 0xd23a24], [cl(1.2, 1.4, 26, 13, 13, s * z, 10), 0xd23a24], [bx(38, 2.4, 3, 0, 27, s * z), 0xd23a24], [bx(41, 1.2, 4, 0, 28.8, s * z), 0x22262b], [bx(29, 1.8, 2, 0, 21, s * z), 0xd23a24]]; this.add(kit([...tor(1), ...tor(-1)]), this.vmat());
    const f = this.cone(0, -470, 260, 190, 22, 48), p = f.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const v = p.getY(i) + 14 * Math.sin(i * 2.3) > 118 ? [.92, .95, 1] : [.25, .33, .46]; c.set(v, i * 3); } f.setAttribute('color', new THREE.BufferAttribute(c, 3)); this.add(f, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: 0x26304a, emissiveIntensity: .5 })); this.hills(30, 90, 300, 0x5f8a50, 26, 50);
  },

  ice() { // aysberqlər, qar təpələri, buz evləri
    const I = this.many(this.rock(this.tier.flat ? 7 : 9, .3), this.smat({ color: 0xffffff, roughness: .25, emissive: 0x1d4a6e, emissiveIntensity: .35 }), 56, 20, 300, (o, k) => { const r = rng(); o.scale.set(10 + k * 34, 14 + r * r * 100, 10 + rng() * 32); }), c = new THREE.Color(); for (let i = 0; i < 56; i++) I.setColorAt(i, c.setHSL(.56 + rng() * .03, .55, .5 + rng() * .16)); this.water(70, this.w.sun ? 0x2a7fae : 0x0a2f4a); this.hills(30, 0, 50, 0xeaf3fa, 6, 16);
    const ig = [[new THREE.SphereGeometry(6, 16, 7, 0, PI * 2, 0, PI / 2), 0xf4f9fd], [cl(2.4, 2.4, 6, 0, 0, 0, 12).rotateX(PI / 2).translate(0, .6, 6.5), 0xe2eef7], [cl(1.7, 1.7, .4, 0, 0, 0, 12).rotateX(PI / 2).translate(0, .6, 9.5), 0x1b3a55]]; for (const y of [1.6, 3.2, 4.6]) ig.push([new THREE.TorusGeometry(Math.sqrt(36 - y * y) + .04, .1, 4, 22).rotateX(PI / 2).translate(0, y, 0), 0xb4cfe2]); this.many(kit(ig), this.vmat({ roughness: .6 }), 16, 0, 34, (o, k) => o.scale.setScalar(.9 + k * .5));
    const pine = kit([[4.6, 11, 9, 0x7fa9b8], [3.7, 10, 15.5, 0xb7d2dc], [2.6, 9, 22, 0xe9f3f8]].map(([r, h, y, k]) => [cn(r, h, 0, y, 0, 7), k]).concat([[cl(.6, .8, 6, 0, 3, 0, 5), 0x5a463a]])); this.many(pine, this.vmat(), 60, 0, 40, (o, k) => o.scale.setScalar(.6 + k * .5));
  },

  port() { // konteyner yığınları, portal kranlar, gəmilər
    const day = this.w.sun ? 1 : 0, tex = canvasTex(128, 64, (c, w, h) => { c.fillStyle = '#ddd'; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 6) { c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(x, 3, 2, h - 6); } c.strokeStyle = '#999'; c.lineWidth = 4; c.strokeRect(0, 0, w, h); }), q = new THREE.Object3D(), M = [], cols = [0xc0392b, 0x1f6fb5, 0xe08a1e, 0x2f8f5b, 0xd9dde2, 0x6b4a8a, 0xf2c230], n = this.tier.flat ? 60 : 110;
    for (let i = 0; i < n; i++) { const a = rng() * PI * 2, [x, z] = this.out(a, rng() * 30), h = 1 + (rng() * 5 | 0), ry = (rng() * 2 | 0) * PI / 2 + .04 * rng(); for (let k = 0; k < h; k++) { q.position.set(x, 1.8 + k * 3.55, z); q.rotation.y = ry; q.updateMatrix(); M.push(q.matrix.clone()); } } const I = this.inst(new THREE.BoxGeometry(14, 3.5, 3.4), this.smat({ color: 0xffffff, map: tex, roughness: .6, metalness: .2 }), M), c = new THREE.Color(); M.forEach((_, i) => I.setColorAt(i, c.set(cols[rng() * cols.length | 0]).multiplyScalar(.8 + rng() * .3)));
    this.water(52, day ? 0x1d5c70 : 0x071c28); const cr = (m, d) => { const g = []; for (const x of [-9, 9]) for (const z of [-11, 11]) g.push([link([x, 0, z], [x * .9, 52, z], 1.1), m]); g.push([bx(19, 3, 3, 0, 52, -11), m], [bx(19, 3, 3, 0, 52, 11), m], [bx(20, 2.4, 2.4, 0, 30, -11), m], [bx(20, 2.4, 2.4, 0, 30, 11), m], [bx(5, 4, 96, 0, 53, 18), m], [bx(7, 6, 9, 0, 57, -18), d], [link([0, 55, -11], [0, 76, 2], .8), m], [link([0, 76, 2], [0, 55, 62], .4), d], [link([0, 76, 2], [0, 55, -28], .4), d], [bx(3, 4, 4, 0, 49, 40), d], [link([0, 48, 40], [0, 24, 40], .16), 0x222222], [bx(14, 3.4, 3.4, 0, 22, 40), 0xe08a1e]); return kit(g); };
    this.many(cr(0xc9312a, 0xf2f4f6), this.vmat({ metalness: .3 }), 6, 40, 60, (o, k, a) => { o.rotation.y = -a + PI / 2; }); this.many(cr(0x1f5fb0, 0xf2c230), this.vmat({ metalness: .3 }), 5, 44, 66, (o, k, a) => { o.rotation.y = -a + PI / 2; });
    const sh = [[bx(16, 11, 96, 0, 5, 0), 0x1c2a3c], [bx(16.4, 2, 96.4, 0, 1.5, 0), 0xa62b22], [bx(15, 20, 9, 0, 20, -38), 0xf0f2f4], [bx(16, 2.4, 5, 0, 27, -34), 0x24405c], [cl(2, 2.4, 9, 0, 33, -40, 10), 0xff5a08]]; for (let i = 0; i < 9; i++) for (let k = 0; k < 3; k++) sh.push([bx(4.6, 4 + ((i * 7 + k * 3) % 3) * 4, 7.6, -4.9 + k * 4.9, 13 + ((i * 7 + k * 3) % 3) * 2, -26 + i * 8.4), cols[(i * 3 + k * 2) % 7]]); this.many(kit(sh), this.vmat(), 6, 110, 260, o => o.scale.setScalar(1.3)); this.beaconAt(0, 74, -330);
  },

  jungle() { // sıx meşə, daş məbədlər, şəlalə
    const big = [[link([0, 0, 0], [0, 20, 0], 1.1, 7), 0x5a4128]]; for (const [r, x, y, z, k] of [[8, 0, 25, 0, 0x2c6b2a], [6, 6, 21, 2, 0x377a30], [6, -5, 22, -3, 0x23581f], [5, 1, 20, 6, 0x4a8c36]]) big.push([ball(r, x, y, z).scale(1, .72, 1), k]); const bush = kit([[ball(3.4, 0, 1.8, 0), 0x2f6e2c], [ball(2.6, 3, 1.3, 1), 0x3f8536], [ball(2.2, -2.4, 1.2, 1.6), 0x24591f]]), f = this.tier.flat; this.many(kit(big), this.vmat({ roughness: 1 }), f ? 100 : 230, 0, 120, (o, k) => { o.scale.set(.8 + k * .6, .7 + rng() * .8, .8 + k * .6); }); this.many(bush, this.vmat({ roughness: 1 }), f ? 70 : 160, -6, 50, (o, k) => o.scale.setScalar(.8 + k)); this.palms(f ? 24 : 40, 0, 40);
    const tp = []; for (let i = 0; i < 7; i++) tp.push([bx(56 - i * 7, 6, 56 - i * 7, 0, 3 + i * 6, 0), i & 1 ? 0x8a8a6c : 0x7a7c60]); tp.push([bx(12, 11, 12, 0, 47, 0), 0x94947a], [bx(4, 7, 13, 0, 45, 0), 0x1c1d15], [bx(11, 1.6, 60, 0, 21, 0), 0x6c6e54]); this.many(kit(tp), this.vmat(), 4, 60, 110);
    const z = -(SL + this.far() + 100), rk = this.rock(24, .2); for (const [x, w, h] of [[-52, 40, 100], [52, 44, 112], [0, 34, 86], [-110, 50, 78], [112, 46, 74]]) { const m = this.add(rk.clone(), this.smat({ color: 0x5d6650, roughness: 1 })); m.position.set(x, 0, z - 24); m.scale.set(w, h, 34); }
    const W0 = new THREE.PlaneGeometry(26, 88, 1, 6).translate(0, 44, z + 14); this.add(W0, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: this.time, n: { value: this.noise }, l: { value: this.w.sun ? 1 : .55 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform float t,l;uniform sampler2D n;varying vec2 u;void main(){float a=texture2D(n,vec2(u.x*1.6,u.y*.5+t*.22)).r*.6+texture2D(n,vec2(u.x*4.,u.y*.9+t*.4)).r*.4,e=smoothstep(.5,.34,abs(u.x-.5)+(a-.5)*.16);gl_FragColor=vec4(mix(vec3(.45,.68,.8),vec3(1.),smoothstep(.4,.62,a)+smoothstep(.16,.0,u.y))*l,e*(.7+.3*a));
      ${TM}
      }` }));
  },

  lake() { this.water(34, this.w.sun ? 0x0f6f86 : 0x08303c); this.mount(26, this.tier.flat ? 110 : 200); const cab = kit([[bx(10, 6, 8, 0, 3, 0), 0x8a5a34], [new THREE.CylinderGeometry(.2, 7.6, 5, 4).rotateY(PI / 4).scale(1, 1, .82).translate(0, 8.4, 0), 0xa63d2a], [bx(2, 3.6, .3, 0, 2, 4.1), 0x3b2415], [bx(1.6, 1.6, .3, 3.2, 3.6, 4.1), 0xffd98a], [bx(1.4, 5, 1.4, 3, 10, -1), 0x77706a]]); this.many(cab, this.vmat(), 16, 4, 24, (o, k) => o.scale.setScalar(1 + k * .5)); const boat = kit([[bx(4, 2, 12, 0, 1, 0), 0xf2f4f6], [bx(4.2, .5, 12.2, 0, .5, 0), 0x0b4dff], [cl(.2, .2, 18, 0, 10, 0, 5), 0x8a6a44], [new THREE.CylinderGeometry(.05, 6, 15, 3).scale(.08, 1, 1).translate(0, 10.5, 1), 0xffffff]]); this.many(boat, this.vmat(), 14, 60, 170, (o, k) => o.scale.setScalar(1 + k * .6)); },

  metro() { // sıx göydələnlər, qüllə, işıqlar
    const tex = this.glowTex('#b9c4d0', '#0a0e17', ['#ffd99a', '#fff3d6', '#a9d0ff', '#ffb36b'], .55, 10, 32), m = this.w.sun ? this.smat({ color: 0xffffff, map: tex, roughness: .35, metalness: .3 }) : new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(1.15, 1.15, 1.2) }), step = mergeGeometries([bx(1, .62, 1, 0, .31, 0), bx(.76, .26, .76, 0, .75, 0), bx(.46, .14, .46, 0, .95, 0), bx(.05, .3, .05, 0, 1.15, 0)]);
    this.many(new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0), m, 120, 30, 290, (o, k) => { o.scale.set(18 + k * 16, 60 + rng() ** 2 * 150, 18 + rng() * 16); }); this.many(step, m, 34, 60, 230, (o, k) => { o.scale.set(28 + k * 14, 130 + rng() * 120, 28 + k * 14); }); this.many(new THREE.CylinderGeometry(1, 1.1, 1, 16).translate(0, .5, 0), m, 22, 60, 230, (o, k) => { o.scale.set(13 + k * 7, 110 + rng() * 120, 13 + k * 7); });
    const z = -(SL + this.far() + 110), g = []; for (const a of [-1, 1]) for (const b of [-1, 1]) g.push(link([a * 34, 0, z + b * 34], [a * 9, 90, z + b * 9], 2), link([a * 9, 90, z + b * 9], [0, 230, z], 1.3)); for (const [y, r] of [[34, 27], [90, 12], [150, 7]]) g.push(bx(r * 2, 4, r * 2, 0, y, z)); this.add(mergeGeometries(g), this.w.sun ? this.smat({ color: 0x9a6a44, metalness: .4 }) : new THREE.MeshBasicMaterial({ color: new THREE.Color(1.7, 1.05, .35) })); this.beaconAt(0, 233, z);
  },

  candy() { // çubuqlu konfetlər, şəkər əsaları, keks təpələri
    const C = [0xff4f8b, 0x59c8ff, 0xffd23c, 0x8b5cf6, 0x55d98d], lol = i => { const P = [[cl(.7, .7, 20, 0, 10, 0, 8), 0xffffff]]; for (let k = 0; k < 5; k++) P.push([new THREE.TorusGeometry(7 - k * 1.55, .85, 6, 26).translate(0, 26, 0), k & 1 ? 0xffffff : C[(i + k) % 5]]); P.push([new THREE.CylinderGeometry(7, 7, 1, 26).rotateX(PI / 2).translate(0, 26, 0), C[i]]); return kit(P); }, f = this.tier.flat; for (let i = 0; i < 4; i++) this.many(lol(i), this.vmat({ roughness: .25 }), f ? 14 : 24, 0, 50, (o, k) => o.scale.setScalar(.7 + k * .8));
    const cane = []; for (let i = 0; i < 12; i++) cane.push([cl(1.3, 1.3, 2, 0, 1 + i * 2, 0, 8), i & 1 ? 0xffffff : 0xe8273c]); for (let i = 0; i < 8; i++) cane.push([new THREE.TorusGeometry(5, 1.3, 7, 4, PI / 8).rotateZ(i * PI / 8).translate(-5, 24, 0), i & 1 ? 0xffffff : 0xe8273c]); this.many(kit(cane), this.vmat({ roughness: .25 }), 34, 0, 40, (o, k) => o.scale.setScalar(.8 + k * .7));
    const cup = [[new THREE.CylinderGeometry(22, 15, 22, 18).translate(0, 11, 0), 0x9a5a3a], [new THREE.SphereGeometry(24, 18, 10).scale(1, .6, 1).translate(0, 26, 0), 0xffb3d1], [new THREE.SphereGeometry(17, 16, 9).scale(1, .6, 1).translate(0, 38, 0), 0xffd3e4], [new THREE.SphereGeometry(9, 14, 8).translate(0, 47, 0), 0xfff0f6], [new THREE.SphereGeometry(5, 12, 8).translate(0, 57, 0), 0xe0162f]]; for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 14 + (i % 4) * 3; cup.push([bx(3, 1, 1, Math.cos(a) * r, 39.5 - r * r * .024, Math.sin(a) * r, a), C[i % 5]]); } this.many(kit(cup), this.vmat({ roughness: .5 }), 15, 60, 220, (o, k) => o.scale.setScalar(.8 + k * 1.1)); const H = this.hills(40, 80, 320, 0xffffff, 26, 40), c = new THREE.Color(); for (let i = 0; i < 40; i++) H.setColorAt(i, c.set([0xffc4dc, 0xbfe9ff, 0xfff0b0, 0xd6c8ff, 0xbff2d2][i % 5]));
  },

  race() { // meydanı dövrələyən yarış yolu, təkər yığınları, hava şarları
    const D = this.far() + 14, sg = Math.max(8, this.tier.seg), ln = (a, b, y, hex) => { const m = this.add(sweep([[a, y], [b, y]], sg), this.smat({ color: hex, roughness: .9, side: THREE.DoubleSide })); return m; }; ln(D, D + 18, .02, 0x33373d); ln(D + 8.7, D + 9.2, .05, 0xf2f4f6);
    const kb = canvasTex(64, 8, (c, w, h) => { c.fillStyle = '#f2f4f6'; c.fillRect(0, 0, w, h); c.fillStyle = '#d2232a'; c.fillRect(0, 0, w / 2, h); }); kb.wrapS = kb.wrapT = THREE.RepeatWrapping; const kg = mergeGeometries([sweep([[D - 1.4, .12], [D, .06]], sg), sweep([[D + 18, .06], [D + 19.4, .12]], sg)]), u = kg.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i) / 5); this.add(kg, this.smat({ map: kb, side: THREE.DoubleSide, roughness: .8 })); const wl = sweep([[D + 22, 0], [D + 22, 1.4]], sg), v = wl.attributes.uv; for (let i = 0; i < v.count; i++) v.setX(i, v.getX(i) / 9); this.add(wl, this.smat({ map: kb.clone(), side: THREE.DoubleSide }));
    const bal = i => { const A = [0xe0262e, 0x1f6fd6, 0xffb81c, 0x2fa35a][i], P = []; for (let k = 0; k < 12; k++) P.push([new THREE.SphereGeometry(14, 2, 12, k * PI / 6, PI / 6, 0, PI * .86).scale(1, 1.12, 1).translate(0, 30, 0), k & 1 ? 0xffffff : A]); P.push([bx(4, 3, 4, 0, 6, 0), 0x7a5230]); for (const a of [-1, 1]) for (const b of [-1, 1]) P.push([link([a * 1.9, 7, b * 1.9], [a * 4.4, 17, b * 4.4], .1, 3), 0x333333]); return kit(P); }; this.floaters = new THREE.Group(); const keep = this.group; for (let i = 0; i < 4; i++) { const m = this.many(bal(i), this.vmat({ emissive: 0xffffff, emissiveIntensity: .05 }), 3, 40, 230, (o, k) => { o.position.y = 46 + k * 90; o.scale.setScalar(1 + rng() * .5); }); m.userData.live = true; this.floaters.add(m); } keep.add(this.floaters);
    const gate = [], z = SL + D + 9; for (const s of [-1, 1]) for (const x of [-1, 1]) gate.push([bx(1.6, 13, 1.6, x * 24, 6.5, s * (z + 3)), 0x2a3038]); for (const s of [-1, 1]) for (let i = 0; i < 24; i++) gate.push([bx(2, 1.4, .6, -23 + i * 2, 12.4, s * (z + 3)), i & 1 ? 0x111418 : 0xf4f6f8], [bx(2, 1.4, .6, -23 + i * 2, 11, s * (z + 3)), i & 1 ? 0xf4f6f8 : 0x111418]); this.add(kit(gate), this.vmat()); const ty = []; for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) ty.push([new THREE.TorusGeometry(.7, .34, 6, 12).rotateX(PI / 2).translate(k * 2, .35 + i * .66, 0), i === 1 ? 0xd2232a : 0x17191d]); this.many(kit(ty), this.vmat(), 50, 10, 14);
    const tree = kit([[cl(.4, .6, 9, 0, 4.5, 0, 6), 0x5a4128], [ball(4.6, 0, 12, 0), 0x2f6a2c], [ball(3.2, 2.4, 9.5, 1), 0x3d7d35]]); this.many(tree, this.vmat({ roughness: 1 }), this.tier.flat ? 80 : 170, 30, 110, (o, k) => o.scale.setScalar(1.5 + k * 1.2)); this.hills(26, 110, 320, 0x5d8748, 28, 60);
  },

  park() { // fırlanan nəhəng çarx, attraksion, çadırlar
    const f = this.tier.flat, z = -(SL + this.far() + 74), R = 52, C = [0xff3b5c, 0xffc21f, 0x2f8bff, 0x36d17a, 0xb05cff, 0xff7f27], wheel = [], lamp = []; for (const s of [-3, 3]) { wheel.push([new THREE.TorusGeometry(R, .9, 6, f ? 36 : 64).translate(0, 0, s), 0xf2f4f8], [new THREE.TorusGeometry(R * .55, .5, 5, 40).translate(0, 0, s), 0xf2f4f8]); for (let i = 0; i < 12; i++) { const a = i * PI / 6; wheel.push([link([0, 0, s], [Math.cos(a) * R, Math.sin(a) * R, s], .45, 4), 0xdfe4ec]); } } for (let i = 0; i < 24; i++) { const a = i * PI / 12; wheel.push([ball(3.6, Math.cos(a) * (R + 1), Math.sin(a) * (R + 1), 0), C[i % 6]]); lamp.push([ball(1, Math.cos(a) * R, Math.sin(a) * R, 4.4, 0), C[(i + 2) % 6]], [ball(.8, Math.cos(a) * R * .55, Math.sin(a) * R * .55, 4.2, 0), 0xfff0c0]); }
    this.spinner = new THREE.Group(); this.spinner.position.set(0, R + 12, z); const wm = new THREE.Mesh(kit(wheel), this.vmat({ roughness: .5 })), lm = new THREE.Mesh(kit(lamp), new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color(2.4, 2.4, 2.4) })); for (const m of [wm, lm]) { m.userData.live = true; this.spinner.add(m); } this.group.add(this.spinner); this.add(kit([-7, 7].flatMap(s => [-1, 1].map(x => [link([x * 30, 0, z + s], [0, R + 12, z + s], 1.4), 0x2f5fd0]))), this.vmat());
    const pts = [], n = 26, sz = SL + this.far() + 62; for (let i = 0; i < n; i++) { const a = i / n * PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * 110, 26 + 19 * Math.sin(a * 3) + 9 * Math.sin(a * 5 + 1), sz + Math.sin(a) * 26)); } const cv = new THREE.CatmullRomCurve3(pts, true), rail = [[new THREE.TubeGeometry(cv, f ? 120 : 220, 1, 5, true), 0xe5262f]]; for (let i = 0; i < 40; i++) { const p = cv.getPointAt(i / 40); rail.push([cl(.5, .6, p.y, p.x, p.y / 2, p.z, 5), 0xf2f4f8]); } this.add(kit(rail), this.vmat({ roughness: .4 }));
    const tent = i => { const P = []; for (let k = 0; k < 12; k++) { const c = k & 1 ? 0xffffff : C[i]; P.push([new THREE.CylinderGeometry(10, 10, 9, 1, 1, true, k * PI / 6, PI / 6).translate(0, 4.5, 0), c], [new THREE.CylinderGeometry(.2, 11.4, 10, 1, 1, true, k * PI / 6, PI / 6).translate(0, 14, 0), c]); } P.push([cl(.2, .2, 5, 0, 21, 0, 4), 0xffc21f], [bx(3, 1.6, .2, 1.6, 22.5, 0), C[(i + 2) % 6]]); return kit(P); }; for (let i = 0; i < 4; i++) this.many(tent(i), this.vmat({ roughness: .9 }), 8, 2, 60, (o, k) => o.scale.setScalar(.8 + k * .8)); const st = kit([[cl(.25, .35, 12, 0, 6, 0, 5), 0x3a3f49]]); this.many(st, this.vmat(), 1, 0, 4); const tr = kit([[cl(.4, .6, 9, 0, 4.5, 0, 6), 0x5a4128], [ball(4.6, 0, 12, 0), 0x2f6a2c]]); this.many(tr, this.vmat(), 50, 0, 60);
    const L0 = []; for (let i = 0; i < 90; i++) { const [x, y] = this.out(i / 90 * PI * 2, 2); L0.push([ball(.7, x, 11 + Math.sin(i * 1.4) * 1.4, y, 0), C[i % 6]]); } this.add(kit(L0), new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color(2.6, 2.6, 2.6) }));
  },

  islands() { // buludların üstündə uçan adalar
    const rk = new THREE.ConeGeometry(16, 30, f8(this.tier), 4).rotateX(PI), p = rk.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + .22 * Math.sin(p.getX(i) * .9 + p.getY(i) * .5) + .14 * Math.sin(p.getZ(i) * 1.3); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } rk.computeVertexNormals(); const P = [[rk.translate(0, -15, 0), 0xc2a075], [new THREE.CylinderGeometry(17, 16.4, 3, 12).translate(0, .6, 0), 0x55a84e]]; for (const [x, z, s] of [[-6, 3, 1], [5, -5, 1.2], [7, 6, .8], [-3, -8, .9]]) P.push([cl(.5 * s, .7 * s, 7 * s, x, 5 * s, z, 6), 0x5a4128], [ball(4 * s, x, 10.5 * s, z), 0x2f7d36], [ball(2.8 * s, x + 2 * s, 8.6 * s, z + 1), 0x46994a]); P.push([bx(6, 5, 5, 1, 4.4, 1), 0xf0e2c4], [new THREE.CylinderGeometry(.2, 5, 4, 4).rotateY(PI / 4).translate(1, 9, 1), 0xd2462e]);
    this.floaters = new THREE.Group(); const m = this.many(kit(P), this.vmat({ roughness: 1 }), 34, 50, 260, (o, k) => { o.position.y = 26 + rng() * 90; o.scale.setScalar(.7 + k * 1.7); }); m.userData.live = true; this.floaters.add(m); this.group.add(this.floaters);
    const cloud = mergeGeometries([ball(9, 0, 0, 0, 2), ball(7, 9, -1, 2, 2), ball(6.5, -9, -1, -1, 2), ball(5, 3, 3.6, -3, 2), ball(5, -4, 2.6, 4, 2)]).scale(1, .62, 1), cm = this.smat({ color: 0xffffff, roughness: 1, emissive: new THREE.Color(this.w.hor), emissiveIntensity: .3 }); this.many(cloud, cm, 46, 14, 60, (o, k) => { o.scale.setScalar(.8 + k * .8); o.position.y = rng() * 5; }); this.many(cloud, cm, 60, 90, 330, (o, k) => { o.scale.setScalar(1.8 + k * 2.8); o.position.y = rng() * 5; }); this.many(cloud, cm, 16, 90, 300, (o, k) => { o.scale.setScalar(1.4 + k * 2); o.position.y = 100 + rng() * 90; });
    const bow = [0xff3b3b, 0xff9a2b, 0xffe14a, 0x47d16c, 0x3f8bff, 0x8b55ff]; this.add(kit(bow.map((c, i) => [new THREE.TorusGeometry(190 - i * 5, 2.4, 5, 60, PI).translate(0, 0, -(SL + 230)), c])), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .5, depthWrite: false, fog: false }));
  },
});
const f8 = t => (t.flat ? 8 : 12);
