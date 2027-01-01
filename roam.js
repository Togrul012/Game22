// Dostlarla onlayn yarış və birgə sərbəst sürüş, sürücülük dərsi. Hesablama ev sahibindədir, qonaqlar nəticəni ondan alır.
import { ARENA, PHASE } from './physics.js';
import { Driver, put, speed } from './games.js';
import { track, follow } from './races.js';

export const RKIND = ['Matç', 'Onlayn yarış', 'Birgə sürüş'], RACEPAY = [90, 65, 45, 30, 25, 20, 15, 12, 10, 8]; // tək sürəndə; dostla yarışanda roomPay
const lanes = i => ((i * 37 % 5) - 2) * 1.3;

export class Roam {
  // on: { fin(i, yer, saniyə), again() }; human(i): həmin maşını insan sürür
  constructor(kind, w, auth, human, on) {
    this.kind = kind; this.w = w; this.auth = auth; this.human = human; this.on = on; this.D = w.cars.map((_, i) => new Driver(i)); this.def = { skill: 1 }; this.len = ARENA.land.len;
    this.laps = Math.max(1, Math.min(4, Math.round(1500 / this.len))); this.s = []; this.go = []; this.idle = []; this.reset();
  }
  bad() {}
  reset() { this.t = 0; this.rank = []; this.end = 0; if (this.auth) track(this, this.w); else this.go = this.w.cars.map(() => -5); }
  get all() { return this.len * this.laps; }
  // Yeni qoşulan dostun maşını ev sahibinin yanında yaranır
  enter(i) {
    const w = this.w, c = w.cars[i], k = Math.max(0, w.cars.findIndex((_, q) => q !== i && this.human(q))), h = w.cars[k], l = ARENA.land; c.dead = 0; c.hp = 100; if (this.kind === 1 && w.cars.filter((_, k) => this.human(k)).length < 3) { w.startMatch(); this.reset(); this.on.again(); return; } // ilk dost gələndə yarış başdan başlayır
    const s = l.locate(h.p[0], h.p[2], 0), [x, z, y] = l.at(s - 7 - i * 5, i & 1 ? 2.4 : -2.4); put(c, x, z, y); if (this.kind === 1) { this.s[i] = l.locate(x, z); this.go[i] = Math.min(this.go[k], this.all - 20) - 7 - i * 5; }
  }
  // Otağın sahibi çıxanda yarışın hesabını qalan oyunçunun cihazı aparır
  lead() { this.auth = true; this.idle = []; this.s = this.w.cars.map(c => ARENA.land.locate(c.p[0], c.p[2])); }
  tick(dt) { // yalnız ev sahibi
    const w = this.w, l = ARENA.land; w.time = 599;
    w.cars.forEach((c, i) => { if (!this.human(i) && !this.on.bots) c.dead = 1e9; }); if (this.kind === 2) return; // gəzintidə bot yoxdur, yarışda otağın ayarına baxır
    if (w.phase !== PHASE.PLAY) return; this.t += dt;
    w.cars.forEach((c, i) => {
      if (c.dead > 0) return; const n = this.len, s = l.locate(c.p[0], c.p[2], this.s[i]); let d = s - ((this.s[i] % n) + n) % n; if (d > n / 2) d -= n; if (d < -n / 2) d += n; this.go[i] += d; this.s[i] = s;
      if (!this.human(i)) { this.idle[i] = d > 0 ? 0 : (this.idle[i] || 0) + dt; if (this.idle[i] > 4.5) { const [x, z, y] = l.at(s + 4, 0); if (w.cars.every((o, j) => j === i || Math.hypot(o.p[0] - x, o.p[2] - z) > 6)) { put(c, x, z, y, 9); this.idle[i] = 0; } } }
      if (this.go[i] >= this.all && !this.rank.includes(i)) { this.rank.push(i); this.on.fin(i, this.rank.length, Math.round(this.t * 10) / 10); }
    });
    if (!this.end && this.rank.some(this.human)) this.end = this.t + 90; // birincidən sonra 90 saniyə gözlənilir
    if (this.end && w.cars.every((_, i) => !this.human(i) || this.rank.includes(i))) this.end = Math.min(this.end, this.t + 12);
    if (this.end && this.t > this.end) { w.startMatch(); this.reset(); this.on.again(); }
  }
  think(i) {
    const w = this.w; if (this.kind === 2) return null; if (w.phase === PHASE.COUNTDOWN) { const o = this.D[i].o; o.th = w.phaseT < .9 ? 1 : 0; o.st = 0; o.jump = o.boost = o.drift = 0; return o; }
    const lead = Math.max(...w.cars.map((_, k) => (this.human(k) ? this.go[k] : -1e9))); return follow(this, i, w, lanes(i), this.rank.includes(i) ? 14 : 32 + (i % 4) * .7 + Math.max(-6, Math.min(6, (lead - this.go[i]) * .08)), this.t > 3);
  }
  place(i) { const k = this.rank.indexOf(i); return k >= 0 ? k + 1 : 1 + this.go.filter((g, j) => j !== i && (this.human(j) || this.on.bots) && (this.rank.includes(j) || g > this.go[i])).length; }
  lap(i) { return Math.max(1, Math.min(this.laps, Math.floor((this.go[i] || 0) / this.len) + 1)); }
  pack() { return { t: 'rg', g: this.go.map(v => Math.round(v)), r: this.rank, s: Math.round(this.t) }; }
  take(m) { if (Array.isArray(m.g) && m.g.length === this.w.n) this.go = m.g.map(v => +v || 0); if (Array.isArray(m.r)) this.rank = m.r.map(v => v | 0).slice(0, this.w.n); this.t = +m.s || 0; }
}

