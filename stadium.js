// Altı stadion: tribunalar, dam və ya projektor dirəkləri, mənzərə, hava, ot, qapılar, ekranlar. Görünüşü data.js-dəki STADIUMS təyin edir.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { ARENA, PADS } from './physics.js';
import { TEAM, WEATHERS, STADIUMS } from './data.js';
import { t as tr } from './i18n.js';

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

const ALL = [{ d0: 0, y0: 2.4, rows: 14, dd: .95, dy: .5, part: [0] }, { d0: 14.6, y0: 13.6, rows: 9, dd: .95, dy: .66, part: [0] }, { d0: 24.6, y0: 24.6, rows: 16, dd: .95, dy: .8, part: [1, -1] }];
const ROOF = 47;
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
    this.st = STADIUMS[arena]; dims(this.st); seed = 4242; this.tier = tier; this.scene = scene; this.group = new THREE.Group(); scene.add(this.group); this.w = WEATHERS[weather]; this.trash = [];
    this.time = { value: 0 }; this.cheer = { value: 0 }; this.cheerCol = { value: new THREE.Color(1, 1, 1) }; this.amb = { value: new THREE.Vector3(...this.w.crowd) }; this.flash = { value: 0 }; this.lampK = { value: this.w.lamp };
    this.nextFlash = 4; this.noiseTex();
    this.sky(); this.pitch(); this.stands(); this.crowd(); this.boards(); this.roof(); this.goals(); this.pads(); this.screens(); this[this.st.bg](); const n0 = this.group.children.length; this.flags(); this.extra = this.group.children.slice(n0); if (tier.fx) this.blimp(); if (tier.grass && this.st.surf === 'grass') this.grass3d(); if (this.w.rain || this.w.snow) this.fall();
    this.group.traverse(o => { if (o.isMesh && !o.userData.live) { o.updateMatrix(); o.matrixAutoUpdate = false; } if (o.isMesh && !o.material.transparent && o !== this.dome) o.renderOrder = 5; }); this.dome.renderOrder = 50; // yaxındakılar əvvəl çəkilir: arxada qalan piksellər boş yerə hesablanmır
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
        if(star>.01){vec3 q=floor(v*210.);float s=h(q);vec3 f=fract(v*210.)-.5;c+=step(.996,s)*smoothstep(.34,.0,length(f))*mix(vec3(1.,.85,.7),vec3(.7,.82,1.),fract(s*999.))*y*1.8*star*(.75+.25*sin(t*3.+s*9e3));}
        if(day<.5&&star>.05){float md=smoothstep(.99955,.99975,sd);c+=md*vec3(1.3,1.25,1.1)*(.7+.5*texture2D(n,v.xy*6.).r)+pow(sd,300.)*.18;}
        if(aur>.0){float a=0.;for(int i=0;i<4;i++){float k=float(i);float w=texture2D(n,vec2(v.x/(y+.25)*.12+k*.13+t*.004,k*.21+t*.002)).r;a+=smoothstep(.1,.0,abs(v.z/(y+.25)*.3-(w-.5)*2.2-k*.35+.4))*(.5+.5*texture2D(n,vec2(v.x*2.+k,.3+t*.01)).r);}c+=a*mix(vec3(.05,1.,.45),vec3(.5,.15,1.),y)*smoothstep(.05,.3,y)*.42;}
        vec2 p=v.xz/(y+.12)*.09;float cl=texture2D(n,p+t*.0011).r*.62+texture2D(n,p*2.7-t*.0017).r*.38;float cv=smoothstep(.72-cloud*.42,.95-cloud*.3,cl)*smoothstep(.0,.16,y);
        vec3 cc=mix(hor*.75+top*.2+.012,kc,day*(.35+.65*cl))*(1.-.35*cl*(1.-day));c=mix(c,cc,cv*.88);c+=fl*(.35+cv)*vec3(.6,.7,1.);
        #endif
        if(day>.5)c+=kc*(smoothstep(.9992,.9997,sd)*14.+pow(sd,90.)*.55+pow(sd,8.)*.16);
        gl_FragColor=vec4(c,1.);
        ${TM}
        }` });
    this.dome = this.add(new THREE.SphereGeometry(620, 32, 20), m);
  }

  pitch() {
    const X = W + 3, Z = L + GD + 2.5, S = this.tier.px, snow = this.w.snow ? 1 : 0, wet = this.w.wet ? 1 : 0, st = this.st, turf = st.surf === 'grass', neon = st.surf === 'neon'; // S: 1 metrdə piksel
    const map = this.pitchMap = canvasTex(Math.round(X * 2 * S), Math.round(Z * 2 * S), (c, w, h) => {
      const x = v => (v + X) * S, z = v => (v + Z) * S;
      c.fillStyle = st.edge; c.fillRect(0, 0, w, h); // kənar zolaq
      c.save(); c.beginPath(); c.roundRect(x(-W - .3), z(-L - .3), (W + .3) * 2 * S, (L + .3) * 2 * S, (R + .3) * S); c.clip();
      const nz6 = Math.ceil(L / 6); for (let i = -nz6; i < nz6; i++) { c.fillStyle = i & 1 ? st.b : st.a; c.fillRect(0, z(i * 6), w, 6 * S + 1); }
      if (neon) { c.strokeStyle = 'rgba(70,110,255,.28)'; c.lineWidth = .08 * S; c.beginPath(); for (let i = -30; i <= 30; i++) { c.moveTo(x(i * 3), 0); c.lineTo(x(i * 3), h); c.moveTo(0, z(i * 3)); c.lineTo(w, z(i * 3)); } c.stroke(); }
      if (st.surf === 'court') { c.fillStyle = 'rgba(140,59,46,.9)'; c.beginPath(); c.arc(x(0), z(0), 11 * S, 0, 7); c.fill(); for (const s of [-1, 1]) c.fillRect(x(-19), s > 0 ? z(L - 16) : z(-L), 38 * S, 16 * S); c.strokeStyle = 'rgba(10,14,20,.35)'; c.lineWidth = Math.max(1, .05 * S); for (let i = 0; i < 26; i++) { let a = rng() * w, b = rng() * h; c.beginPath(); c.moveTo(a, b); for (let k = 0; k < 7; k++) c.lineTo(a += (rng() - .5) * 5 * S, b += (rng() - .4) * 4 * S); c.stroke(); } }
      if (turf) for (let i = -7; i < 7; i++) if (i & 1) { c.fillStyle = 'rgba(255,255,200,.045)'; c.fillRect(x(i * 8), 0, 8 * S, h); }
      for (let i = 0; i < (neon ? 0 : turf ? 1100 : 300); i++) { c.fillStyle = i & 1 ? 'rgba(20,50,8,.05)' : 'rgba(190,220,90,.035)'; c.beginPath(); c.ellipse(rng() * w, rng() * h, (1 + rng() * 4) * S, (.6 + rng() * 2.4) * S, rng() * 3, 0, 7); c.fill(); }
      if (turf) for (const s of [-1, 1]) for (let i = 0; i < 26; i++) { c.fillStyle = 'rgba(96,84,48,.055)'; c.beginPath(); c.ellipse(x((rng() - .5) * 12), z(s * (L - 2 - rng() * 6)), (1 + rng() * 2.5) * S, (.5 + rng()) * S, rng() * 3, 0, 7); c.fill(); } // qapı ağzında tapdanmış yer
      c.restore();
      c.strokeStyle = st.line; c.lineWidth = (neon ? .34 : .24) * Math.max(S, 7.5); if (neon) { c.shadowColor = '#20b8ff'; c.shadowBlur = S * .9; } const line = f => { c.beginPath(); f(); c.stroke(); };
      line(() => c.roundRect(x(-W + 1.2), z(-L + .01), (W - 1.2) * 2 * S, (L - .01) * 2 * S, (R - 1.2) * S)); line(() => { c.moveTo(x(-W + 1.2), z(0)); c.lineTo(x(W - 1.2), z(0)); });
      line(() => c.arc(x(0), z(0), 11 * S, 0, 7)); c.fillStyle = c.strokeStyle; c.beginPath(); c.arc(x(0), z(0), .4 * S, 0, 7); c.fill();
      c.save(); c.globalAlpha = .13; c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 ${5.2 * S}px ${FONT}`; for (const s of [-1, 1]) { c.save(); c.translate(x(s * 24), z(0)); c.rotate(-s * PI / 2); c.fillText(st.sign, 0, 0); c.restore(); } c.restore();
      for (const s of [-1, 1]) {
        c.fillStyle = c.strokeStyle; const box = (a, d) => line(() => { c.moveTo(x(-a), z(s * L)); c.lineTo(x(-a), z(s * (L - d))); c.lineTo(x(a), z(s * (L - d))); c.lineTo(x(a), z(s * L)); });
        box(19, 16); box(12.5, 6); c.beginPath(); c.arc(x(0), z(s * (L - 11.5)), .34 * S, 0, 7); c.fill();
        c.save(); c.beginPath(); s > 0 ? c.rect(0, 0, w, z(L - 16)) : c.rect(0, z(-L + 16), w, h); c.clip(); line(() => c.arc(x(0), z(s * (L - 11.5)), 8.5 * S, 0, 7)); c.restore();
        c.fillStyle = s > 0 ? '#7a3a16' : '#173a86'; c.fillRect(x(-GW), s > 0 ? z(L) : z(-L - GD), GW * 2 * S, GD * S); c.strokeRect(x(-GW), z(s * L), GW * 2 * S, .01); // qapının içi komanda rəngində
      }
    });
    // Ot teksturası: minlərlə xırda çubuq, sonra normal xəritəsi
    const N = this.tier.car === 2 ? 512 : 256, hc = document.createElement('canvas'); hc.width = hc.height = N; const h = hc.getContext('2d', { willReadFrequently: true });
    h.fillStyle = '#555'; h.fillRect(0, 0, N, N);
    for (let i = 0; i < N * N / 18; i++) {
      const x = rng() * N, y = rng() * N, a = rng() * 6.3, l = 5 + rng() * 11, v = 40 + rng() * 200 | 0; h.strokeStyle = `rgb(${v},${v},${v})`; h.lineWidth = 1 + rng() * 1.4;
      for (const ox of [0, -N, N]) for (const oy of [0, -N, N]) if (x + ox > -20 && x + ox < N + 20 && y + oy > -20 && y + oy < N + 20) { h.beginPath(); h.moveTo(x + ox, y + oy); h.lineTo(x + ox + Math.cos(a) * l, y + oy + Math.sin(a) * l); h.stroke(); }
    }
    const rep = t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = this.tier.car === 2 ? 8 : 4; this.trash.push(t); return t; }, detail = { value: rep(new THREE.CanvasTexture(hc)) }, o = { map, ...(neon ? { emissive: 0xffffff, emissiveMap: map, emissiveIntensity: .8 } : {}), roughness: neon ? .3 : .82, metalness: 0, envMapIntensity: wet ? 1 : .35 };
    if (this.tier.mat !== 'lam' && turf) {
      const src = h.getImageData(0, 0, N, N).data, nd = new ImageData(N, N), at = (x, y) => src[((y & N - 1) * N + (x & N - 1)) * 4];
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const o = (y * N + x) * 4, dx = (at(x - 1, y) - at(x + 1, y)) / 90, dy = (at(x, y - 1) - at(x, y + 1)) / 90, l = 1 / Math.hypot(dx, dy, 1); nd.data[o] = 127.5 + dx * l * 127; nd.data[o + 1] = 127.5 - dy * l * 127; nd.data[o + 2] = 127.5 + l * 127; nd.data[o + 3] = 255; }
      const nc = document.createElement('canvas'); nc.width = nc.height = N; nc.getContext('2d').putImageData(nd, 0, 0);
      o.normalMap = rep(new THREE.CanvasTexture(nc)); const k = N / 512 * 2.4; o.normalMap.repeat.set(X * 2 / k, Z * 2 / k); o.normalScale = new THREE.Vector2(.75, .75).multiplyScalar(wet ? .5 : 1);
    }
    const lg = new THREE.Color(0), cf = (hex, k) => new THREE.Color(hex).multiplyScalar(k / PI), w = this.w; lg.add(cf(w.key[0], w.key[1] * new THREE.Vector3(...w.pos).normalize().y)).add(cf(w.fill[0], w.fill[1] * .7)).add(cf(w.hemi[0], w.hemi[2] * 2)); if (neon) lg.addScalar(.75);
    // Telefonda işıq bir dəfə hesablanıb rəngə vurulur: meydan ekranın yarısını tutur, piksel başına hesablama ən bahalı yerdir
    const flat = this.tier.flat, hw = new THREE.Color(w.hor).lerp(new THREE.Color(w.lamp > .5 ? 0x9fb4d8 : w.top), .3), mat = flat ? new THREE.MeshBasicMaterial({ map, color: lg }) : this.mat(o), nz = { value: this.noise }, k = (N / 512 * 2.4).toFixed(2);
    mat.onBeforeCompile = s => {
      s.uniforms.uDetail = detail; s.uniforms.uNz = nz; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vG;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvG=position.xz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vG;uniform sampler2D uDetail,uNz;float puddle=0.;')
        // İki fərqli miqyas təkrarlanan naxışı gizlədir
        .replace('#include <map_fragment>', `#include <map_fragment>
          float ln0=smoothstep(.55,.8,min(diffuseColor.r,diffuseColor.b));float gd=texture2D(uDetail,vG/${k}).r;${neon ? '' : !turf ? 'diffuseColor.rgb*=.8+gd*.4;' : flat ? 'diffuseColor.rgb*=(.34+gd*1.05)*vec3(1.,.86,.8);' : 'float ge=texture2D(uDetail,vG/9.7).r;diffuseColor.rgb*=(.36+gd+(ge-.45)*.55)*vec3(1.,.86,.8);'}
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
    const back = ([d, y]) => sweep([[d, y], [d + 1.2, y], [d + 1.2, y + 2.2], [d + 1.4, y + 2.2], [d + 1.4, 0]], sg);
    if (!B) { this.add(mergeGeometries([sweep([[0, 0], [0, A.y0 + .5]], sg), back([ad, ay])]), dark); return; } const [bd, by] = end(B);
    if (!C) { this.add(mergeGeometries([sweep([[0, 0], [0, A.y0 + .5]], sg), sweep([[ad, ay], [ad + 3, ay + .1], [ad + 3, B.y0 - 2.4], [B.d0 - .25, B.y0 - 2.4]], sg), back([bd, by])]), dark); this.add(sweep([[B.d0 - .27, B.y0 - 1.5], [B.d0 - .27, B.y0 + .3]], sg), this.led([tr('MAŞIN FUTBOLU'), this.st.sign, 'XƏZƏR TURBO', 'QAFQAZ MOTORS'], '#0b1730', '#ffffff', 1.3, .7)); this.lodge(sg, ad, ay, B); return; }
    const [cd, cy] = end(C);
    this.add(mergeGeometries([sweep([[0, 0], [0, A.y0 + .5]], sg), sweep([[ad, ay], [ad + 3, ay + .1], [ad + 3, B.y0 - 2.4], [B.d0 - .25, B.y0 - 2.4]], sg), sweep([[bd, by], [bd + 1.2, by], [bd + 1.2, by + 2.2], [bd + 1.4, by + 2.2], [bd + 1.4, 0]], sg),
      sweep([[bd + 1.2, by + 1], [bd + 3, by + 1], [bd + 3, C.y0 - 2.4], [C.d0 - .25, C.y0 - 2.4]], sg, [1, -1]), sweep([[cd, cy], [cd + 1.5, cy], [cd + 1.5, ROOF - 2], [cd + 1.5, 0]], sg, [1, -1]),
      ...[1, -1].flatMap(p => { const pr = [[C.d0 - .2, 0], [C.d0 - .2, C.y0], [cd, cy], [cd + 1.5, cy + 3], [cd + 1.5, 0]], P = pr.map(([d]) => path(SW, SL, SR, d, 2, p)); return [0, P[0].length - 1].map(e => mesh3(pr.flatMap(([, y], i) => [P[i][e].x, y, P[i][e].z]), pr.flatMap(() => [0, 0]), [0, 1, 2, 0, 2, 3, 0, 3, 4])); }), // yuxarı mərtəbənin yan divarları
    ]), dark);
    // LED lentlər və lojaların işığı
    const ribbon = this.led([tr('MAŞIN FUTBOLU'), 'KÜR NİTRO', 'XƏZƏR TURBO', 'QAFQAZ MOTORS'], '#0b1730', '#ffffff', 1.3, .7);
    this.add(mergeGeometries([sweep([[B.d0 - .27, B.y0 - 1.5], [B.d0 - .27, B.y0 + .3]], sg), sweep([[C.d0 - .27, C.y0 - 1.5], [C.d0 - .27, C.y0 + .3]], sg, [1, -1])]), ribbon);
    const glow = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.7, 1).multiplyScalar(this.w.sun ? .5 : 1), side: THREE.DoubleSide });
    this.add(mergeGeometries([sweep([[ad + 2.8, B.y0 - 2.52], [ad + 1.9, B.y0 - 2.52]], sg), sweep([[bd + 2.8, C.y0 - 2.52], [bd + 2, C.y0 - 2.52]], sg, [1, -1])]), glow);
    this.lodge(sg, ad, ay, B);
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
    const k = this.tier.crowd;
    if (k < .1) { // telefon: azarkeşlər tək təkrarlanan şəkildir, hər sütun öz ritmi ilə tullanır. Şəffaf təbəqə yoxdur
      const map = canvasTex(512, 256, (c, w, h) => { c.fillStyle = '#1b1f27'; c.fillRect(0, 0, w, h); for (let r = 0; r < 4; r++) for (let i = 0; i < 16; i++) { const x = i * 32 + 16, y = r * 64 + 8, up = rng() < .3, col = ['#0b4dff', '#ff5a08', '#e8eaed', '#3a4150', '#b3202c', '#d9b62e', '#1f6e4a', '#0b4dff', '#ff5a08'][rng() * 9 | 0], sk = ['#c98f6b', '#e0b08c', '#9c6a4a'][rng() * 3 | 0]; if (rng() < .06) { c.fillStyle = '#2d3442'; c.fillRect(x - 11, y + 26, 22, 26); continue; }
        c.fillStyle = col; c.beginPath(); c.roundRect(x - 11, y + 20, 22, 36, 6); c.fill(); c.lineWidth = 6; c.lineCap = 'round'; c.strokeStyle = col; c.beginPath(); if (up) { c.moveTo(x - 9, y + 24); c.lineTo(x - 13, y + 6); c.moveTo(x + 9, y + 24); c.lineTo(x + 13, y + 6); } else { c.moveTo(x - 11, y + 26); c.lineTo(x - 12, y + 44); c.moveTo(x + 11, y + 26); c.lineTo(x + 12, y + 44); } c.stroke();
        c.fillStyle = sk; c.beginPath(); c.arc(x, y + 11, 7.5, 0, 7); c.fill(); c.fillStyle = ['#17130f', '#3a2413', col][rng() * 3 | 0]; c.beginPath(); c.arc(x, y + 9, 8, PI, 0); c.fill(); } });
      map.wrapS = map.wrapT = THREE.RepeatWrapping; map.anisotropy = 2; this.trash.push(map); const g = mergeGeometries(TIERS.map(t => { const q = sweep([[t.d0, t.y0 + .45], [t.d0 + t.rows * t.dd, t.y0 + t.rows * t.dy + .45]], this.tier.seg, t.part), u = q.attributes.uv, k = 4 * Math.hypot(t.dd, t.dy); for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) / 9.6, u.getY(i) / k); return q; }));
      this.add(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { map: { value: map }, t: this.time, cheer: this.cheer, cheerCol: this.cheerCol, amb: this.amb }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: `uniform sampler2D map;uniform float t,cheer;uniform vec3 cheerCol,amb;varying vec2 u;void main(){vec2 id=floor(u*vec2(16.,4.));float h=fract(sin(dot(id,vec2(12.98,78.23)))*4375.85);float j=max(0.,sin(t*(3.+h*3.+cheer*4.)+h*6.28))*(.012+cheer*.075)*step(.55-cheer*.5,h);
          vec3 c=texture2D(map,u-vec2(0.,j)).rgb*amb*(.34+.2*h);c+=c*cheerCol*cheer*1.4;c+=step(.988,fract(h*7.3+t*(.07+cheer*.2)))*smoothstep(.12,.0,length((fract(u*vec2(16.,4.))-.5)*vec2(.5,1.)))*vec3(3.);gl_FragColor=vec4(c,1.);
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
    const g = new THREE.InstancedBufferGeometry(), wide = 1 + (1 - k) * .5, q = new THREE.PlaneGeometry(.95 * wide, 1.75).translate(0, .87, 0); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv);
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
        vS=.36+.24*smoothstep(42.,5.,aPos.y);float fl=fract(r*13.7+t*(.09+cheer*.25));vR=step(.985,fl)*step(.6,r3); // telefon işıqları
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
    this.add(wallGeo(.06, 1.25), this.led([tr('QOL!'), this.st.sign, tr('MAŞIN FUTBOLU'), 'ODLAR NİTRO'], '#071022', '#ffffff', 1.05, -1.1, 1.19));
    const rail = this.mat({ color: 0xdfe4ea, metalness: .8, roughness: .25, side: THREE.DoubleSide }); this.add(mergeGeometries([wallGeo(1.25, 1.33), wallGeo(5.4, 5.48)]), rail);
    if (this.tier.car > 0 && !this.tier.flat) this.add(wallGeo(1.33, 5.4), this.mat({ color: 0x9fc4ff, metalness: .2, roughness: .06, transparent: true, opacity: .07, side: THREE.DoubleSide, depthWrite: false })).renderOrder = 4;
    const posts = [], q = new THREE.Object3D(), pp = path(W, L, R, .08, 12), total = pp.at(-1).s; for (let i = 0; i < 84; i++) { const a = along(pp, i / 84 * total); if (Math.abs(a.x) < GW + .5 && Math.abs(a.z) > L - 1) continue; q.position.set(a.x, 3.35, a.z); q.rotation.y = Math.atan2(a.nx, a.nz); q.updateMatrix(); posts.push(q.matrix.clone()); }
    this.inst(new THREE.BoxGeometry(.07, 4.1, .1), rail, posts);
  }

  roof() {
    if (!this.st.roof) { this.towers(); return; }
    const y = ROOF, C = TIERS[2], d1 = C.d0 + C.rows * C.dd + 4, sides = [1, -1], sg = this.tier.seg, steel = this.mat({ color: 0x2a3038, metalness: .6, roughness: .5, side: THREE.DoubleSide }), din = 13;
    this.add(mergeGeometries([sweep([[din, y - 1.5], [din, y + .4], [d1, y + 3], [d1, y - 5], [d1 - .4, y + 1], [din, y - 1.5]], sg, sides),
      // Damı saxlayan fermalar və kənar dirəklər
      ...sides.flatMap(s => Array.from({ length: 11 }, (_, i) => { const z = (i / 5 - 1) * (L - 6), g = new THREE.BoxGeometry(d1 - din, 1.1, .35); return g.rotateZ(s * .04).translate(s * (SW + (din + d1) / 2), y - 1.2, z); }))]), steel);
    this.add(sweep([[din - .05, y - 1.3], [din - .05, y - .9]], sg, sides), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 2, 2.8), side: THREE.DoubleSide }));
    const q = new THREE.Object3D(), lamps = [], frames = [], hp = [], n = 14, aim = a => q.lookAt(a.x * .12, 0, a.z * .5); // damın kənarındakı projektorlar
    for (const part of sides) { const p = path(SW, SL, SR, din - .4, 10, part), total = p.at(-1).s; for (let i = 0; i < n; i++) { const a = along(p, (i + .5) / n * total); for (let r = 0; r < 2; r++) for (let k = -2; k <= 2; k++) { q.position.set(a.x + a.nz * k * 1.05, y + .9 + r * 1.05, a.z - a.nx * k * 1.05); aim(a); q.updateMatrix(); lamps.push(q.matrix.clone()); } q.position.set(a.x + a.nx * .25, y + 1.4, a.z + a.nz * .25); aim(a); q.updateMatrix(); frames.push(q.matrix.clone()); hp.push(a.x - a.nx, y + 1.2, a.z - a.nz); } }
    const lampK = Math.max(.12, this.w.lamp); this.inst(new THREE.CircleGeometry(.42, this.tier.car ? 14 : 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(9, 9.6, 11).multiplyScalar(lampK), fog: false }), lamps); this.inst(new THREE.BoxGeometry(5.7, 2.4, .2), steel, frames);
    if (this.tier.flat) return; const halo = canvasTex(128, 128, (c, w) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(235,242,255,.8)'); g.addColorStop(.2, 'rgba(190,212,255,.25)'); g.addColorStop(1, 'rgba(120,160,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w); }), hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.Float32BufferAttribute(hp, 3));
    this.halos = new THREE.Points(hg, new THREE.PointsMaterial({ map: halo, size: 26, transparent: true, opacity: .55 * this.w.lamp, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); this.halos.frustumCulled = false; this.halos.renderOrder = 6; this.group.add(this.halos);
    const cone = new THREE.CylinderGeometry(1.2, 17, 74, 24, 1, true).translate(0, -37, 0).rotateX(-PI / 2), parts = []; for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1], [1, 0], [-1, 0]]) { q.position.set(sx * (SW + 11), y + 1, sz * (SL - 18)); q.lookAt(sx * 8, 0, sz * L / 3); q.updateMatrix(); parts.push(cone.clone().applyMatrix4(q.matrix)); }
    this.beams = this.add(mergeGeometries(parts), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { k: { value: this.w.lamp * (this.w.rain || this.w.snow ? .19 : .1) } },
      vertexShader: 'varying vec2 vUv;varying vec3 vN,vV;void main(){vUv=uv;vec4 p=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
      fragmentShader: 'uniform float k;varying vec2 vUv;varying vec3 vN,vV;void main(){float e=pow(clamp(abs(dot(normalize(vN+1e-5),normalize(vV+1e-5))),0.,1.),2.2);gl_FragColor=vec4(vec3(.62,.76,1.)*e*pow(max(vUv.y,0.),2.4)*k,1.);}' })); this.beams.renderOrder = 5;
  }

  towers() { // damsız stadion: dörd projektor dirəyi
    const T1 = TIERS.at(-1), D = T1.d0 + T1.rows * T1.dd + 5, H = 30 + this.st.n * 9, q = new THREE.Object3D(), pole = [], fr = [], lamps = [], hp = [], sg = this.tier.car ? 10 : 6;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const x = sx * (SW - SR + (SR + D) * .72), z = sz * (SL - SR + (SR + D) * .72); pole.push(new THREE.CylinderGeometry(.45, 1.1, H, sg).translate(x, H / 2, z)); q.position.set(x, H + 1.5, z); q.lookAt(0, 0, sz * L * .3); q.updateMatrix(); fr.push(new THREE.BoxGeometry(9, 5.4, .5).translate(0, 0, -.4).applyMatrix4(q.matrix));
      for (let i = 0; i < 5; i++) for (let k = 0; k < 3; k++) { const m = new THREE.Matrix4().makeTranslation((i - 2) * 1.7, (k - 1) * 1.65, 0); lamps.push(q.matrix.clone().multiply(m)); } hp.push(x * .985, H + 1.5, z * .985); }
    const steel = this.mat({ color: 0x59626d, metalness: .6, roughness: .5 }); this.add(mergeGeometries([...pole, ...fr]), steel); this.inst(new THREE.CircleGeometry(.7, this.tier.car ? 14 : 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(9, 9.6, 11).multiplyScalar(Math.max(.12, this.w.lamp)), fog: false }), lamps);
    if (this.tier.flat || this.w.lamp < .1) return; const halo = canvasTex(128, 128, (c, w) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(235,242,255,.8)'); g.addColorStop(.2, 'rgba(190,212,255,.25)'); g.addColorStop(1, 'rgba(120,160,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w); }), hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.Float32BufferAttribute(hp, 3));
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
      const hit = { value: new THREE.Vector4() }; this.netU.push(hit); const m = this.mat({ map: net, color: 0xffffff, emissive: 0xffffff, emissiveMap: net, emissiveIntensity: .18, transparent: true, side: THREE.DoubleSide, depthWrite: false, roughness: .9 });
      m.onBeforeCompile = sh => { sh.uniforms.uHit = hit; sh.uniforms.uT = this.time; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform vec4 uHit;uniform float uT;').replace('#include <begin_vertex>', `vec3 transformed=position;float hd=distance(position,uHit.xyz);
        float ed=smoothstep(0.,1.2,min(${GW.toFixed(2)}-abs(position.x),position.y))*step(${(L + GD - .1).toFixed(2)},abs(position.z));transformed.z+=sign(position.z)*uHit.w*ed*exp(-hd*hd*.09)*1.7*(.75+.25*cos(uT*16.-hd*1.5));`); }; // top dəyəndə tor dalğalanır
      m.customProgramCacheKey = () => 'net'; this.add(g, m).renderOrder = 3;
    }
  }
  shakeNet(x, y, z) { this.netU[z > 0 ? 1 : 0].value.set(x, y, z, 1); }

  pads() {
    const sg = this.tier.car ? 28 : 12, o = this._o = new THREE.Object3D(), M = PADS.map(([x, z, big]) => { o.position.set(x, 0, z); o.scale.setScalar(big ? 1.7 : .85); o.updateMatrix(); return o.matrix.clone(); });
    const base = this.inst(new THREE.CylinderGeometry(1, 1.12, .09, sg).translate(0, .045, 0), this.mat({ color: 0x23262c, metalness: .8, roughness: .35 }), M); base.receiveShadow = true;
    this.padGlow = this.inst(new THREE.CylinderGeometry(.72, .72, .04, sg).translate(0, .1, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1, .06) }), M, true);
    // Böyük yastıqların üstündə nitro balonu
    const can = mergeGeometries([new THREE.CapsuleGeometry(.36, .7, 4, sg / 2 | 0), new THREE.CylinderGeometry(.13, .13, .22, 10).translate(0, .8, 0), new THREE.TorusGeometry(.2, .04, 5, 12).rotateX(PI / 2).translate(0, .92, 0)]);
    this.padOrb = this.inst(can, this.mat({ color: 0xff8a12, emissive: 0xff6a00, emissiveIntensity: .8, roughness: .15, metalness: .3 }), M.slice(0, 6), true); this.padOrb.castShadow = this.tier.shadow; this.padState = new Int8Array(PADS.length).fill(-1);
  }
  hidePads(v) { this.padGlow.visible = this.padOrb.visible = !v; }

  screens() {
    this.sc = document.createElement('canvas'); this.sk = this.tier.flat ? .5 : 1; this.sc.width = 1024 * this.sk; this.sc.height = 384 * this.sk; this.scKey = '';
    this.stex = new THREE.CanvasTexture(this.sc); this.stex.colorSpace = THREE.SRGBColorSpace; this.stex.generateMipmaps = false; this.stex.minFilter = THREE.LinearFilter;
    const frame = this.mat({ color: 0x14171c, roughness: .5, metalness: .5 }), m = new THREE.MeshBasicMaterial({ map: this.stex, color: new THREE.Color(1.35, 1.35, 1.35) }), fr = [], sc = [], put = (g, l, x, y, z, ry, rx = 0) => l.push(g.rotateX(rx).rotateY(ry).translate(x, y, z));
    for (const s of [-1, 1]) { // tribunaların arxasında iki nəhəng ekran, dayaqları ilə
      const z = s * (SL + 25), r = s > 0 ? PI : 0, y = this.st.n === 1 ? 20 : 32; put(new THREE.BoxGeometry(35, 13.6, 1), fr, 0, y, z + s * .6, r, .08); put(new THREE.PlaneGeometry(33.6, 12.6), sc, 0, y, z, r, .08); for (const x of [-12, 12]) fr.push(new THREE.BoxGeometry(1.4, y - 6, 1.4).translate(x, y / 2 - 3, z + s * 1.8));
    }
    // Meydanın üstündə dördtərəfli ekran
    if (this.st.roof) { fr.push(new THREE.BoxGeometry(17, 7, 9).translate(0, 39, 0)); for (const s of [-1, 1]) { put(new THREE.PlaneGeometry(16.4, 6.15), sc, 0, 39, s * 4.55, s > 0 ? 0 : PI); put(new THREE.PlaneGeometry(8.6, 3.2), sc, s * 8.55, 39, 0, s * PI / 2); for (const z of [-3, 3]) fr.push(new THREE.BoxGeometry(58, .12, .12).rotateZ(s * .1).translate(s * 36, 45, z)); } }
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
    const w = this.w, day = w.sun ? 1 : 0, sky = new THREE.Color(w.hor), deep = new THREE.Color(day ? 0x0d5f7a : 0x06202e);
    const ring = new THREE.RingGeometry(1, 6, 64, 1).rotateX(-PI / 2), p = ring.attributes.position, T1 = TIERS.at(-1), D = T1.d0 + T1.rows * T1.dd; for (let i = 0; i < p.count; i++) { const l = Math.hypot(p.getX(i), p.getZ(i)); if (l < 1.5) p.setXYZ(i, p.getX(i) * (SW + D + 26), 0, p.getZ(i) * (SL + D + 46)); else p.setXYZ(i, p.getX(i) * 100, 0, p.getZ(i) * 100); }
    this.add(ring, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { t: this.time, n: { value: this.noise }, s: { value: sky }, d: { value: deep } }, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform float t;uniform sampler2D n;uniform vec3 s,d;varying vec3 p;void main(){float a=texture2D(n,p.xz*.011+t*.012).r+texture2D(n,p.zx*.027-t*.017).r;float dist=length(p.xz-cameraPosition.xz);vec3 c=mix(d,s,smoothstep(60.,520.,dist)*.8);c+=s*smoothstep(1.12,1.4,a)*.5;gl_FragColor=vec4(c,1.);
        ${TM}
        }` })).position.y = .15;
    const trunk = [], leaf = []; { let x = 0; for (let i = 0; i < 5; i++) { trunk.push(new THREE.CylinderGeometry(.34 - i * .03, .4 - i * .03, 4.6, 6).rotateZ(-.03 * i).translate(x, 2.2 + i * 4.4, 0)); x += .12 * i + .1; } for (let i = 0; i < 9; i++) { const g = new THREE.PlaneGeometry(1.5, 7, 1, 4).translate(0, 3.5, 0), q = g.attributes.position; for (let j = 0; j < q.count; j++) { const v = q.getY(j) / 7; q.setX(j, q.getX(j) * (1 - v * .8)); q.setZ(j, v * v * 4.4); } leaf.push(g.rotateX(.75 + (i % 3) * .22).rotateY(i * PI * 2 / 9).translate(x, 22, 0)); } }
    const seedAt = seed, n = this.tier.flat ? 26 : 44, spot = (o, k) => { o.scale.setScalar(.8 + k * .5); }; this.many(mergeGeometries(trunk), this.mat({ color: 0x6d5538, roughness: 1 }), n, 2, 12, spot); seed = seedAt; this.many(mergeGeometries(leaf), this.mat({ color: 0x2f6a33, side: THREE.DoubleSide, roughness: .8 }), n, 2, 12, spot);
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

  mount() { // Şahdağ: qarlı silsilə və şam ağacları
    const day = this.w.sun ? 1 : .42, seg = this.tier.flat ? 72 : 128, pos = [], col = [], idx = [], rk = new THREE.Color(0x4c5560).multiplyScalar(day), sn = new THREE.Color(0xeaf2fb).multiplyScalar(day), c = new THREE.Color(), H = Array.from({ length: seg }, (_, i) => { const a = i / seg * PI * 2; return 120 + 55 * Math.sin(a * 3 + 1) + 38 * Math.sin(a * 7) + rng() * 62; });
    for (let i = 0; i <= seg; i++) for (let j = 0; j <= 6; j++) { const a = i / seg * PI * 2, k = j / 6, h = H[i % seg] * k ** 1.25 * (1 - .12 * rng()), r = 560 - 190 * (1 - k) - rng() * 14 * (j % 6 ? 1 : 0); pos.push(Math.cos(a) * r, h - 2, Math.sin(a) * r); c.copy(h > 62 + rng() * 34 ? sn : rk); if (this.w.snow) c.lerp(sn, .6); col.push(c.r, c.g, c.b); if (i && j) { const o = i * 7 + j; idx.push(o, o - 1, o - 8, o, o - 8, o - 7); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); const q = g.toNonIndexed(); q.computeVertexNormals(); this.add(q, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: 0x20283a, emissiveIntensity: .5 }));
    const tree = mergeGeometries([[4.6, 11, 9], [3.7, 10, 15.5], [2.6, 9, 22]].map(([r, h, y]) => new THREE.ConeGeometry(r, h, 7).translate(0, y, 0)).concat(new THREE.CylinderGeometry(.6, .8, 6, 5).translate(0, 3, 0))); this.many(tree, this.mat({ color: this.w.snow ? 0x9fb4ba : 0x1f4a30, roughness: 1 }), this.tier.flat ? 110 : 260, 0, 110, (o, k) => { o.scale.set(.8 + k * .5, .8 + rng() * .7, .8 + k * .5); });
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
    const tree = mergeGeometries([new THREE.CylinderGeometry(.4, .6, 9, 6).translate(0, 4.5, 0).toNonIndexed(), new THREE.IcosahedronGeometry(4.6, 1).scale(1, 1.15, 1).translate(0, 12, 0), new THREE.IcosahedronGeometry(3.2, 1).translate(2.4, 9.5, 1)]); this.many(tree, this.mat({ color: this.w.snow ? 0xb9c6cc : 0x2f5a2c, roughness: 1 }), 34, -9, 6);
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
    const t = canvasTex(1024, 256, (c, w, h) => { c.fillStyle = '#f3f5f8'; c.fillRect(0, 0, w, h); c.fillStyle = '#0b4dff'; c.fillRect(0, 0, w, 46); c.fillStyle = '#ff5a08'; c.fillRect(0, h - 46, w, 46); c.fillStyle = '#10151d'; c.font = `800 120px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; for (const x of [w * .25, w * .75]) c.fillText(tr('MAŞIN FUTBOLU'), x, h * .53, 430); });
    const b = this.blimpG = new THREE.Group(), hull = new THREE.Mesh(new THREE.SphereGeometry(6, 28, 16).scale(2.5, 1, 1), this.mat({ map: t, roughness: .4, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: this.w.sun ? 0 : .35 })), dk = this.mat({ color: 0x1f2530 });
    b.add(hull, new THREE.Mesh(mergeGeometries([new THREE.BoxGeometry(5, 1.4, 1.6).translate(0, -6.4, 0), new THREE.BoxGeometry(3, 8, .25).translate(-13.2, 0, 0), new THREE.BoxGeometry(3, .25, 8).translate(-13.2, 0, 0)]), dk)); b.traverse(o => { o.userData.live = true; }); this.group.add(b);
  }

  grass3d() { // kameranın ətrafında əsl ot çubuqları, kamera ilə birlikdə sürüşür
    const N = this.tier.grass, S = 34, g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-.022, 0, 0, .022, 0, 0, 0, 1, 0], 3)); const a = new Float32Array(N * 4); for (let i = 0; i < N * 4; i++) a[i] = Math.random(); g.setAttribute('a', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = N;
    const [X, Z] = this.pitchHalf; this.gu = { cam: { value: new THREE.Vector3() }, map: { value: this.pitchMap }, t: this.time, gain: { value: (this.w.key[1] * .75 + this.w.fill[1] * .6 + this.w.hemi[2] * 2) / PI * (this.w.wet ? .72 : 1) }, nz: { value: this.noise }, sn: { value: this.w.snow || 0 } };
    this.add(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: this.gu, vertexShader: `attribute vec4 a;uniform vec3 cam;uniform float t;varying vec2 g;varying float h,f;void main(){vec2 p=mod(a.xy*${S}.-cam.xz,${S}.)-${S / 2}.+cam.xz;float d=distance(p,cam.xz)/${S / 2}.;f=smoothstep(1.,.55,d);
        vec2 q=max(abs(p)-vec2(${(W - R).toFixed(1)},${(L - R).toFixed(1)}),0.);f*=step(length(q),${(R - .3).toFixed(1)});float an=a.z*6.28,hh=(.1+.11*a.w)*f;vec3 w=vec3(position.x*cos(an)*1.5,position.y*hh,position.x*sin(an)*1.5);w.xz+=position.y*(vec2(cos(an*3.),sin(an*3.))*.05+.03*sin(t*1.8+p*.6));h=position.y;g=p;gl_Position=projectionMatrix*viewMatrix*vec4(w+vec3(p.x,0.,p.y),f>.02?1.:0.);}`,
      fragmentShader: `uniform sampler2D map,nz;uniform float gain,sn;varying vec2 g;varying float h,f;void main(){vec3 c=texture2D(map,vec2(g.x/${(X * 2).toFixed(1)}+.5,.5-g.y/${(Z * 2).toFixed(1)})).rgb;c*=vec3(1.,.9,.78)*gain*(.42+.75*h);if(sn>0.)c=mix(c,vec3(.6,.66,.76)*gain,smoothstep(.35,.6,texture2D(nz,g*.021).r)*.8);gl_FragColor=vec4(c,1.);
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

  lite() { for (const o of this.extra) o.visible = false; if (this.blimpG) this.blimpG.visible = false; }
  update(t, dt, pads, cam) { // qaytarır: ildırım çaxanda true
    this.time.value = t % 3600; this.cheer.value = Math.max(0, this.cheer.value - dt * .22); let boom = false;
    if (this.wave) { const c = t % 34; this.wave.value = c < 9 ? -PI - .5 + c / 9 * (PI * 2 + 1) : -9; }
    for (const n of this.netU) n.value.w *= Math.exp(-2.2 * dt); if (this.beacon) this.beacon.visible = t % 2 < 1; if (cam) { this.gu?.cam.value.copy(cam); this.fu?.cam.value.copy(cam); }
    if (this.w.storm) { this.flash.value *= Math.exp(-7 * dt); if ((this.nextFlash -= dt) < 0) { this.nextFlash = Math.random() < .35 ? .16 : 5 + Math.random() * 9; this.flash.value = 1.2 + Math.random(); boom = this.nextFlash > 1; } }
    if (this.blimpG) { const a = t * .021; this.blimpG.position.set(Math.cos(a) * 105, 78 + Math.sin(t * .2) * 1.5, Math.sin(a) * 175); this.blimpG.rotation.y = -Math.atan2(Math.cos(a) * 175, -Math.sin(a) * 105); }
    const o = this._o; let dirty = false;
    for (let i = 0; i < PADS.length; i++) {
      const on = pads[i] > 0 ? 0 : 1, [x, z, big] = PADS[i];
      if (on !== this.padState[i]) { this.padState[i] = on; o.position.set(x, on ? 0 : -1, z); o.rotation.set(0, 0, 0); o.scale.setScalar(big ? 1.7 : .85); o.updateMatrix(); this.padGlow.setMatrixAt(i, o.matrix); dirty = true; }
      if (i < 6) { o.position.set(x, 1.6 + Math.sin(t * 2 + i) * .15, z); o.scale.setScalar(on ? 1 : .0001); o.rotation.set(.25, t * 1.5, 0); o.updateMatrix(); this.padOrb.setMatrixAt(i, o.matrix); }
    }
    if (dirty) this.padGlow.instanceMatrix.needsUpdate = true; this.padOrb.instanceMatrix.needsUpdate = true; return boom;
  }
}
