// Fənd pulu: havada hər saniyə +10, fırlanma və salto dərəcəsinə görə, drift isə daha çox. Hamısı yığılır və finişdə ödənilir.

const STEPS = [90, 120, 180, 270, 360, 540, 720, 900, 1080], DEG = 180 / Math.PI;
export const stepOf = d => STEPS.reduce((a, s) => (d >= s - 6 ? s : a), 0);
export const driftPay = (sec, deg) => (sec < .7 ? 0 : Math.min(2000, Math.round((sec * 60 + stepOf(deg) * 2) / 10) * 10));

export class Tricks {
  // on: { coin(), big(növ, dərəcə, pul) }
  constructor(on) { this.on = on; this.reset(); }
  reset() { this.air = this.fly = this.spin = this.drift = 0; this.cut(); }
  cut() { this.t = this.sec = this.up = this.pitch = this.roll = this.yaw = 0; this.dt = this.ds = this.deg = this.gap = 0; }
  get bank() { return this.fly + this.spin + this.drift; }
  // Canlı yazı: [növ, dərəcə, pul] və ya null
  get live() { if (this.t > .5) return ['air', stepOf(this.turned), this.sec * 10 + stepOf(this.turned)]; return this.dt > .5 ? ['drift', stepOf(this.deg), driftPay(this.dt, this.deg)] : null; }
  get turned() { return Math.max(Math.abs(this.pitch), Math.abs(this.roll), Math.abs(this.yaw)) * DEG; }
  take() { const r = { fly: this.fly, spin: this.spin, drift: this.drift, sum: this.bank }; this.reset(); return r; }
  tick(c, dt) {
    if (c.dead > 0) { this.cut(); return; }
    const q = c.q, v = c.v, w = c.w, sp = Math.hypot(v[0], v[1], v[2]), [x, y, z, k] = q;
    const rx = 1 - 2 * (y * y + z * z), ry = 2 * (x * y + k * z), rz = 2 * (x * z - k * y), ux = 2 * (x * y - k * z), uy = 1 - 2 * (x * x + z * z), uz = 2 * (y * z + k * x), fx = 2 * (x * z + k * y), fy = 2 * (y * z - k * x), fz = 1 - 2 * (x * x + y * y);
    if (!c.ground) {
      if (sp < 3) { this.t = this.sec = this.yaw = this.pitch = this.roll = 0; return; } // damının üstündə uzanan maşın uçmur
      if (this.dt) this.slide(); this.t += dt; this.yaw += (w[0] * ux + w[1] * uy + w[2] * uz) * dt; this.pitch += (w[0] * rx + w[1] * ry + w[2] * rz) * dt; this.roll += (w[0] * fx + w[1] * fy + w[2] * fz) * dt;
      const n = Math.min(20, Math.floor(this.t)); if (n > this.sec) { this.sec = n; this.fly += 10; this.on.coin(); } return;
    }
    if (this.t > 0) { const d = this.turned, s = this.t > .35 && uy > .4 ? stepOf(d) : 0, flat = Math.abs(this.yaw) >= Math.max(Math.abs(this.pitch), Math.abs(this.roll)); this.t = this.sec = this.yaw = this.pitch = this.roll = 0; if (s) { this.spin += s; this.on.big(flat ? 'spin' : 'flip', s, s); } }
    const f = Math.abs(v[0] * fx + v[1] * fy + v[2] * fz), l = Math.abs(v[0] * rx + v[1] * ry + v[2] * rz);
    if (sp > 6 && l > 2 && l > f * .2) { this.gap = 0; this.dt += dt; this.deg += Math.abs(w[1]) * dt * DEG; const n = Math.floor(this.dt); if (n > this.ds) { this.ds = n; this.on.coin(); } }
    else if (this.dt && (this.gap += dt) > .4) this.slide();
  }
  slide() { const s = stepOf(this.deg), p = driftPay(this.dt, this.deg); this.dt = this.ds = this.deg = this.gap = 0; if (p) { this.drift += p; this.on.big('drift', s, p); } }
}