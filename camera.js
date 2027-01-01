import * as THREE from 'three';
import { ARENA, wallDist } from './physics.js';

// [ad, məsafə, hündürlük, baxış nöqtəsi irəlidə, FOV əlavəsi]
export const VIEWS = [['Klassik', 7.6, 2.75, 7, 0], ['Uzaq', 11.5, 4.2, 7, 0], ['Yaxın', 5.7, 2.05, 7, 4], ['Kapot', -.5, 1.25, 9, 14], ['Yuxarıdan', 9, 17, 5, -4], ['Kinematik', 6.6, 1.25, 8, 8], ['Salon', -.12, .66, 9, 10]];

function solid(l, x, z, y) { for (const o of l.near(x, z)) { if (o.h < y || (o.r && o.r < 1.2)) continue; const dx = x - o.x, dz = z - o.z; if (o.r ? Math.hypot(dx, dz) < o.r + .4 : Math.abs(dx * o.c - dz * o.s) < o.w + .4 && Math.abs(dx * o.s + dz * o.c) < o.l + .4) return true; } return false; }
export class ChaseCamera {
  constructor(cam) {
    this.cam = cam; this.ball = false; this.view = 0; this.back = false; this.fov = 0; this.shakeK = 1; this.dir = new THREE.Vector3(0, 0, 1); this.look = new THREE.Vector3(); this.pos = new THREE.Vector3();
    this.y = 3; this.snap = true; this._d = new THREE.Vector3(); this._t = new THREE.Vector3(); this.speed = 0; this.roll = 0; this.pull = 1;
  }

  // Ötürücü keçəndə təkan: kamera bir anlıq maşına yaxınlaşır və geri qayıdır
  nudge(k) { this.nv = (this.nv || 0) + k * 3.4; }
  chase(car, p, q, ballP, dt, shake) {
    { const h = Math.min(dt, .033); this.nv = (this.nv || 0) + (-(this.nz || 0) * 210 - (this.nv || 0) * 17) * h; this.nz = (this.nz || 0) + this.nv * h; }
    const d = this._d.set(0, 0, 1).applyQuaternion(q), [, len, up, ahead, fv] = VIEWS[this.view], hood = len < 0; d.y = 0;
    if (d.lengthSq() < .05) d.copy(this.dir); d.normalize();
    const sp = Math.hypot(car.v[0], car.v[2]); this.speed = sp;
    if (this.ball && !hood) { d.set(ballP.x - p.x, 0, ballP.z - p.z); if (d.lengthSq() < 4) d.copy(this.dir); d.normalize(); }
    else if (!car.ground && sp > 4) d.set(car.v[0] / sp, 0, car.v[2] / sp); // havada fırlananda kamera uçuş istiqamətində qalır
    else if (sp > 6 && !hood && car.v[0] * d.x + car.v[2] * d.z > 0) d.addScaledVector(this._t.set(car.v[0] / sp, 0, car.v[2] / sp), .45).normalize();
    const k = this.snap ? 1 : 1 - Math.exp(-(hood ? 22 : this.ball ? 9 : 6.5) * dt);
    if (this.dir.dot(d) < -.98) this.dir.x += .1; this.dir.lerp(d, k); if (this.dir.lengthSq() < .01) this.dir.copy(d); this.dir.normalize();
    this.y += (p.y - this.y) * (this.snap ? 1 : 1 - Math.exp(-9 * dt));
    const b = this.back ? -1 : 1, dist = hood ? len : len + (this.far || 0) + sp * .04 + (car.boosting ? .5 : 0) - this.nz, c = this.pos.set(p.x - this.dir.x * dist * b, this.y + up + (hood ? 0 : (this.far || 0) * .28), p.z - this.dir.z * dist * b); this.inside(c, p);
    const t = this._t.set(p.x + this.dir.x * ahead * b, this.y + (hood ? 1.1 : up > 10 ? 0 : 1), p.z + this.dir.z * ahead * b);
    if (this.ball) t.y += Math.max(0, Math.min(11, (ballP.y - p.y) * .6)); this.look.lerp(t, this.snap || hood ? 1 : 1 - Math.exp(-22 * dt));
    this.roll += ((car.ground ? car.w[1] * Math.min(sp, 30) * .0009 : 0) - this.roll) * Math.min(1, 5 * dt);
    this.apply(62 + fv + this.fov + Math.min(14, sp * .27) + (car.boosting ? 5 : 0), dt, shake + (car.boosting ? .05 : 0) + (sp > 56 ? .05 : 0), this.roll);
  }
  spectate(p, t, dt) { this.pos.set(p.x + Math.sin(t * .4) * 9, p.y + 4, p.z + Math.cos(t * .4) * 9); this.inside(this.pos, p); this.look.copy(p); this.apply(60, dt, 0); this.snap = true; }

