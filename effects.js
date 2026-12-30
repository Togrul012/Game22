// Hissəciklər, təkər izləri, qol partlayışları, fişənglər. Yaddaş əvvəlcədən ayrılır, oyun zamanı yeni obyekt yaranmır.
import * as THREE from 'three';
import { TEAM, TRAILS } from './data.js';
import { rainbow } from './car.js';

class Points {
  constructor(scene, additive, N, cap = 260) {
    this.i = 0; this.n = N; this.p = new Float32Array(N * 3); this.c = new Float32Array(N * 4); this.s = new Float32Array(N * 2); this.v = new Float32Array(N * 3); this.life = new Float32Array(N); this.max = new Float32Array(N).fill(1);
    this.a0 = new Float32Array(N); this.g = new Float32Array(N); this.drag = new Float32Array(N); this.grow = new Float32Array(N); const g = this.geo = new THREE.BufferGeometry();
    const at = (n, a, k) => { const b = new THREE.BufferAttribute(a, k); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, b); }; at('position', this.p, 3); at('aC', this.c, 4); at('aS', this.s, 2); this.scale = { value: 800 };
    this.mesh = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: { k: this.scale }, transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
      vertexShader: `attribute vec4 aC;attribute vec2 aS;uniform float k;varying vec4 c;varying float r;
        void main(){c=aC;r=aS.y;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=aC.a>0.?min(aS.x*k/-p.z,${cap.toFixed(1)}):0.;}`,
      fragmentShader: `varying vec4 c;varying float r;void main(){vec2 u=gl_PointCoord-.5;float a;
        if(r>0.){float s=sin(r),q=cos(r);u=vec2(u.x*q-u.y*s,u.x*s+u.y*q);u.y/=max(.15,abs(cos(r*1.7)));a=step(abs(u.x),.3)*step(abs(u.y),.2);} else {float d=length(u)*2.;a=smoothstep(1.,0.,d);a*=a;}
        if(a*c.a<.004)discard;gl_FragColor=vec4(c.rgb,a*c.a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        }` })); this.mesh.frustumCulled = false; this.mesh.renderOrder = 8; scene.add(this.mesh);
  }
  add(x, y, z, vx, vy, vz, size, life, r, g, b, a, grav = 0, drag = 1, grow = 0, rot = 0) {
    const i = this.i; this.i = (i + 1) % this.n;
    this.p[i * 3] = x; this.p[i * 3 + 1] = y; this.p[i * 3 + 2] = z; this.v[i * 3] = vx; this.v[i * 3 + 1] = vy; this.v[i * 3 + 2] = vz; this.c[i * 4] = r; this.c[i * 4 + 1] = g; this.c[i * 4 + 2] = b; this.c[i * 4 + 3] = a; this.a0[i] = a;
    this.s[i * 2] = size; this.s[i * 2 + 1] = rot; this.life[i] = this.max[i] = life; this.g[i] = grav; this.drag[i] = drag; this.grow[i] = grow;
  }
  update(dt) {
    let live = false;
    for (let i = 0; i < this.n; i++) {
      if (this.life[i] <= 0) continue; live = true;
      const l = this.life[i] -= dt, j = i * 3, d = Math.exp(-this.drag[i] * dt); this.v[j] *= d; this.v[j + 1] = this.v[j + 1] * d - this.g[i] * dt; this.v[j + 2] *= d;
      this.p[j] += this.v[j] * dt; this.p[j + 1] += this.v[j + 1] * dt; this.p[j + 2] += this.v[j + 2] * dt; if (this.p[j + 1] < .06) { this.p[j + 1] = .06; this.v[j + 1] *= -.3; this.v[j] *= .7; this.v[j + 2] *= .7; }
      this.s[i * 2] += this.grow[i] * dt; if (this.s[i * 2 + 1] > 0) this.s[i * 2 + 1] += dt * 7; this.c[i * 4 + 3] = l <= 0 ? 0 : this.a0[i] * Math.min(1, l / this.max[i] * 1.6);
    }
    this.mesh.visible = live; if (live) for (const n of ['position', 'aC', 'aS']) this.geo.attributes[n].needsUpdate = true;
  }
  clear() { this.life.fill(0); for (let i = 3; i < this.c.length; i += 4) this.c[i] = 0; }
}