// Sürücülük dərsi: hər addım oyunçu işi doğru görəndə keçir
const STEPS = [
  ['Qaza bas və 40 km/saat sürət yığ.', 'Sağdakı uzun pedalı basılı saxla və 40 km/saat sürət yığ.', (c, d) => speed(c) * 4 >= 40],
  ['Sola və sağa dön.', 'Sola və sağa dön.', (c, d) => { if (c.in.st > .4) d.l = 1; if (c.in.st < -.4) d.r = 1; return d.l && d.r && speed(c) > 3; }],
  ['Əyləcə bas və maşını tam dayandır.', 'Əyləc pedalına bas və maşını tam dayandır.', (c, d) => { if (speed(c) > 6) d.v = 1; return d.v && speed(c) < 1; }],
  ['Nitronu işlət: 1 saniyə basılı saxla.', 'Barmağını qaz pedalında yuxarı sürüşdür: nitro 1 saniyə işləsin.', (c, d, dt) => (d.n = (d.n || 0) + (c.boosting ? dt : 0)) >= 1],
  ['Sürətlə gedəndə əl əyləcini çək və dön: maşın yana sürüşsün.', 'Sürətlə gedəndə P düyməsini basılı saxla və dön: maşın yana sürüşsün.', (c, d, dt) => (d.n = (d.n || 0) + (c.in.drift && speed(c) > 6 && Math.abs(c.in.st) > .3 ? dt : 0)) >= .7],
  ['Tullan.', '360° düyməsinə bas: maşın tullansın.', c => !c.ground && c.p[1] > 1.2],
  ['100 km/saat sürətə çat.', '100 km/saat sürətə çat.', c => speed(c) * 4 >= 100],
];
export class Tutor {
  constructor(phone) { this.phone = phone; this.k = 0; this.d = {}; this.w = 0; }
  get n() { return STEPS.length; }
  get text() { return STEPS[this.k]?.[this.phone ? 1 : 0] || ''; }
  // 1: addım keçdi, 2: dərs bitdi
  tick(c, dt) { if (this.k >= STEPS.length) return 0; if (this.w > 0) { this.w -= dt; return 0; } if (!STEPS[this.k][2](c, this.d, dt)) return 0; this.k++; this.d = {}; this.w = .8; return this.k >= STEPS.length ? 2 : 1; }
}