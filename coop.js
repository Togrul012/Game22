// Birlikdə missiya və mini oyun. Hər oyunçu qaydaları öz cihazında, öz maşını üçün hesablayır (gecikmə hiss olunmur), nəticəni ev sahibi yığır.
// Ortaq əşyalı oyunlarda (keglilər, bomba, sumo) hesab ev sahibindədir, qonağa əşyaların yeri göndərilir.
import { ARENA, PHASE, makeInput } from './physics.js';
import { Game, GAMES, MISSIONS, put, yawOf, speed, medalOf, missionDone } from './games.js';

const set = s => new Set(s.split(' '));
const OWN = set('gates slalom coins drift meteor parking air race trial drag rally cargo taxi crates hunt traps stunt chest gold rush police burn fragile top driftway fuel sprint leap brake same endure reverse bridge nightrun rescue fire combo band light stopline backward memory');
const SHARED = set('penalty targets keeper bowling sumo knock bomb derby keepup escort king golf'), SUM = set('coins gold taxi crates cargo chest stunt drift driftway combo burn fragile rescue');
export const coopOk = d => OWN.has(d.id) || SHARED.has(d.id), coopMis = i => { const m = MISSIONS[i]; return !!m && (!m.g || coopOk({ id: m.g })); };
// Otaqdakı mini oyunlar: botsuz mənası olmayanlar (sumo, derbi, bomba…) yalnız missiyalardadır, yarışlarda isə rəqib dostlarındır
const BOTS = set('sumo bomb derby knock king');
export const COGAMES = GAMES.map((d, i) => i).filter(i => coopOk(GAMES[i]) && !BOTS.has(GAMES[i].id));
export const soloOf = d => (d.rank && OWN.has(d.id) && d.n > 1 ? { ...d, n: 1, solo: 1 } : d);
// Onlayn mükafat: yerə görə; finişə çatmayana az
const ROOMPAY = [1300, 900, 700, 600, 500, 450, 400, 350, 320, 300];
export const roomPay = (place, ok = true) => (ok ? ROOMPAY[place - 1] || 300 : 200);
const IDLE = makeInput(), num = v => (Number.isFinite(v) ? v : 0);

// Oyunun gördüyü dünya: öz maşını həmişə birincidir, o biri oyunçular siyahıda yoxdur (rəqib sayılmasınlar)
function viewOf(w, me, n, shared) {
  const cars = [w.cars[me], ...w.cars.slice(1, n)], who = x => (x === me || (shared && x >= n) ? 0 : x >= n || x === 0 ? -9 : x);
  return new Proxy(w, {
    get(t, k) {
      if (k === 'cars') return cars; if (k === 'n') return n; if (k === 'lastTouch') return t.lastTouch < 0 ? -1 : who(t.lastTouch); if (k === 'events') return t.events.length ? t.events.map(e => (e.who === undefined ? e : { ...e, who: who(e.who) })) : t.events;
      if (k === 'stats') return cars.map((_, i) => (i || !shared ? t.stats[i ? i : me] : { ...t.stats[0], demos: t.stats.reduce((a, s, j) => a + (j === 0 || j >= n ? s.demos : 0), 0) }));
      if (k === 'emit') return (y, a, b, c, p, i) => t.emit(y, a, b, c, p, i === 0 ? me : i); const v = t[k]; return typeof v === 'function' ? v.bind(t) : v;
    },
    set(t, k, v) { if (k !== 'phase' && k !== 'phaseT') t[k] = v; return true; },
  });
}
const seeded = (seed, f) => { const r = Math.random; let k = seed % 2147483646 + 1; Math.random = () => (k = k * 16807 % 2147483647) / 2147483647; try { return f(); } finally { Math.random = r; } };