class Skids {
  constructor(scene, N) {
    this.n = N; this.p = new Float32Array(N * 12); this.a = new Float32Array(N * 4); this.i = 0; this.last = new Map(); this.dirty = false; const idx = []; for (let i = 0; i < N; i++) { const o = i * 4; idx.push(o, o + 1, o + 2, o + 2, o + 1, o + 3); }
    const g = this.geo = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('aA', new THREE.BufferAttribute(this.a, 1)); g.setIndex(idx);
    const m = this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, side: THREE.DoubleSide, vertexShader: 'attribute float aA;varying float a;void main(){a=aA;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float a;void main(){gl_FragColor=vec4(.02,.03,.01,a);}' })); m.frustumCulled = false; m.renderOrder = 1; scene.add(m);
  }
  mark(key, x, z, a) {
    const l = this.last.get(key); if (a <= 0) { if (l) l.on = false; return; } if (!l) { this.last.set(key, { x, z, on: true, a, i: -1 }); return; } if (!l.on) { l.x = x; l.z = z; l.on = true; l.a = a; l.i = -1; return; }
    const dx = x - l.x, dz = z - l.z, d = Math.hypot(dx, dz); if (d < .45) return;
    if (d < 3) {
      const nx = -dz / d * .14, nz = dx / d * .14, i = this.i, o = i * 12, p = this.p; this.i = (i + 1) % this.n;
      if (l.i >= 0) for (let k = 0; k < 6; k++) p[o + k] = p[l.i * 12 + 6 + k]; else { p[o] = l.x + nx; p[o + 1] = .02; p[o + 2] = l.z + nz; p[o + 3] = l.x - nx; p[o + 4] = .02; p[o + 5] = l.z - nz; } // əvvəlki parçanın sonu ilə birləşir
      p[o + 6] = x + nx; p[o + 7] = .02; p[o + 8] = z + nz; p[o + 9] = x - nx; p[o + 10] = .02; p[o + 11] = z - nz; this.a[i * 4] = this.a[i * 4 + 1] = l.a; this.a[i * 4 + 2] = this.a[i * 4 + 3] = a; l.i = i; this.dirty = true;
    } else l.i = -1;
    l.x = x; l.z = z; l.a = a;
  }
  flush() { if (this.dirty) { this.geo.attributes.position.needsUpdate = this.geo.attributes.aA.needsUpdate = true; this.dirty = false; } }
  clear() { this.a.fill(0); this.last.clear(); this.dirty = true; }
}

const r = (a = 1) => (Math.random() * 2 - 1) * a, R = Math.random, COL = TEAM.map(c => new THREE.Color(c)), T = new THREE.Color();

