// Mühərrikin tüstüsü, alovu, qığılcımı və yağı: iki nöqtə buludu, telefonda da yüngüldür
import * as THREE from 'three';

const mk = (n, add) => {
  const g = new THREE.BufferGeometry(), A = (k, w) => g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(n * w), w).setUsage(THREE.DynamicDrawUsage)); A('position', 3); A('col', 4); A('sz', 2);
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: { uH: { value: 600 } },
    vertexShader: 'attribute vec4 col;attribute vec2 sz;uniform float uH;varying vec4 vC;varying float vR;void main(){vC=col;vR=sz.y;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=min(420.,sz.x*uH/max(.1,-p.z));}',
    fragmentShader: 'varying vec4 vC;varying float vR;void main(){vec2 p=gl_PointCoord-.5;float a=atan(p.y,p.x),d=length(p)*2.;d*=1.+.07*sin(a*2.+vR)+.04*sin(a*3.-vR*2.);float k=smoothstep(1.,.1,d);if(k<.01||vC.a<.004)discard;gl_FragColor=vec4(vC.rgb*(.75+.5*k),vC.a*k);\n#include <colorspace_fragment>\n}' });
  const p = new THREE.Points(g, m); p.frustumCulled = false; p.renderOrder = add ? 6 : 5; p.userData.L = Array.from({ length: n }, () => ({ t: 1, l: 1, x: 0, y: -99, z: 0, vx: 0, vy: 0, vz: 0, k: 0, s: 0, r: 0 })); p.userData.i = 0; return p;
};
const J = () => Math.random() - .5;
export class EngineFx {
  constructor(lite) { this.lite = lite; this.root = new THREE.Group(); this.a = mk(lite ? 40 : 90, 0); this.b = mk(lite ? 70 : 170, 1); this.root.add(this.a, this.b); this.light = new THREE.PointLight(0xff7a22, 0, 14, 1.6); this.root.add(this.light); this.acc = {}; this.floor = -3; }
  put(P, k, x, y, z, vx, vy, vz, l, s) { const U = P.userData, o = U.L[U.i = (U.i + 1) % U.L.length]; Object.assign(o, { t: 0, l, x, y, z, vx, vy, vz, k, s, r: Math.random() * 6 }); }
  every(k, dt, rate) { const v = (this.acc[k] || 0) + dt * rate * (this.lite ? .5 : 1), n = Math.min(6, v | 0); this.acc[k] = v - (v | 0); return n; }
  // k: 0 ağ tüstü, 1 qara tüstü, 2 alov, 3 qığılcım, 4 yağ damcısı
  smoke(p, dt, rate, dark, w = .3) { for (let i = this.every('s' + dark, dt, rate); i--;) this.put(this.a, dark ? 1 : 0, p.x + J() * w, p.y + J() * w, p.z + J() * w, J() * .5, .9 + Math.random() * .8, J() * .5, 1.8 + Math.random() * 1.4, .5 + Math.random() * .4); }
  fire(p, dt, rate, w, h) { for (let i = this.every('f', dt, rate); i--;) { const a = Math.random(), q = h > 1 && a < .75; this.put(this.b, 2, q ? p.x + (a < .3 ? -1 : 1) * w[0] * (.42 + Math.random() * .2) : p.x + J() * w[0], q ? p.y + J() * w[1] : p.y + w[1] * (h > 1 ? .5 : J()), p.z + J() * w[2], J() * .5, 1.4 + Math.random() * 1.6 * h, J() * .5, .45 + Math.random() * .5, .45 + Math.random() * .75 * h); } }
  sparks(p, n, sd) { for (let i = 0; i < n; i++) this.put(this.b, 3, p.x, p.y, p.z, sd * (1 + Math.random() * 7), Math.random() * 6 - 1, J() * 7, .4 + Math.random() * .7, .05 + Math.random() * .05); }
  oil(p, dt, rate, sd) { for (let i = this.every('o', dt, rate); i--;) this.put(this.a, 4, p.x, p.y + J() * .2, p.z + J() * .3, sd * (.3 + Math.random() * 1.2), Math.random() * .8, J() * .7, 1.6, .06 + Math.random() * .07); }
  burst(p, sd) { for (let i = 0; i < (this.lite ? 12 : 28); i++) this.put(this.b, 2, p.x, p.y + J() * .4, p.z + J() * .4, sd * Math.random() * 4 + J() * 2, 1 + Math.random() * 3, J() * 4, .3 + Math.random() * .5, .7 + Math.random() * .9); for (let i = 0; i < (this.lite ? 9 : 20); i++) this.put(this.a, 1, p.x, p.y, p.z, sd * Math.random() * 2 + J(), .8 + Math.random() * 1.8, J() * 2, 2 + Math.random() * 1.6, .7 + Math.random() * .8); this.sparks(p, this.lite ? 25 : 60, sd); }
  step(dt, hh) {
    for (const P of [this.a, this.b]) { const g = P.geometry.attributes, p = g.position.array, c = g.col.array, z = g.sz.array; P.material.uniforms.uH.value = hh * 1.65; P.userData.L.forEach((o, i) => {
      const I = i * 4; if (o.t >= 1) { c[I + 3] = 0; z[i * 2] = 0; return; } o.t += dt / o.l; const k = o.t; if (o.k > 2) { o.vy -= 9.8 * dt; } else { o.vx *= 1 - dt * .8; o.vz *= 1 - dt * .8; } o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; if (o.y < this.floor && o.k > 2) { o.y = this.floor; o.vy *= o.k === 3 ? -.4 : 0; if (o.k === 4) o.vx = o.vz = 0; } p[i * 3] = o.x; p[i * 3 + 1] = o.y; p[i * 3 + 2] = o.z; z[i * 2 + 1] = o.r;
      const f = Math.min(1, k * 8) * (1 - k); if (o.k === 0) { c[I] = c[I + 1] = c[I + 2] = .62; c[I + 3] = f * .3; z[i * 2] = o.s * (.7 + k * 2.4); } else if (o.k === 1) { c[I] = c[I + 1] = c[I + 2] = .035; c[I + 3] = f * .62; z[i * 2] = o.s * (.7 + k * 2.6); } else if (o.k === 2) { c[I] = 1.5; c[I + 1] = .75 * (1 - k) ** 1.3 + .05; c[I + 2] = .22 * (1 - k) ** 3; c[I + 3] = f * .8; z[i * 2] = o.s * (1.15 - k * .7); } else if (o.k === 3) { c[I] = 2; c[I + 1] = 1.1 * (1 - k); c[I + 2] = .3 * (1 - k); c[I + 3] = 1 - k; z[i * 2] = o.s; } else { c[I] = .03; c[I + 1] = .018; c[I + 2] = .008; c[I + 3] = .95; z[i * 2] = o.s; }
    }); for (const k in g) g[k].needsUpdate = true; }
  }
  clear() { for (const P of [this.a, this.b]) for (const o of P.userData.L) o.t = 1; this.light.intensity = 0; }
}