export class Coop {
  // o: { def, scene, world, lite, hooks, me, host, seed, mission, human(i), send(m), props(f), finish(), wait() }
  constructor(o) {
    Object.assign(this, o); const n = this.n = o.def.n, w = o.world; this.shared = SHARED.has(o.def.id); this.sum = SUM.has(o.def.id); this.res = null; this.got = new Map(); this.mates = new Map(); this.fin = new Map(); this.sent = false; this.mute = 0; this.k = 0;
    this.play = o.host || (!this.shared && !o.watch); const g = this.game = seeded(o.seed, () => new Game(o.def, o.scene, viewOf(w, o.watch ? 0 : o.me, n, this.shared), o.lite, o.hooks));
    if (o.host) this.line(); else { const kill = g.kill.bind(g); g.kill = i => { if (i === 0) { o.send({ t: 'ko' }); this.mute = 1; } kill(i); }; }
    if (!this.play) { this.far = { x: '', a: null, m: [] }; const f = this.far; g.text = () => f.x; g.aim = () => f.a; g.marks = () => f.m; if (g.clock) g.clock = () => f.k; }
    this.prog = new Map(); this.race = !!o.def.rank && o.mission < 0 && !this.shared; // dostlarla yarış: yer botlarla və dostlarla birgə sayılır
    if (this.race) { const f = g.text; g.text = () => String(f()).replace(/^(\d+)\/(\d+)/, (_, a, b) => +a + this.rank() - 1 + '/' + (+b + this.heads() - 1)); }
  }
  line() { // qonaqların maşını ev sahibininkinin yanında (yarışda arxasında) dayanır
    const w = this.world, a = w.cars[0], y = yawOf(a.q), b = this.n > 1 ? 7 : 0, l = ARENA.land;
    if (this.def.solo && l && this.def.id !== 'drag') { const u = l.locate(a.p[0], a.p[2]), m = Math.min(3.4, l.def.road * .28); for (let i = 1; i < w.n; i++) { const [x, z, h] = l.at(u - (i / 3 | 0) * 7, [0, m, -m][i % 3]); put(w.cars[i], x, z, h); w.cars[i].boost = a.boost; } return; }
    for (let i = this.n; i < w.n; i++) { const k = i - this.n, s = (k & 1 ? 1 : -1) * 3.4 * (b && k < 2 ? .7 : 1 + (k >> 1)), q = b + (k >> 1) * 6; let x = a.p[0] - Math.sin(y) * q + Math.cos(y) * s, z = a.p[2] - Math.cos(y) * q - Math.sin(y) * s, h = y; if (b && ARENA.land) { const l = ARENA.land, u = l.locate(a.p[0], a.p[2]); if (l.dist?.(a.p[0], a.p[2]) < l.def.road / 2 && this.def.id !== 'drag') [x, z, h] = l.at(u - q, s); } put(w.cars[i], x, z, h); w.cars[i].boost = a.boost; }
  }
  line1(s) { const w = this.world, a = w.cars[0], y = yawOf(a.q); put(w.cars[s], a.p[0] - Math.sin(y) * 7, a.p[2] - Math.cos(y) * 7, y); }
  think(i) { // botlar ən yaxın insanı görür
    const g = this.game, w = this.world; if (i >= this.n) return IDLE; const c = w.cars[i], was = g.me; let m = 1e9; for (let j = 0; j < w.n; j++) { const q = w.cars[j]; if ((j && j < this.n) || !this.human(j) || q.dead > 0) continue; const d = Math.hypot(q.p[0] - c.p[0], q.p[2] - c.p[2]); if (d < m) { m = d; g.me = q; } } const o = g.think(i); g.me = was; return o;
  }
  tick(dt) {
    const g = this.game, c = g.me; this.k++;
    if (this.play && !this.res) {
      if (this.mute > 0) this.mute -= dt; else if (!g.over) { const x = c.p[0], z = c.p[2]; g.tick(dt); if (!this.host && !(c.dead > 0) && Math.hypot(c.p[0] - x, c.p[2] - z) > 2.5) { this.mute = .7; this.send({ t: 'tp', p: [c.p[0], c.p[2], yawOf(c.q), speed(c)] }); } }
      if (g.over && !this.sent) { this.at = this.fin.size + 1; this.sent = true; const r = { v: g.result, f: g.fail || c.dead > 0 && !g.def.rank && g.def.lower ? 1 : 0, hp: Math.max(0, c.hp), top: g.topV, T: g.t }; this.last = r; if (this.host) this.report(this.me, r); else this.send({ t: 'cr', ...r }); if (!this.res && this.many()) this.wait(); }
      if (!this.shared && this.k % 45 === 0) this.send({ t: 'cp', w: this.me, x: String(g.text()).slice(0, 40), g: this.far1 });
    }
    if (!this.host || this.res) return; if (this.shared) { if (this.k % 3 === 0) this.props(this.pack()); if (this.k % 6 === 0) this.send({ t: 'gp', x: String(g.text()).slice(0, 60), s: g.score, T: g.t, k: g.clock ? g.clock() : 0, a: g.aim(), m: g.marks().slice(0, 24) }); }
    if (this.end && (this.end -= dt) <= 0) { this.end = 0; this.decide(true); }
  }
  heads() { let k = 0; for (let i = 0; i < this.world.n; i++) if ((i === 0 || i >= this.n) && this.human(i)) k++; return k; }
  get far1() { const g = this.game; return g.over ? 1e9 : Math.round(g.go ? g.go[0] : g.me.p[2]); }
  rank() { const m = this.far1; let k = 1; if (this.game.over) return this.sent && this.at || 1; for (const [i, v] of this.prog) if (this.human(i) && v > m) k++; return k; }
  many() { for (let i = this.n; i < this.world.n; i++) if (this.human(i)) return true; return this.me !== 0; }
  pack() { const L = this.game.P.g.children, f = new Float32Array(2 + L.length * 10); L.forEach((o, i) => { const k = 2 + i * 10, p = o.position, r = o.rotation, s = o.scale; f[k] = p.x; f[k + 1] = p.y; f[k + 2] = p.z; f[k + 3] = r.x; f[k + 4] = r.y; f[k + 5] = r.z; f[k + 6] = s.x; f[k + 7] = s.y; f[k + 8] = s.z; f[k + 9] = o.visible ? 1 : 0; }); return f; }
  unpack(f) { if (this.play) return; const L = this.game.P.g.children; for (let i = 0; i < L.length && 2 + i * 10 + 9 < f.length; i++) { const k = 2 + i * 10, o = L[i]; for (let j = 0; j < 9; j++) if (!Number.isFinite(f[k + j])) return; o.position.set(f[k], f[k + 1], f[k + 2]); o.rotation.set(f[k + 3], f[k + 4], f[k + 5]); o.scale.set(f[k + 6], f[k + 7], f[k + 8]); o.visible = f[k + 9] > .5; } }
  meta(m) { if (this.play) return; const g = this.game, f = this.far; f.x = String(m.x ?? '').slice(0, 60); f.k = num(m.k); g.score = num(m.s); g.t = num(m.T); f.a = Array.isArray(m.a) && m.a.every(Number.isFinite) ? m.a : null; f.m = Array.isArray(m.m) ? m.m.filter(q => Array.isArray(q) && Number.isFinite(q[0]) && Number.isFinite(q[1])).map(q => [q[0], q[1], /^#[0-9a-f]{6}$/i.test(q[2]) ? q[2] : '#b9f227']) : []; }
  // ---- nəticə, yalnız ev sahibi ----
  // Birinci finişə çatan qalanları gözləyir: hamı bitirəndə (və ya 90 saniyədən sonra) yerlər elan olunur
  report(slot, r) { if (this.res || this.got.has(slot)) return; const h = { v: num(r.v), f: r.f ? 1 : 0, hp: num(r.hp), top: num(r.top), T: num(r.T) }; this.got.set(slot, h); if (!this.shared && this.many()) { const m = { t: 'fi', w: slot, f: h.f, v: h.v }; this.send(m); this.onfin(m); } this.end ||= this.sum && this.def.time ? 6 : 90; this.decide(false); }
  places() { // [slot, nəticə, alınmadı, yer]
    if (this.shared) return null; const L = []; for (let i = 0; i < this.world.n; i++) if (i === 0 || i >= this.n) { const h = this.got.get(i); if (h || this.human(i)) L.push([i, h ? h.v : 0, h ? h.f : 1, h ? h.T : 1e9]); }
    const d = this.def; L.sort((a, b) => a[2] - b[2] || (d.rank ? 0 : d.lower ? a[1] - b[1] : b[1] - a[1]) || a[3] - b[3] || a[0] - b[0]); return L.length > 1 ? L.map((q, k) => [q[0], q[1], q[2], this.race ? k + Math.max(1, q[2] ? this.n : q[1]) : k + 1]) : null;
  }
  pass(h) { return !h.f && missionDone(MISSIONS[this.mission], { medal: medalOf(this.def, h.v), podium: this.def.rank, hp: h.hp, top: h.top }); }
  decide(now) {
    if (this.res || !this.got.size) return; if (!now && !this.shared) for (let i = 0; i < this.world.n; i++) if ((i === 0 || i >= this.n) && this.human(i) && !this.got.has(i)) return;
    const L = [...this.got.values()], ok = L.filter(h => !h.f); if (this.sum && ok.length) { const h = { v: Math.round(ok.reduce((a, q) => a + q.v, 0)), f: 0, hp: Math.max(...ok.map(q => q.hp)), top: Math.max(...ok.map(q => q.top)) }; return this.close(h.v, 0, this.mission < 0 || this.pass(h) ? 1 : 0); }
    const b = (this.mission >= 0 && ok.find(h => this.pass(h))) || (ok.length ? ok : L).sort((p, q) => (this.def.lower ? p.v - q.v : q.v - p.v))[0]; this.close(b.v, ok.length ? 0 : 1, this.mission < 0 ? 1 : this.pass(b) ? 1 : 0);
  }
  close(v, f, ok) { if (this.res) return; const r = { v, f, ok, L: this.places() }; this.done(r); this.send({ t: 'ce', ...r }); this.finish(); }
  done(r) {
    const L = Array.isArray(r.L) && r.L.length < 11 && r.L.every(q => Array.isArray(q) && q.length === 4 && q.every(Number.isFinite) && q[0] >= 0 && q[0] < this.world.n) ? r.L : null, my = L?.find(q => q[0] === this.me);
    this.res = { v: num(r.v), f: r.f ? 1 : 0, ok: r.ok ? 1 : 0, L, my, duo: !!my || this.many() }; const g = this.game; g.over = true; g.result = this.res.v; g.fail = !!this.res.f; if (my && !this.sum) { g.result = this.race ? my[3] : my[1]; g.fail = !!my[2]; } this.world.phase = PHASE.END; this.world.phaseT = 0; }
}