export class Effects {
  constructor(scene, tier, weather) {
    this.scene = scene; this.glow = new Points(scene, true, tier.parts, tier.cap); this.soft = new Points(scene, false, tier.parts, tier.cap); this.skids = new Skids(scene, tier.parts / 2 | 0); this.wet = weather.wet; this.snow = weather.snow;
    this.shock = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), new THREE.ShaderMaterial({ uniforms: { c: { value: new THREE.Color() }, a: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: tier.flat ? THREE.FrontSide : THREE.DoubleSide,
      vertexShader: 'varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}', fragmentShader: 'uniform vec3 c;uniform float a;varying vec3 n,v;void main(){float f=pow(clamp(1.-abs(dot(normalize(n),normalize(v))),0.,1.),3.);gl_FragColor=vec4(c*f*a*3.,1.);}' }));
    this.shock.visible = false; this.shock.renderOrder = 9; scene.add(this.shock); this.shockT = 1; this.shockR = 46; this.density = this.base = tier.dens || 1; this.shake = 0; this.acc = new Float32Array(10); this.spool = new Float32Array(10); this.gear = new Uint8Array(10); this.air = new Float32Array(10); this.jobs = []; this.confetti = 0;
  }
  dispose() { for (const m of [this.glow.mesh, this.soft.mesh, this.skids.mesh, this.shock]) { this.scene.remove(m); m.geometry.dispose(); m.material.dispose(); } }
  clear() { this.spool.fill(0); this.skids.clear(); this.glow.clear(); this.soft.clear(); this.jobs.length = 0; this.confetti = 0; this.shockT = 1; this.shock.visible = false; }
  setSize(h, fov) { this.glow.scale.value = this.soft.scale.value = h / (2 * Math.tan(fov * Math.PI / 360)); }

  hit(x, y, z, p, near = 1) {
    const n = Math.min(40, p * 1.4) * this.density | 0; for (let i = 0; i < n; i++) this.glow.add(x, y, z, r(p * .4), R() * p * .35, r(p * .4), .12 + R() * .14, .25 + R() * .35, 4, 2.6, 1.1, 1, 12, 1.5);
    if (p > 14) this.glow.add(x, y, z, 0, 0, 0, 3.6, .16, 1.6, 1.7, 2, .8, 0, 0, 18); this.shake = Math.max(this.shake, Math.min(.5, p * .012) * near);
  }
  bounce(x, y, z, p) { const w = this.wet; for (let i = 0; i < Math.min(12, p) * this.density; i++) w ? this.soft.add(x, y + .1, z, r(4), 1 + R() * 4, r(4), .14, .5, .7, .78, .9, .6, 14, .5) : this.soft.add(x, y + .1, z, r(3), R() * 2, r(3), .35, .5, this.snow ? .9 : .35, this.snow ? .93 : .42, this.snow ? 1 : .2, .3, 6, 2, .6); }
  pad(x, z, big, team) { const c = COL[team]; for (let i = 0; i < (big ? 36 : 12) * this.density; i++) this.glow.add(x + r(1), .3, z + r(1), r(2), 3 + R() * (big ? 9 : 4), r(2), .28, .6, 3 + c.r, 2, .4, .9, 2, 1); }
  ball(x, y, z, n, s0, s1, c, size, life, grav, up = 0, soft = false) { for (let i = 0; i < n; i++) { const a = R() * 6.28, e = Math.asin(R() * 2 - 1), s = s0 + R() * s1, k = c === 1 ? T.setHSL(R(), 1, .5) : c; (soft ? this.soft : this.glow).add(x, y, z, Math.cos(a) * Math.cos(e) * s, Math.sin(e) * s + up, Math.sin(a) * Math.cos(e) * s, size * (.5 + R()), life * (.5 + R() * .7), .3 + k.r * 4, .3 + k.g * 4, .3 + k.b * 4, 1, grav, 1.5); } }
  demo(x, y, z, team) {
    const d = this.density; this.ball(x, y, z, 150 * d, 4, 24, new THREE.Color(1, .35, .05), .5, .8, 10, 4); for (let i = 0; i < 34 * d; i++) this.soft.add(x, y, z, r(6), 2 + R() * 6, r(6), 1.4, 1.3 + R(), .07, .07, .08, .6, -2, 1.4, 3.5);
    const c = COL[team]; for (let i = 0; i < 30 * d; i++) this.soft.add(x, y, z, r(15), 5 + R() * 12, r(15), .5, 1.6, c.r, c.g, c.b, 1, 20, .4, 0, .1 + R() * 6); this.glow.add(x, y, z, 0, 0, 0, 10, .25, 3, 1.8, .8, 1, 0, 0, 50); this.shake = Math.max(this.shake, .6);
  }

  goal(p, who, style = 0) { // style: data.js-dəki BOOMS sırası
    const c = COL[who], x = p[0], y = Math.max(1.5, p[1]), z = p[2], d = this.density, sh = this.shock.material.uniforms.c.value; sh.copy(c).addScalar(.25); this.shock.position.set(x, y, z); this.shockT = 0; this.shockR = 50; this.shake = 1.3;
    if (style === 0 || style === 5) this.ball(x, y, z, 420 * d, 8, 30, style ? 1 : c, .5, 1.3, 9);
    if (style === 1) for (let i = 0; i < 9; i++) this.jobs.push({ t: .1 + i * .28, f: () => this.firework(r(26), 16 + R() * 10, z - Math.sign(z) * R() * 26, 1) });
    if (style === 2) { sh.set(.5, .8, 1); this.ball(x, y, z, 300 * d, 10, 22, new THREE.Color(.35, .7, 1), .4, 1.7, 5); for (let i = 0; i < 120 * d; i++) this.soft.add(x, y, z, r(16), R() * 14, r(16), .6, 2, .8, .93, 1, .95, 9, 1, 0, .1 + R() * 6); }
    if (style === 3) { sh.set(1, .7, .1); this.ball(x, y, z, 160 * d, 6, 16, new THREE.Color(1, .6, .06), .4, 1.2, 6); this.jobs.push({ t: 0, until: 2.4, f: dt => { for (let i = 0; i < dt * 170 * d; i++) this.glow.add(x + r(16), 16 + R() * 5, z - Math.sign(z) * R() * 20, r(1), -2, r(1), .3, 2.4, 3.4, 2, .3, 1, 9, .4); } }); }
    if (style === 4) { this.jobs.push({ t: 0, until: .75, f: dt => { for (let i = 0; i < dt * 420 * d; i++) { const a = R() * 6.28, e = r(1), q = 9 + R() * 5; this.glow.add(x + Math.cos(a) * q, y + Math.abs(e) * 7, z + Math.sin(a) * q, -Math.cos(a) * q * 2.2 - Math.sin(a) * 9, -Math.abs(e) * 14, -Math.sin(a) * q * 2.2 + Math.cos(a) * 9, .35, .42, 1.6, .5, 3.4, 1, 0, 0); } this.shockT = 1; } }); this.jobs.push({ t: .8, f: () => { this.shockT = 0; this.shockR = 70; sh.set(.7, .25, 1.4); this.shake = 1.5; this.ball(x, y, z, 420 * d, 14, 34, new THREE.Color(.45, .1, 1), .5, 1.2, 4); } }); }
    if (style === 6) { sh.set(.4, .6, 1.6); for (let k = 0; k < 7; k++) this.jobs.push({ t: k * .16, f: () => { let px = x + r(14), pz = z - Math.sign(z) * R() * 18; for (let h = 26; h > 0; h -= 1.1) { px += r(1.1); pz += r(1.1); this.glow.add(px, h, pz, 0, 0, 0, 1.5, .3, 1.6, 2.2, 4, 1, 0, 0, -2); } this.glow.add(px, .6, pz, 0, 0, 0, 9, .2, 2, 2.4, 3.4, 1, 0, 0, 20); this.onBoom?.(); } }); }
    if (style === 7) { sh.set(1.2, .3, .05); this.jobs.push({ t: 0, until: 1.6, f: dt => { for (let i = 0; i < dt * 260 * d; i++) { const a = R() * 6.28, q = 2 + R() * 7; this.glow.add(x, .5, z, Math.cos(a) * q, 16 + R() * 14, Math.sin(a) * q, .55, 1.9, 3.6, .7 + R(), .08, 1, 17, .2); } for (let i = 0; i < dt * 30 * d; i++) this.soft.add(x + r(1.5), 1, z + r(1.5), r(3), 7 + R() * 6, r(3), 1.5, 2, .1, .08, .08, .5, -1, .7, 3); } }); }
    if (style !== 4) for (let i = 0; i < 70 * d; i++) this.soft.add(x, y, z, r(12), R() * 10, r(12), 1.6, 1.2 + R(), .3 + c.r * .4, .3 + c.g * .4, .3 + c.b * .4, .28, -1, 1.6, 4);
    this.glow.add(x, y, z, 0, 0, 0, 16, .35, 2.5, 2.5, 2.8, 1, 0, 0, 60); this.confetti = 2.6; this.confWho = who; this.confZ = z;
  }
  firework(x, y, z, c) { this.ball(x, y, z, 110 * this.density, 11, 6, c === 1 ? new THREE.Color().setHSL(R(), 1, .5) : c, .45, 1.5, 5); this.glow.add(x, y, z, 0, 0, 0, 7, .2, 2, 2, 2, 1, 0, 0, 20); this.onBoom?.(); }
  party(who) { for (let i = 0; i < 16; i++) this.jobs.push({ t: i * .45, f: () => this.firework(r(38), 18 + R() * 12, r(50), R() < .6 ? COL[who] : 1) }); }

  // Nitro klapanı bağlananda egzozdan qısa partlayış; startdan əvvəl təzyiqin havaya buraxılması
  pop(P, fx, fy, fz) { for (let k = 0; k < 7 * this.density + 1; k++) this.glow.add(P[0] - fx * 2.5, P[1] - fy * 2.4 - .3, P[2] - fz * 2.5, -fx * 9 + r(2), r(1.5), -fz * 9 + r(2), .5, .16 + R() * .1, 3.4, 1.7, .5, 1, 0, 2, -1.4); }
  purge(P, fx, fz) { if (R() < .75) for (const s of [-1, 1]) this.soft.add(P[0] + fx * 1.2 + fz * s * .5, P[1] + .3, P[2] + fz * 1.2 - fx * s * .5, fz * s * 5 + r(.8), 6 + R() * 2, -fx * s * 5 + r(.8), .35, .5, .92, .96, 1, .5, 2, 1.6, 2.6); }

  trail(i, view, car, q, dt, t, ready) { // nitro qığılcımı, toz, su sıçrantısı, təkər izi
    if (car.dead > 0) return;
    const sp = Math.hypot(car.v[0], car.v[2]), fx = 2 * (q.x * q.z + q.w * q.y), fy = 2 * (q.y * q.z - q.w * q.x), fz = 1 - 2 * (q.x * q.x + q.y * q.y), b = view.b, P = car.p;
    const was = this.spool[i], now = car.spool || 0; this.spool[i] = now; if (was > .55 && now < was && was >= .99) { this.pop(P, fx, fy, fz); this.onPop?.(i); } else if (was < .05 && now > was) this.onIgnite?.(i);
    if (ready && car.in.boost) this.purge(P, fx, fz);
    if (car.ground && sp < 9 && !this.wet && (car.boosting || car.in.th > .9) && sp > .3 && R() < dt * (car.boosting ? 60 : 24) * this.density) { const [x, , z] = b.wheels[2 + (R() * 2 | 0)]; this.soft.add(P[0] + fz * x + fx * z, .2, P[2] - fx * x + fz * z, -fx * 3 + r(1), .8 + R(), -fz * 3 + r(1), .6, .9, .78, .8, .8, .3, -.4, 1.2, 2.2); } // yerindən qalxanda təkər tüstüsü
    if (car.boosting) { const tr = TRAILS[view.look.t][1]; this.acc[i] += dt * 120 * this.density;
      while (this.acc[i] > 1) { this.acc[i]--; const e = b.ex[R() * b.ex.length | 0], c = tr === -2 ? rainbow(t + R() * .4, T) : view.trail, u = R() * dt; this.glow.add(P[0] - car.v[0] * u - fx * 2.9 + fz * e[0], P[1] - car.v[1] * u - fy * 2.6 - .6 + e[1], P[2] - car.v[2] * u - fz * 2.9 - fx * e[0], car.v[0] * .35 - fx * 9 + r(1.2), car.v[1] * .3 - fy * 9 + r(1.2), car.v[2] * .35 - fz * 9 + r(1.2), .42, .32 + R() * .25, .4 + c.r * 2.6, .4 + c.g * 2.3, .4 + c.b * 2.6, .75, 0, 2, -.6); } }
    const slide = car.ground ? Math.abs(car.slip) : 0, a = slide > 3 ? Math.min(.5, slide * .05) : 0;
    for (let k = 0; k < 4; k++) {
      const [x, , z] = b.wheels[k], rear = k > 1, wx = P[0] + fz * x + fx * z, wz = P[2] - fx * x + fz * z; this.skids.mark(i * 4 + k, wx, wz, rear || slide > 6 ? a : 0);
      if (rear && a > 0 && !this.wet && R() < dt * 38 * this.density) this.soft.add(wx, .25, wz, r(1), .6 + R(), r(1), .7, .9, .72, .76, .74, .2, -.4, 1, 1.8);
      if (rear && car.ground && (this.wet || this.snow) && sp > 9 && R() < dt * sp * 1.1 * this.density) this.soft.add(wx, .2, wz, -fx * sp * .15 + r(1.4), 1.5 + R() * sp * .1, -fz * sp * .15 + r(1.4), this.snow ? .3 : .5, .5, .8, .86, .95, this.snow ? .5 : .22, this.snow ? 9 : 3, 1, 1.6);
    }
    if (car.ground && sp > 22 && !this.wet && !this.snow && R() < dt * 22 * this.density) this.soft.add(P[0] - fx * 1.6 + r(.8), .12, P[2] - fz * 1.6 + r(.8), r(1.5), 1.5 + R() * 2, r(1.5), .09, .5, .16, .3, .08, .9, 9, .5);
  }

  update(dt) {
    for (let i = this.jobs.length - 1; i >= 0; i--) { const j = this.jobs[i]; j.t -= dt; if (j.t > 0) continue; j.f(dt); if (!(j.until > 0) || (j.until -= dt) <= 0) this.jobs.splice(i, 1); }
    if (this.confetti > 0) { this.confetti -= dt; const c = COL[this.confWho]; for (let i = 0; i < dt * 230 * this.density; i++) { const k = R() < .55 ? c : null; this.soft.add(r(34), 17 + R() * 5, this.confZ - Math.sign(this.confZ) * R() * 46, r(3), -1, r(3), .42, 5 + R() * 2, k ? k.r * 1.3 : .95, k ? k.g * 1.3 : .95, k ? k.b * 1.3 : .95, 1, 2.4, .9, 0, .1 + R() * 6); } }
    if (this.shockT < 1) { this.shockT += dt * 1.25; const t = Math.min(1, this.shockT); this.shock.visible = t < 1; this.shock.scale.setScalar(2 + this.shockR * (1 - (1 - t) ** 3)); this.shock.material.uniforms.a.value = (1 - t) ** 1.5; } else this.shock.visible = false;
    this.shake *= Math.exp(-4.5 * dt); this.glow.update(dt); this.soft.update(dt); this.skids.flush();
  }
}