  inside(c, p) { // kamera şüşədən kənara və ya tribunaya çıxmır
    const lim = ARENA.L + ARENA.GD - .5;
    if (Math.abs(p.z) > ARENA.L - 1 && Math.abs(c.x) < ARENA.GW - .4 && Math.abs(c.z) > ARENA.L - 1) { c.z = Math.max(-lim, Math.min(lim, c.z)); c.y = Math.min(c.y, ARENA.GH - .5); return; }
    const w = wallDist(c.x, c.z), over = w.d + .5; if (over > 0) { c.x -= w.x * over; c.z -= w.z * over; c.y += Math.min(2.2, over * .35); }
    const l = ARENA.land; if (!l) return; const dx = c.x - p.x, dz = c.z - p.z, D = Math.hypot(dx, dz) || 1; let k = 1; // bina və qayaların içinə girmir: maşına yaxınlaşır, sonra yavaş-yavaş uzaqlaşır
    for (let s = 1.6; s <= D + .6; s += .7) if (solid(l, p.x + dx * s / D, p.z + dz * s / D, c.y)) { k = Math.max(.14, (s - 1.1) / D); break; }
    this.pull = k < this.pull ? k : this.pull + (k - this.pull) * .06; if (this.pull < .995) { c.x = p.x + dx * this.pull; c.z = p.z + dz * this.pull; c.y += (1 - this.pull) * 1.5; }
  }
  goal(z, t, dt, shake) { // qol səhnəsi: qapının qarşısında ağır qövs
    const s = Math.sign(z) || 1, a = -.75 + t * .32; this.pos.set(Math.sin(a) * 28, 6 + t * 1.6, s * (ARENA.L - 2 - Math.cos(a) * 27)); this.look.set(0, 6, s * (ARENA.L + 1)); this.apply(58, dt, shake); this.snap = true;
  }
  foul(F, ref, st, dt) { // pozuntu yeri, sonra VAR ekranı
    const s = F.x >= 0 ? 1 : -1, v = st === 'var', t = this._t; if (v) { this.pos.set(ref.x - s * 3.5, 4, ref.z + 6.5); t.set(ref.x + s * 5, 2.2, ref.z); } else { this.pos.set(F.x - s * 9.5, 4.6, F.z - 11); t.set(ref.x * .7 + F.x * .3, 1.8, ref.z * .7 + F.z * .3); }
    this.inside(this.pos, this.pos); if (this.fk !== v || this.snap) { this.fk = v; this.look.copy(t); } this.look.lerp(t, 1 - Math.exp(-5 * dt)); this.apply(56, dt, 0); this.snap = true;
  }
  replay(kind, ball, car, z, dt) { // 0: topun yanında, 1: qapı arxasından, 2: vuranın arxasında
    const s = Math.sign(z) || 1; if (kind === 0) { this.pos.set(ball.x + 11 * (ball.x > 0 ? -1 : 1), 3.2, ball.z - s * 6); this.inside(this.pos, ball); }
    else if (kind === 1) this.pos.set(ARENA.GW + 5, 5.4, s * (ARENA.L - 4)); else { const d = this._d.set(ball.x - car.x, 0, ball.z - car.z); if (d.lengthSq() < 1) d.set(0, 0, s); d.normalize(); this.pos.set(car.x - d.x * 8, car.y + 3, car.z - d.z * 8); this.inside(this.pos, car); }
    if (this.rk !== kind) { this.rk = kind; this.look.copy(ball); } this.look.lerp(ball, 1 - Math.exp(-14 * dt)); this.apply(kind === 1 ? 52 : 48, dt, 0); this.snap = true;
  }
  orbit(t, dt, garage) { // menyu fonu; qarajda maşın ətrafında
    const a = garage ? this.ga ?? .7 : .62 + Math.sin(t * .09) * .55, hk = this.hk = (this.hk || 0) + ((garage && this.hood ? 1 : 0) - (this.hk || 0)) * Math.min(1, dt * 4), r = garage ? 7.4 - hk * 2.7 : 11.5, wide = this.cam.aspect > 1.15; this.pos.set(Math.sin(a) * r, garage ? 1.75 + hk * .95 : 1.8 + Math.sin(t * .13) * .5, Math.cos(a) * r);
    const o = wide && !garage ? -2.1 : 0; this.look.set(o * Math.cos(a), wide ? (garage ? .8 : 1.75) : garage ? -.7 : .4, -o * Math.sin(a)); this.apply(garage ? 42 : 50, dt, 0); this.snap = true;
  }

  apply(fov, dt, shake, roll = 0) {
    const c = this.cam; c.position.copy(this.pos); if (c.aspect < 1.35) fov = Math.min(100, fov * (1 + (1.35 - c.aspect) * .42)); // dar ekranda yanlar da görünsün
    shake *= this.shakeK; if (shake > .01) { const s = shake * .28; c.position.x += (Math.random() - .5) * s; c.position.y += (Math.random() - .5) * s; c.position.z += (Math.random() - .5) * s; }
    if (c.position.y < .5) c.position.y = .5; c.lookAt(this.look); if (roll) c.rotateZ(roll);
    const f = this.snap ? fov : c.fov + (fov - c.fov) * (1 - Math.exp(-5 * dt)); if (Math.abs(f - c.fov) > .01) { c.fov = f; c.updateProjectionMatrix(); } this.snap = false;
  }
}
