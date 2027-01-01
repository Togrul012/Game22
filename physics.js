// Oyunun fizikası. Qrafikadan asılı deyil: eyni kod ev sahibində, qonaqda və testdə işləyir.
// Oxlar: x = eninə, y = yuxarı, z = uzununa (qapılar ±z tərəfdədir). Maşının burnu lokal +z-dir. Vahidlər: metr, saniyə.

// Meydan ölçüləri: 0 standart, 1 kiçik, 2 böyük, 3 nəhəng (5×5 üçün)
export const FIELDS = [{ W: 60, L: 92, H: 34, R: 21, GW: 11, GH: 7.6, GD: 8 }, { W: 46, L: 68, H: 29, R: 17, GW: 9.6, GH: 6.9, GD: 7.2 }, { W: 72, L: 112, H: 38, R: 25, GW: 12.6, GH: 8.2, GD: 8.6 }, { W: 86, L: 134, H: 42, R: 29, GW: 14, GH: 9, GD: 9.2 }, { W: 104, L: 164, H: 46, R: 34, GW: 15.6, GH: 9.8, GD: 9.8 }];
export const ARENA = { ...FIELDS[0], id: 0 };
export const BALL_R = 1.6;
export const CAR = { hx: 1.0, hy: 0.5, hz: 2.2, rest: 0.6, clear: 0.1 };
export const TICK = 1 / 60;
export const PHASE = { IDLE: 0, COUNTDOWN: 1, PLAY: 2, GOAL: 3, END: 4, FOUL: 5 };
export const GOAL_TIME = 3.4, REPLAY_TIME = 4.6;
// Launch kontrol: geri sayımda qaz basılanda dövr qalxır. Start anında dövr yaşıl zonadadırsa, maşın güclü qopur
export const LC = { lo: .56, hi: .88, best0: .66, best1: .82, time: 1.5 };
export const FAST = 48; // bu sürətdən yuxarı zərbə rəqibi partladır
// Təkərlər: 0 ön sol, 1 ön sağ, 2 arxa sol, 3 arxa sağ. Hər birinin öz istiliyi və havası var
export const HOT = { warn: 130, burst: 140, cold: 2.2, fix: 3 };
// Əyləc diskləri (dərəcə): fade-dən yuxarı zəif tutur, smoke-da tüstüləyir. Mühərrikin suyu: hot-dan yuxarı güc azalır
export const DISC = { glow: 380, fade: 520, smoke: 620, max: 900 }, ENGT = { norm: 88, hot: 118, max: 140 }, REPAIR = 10;
export const fadeOf = B => { const q = B[0] * .33 + B[1] * .33 + B[2] * .17 + B[3] * .17; return 1 - Math.max(0, Math.min(.45, (q - DISC.fade) / 640)); };
// Manometrin göstərdiyi təzyiq: qaz qızanda genişlənir (20 dərəcədə ölçülən a bar)
export const airOf = (a, t) => (a <= 0 ? 0 : Math.max(0, (a + 1) * (t + 273) / 293 - 1));

const SUB = 2, GRAV = 20, BALL_GRAV = 13, MAX_BALL = 62, FLIP_TIME = 0.62;
// Mühərrik: dartı aşağı sürətdə təkərlərin tutuşu ilə, yuxarıda güclə (P / v) məhdudlaşır; hava müqaviməti v² ilə artır
// GRIP: təkərin çəkə bildiyi ən böyük dartı; POWER: mühərrikin gücü; hava müqaviməti v² ilə artır
const TRAC = 10.6, POWER = 236, DRAG = 0.00128, NOS = 15, NOS_USE = 20;
// Ötürücülərin son sürətləri (m/s)
export const GEARS = [13, 21.5, 31, 41, 51.5, 63];
// Qutunun növləri: 0 avtomat, 1 robot, 2 mexanika, 3 ikili mufta, 4 sekvental. auto və man: keçidin vaxtı (özü və ya sürücü keçirəndə), cut: o anda dartının qalan payı, kick: təkanın gücü
export const BOX = [{ auto: .28, man: .22, cut: .58, kick: .3 }, { auto: .42, man: .34, cut: .04, kick: 1 }, { auto: .26, man: .15, cut: .06, kick: .8 }, { auto: .07, man: .055, cut: .88, kick: .22 }, { auto: .09, man: .065, cut: .12, kick: 1.25 }];
// n ötürücülü qutu: az ötürücülüdə hər biri uzundur, çox ötürücülüdə dövr az düşür
const RATIO = new Map([[6, GEARS]]), FIRST = { 4: 17, 5: 14.6, 6: 13, 7: 11.8, 8: 10.8, 9: 10 };
export function gearsOf(n) { if (!RATIO.has(n)) { const a = FIRST[n]; RATIO.set(n, Array.from({ length: n }, (_, i) => a + (63 - a) * (i / (n - 1)) ** 1.05)); } return RATIO.get(n); }
// Az ötürücülü mühərrikin dartısı bir az çoxdur: qutular fərqli hiss olunur, amma heç biri şanssız deyil
export function pullOf(n) { const f = G => { let s = 0; for (let v = 14; v <= 60; v += .5) { const g = G.find(x => x >= v) || G[G.length - 1]; s += v / g * torque(v / g); } return s; }; return 1 + (f(GEARS) / f(gearsOf(n)) - 1) * .75; }
// Mühərrikin dövrü (0–1): sürətdən və ötürücüdən, təkər boşa fırlananda isə fırlanmadan çıxır. Göstərici və səs bunu işlədir
export function revOf(c, sp) { if (c.hp <= 0) return 0; const r = sp / ((c.stat?.gears || GEARS)[c.gear] * (c.stat ? c.stat.top : 1)), w = c.ground ? c.wsp || 0 : 0; return Math.max(.14 + Math.abs(c.in.th) * .06, Math.min(1.04, w > .3 && sp < 20 ? Math.max(r, .32 + w * .64) : r)); }
// Mühərrikin dartı əyrisi: aşağı dövrdə zəif, yuxarıda güclü, həddi keçəndə kəsilir. r: dövr / ən böyük dövr
const torque = r => (r < 1 ? .52 + 1.12 * r - .64 * r * r : Math.max(0, 1 - (r - 1) * 26));
// Öz mühərriki olan maşının dartı əyrisi stenddən gəlir (11 nöqtə)
const pullAt = (T, r) => { if (!T || r >= 1) return torque(r) * (T ? T[10] : 1); const x = r * 10, i = Math.floor(x); return T[i] + (T[i + 1] - T[i]) * (x - i); };
// Örtüklər. mu: tutuş, bite: təkər nə qədər tez tutur, roll: yuvarlanma müqaviməti, sink: batma (sürətlə artır), kind: 0 quru, 2 yumşaq, 3 qar, 4 buz
export const SURF = {
  asphalt: { mu: 1.03, bite: 14, roll: 0, sink: 0, kind: 0 }, concrete: { mu: 1, bite: 13, roll: 0, sink: 0, kind: 0 }, court: { mu: 1.03, bite: 14, roll: 0, sink: 0, kind: 0 }, neon: { mu: 1.02, bite: 14, roll: 0, sink: 0, kind: 0 }, lava: { mu: 1, bite: 13, roll: 0, sink: 0, kind: 0 }, salt: { mu: .94, bite: 10, roll: .2, sink: 0, kind: 0 },
  grass: { mu: .98, bite: 12, roll: .2, sink: 0, kind: 2 }, candy: { mu: .93, bite: 10, roll: .3, sink: 0, kind: 2 }, dirt: { mu: .84, bite: 7.5, roll: .5, sink: .02, kind: 2 }, gravel: { mu: .8, bite: 6.5, roll: .7, sink: .03, kind: 2 }, dust: { mu: .82, bite: 7, roll: .4, sink: .02, kind: 2 }, sand: { mu: .8, bite: 6.5, roll: 1.1, sink: .05, kind: 2 }, dune: { mu: .72, bite: 5.5, roll: 2, sink: .16, kind: 2 }, field: { mu: .78, bite: 7, roll: 1.2, sink: .1, kind: 2 },
  snow: { mu: .8, bite: 5.5, roll: .5, sink: .02, kind: 3 }, deep: { mu: .7, bite: 4.5, roll: 2, sink: .14, kind: 3 }, ice: { mu: .62, bite: 3, roll: 0, sink: 0, kind: 4 },
};
// Təkərlər: [quru, yaş, yumşaq, qar, buz] üçün tutuş əmsalı
export const TYRES = [[1, 1, 1, .72, .62], [.93, 1.02, .98, 1.16, 1.3], [.94, .98, 1.14, .98, .85], [1.08, .7, .84, .55, .5], [.95, 1.14, 1, .84, .7], [.86, .94, 1.02, 1.24, 1.75], [1, 1.12, 1.1, 1.34, 1.7]];
// bütün sezon təkəri bahalıdır: nə botlara, nə də məsləhətə düşür
export const bestTyre = kind => TYRES.slice(0, 6).reduce((b, t, i) => (t[kind] > TYRES[b][kind] ? i : b), 0);
// Meydanın və ya xəritənin təkər növü: 0 quru, 1 yaş, 2 yumşaq, 3 qar, 4 buz
export const kindOfPlace = (surf, wet, snow) => { const k = (SURF[surf] || SURF.asphalt).kind; return k === 4 ? 4 : snow || k === 3 ? 3 : wet ? 1 : k; };
export const FOUL_TIME = 7.6;

export const PADS = []; const PAD0 = [];
for (const [x, z] of [[36, 0], [-36, 0], [33, 50], [-33, 50], [33, -50], [-33, -50]]) PAD0.push([x, z, 1]);
for (const [x, z] of [[18, 0], [-18, 0]]) PAD0.push([x, z, 0]);
for (const [x, z] of [[0, 15], [16, 26], [-16, 26], [0, 34], [37, 25], [-37, 25], [11, 45], [-11, 45], [0, 58], [20, 58], [-20, 58], [26, 13], [-26, 13]]) PAD0.push([x, z, 0], [x, -z, 0]);
for (const p of PAD0) PADS.push([...p]);
// Meydanı dəyişir: ölçülər və yastıqlar yerindəcə yenilənir, hamı eyni obyekti görür
export function setArena(id, land = null) {
  if (land) { if (ARENA.id === land.key) return; Object.assign(ARENA, { W: land.W, L: land.L, R: land.R, H: 70, GW: 0, GH: 0, GD: 0, land, id: land.key }); land.pads.forEach(([x, z], i) => { PADS[i][0] = x; PADS[i][1] = z; }); return; }
  if (ARENA.id === id || !FIELDS[id]) return; Object.assign(ARENA, FIELDS[id], { id, land: null });
  PAD0.forEach(([x, z], i) => { PADS[i][0] = x * ARENA.W / 44; PADS[i][1] = z * ARENA.L / 66; });
}

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), WARP = [1, .95, 1, .94];
export const makeInput = () => ({ th: 0, st: 0, roll: 0, jump: 0, boost: 0, drift: 0, reset: 0, up: 0, dn: 0, man: 0, bk: 0 }); // bk: qaz və əyləc birlikdə basılıb
// drive: 0 arxa ötürücü (RWD), 1 ön ötürücü (FWD), 2 dörd çəkər (AWD)
const STAT = { top: 1, acc: 1, grip: 1, mass: 1, tank: 1, nos: 1, brake: 1, shift: 1, turn: 1, regen: 1, aero: 1, drive: 0, tyre: 0, bar: .8, armor: 1, gears: GEARS, box: 0, pull: 1, ride: 0, stiff: 0, tail: 0, roll: 0, cool: 1, tq: null, over: 0, air: HOT.cold, al: 0 };
// start: yerindən qopma, used: qaz basanda yan tutuşun itkisi, turn: dönmə həvəsi, drift: əl əyləci ilə bucaq, push: sürətdə qazla burnun çölə qaçması
const DRIVE = [{ start: .96, used: .34, turn: 1.04, drift: 1.12, push: 0, lim: 1 }, { start: .92, used: .12, turn: 1.02, drift: .88, push: .16, lim: .98 }, { start: 1.08, used: .16, turn: .97, drift: .94, push: .05, lim: 1.05 }];

function makeCar(stat) {
  return {
    p: [0, 0, 0], v: [0, 0, 0], q: [0, 0, 0, 1], w: [0, 0, 0],
    boost: 33, jumpT: 0, flipT: 0, airT: 0, spool: 0, slip: 0, gear: 0, shiftT: 0, dead: 0, dry: 0, lc: 0, wsp: 0, T: [62, 62, 62, 62], A: [HOT.cold, HOT.cold, HOT.cold, HOT.cold], fl: 0, off: 0, fix: 0, psi: 0, hp: 100, B: [40, 40, 40, 40], E: ENGT.norm, rst: 0,
    get hot() { return Math.max(...this.T); }, set hot(v) { this.T.fill(v); }, df: 0, dr: 0, dl: 0, dR: 0, cards: 0, calm: 9, pu: 0, pd: 0, kind: 0,
    ground: 1, canFlip: 0, prevJump: 0, buf: 0, boosting: 0, in: makeInput(), stat: { ...STAT, ...stat },
  };
}

// Kvaternionun matris sütunları (sol x, yuxarı y, irəli z)
const M = new Float64Array(9);
function mat(q) {
  const x = q[0], y = q[1], z = q[2], w = q[3];
  M[0] = 1 - 2 * (y * y + z * z); M[1] = 2 * (x * y + w * z); M[2] = 2 * (x * z - w * y);
  M[3] = 2 * (x * y - w * z); M[4] = 1 - 2 * (x * x + z * z); M[5] = 2 * (y * z + w * x);
  M[6] = 2 * (x * z + w * y); M[7] = 2 * (y * z - w * x); M[8] = 1 - 2 * (x * x + y * y);
}
function normQ(q) { const l = 1 / Math.hypot(q[0], q[1], q[2], q[3]); q[0] *= l; q[1] *= l; q[2] *= l; q[3] *= l; }
function spin(q, wx, wy, wz, dt) {
  const x = q[0], y = q[1], z = q[2], w = q[3], h = dt / 2;
  q[0] += h * (wx * w + wy * z - wz * y); q[1] += h * (wy * w + wz * x - wx * z);
  q[2] += h * (wz * w + wx * y - wy * x); q[3] -= h * (wx * x + wy * y + wz * z);
  normQ(q);
}
function upright(q, k) {
  mat(q);
  // Baş-ayaq halında irəli vektorun üfüqi proyeksiyası yenə istiqaməti verir
  const yaw = Math.atan2(M[6], M[8]);
  let ty = Math.sin(yaw / 2), tw = Math.cos(yaw / 2);
  if (q[1] * ty + q[3] * tw < 0) { ty = -ty; tw = -tw; }
  q[0] -= q[0] * k; q[1] += (ty - q[1]) * k; q[2] -= q[2] * k; q[3] += (tw - q[3]) * k;
  if (Math.hypot(q[0], q[1], q[2], q[3]) < 1e-3) { q[0] = 0; q[1] = ty; q[2] = 0; q[3] = tw; }
  normQ(q);
}
const inMouth = (x, y) => Math.abs(x) < ARENA.GW && y < ARENA.GH;

// Yumru künclü düzbucaqlı: məsafə (mənfi = içəridə) və xaricə baxan normal
const wall = { d: 0, x: 0, z: 0 };
export function wallDist(x, z) {
  const { W, L, R } = ARENA, ax = Math.abs(x), az = Math.abs(z), qx = ax - (W - R), qz = az - (L - R);
  if (qx > 0 && qz > 0) {
    const l = Math.hypot(qx, qz) || 1e-6;
    wall.d = l - R; wall.x = Math.sign(x) * qx / l; wall.z = Math.sign(z) * qz / l;
  } else if (ax - W > az - L) { wall.d = ax - W; wall.x = Math.sign(x); wall.z = 0; }
  else { wall.d = az - L; wall.x = 0; wall.z = Math.sign(z); }
  return wall;
}

const SPOT = [[0, 42], [-15, 48], [15, 48], [-29, 40], [29, 40]]; // başlanğıc yerləri (komandadaxili)

export class World {
  // opt: n (maşın sayı), time, cap, replay, demo, grav, ballGrav, ballR, ballMass, ballE, ballDrag, ballRoll, nitro, grip, wet, stats
  constructor(auth = true, opt = {}) {
    this.auth = auth;
    this.opt = { n: 2, field: 0, time: 300, cap: 0, replay: 0, demo: 1, grav: 1, ballGrav: 1, ballR: BALL_R, ballMass: 1, ballE: 0.66, ballDrag: 1, ballRoll: 1, nitro: 0, fast: FAST, grip: 1, wet: 0, snow: 0, surf: 'grass', dmg: 1, ref: 0, stats: [], ...opt };
    if (this.opt.game || this.opt.noball) this.opt.ref = 0; /* hakim yalnız futbol matçındadır */ setArena(this.opt.field, this.opt.land); this.R = this.opt.ballR; this.n = this.opt.n;
    this.cars = Array.from({ length: this.n }, (_, i) => makeCar(this.opt.stats[i]));
    this.ball = { p: [0, this.R, 0], v: [0, 0, 0], w: [0, 0, 0] };
    this.pads = new Float32Array(PADS.length);
    this.score = [0, 0]; this.time = this.opt.time;
    this.golden = 0; this.scorer = 0; this.tick = 0; this.lastTouch = -1; this.phaseT = 0;
    this.events = []; this.silent = false;
    this.touches = []; this.movers = []; this.foul = null; this.refAt = 0; if (ARENA.land) for (const o of ARENA.land.obs) if (o.light) o.gone = 0; this.resetStats();
    this.kickoff(); this.phase = PHASE.IDLE;
  }

  emit(type, x, y, z, power, who) { if (!this.silent) this.events.push({ type, x, y, z, power, who }); }
  resetStats() { this.stats = this.cars.map(() => ({ goals: 0, assists: 0, saves: 0, shots: 0, touches: 0, demos: 0, points: 0 })); }
  award(i, key, pts) { // yalnız hesablayan tərəfdə
    if (!this.auth || i < 0) return;
    this.stats[i][key]++; this.stats[i].points += pts;
    if (pts) this.events.push({ type: 'stat', key, who: i, x: 0, y: 0, z: 0, power: pts });
  }

  kickoff() {
    for (let i = 0; i < this.n; i++) this.placeCar(i, 33);
    const b = this.ball;
    b.p = [0, this.R, 0]; b.v = [0, 0, 0]; b.w = [0, 0, 0];
    this.pads.fill(0); this.touches.length = 0; this.foul = null; this.refAt = this.tick + 300;
    this.phase = PHASE.COUNTDOWN; this.phaseT = 3; this.lastTouch = -1;
  }

  placeCar(i, boost, home) {
    const c = this.cars[i], o = i & 1, s = o ? 1 : -1, [x, z] = SPOT[(i >> 1) % 5], kx = ARENA.W / 44, kz = ARENA.L / 66;
    let yaw; if (ARENA.land) { const l = ARENA.land, a = l.at(home ? l.locate(c.p[0], c.p[2]) : -6 - (i >> 1) * 7, home ? 0 : o ? 3 : -3); c.p = [a[0], CAR.rest, a[1]]; yaw = a[2]; } // açıq xəritədə ən yaxın yola qayıdır
    else { c.p = [x * s * kx, CAR.rest, s * (home ? ARENA.L - 8 : z * kz)]; yaw = Math.atan2(-c.p[0], -c.p[2]); } // yan maşınlar mərkəzə baxır
    c.v = [0, 0, 0]; c.w = [0, 0, 0]; c.q = [0, Math.sin(yaw / 2), 0, Math.cos(yaw / 2)]; c.wsp = c.psi = 0; const fix = home && c.dead <= 0 && c.wreck ? 100 : 40, keep = home ? .4 : .55; const broken = c.hp <= 0 && !c.wreck; /* tam dağılmış maşın yerinə qayıtmaqla düzəlmir: təmir lazımdır */ c.wreck = 0; this.newTyres(c, Math.min(62, c.hot)); this.cool(c); if (!broken) { c.hp = Math.min(100, c.hp + fix); for (const z of ZONES) c[z] = c.hp >= 100 ? 0 : c[z] * keep; }
    c.boost = this.opt.nitro === 1 ? 100 : this.opt.nitro === 2 ? 0 : boost;
    c.jumpT = c.flipT = c.airT = c.spool = c.slip = c.gear = c.shiftT = c.dead = c.buf = c.dry = c.lc = 0; c.ground = 1; c.canFlip = 0; c.boosting = 0;
  }

  startMatch() {
    this.score[0] = this.score[1] = 0; this.time = this.opt.time; this.golden = 0; this.resetStats(); for (const c of this.cars) { c.hp = 100; c.df = c.dr = c.dl = c.dR = 0; c.cards = 0; this.newTyres(c); this.cool(c); } this.kickoff();
  }

  newTyres(c, t = 62) { c.T.fill(t); c.A.fill(c.stat.air || HOT.cold); c.fl = 0; c.off = 0; c.fix = 0; c.ov = 0; }
  // Təkər oxundan qopur: maşın o küncün üstünə çökür və həmin tərəfə dartılır
  wheelOff(c, i, w) { if (c.off >> w & 1 || (c.off && (c.off & c.off - 1))) return; c.off |= 1 << w; c.fl = (c.fl | 1 << w) & ~(16 << w); c.A[w] = 0; const x = w & 1 ? -.9 : .9, z = w < 2 ? 1.35 : -1.35; this.emit('wheel', c.p[0] + M[0] * x + M[6] * z, .5, c.p[2] + M[2] * x + M[8] * z, w, i); }
  cool(c) { c.B.fill(40); c.E = ENGT.norm; }
  // Tam təmir: maşın olduğu yerdə düzəlir
  repair(c, i) { c.hp = 100; c.wear = 0; c.df = c.dr = c.dl = c.dR = 0; c.rst = 1; this.newTyres(c); this.cool(c); this.emit('repair', c.p[0], c.p[1], c.p[2], 1, i); }
  // Əyləc disklərinin istiliyi dayandırılan enerjidən gəlir (ön disklər çox işləyir), mühərrikinki isə yükdən, sürətdən və radiatorun zədəsindən
  heat(c, dt, amb, sp, a, brk, lock, burn, gas, r) {
    const w = brk ? Math.abs(a) * sp : 0, k = amb + 10, q = .035 + sp * .0032; for (let j = 0; j < 4; j++) { const fr = j < 2, b = c.B[j], g = w * (fr ? .3 : .16) + (lock && !fr && sp > 4 ? sp * 2.2 : 0) + (burn ? c.wsp * 34 : 0); c.B[j] = clamp(b + (g * (1 - b / 1300) - (b - k) * q) * dt, -10, DISC.max); }
    const on = c.hp > 0, load = on ? 80 + (c.stat.cool || 1) * Math.max(0, gas) * (burn ? 30 + c.wsp * 14 : Math.min(1, r) * 24 * (1 - Math.min(1, sp / 45) * .55)) + Math.max(0, c.df - .3) * 34 + amb * .22 : amb; c.E += (load - c.E) * (load > c.E ? .075 : on ? .12 : .02) * dt;
  }
  // inputs[i] boşdursa, maşının son girişi davam edir
  step(inputs) {
    this.tick++;
    const cs = this.cars, n = this.n;
    for (let i = 0; i < n; i++) if (inputs[i]) Object.assign(cs[i].in, inputs[i]);
    let scale = 1;
    if (this.phase === PHASE.COUNTDOWN) {
      this.phaseT -= TICK;
      for (const c of cs) c.lc = clamp(c.lc + (c.in.th > .3 || c.in.boost ? (1.25 - c.lc) / 1.15 : -.9) * TICK, 0, 1);
      if (this.phaseT <= 0) { this.phase = PHASE.PLAY; this.phaseT = 0; cs.forEach((c, i) => this.launch(c, i)); }
    } else if (this.phase === PHASE.PLAY) {
      if (this.opt.game) { /* vaxtı mini oyun özü sayır */ } else if (!this.golden) {
        this.time = Math.max(0, this.time - TICK);
        if (this.time <= 0 && this.auth) { if (this.score[0] === this.score[1]) this.golden = 1; else this.end(); }
      }
    } else if (this.phase === PHASE.GOAL) {
      this.phaseT -= TICK;
      const cel = this.phaseT - (this.opt.replay ? REPLAY_TIME : 0);
      if (cel > GOAL_TIME - 1.3) scale = 0.28; // ağır çəkiliş
      if (this.phaseT <= 0 && this.auth) {
        if (this.golden || this.time <= 0 || (this.opt.cap && Math.max(this.score[0], this.score[1]) >= this.opt.cap)) this.end(); else this.kickoff();
      }
    }
    else if (this.phase === PHASE.FOUL) { this.phaseT -= TICK; if (this.phaseT <= 0 && this.auth) this.setPiece(); }
    const dt = TICK / SUB * scale;
    for (let s = 0; s < SUB; s++) {
      for (let i = 0; i < n; i++) this.stepCar(cs[i], i, dt);
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) this.carCar(cs[i], cs[j], i, j);
      const B = !this.opt.noball; if (B) this.stepBall(dt);
      for (let i = 0; i < n; i++) { this.carArena(cs[i], i); if (ARENA.land) this.carLand(cs[i], i); }
      if (B) for (let k = 0; k < 2; k++) { for (let i = 0; i < n; i++) this.carBall(cs[i], i); this.ballArena(k === 0); }
      if (B) for (let i = 0; i < n; i++) this.unpin(cs[i]);
    }
    this.stepPads();
    if (this.phase === PHASE.PLAY && this.auth && !this.opt.game && Math.abs(this.ball.p[2]) > ARENA.L + this.R) this.goal();
  }
  // Start anı: lc müsbətdirsə güclü qopma, mənfidirsə təkərlərin boşuna fırlanması (saniyə ilə)
  launch(c, i) {
    const r = c.lc; c.lc = 0; if (r < .12) return; const good = r >= LC.lo && r <= LC.hi, best = r >= LC.best0 && r <= LC.best1;
    c.lc = best ? LC.time : good ? LC.time * .62 : r > LC.hi ? -.5 : 0; if (best && !this.opt.nitro) c.boost = Math.min(100, c.boost + 12);
    this.emit('launch', c.p[0], c.p[1], c.p[2], best ? 2 : good ? 1 : r > LC.hi ? -1 : 0, i);
  }
  // Zərbə maşını əzir: n maşından maneəyə doğru istiqamətdir. Dörd zona ayrıca əzilir, can yavaş azalır
  hurt(c, i, nx, nz, vn, k = 1) {
    if (!this.opt.dmg || vn < 7 || c.dead > 0 || (this.phase !== PHASE.PLAY && this.phase !== PHASE.GOAL)) return; mat(c.q);
    const e = vn - 6, d = Math.min(42, e * .4 + e * e * .0115) * k * c.stat.armor * this.opt.dmg, f = nx * M[6] + nz * M[8], l = nx * M[0] + nz * M[2], z = Math.abs(f) > Math.abs(l) * .8 ? (f > 0 ? 'df' : 'dr') : l > 0 ? 'dl' : 'dR', was = c[z], h = c.hp;
    c.hp = Math.max(0, c.hp - d); c[z] = Math.min(1, was + d * .03); const w = z === 'df' ? (l > 0 ? 0 : 1) : z === 'dr' ? (l > 0 ? 2 : 3) : (z === 'dl' ? 0 : 1) + (f > 0 ? 0 : 2); if ((h > 0 && c.hp <= 0) || (vn > 27 && was >= .85 && c.hp < 60)) this.wheelOff(c, i, w); else if (vn > 24 && was >= .6) { if (!(c.fl >> w & 17)) { c.fl |= 16 << w; this.emit('leak', c.p[0], c.p[1], c.p[2], w, i); } } /* güclü zərbə təkəri deşir: hava yavaş-yavaş çıxır */ c.calm = 0; this.emit('dent', c.p[0] + nx * 1.6, c.p[1] + .2, c.p[2] + nz * 1.6, d, i);
    if ((was < .5 && c[z] >= .5) || (was < .85 && c[z] >= .85)) this.emit('part', c.p[0] + nx * 1.8, c.p[1] + .3, c.p[2] + nz * 1.8, z === 'df' ? 1 : z === 'dr' ? 2 : 3, i); // bufer, fara, spoyler və ya şüşə
    if (h > 0 && c.hp <= 0) this.emit('broke', c.p[0], c.p[1], c.p[2], 1, i);
  }
  // Təkərlərin istiliyi və havası. s: sürət, sl: yana sürüşmə, st: sükan, sp: boşa fırlanma, use: qazın payı, brk: əyləc
  tyres(c, i, dt, S, kind, amb, sp, st, used, brk, lock) {
    const o = this.opt, m = (kind === 4 ? .35 : kind === 3 ? .45 : kind === 2 ? .75 : kind === 1 ? .6 : 1) * (o.heat ?? 1), sl = Math.min(16, Math.abs(c.slip)) * .5, ld = clamp(-c.slip * .12 + st * sp * .012, -1, 1), cool = .05 + sp * .0014; // ld: yük hansı tərəfdədir (sola dönəndə sağdadır)
    for (let k = 0; k < 4; k++) {
      const fr = k < 2, side = 1 + (k & 1 ? .28 : -.28) * ld, drv = S.drive === 2 || fr === (S.drive === 1); let g = sp * .1 + sl * side * (lock ? (fr ? .75 : 1.3) : 1) + (fr ? Math.abs(st) * sp * .07 * side : 0) + (brk ? sp * (fr ? .13 : .06) : 0) + (lock && !fr && sp > 5 ? 3 : 0); if (drv) g += c.wsp * c.wsp * (S.drive === 2 ? 12 : 13.5) + used * sp * .05; g *= WARP[k]; if (c.T[k] > HOT.warn - 2) g *= .72; if (drv && c.fl & 15 & ~(1 << k)) g *= .55; // təkərlər bir az fərqli qızır, ona görə əvvəlcə biri partlayır; ondan sonra dartı ona gedir
      c.T[k] = clamp(c.T[k] + (g * m - (c.T[k] - amb) * cool) * dt, -10, 200); if (c.fl >> k & 1) continue;
      c.A[k] -= (sp * 7e-6 + sl * 8e-5 + (drv ? c.wsp * 4e-4 : 0)) * dt; if (c.fl >> k & 16) { c.A[k] -= .09 * dt; if (c.A[k] < .9) { c.A[k] = .9; c.fl &= ~(16 << k); } }
      if (c.T[k] >= HOT.burst && this.phase === PHASE.PLAY && !o.noburst) { c.fl = (c.fl | 1 << k) & ~(16 << k); c.A[k] = 0; const x = k & 1 ? -.85 : .85, z = fr ? 1.35 : -1.35; this.emit('burst', c.p[0] + M[0] * x + M[6] * z, .4, c.p[2] + M[2] * x + M[8] * z, k, i); }
    }
    const ai = this.bots?.[i]; if (c.fl & 15 && c.hp > 0 && (ai || (sp < 1.2 && Math.abs(c.in.th) < .1))) { c.fix += ai ? dt * .4 : dt; if (c.fix >= (c.off ? 5 : HOT.fix)) { this.newTyres(c, 45); this.emit('tyrefix', c.p[0], c.p[1], c.p[2], 1, i); } } else c.fix = 0; // dayanıb gözləyəndə ehtiyat təkər taxılır
  }
  knock(c, i, o) {
    o.gone = this.tick + 1500; const s = Math.hypot(c.v[0], c.v[2]), k = 1 - Math.min(.16, o.light * (1 + 6 / s)); this.emit('knock', o.x, .8, o.z, s, i); if (!this.silent) { const e = this.events[this.events.length - 1]; e.o = o; e.vx = c.v[0]; e.vz = c.v[2]; } c.v[0] *= k; c.v[2] *= k;
  }
  // Yolda gedən maşınlar (yalnız tək oyunda): m: { x, z, vx, vz, r, mass }
  carMover(c, i, m) {
    const hl = m.hl || 2.3, hw = m.hw || 1, dx = c.p[0] - m.x, dz = c.p[2] - m.z; if (dx * dx + dz * dz > (hl + 3.3) ** 2 || c.p[1] > (m.h || 2)) return; mat(c.q); const n = Math.max(2, Math.ceil(hl / 1.25)), e = hl - hw * 1.15, rr = 1.04 + hw; let top = 0, tx = 0, tz = 0;
    for (const s of [1.15, -1.15]) for (let a = 0; a < n; a++) {
      const q = e * (1 - 2 * a / (n - 1)), x = c.p[0] + M[6] * s - m.x - m.fx * q, z = c.p[2] + M[8] * s - m.z - m.fz * q, l = Math.hypot(x, z) || 1e-4, d = rr - l; if (d <= 0) continue; const nx = x / l, nz = z / l, ka = m.mass / (m.mass + c.stat.mass), kb = 1 - ka;
      c.p[0] += nx * d * ka; c.p[2] += nz * d * ka; m.x -= nx * d * kb; m.z -= nz * d * kb; const vn = (m.vx - c.v[0]) * nx + (m.vz - c.v[2]) * nz; if (vn <= 0) continue; const J = vn * 1.3;
      c.v[0] += nx * J * ka; c.v[2] += nz * J * ka; m.vx -= nx * J * kb; m.vz -= nz * J * kb; m.hit = Math.max(m.hit || 0, vn * kb > 4 ? 2.5 : .7); m.spin = (m.spin || 0) + (m.fz * nx - m.fx * nz) * q * J * .08 / Math.max(1, m.mass * hl * .3); if (vn > top) { top = vn; tx = c.p[0] + M[6] * s - nx * 1.04; tz = c.p[2] + M[8] * s - nz * 1.04; } if (vn > 3) this.emit('crash', c.p[0] - nx, .6, c.p[2] - nz, vn, -1); this.hurt(c, i, -nx, -nz, vn, .85);
    }
    if (top > 1.5) m.bump?.(tx, tz, top, i);
  }
  // Hakim: topdan uzaqda arxadan və ya yandan sərt zərbə qayda pozuntusudur
  judge(by, on, vn) {
    if (!this.opt.ref || !this.auth || this.phase !== PHASE.PLAY || (by & 1) === (on & 1) || this.tick < this.refAt) return;
    const a = this.cars[by], b = this.cars[on], p = this.ball.p; if (Math.min(Math.hypot(a.p[0] - p[0], a.p[2] - p[2]), Math.hypot(b.p[0] - p[0], b.p[2] - p[2])) < 11) return;
    const red = vn > 30 || a.cards >= 1, own = by & 1 ? 1 : -1, kz = ARENA.L / 66, pen = Math.sign(b.p[2]) === own && ARENA.L - Math.abs(b.p[2]) < 16 * kz && Math.abs(b.p[0]) < 19 * kz ? 1 : 0;
    a.cards = red ? 2 : 1; this.foul = { by, on, kind: red ? 2 : 1, pen, x: b.p[0], z: b.p[2] }; this.phase = PHASE.FOUL; this.phaseT = FOUL_TIME; this.emit('foul', b.p[0], .5, b.p[2], red ? 2 : 1, by);
  }
  // Cərimə zərbəsi və ya penalti: top yerinə qoyulur, vuran topun arxasında, qalanlar uzaqda durur
  setPiece() {
    const F = this.foul; if (!F) { this.phase = PHASE.PLAY; return; } const { W, L } = ARENA, dir = F.on & 1 ? -1 : 1, b = this.ball, x = F.pen ? 0 : clamp(F.x, -W + 12, W - 12), z = F.pen ? dir * (L - 26) : clamp(F.z, -L + 20, L - 20);
    b.p = [x, this.R, z]; b.v = [0, 0, 0]; b.w = [0, 0, 0]; const tx = -x, tz = dir * L - z, l = Math.hypot(tx, tz) || 1, ux = tx / l, uz = tz / l;
    this.cars.forEach((c, i) => {
      if (c.dead > 0) return; const team = i & 1, mine = team === (F.on & 1); let px = c.p[0], pz = c.p[2], y;
      if (i === F.on) { px = x - ux * 17; pz = z - uz * 17; y = Math.atan2(ux, uz); }
      else { if (F.pen && !mine && i >> 1 === F.by >> 1) { px = 0; pz = dir * (L - 3); } else { const dx = px - x, dz = pz - z, q = Math.hypot(dx, dz) || 1; if (q < 22 || F.pen) { const k = 24 + (i >> 1) * 3, s = F.pen ? -dir : Math.abs(dz) > 1 ? dz / q : 1; px = clamp(x + (F.pen ? ((i >> 1) - 2) * 7 : dx / q * k), -W + 6, W - 6); pz = clamp(F.pen ? z + s * 24 : z + s * k, -L + 6, L - 6); } } y = Math.atan2(x - px, z - pz); }
      c.p = [px, CAR.rest, pz]; c.v = [0, 0, 0]; c.w = [0, 0, 0]; c.q = [0, Math.sin(y / 2), 0, Math.cos(y / 2)]; c.ground = 1; c.flipT = c.airT = c.slip = c.wsp = 0; c.boost = Math.max(c.boost, 40);
      if (i === F.by && F.kind === 2) { c.dead = 14; c.cards = 0; } // qırmızı kart: 14 saniyə meydandan kənarda
    });
    this.touches.length = 0; this.phase = PHASE.COUNTDOWN; this.phaseT = 2; this.refAt = this.tick + 1500;
  }
  end() {
    this.phase = PHASE.END; this.phaseT = 0;
  }

  goal() {
    const b = this.ball, who = b.p[2] > 0 ? 0 : 1, T = this.touches;
    this.score[who]++; this.scorer = who; this.goalSpeed = Math.hypot(b.v[0], b.v[1], b.v[2]);
    // Qolu hücum edən komandanın son toxunan oyunçusu vurub
    let g = -1, a = -1;
    for (let k = T.length - 1; k >= 0; k--) if ((T[k].i & 1) === who) { if (g < 0) g = T[k].i; else if (T[k].i !== g && this.tick - T[k].t < 360) { a = T[k].i; break; } }
    this.goalBy = g; this.assistBy = a;
    this.award(g, 'goals', 100); this.award(a, 'assists', 50);
    this.phase = PHASE.GOAL; this.phaseT = GOAL_TIME + (this.opt.replay ? REPLAY_TIME : 0);
    // Top qapının içində qalır: tor onu tutur, heç nə partlamır
    b.v[0] *= .8; b.v[1] *= .8; b.v[2] = Math.sign(b.v[2]) * Math.max(12, Math.abs(b.v[2]) * .85);
  }

  stepCar(c, i, dt) {
    if (c.dead > 0) { c.dead -= dt; if (c.dead <= 0) this.placeCar(i, 33, true); return; }
    const o = this.opt, S = c.stat, GR = S.gears || GEARS, TOP = GR.length - 1, BX = BOX[S.box] || BOX[0], D = DRIVE[S.drive] || DRIVE[0], frozen = this.phase === PHASE.COUNTDOWN || this.phase === PHASE.END || this.phase === PHASE.IDLE || this.phase === PHASE.FOUL;
    const n = c.in, v = c.v, both = n.bk ? 1 : 0, th = frozen ? 0 : both ? (v[0] * v[0] + v[2] * v[2] > 22 ? -1 : 1) : n.th, st = frozen ? 0 : n.st; // qaz və əyləc birlikdə: sürətdə əyləc, yerində probuksovka
    const alive = c.hp > 0, jump = !frozen && n.jump && alive, press = jump && !c.prevJump;
    c.prevJump = jump ? 1 : 0; c.buf = press ? 0.2 : Math.max(0, c.buf - dt); // yerə dəyməzdən bir az əvvəl basılan düymə itmir
    mat(c.q);
    const fx = M[6], fy = M[7], fz = M[8];

    if (!n.reset) c.rst = 0; else if (!alive) { if (this.phase === PHASE.PLAY && Math.hypot(v[0], v[1], v[2]) < 6) this.repair(c, i); } else if (!c.rst && !o.noreset && this.phase === PHASE.PLAY && Math.hypot(v[0], v[1], v[2]) < 4) { this.placeCar(i, 0, true); return; }

    // Nitro: klapan açılanda təzyiq 0.25 saniyəyə yığılır, balon boşaldıqca təzyiq və dartı düşür
    if (!n.boost) c.dry = 0; else if (c.boost <= 0) c.dry = 1; else if (c.dry && c.boost > 22) c.dry = 0; // boşalan balon düymə buraxılana qədər yenidən alışmır
    const valve = !frozen && alive && n.boost && !c.dry && c.boost > (c.spool > 0 ? 0 : 1.5), s3 = Math.hypot(v[0], v[1], v[2]); // boşalmış balon yenidən alışmır
    c.boosting = valve ? 1 : 0;
    c.spool = valve ? Math.min(1, c.spool + dt / 0.25) : Math.max(0, c.spool - dt / 0.12);
    if (valve && o.nitro !== 1) c.boost = Math.max(0, c.boost - NOS_USE / S.tank * (0.55 + 0.45 * c.spool) * dt);
    if (!frozen && !o.nitro && !valve && c.boost < 100) c.boost = Math.min(100, c.boost + (2.6 + s3 * .2 + (c.ground && Math.abs(c.slip) > 4 ? 6 : 0)) * S.regen * dt); // sürdükcə balon özü dolur, drift daha tez doldurur
    if (!frozen && c.lc) c.lc = c.lc > 0 ? Math.max(0, c.lc - dt) : Math.min(0, c.lc + dt);
    const jet = c.spool > 0 ? NOS * S.nos * c.spool * (0.72 + 0.28 * Math.min(1, c.boost / 40)) / Math.sqrt(S.mass) * (1.1 - 0.16 * Math.min(1, s3 / 50)) / (1 + (s3 / 43) ** 4) * (c.ground && s3 < 9 ? 0.75 + 0.25 * s3 / 9 : 1) : 0; // yerindən qalxanda təkərlər boşuna fırlanır

    if (c.ground) {
      const yl = 1 / (Math.hypot(fx, fz) || 1), gx = fx * yl, gz = fz * yl, lx = gz, lz = -gx;
      let vf = v[0] * gx + v[2] * gz, vl = v[0] * lx + v[2] * lz;
      const land = ARENA.land, off = land && !land.onRoad(c.p[0], c.p[2]), SF = SURF[land ? (off ? land.def.off : land.def.surf) || 'asphalt' : o.surf] || SURF.asphalt, kind = c.kind = SF.kind === 4 ? 4 : o.snow || SF.kind === 3 ? 3 : o.wet && !(off && SF.kind === 2) ? 1 : SF.kind, snowy = kind === 3 && SF.kind !== 3, tyre = S.tmix ? (TYRES[S.tmix[0]][kind] + TYRES[S.tmix[1]][kind] + TYRES[S.tmix[2]][kind] + TYRES[S.tmix[3]][kind]) / 4 : (TYRES[S.tyre] || TYRES[0])[kind], flat = (c.fl & 1) + (c.fl >> 1 & 1) + (c.fl >> 2 & 1) + (c.fl >> 3 & 1); let heat = 0;
      for (let k = 0; k < 4; k++) { const q = c.T[k], p = airOf(c.A[k], q); heat += c.fl >> k & 1 ? .5 : (q < 60 ? .95 + q / 1200 : q > 118 ? Math.max(.87, 1 - (q - 118) * .0026) : 1) * (p < 1.9 ? 1 - (1.9 - p) * .12 : p > 3.3 ? 1 - (p - 3.3) * .08 : 1); } heat *= .25;
      const sp = Math.abs(vf), drift = !frozen && n.drift, amb = o.snow || kind >= 3 ? 8 : o.wet ? 18 : 30, load = c.airT < 0 ? 0.55 : 1, soft = kind >= 2 ? 1 - .02 * (S.stiff || 0) + .015 * (S.ride || 0) : 1, tail = S.tail || 0, aqua = kind === 1 && sp > 27 ? 1 - Math.min(.34, (sp - 27) * .013) * (S.tyre === 4 ? .35 : S.tyre === 6 ? .5 : 1) : 1, worn = o.game && this.phase === PHASE.PLAY ? 1 - Math.min(.13, (c.wear = (c.wear || 0) + (Math.abs(vl) > 2.5 ? Math.abs(vl) * dt * .0006 : 0) + sp * dt * .000012)) : 1, grip = S.grip * o.grip * SF.mu * soft * tyre * heat * load * aqua * worn * (1 + 0.00014 * S.aero * sp * sp), bite = Math.min(SF.bite * (snowy ? S.tyre === 6 && !S.tmix ? .95 : .5 : 1), 14) * Math.min(1.25, .55 + .45 * tyre); // sürətdə aşağı basma qüvvəsi
      let a = 0, used = 0, spinT = 0, brk = 0; if (c.airT < 0) c.airT = Math.min(0, c.airT + dt); // ağır enişdən sonra təkərlər bir an tutmur
      const gas = !alive ? (vf > .5 && th < 0 ? th : 0) : valve && th >= 0 ? 1 : th, top = S.top, rawGas = !alive ? 0 : this.phase === PHASE.COUNTDOWN ? (both ? 1 : n.th) : gas, hold = (n.drift || both) && this.phase !== PHASE.END && this.phase !== PHASE.FOUL;
      // Sürətlər qutusu: avtomat özü dəyişir, mexanikada oyunçu
      const up = n.up && !c.pu, dn = n.dn && !c.pd; c.pu = n.up ? 1 : 0; c.pd = n.dn ? 1 : 0; let r = sp / (GR[c.gear] * top);
      if (n.man) {
        if (up && c.gear < TOP && !frozen) { c.gear++; c.shiftT = BX.man / S.shift; this.emit('shift', c.p[0], c.p[1], c.p[2], c.gear, i); }
        else if (c.gear > 0 && !dn && c.shiftT <= 0 && sp < GR[c.gear - 1] * top * .3) { c.gear--; c.shiftT = .06; } // dayananda qutu özü aşağı düşür: maşın sönmür
        else if (dn && c.gear > 0 && !frozen) { if (sp < GR[c.gear - 1] * top * 1.08) { c.gear--; c.shiftT = BX.man * .8 / S.shift; this.emit('shift', c.p[0], c.p[1], c.p[2], -1 - c.gear, i); } else this.emit('grind', c.p[0], c.p[1], c.p[2], 1, i); }
      } else {
        // Avtomat: tam qazda yüksək dövrdə, yüngül qazda tez keçir; tam qaza basanda (kickdown) aşağı düşür ki, maşın dartsın
        if (r > (gas > .85 ? .97 : .74) && c.gear < TOP && c.shiftT <= 0 && gas > 0) { c.gear++; c.shiftT = BX.auto / S.shift; this.emit('shift', c.p[0], c.p[1], c.p[2], c.gear, i); }
        else if (c.gear > 0 && c.shiftT <= 0 && sp < GR[c.gear - 1] * top * (gas > .85 ? .8 : .52)) { c.gear--; c.shiftT = BX.auto * .4 / S.shift; if (sp > 6) this.emit('shift', c.p[0], c.p[1], c.p[2], -1 - c.gear, i); }
      }
      r = sp / (GR[c.gear] * top); if (c.shiftT > 0) c.shiftT -= dt;
      // Turbo təzyiqi qazla və dövrlə yığılır, qaz buraxılanda klapan onu boşaldır
      const bar = rawGas > 0 ? S.bar * Math.min(1, .25 + (c.wsp > .5 ? 1 : r) * 1.1) : 0; c.psi += (bar - c.psi) * Math.min(1, (bar > c.psi ? 3.4 : 9 - 8 * (S.al || 0)) * dt); if (S.over && alive && !frozen && gas > .85 && r > .5 && this.auth) { c.ov = (c.ov || 0) + dt * (S.over - 1.1); if (c.ov > 1.1) { c.ov = 0; c.hp = 0; c.calm = 0; this.emit('blow', c.p[0], c.p[1], c.p[2], 1, i); this.emit('broke', c.p[0], c.p[1], c.p[2], 1, i); } } // həddindən artıq gücləndirilmiş mühərrik tam qazda partlayır
      const burn = hold && rawGas > .2 && sp < 4.5, trac = TRAC * Math.sqrt(S.acc) * grip * (1 + tail * (S.drive === 1 ? -.02 : S.drive ? .005 : .02)) * (sp < 13 ? D.start + (1 - D.start) * sp / 13 : 1) * (c.lc > 0 ? 1.4 : c.lc < 0 ? .55 : 1);
      const press = !burn && gas !== 0 && vf * gas < -0.5 ? Math.abs(gas) : 0; c.bp = (c.bp || 0) + clamp(press - (c.bp || 0), -14 * dt, 6.5 * dt); // əyləcin təzyiqi: pedal basılandan sonra 0.15 saniyəyə yığılır
      if (burn) { // probuksovka: əyləc və ya əl əyləci maşını saxlayır, çəkən təkərlər boşuna fırlanır (dörd çəkərdə hamısı, bir az zəif)
        spinT = S.drive === 1 ? .8 : S.drive === 2 ? .85 : 1; a = -vf * 5; c.lc = this.phase === PHASE.PLAY ? 0 : c.lc;
      }
      else if (gas !== 0 && vf * gas < -0.5) { brk = 1; a = Math.sign(gas) * 37 * S.brake * grip * c.bp * fadeOf(c.B) * (sp < 3 ? .5 + sp / 6 : 1); /* dayanan anda yumşalır: maşın silkələnmir */ used = 0.5 / S.brake; if (S.noabs && th < -.8 && sp > 6 && gas < 0) { a *= .84; used = .95; c.wsp = 0; } } // əyləc; ABS söndürülübsə, tam basanda təkər bağlanır və maşın dönmür
      else if (gas > 0) {
        const weak = (c.hp < 40 ? .66 + c.hp * .0085 : 1) * (c.E > ENGT.hot ? Math.max(.6, 1 - (c.E - ENGT.hot) * .025) : 1), e = gas * POWER * S.acc * pullAt(S.tq, r) / GR[c.gear] * (S.pull || 1) * (.86 + .14 * c.psi / S.bar) * weak * (c.shiftT > 0 ? (valve ? Math.max(.7, BX.cut) : BX.cut) : 1);
        a = Math.min(e, trac * gas); if (e > trac * 1.12 && !valve) { spinT = clamp((e / trac - 1.12) * (S.drive === 2 ? .45 : .75), 0, .8); a *= 1 - .08 * spinT; } // artıq güc təkəri fırladır
        if (c.lc > 0 && sp < 20) spinT = Math.max(spinT, .95 * Math.min(1, c.lc * 1.5)); // güclü start: təkərlər tüstü ilə qopur
        used = D.used * gas * (1 + spinT * .4);
      } else if (gas < 0) { if (sp < 14) a = gas * 11 * S.acc * Math.min(1, grip + .1); }
      else a = -Math.sign(vf) * Math.min(sp / dt, frozen ? 30 : 1.8 + 3 * Math.min(1, r)); // mühərriklə əyləc: aşağı ötürücüdə güclüdür
      const kick = c.wsp; if (S.tc && !burn) spinT *= .25; c.wsp += (spinT - c.wsp) * Math.min(1,
 (spinT > c.wsp ? 7 : 5) * dt); if (kick > .55 && !burn && gas > 0 && sp < 5 && c.lc <= 0 && this.phase === PHASE.PLAY) { c.lc = 1.1; this.emit('launch', c.p[0], c.p[1], c.p[2], 3, i); } // əyləc buraxılan an maşın təkər fırlada-fırlada qopur
      this.tyres(c, i, dt, S, kind, amb, sp, st, used, brk, drift); this.heat(c, dt, amb, sp, a, brk, drift, burn, gas, r); if (!alive) a -= Math.sign(vf) * Math.min(3.5, sp / dt); // sönmüş mühərrik maşını saxlayır
      if (flat && sp > .5) a -= Math.sign(vf) * (flat * (1.5 + sp * .15) + ((c.off & 1) + (c.off >> 1 & 1) + (c.off >> 2 & 1) + (c.off >> 3 & 1)) * (2 + sp * .1)); // disk və çılpaq ox yolu qazır: maşın ağır gedir
      a += (hold && sp < 4.5 ? jet * .15 : jet) - Math.sign(vf) * DRAG * this.draft(c, i, gx, gz, sp) / (top * top) * vf * vf;
      if (sp > .5) a -= Math.sign(vf) * (SF.roll + (sp > 8 ? (sp - 8) * SF.sink * 1.6 : 0) + (snowy ? .4 : 0)) * (1 - .14 * (S.ride || 0)); // qum, dərin qar və şum sürəti yeyir
      if (!drift) a -= Math.sign(vf) * Math.abs(st) * Math.min(sp, 40) * 0.085; // tam sükanda ön təkərlər sürəti azaldır, döngə daralır
      vf += a * dt;
      // Yan sürüşmə: təkərin tutuşu məhduddur, həddi keçəndə maşın sürüşür
      const lim = (drift ? 11 / D.drift : 38 * D.lim * (1 - used * 0.3)) * grip;
      const dv = clamp(vl * (1 - Math.exp(-(drift ? 3 : bite) * dt)), -lim * dt, lim * dt);
      vl -= dv; c.slip = vl;
      let yr = st * 0.2 * S.turn * (1 + .02 * tail) * D.turn * (1 - D.push * Math.max(0, gas) * Math.min(1, sp / 30)) * vf / (1 + sp * 0.03);
      if (burn && this.phase === PHASE.PLAY) yr = st * (S.drive ? .5 : 1.9) * c.wsp; // yerində fırlanma
      else if (drift) yr *= 1.55 * D.drift * (1 + .05 * tail); else { if (c.fl & 3) yr += ((c.fl & 1) - (c.fl >> 1 & 1)) * Math.min(sp, 26) * .015; if (c.off) yr += ((c.off & 1) - (c.off >> 1 & 1) + ((c.off >> 2 & 1) - (c.off >> 3 & 1)) * .6) * Math.min(sp, 22) * .02; if (flat) yr += Math.sin(this.tick * .5 + i) * Math.min(sp, 18) * .004 * flat; if (c.dl + c.dR > .5) yr += (c.dl - c.dR) * Math.min(sp, 30) * .004; /* boş təkər və əyilmiş asqı sükanı öz tərəfinə çəkir */ const m = lim * (kind >= 3 ? 1.25 : 1) * 0.97 / Math.max(sp, 1); yr = clamp(yr, -m, m); } // sürüşkən yolda burun dönür, gövdə isə düz sürüşür
      yr = clamp(yr, -3.9, 3.9);
      c.w[1] += (yr - c.w[1]) * Math.min(1, (kind >= 3 ? 7 : 11) / (1 + Math.max(0, sp - 34) * .03) / S.mass * dt);
      if (alive && c.hp < 40 && c.calm > 5) c.hp = Math.min(40, c.hp + 1.5 * dt); c.calm += dt;
      c.w[0] = c.w[2] = 0;
      v[0] = gx * vf + lx * vl; v[2] = gz * vf + lz * vl;
      spin(c.q, 0, c.w[1], 0, dt);
      upright(c.q, 1 - Math.exp(-14 * dt));
      if (c.buf > 0) { c.buf = 0; // hidravlik asqı: ağır maşın bir az alçaq qalxır, fırlanma və qazın burnu qaldırması havada davam edir
        v[1] = 8.4 / Math.sqrt(Math.sqrt(S.mass)); const up = -0.3 * Math.max(0, gas) - (valve ? 0.25 : 0); c.w[0] = lx * up; c.w[2] = lz * up; c.ground = 0; c.jumpT = 0.2; c.canFlip = 1; c.airT = 0; this.emit('jump', c.p[0], c.p[1], c.p[2], 1, i); }
    } else {
      c.airT += dt; c.slip = 0;
      if (c.jumpT > 0) { c.jumpT -= dt; if (jump) v[1] += 14 * dt; else c.jumpT = 0; }
      if (jet) { const j = jet * 0.95; v[0] += fx * j * dt; v[1] += fy * j * dt; v[2] += fz * j * dt; }
      const h = c.p[1] - CAR.rest, soon = v[1] < -1 && h < -v[1] * 0.38; // yerə az qalıb
      if (c.flipT > 0) {
        c.flipT -= dt; if (c.flipT <= 0) { c.flipT = 0; c.w[0] *= 0.12; c.w[1] *= 0.12; c.w[2] *= 0.12; }
      } else if (press && c.canFlip && c.airT < 1.6 && !(v[1] < -2 && h < 0.7)) {
        c.canFlip = 0; c.buf = 0;
        if (Math.abs(th) + Math.abs(st) > 0.3) {
          const yl = 1 / (Math.hypot(fx, fz) || 1), gx = fx * yl, gz = fz * yl, lx = gz, lz = -gx, l = Math.hypot(th, st), a = th / l, b = st / l, dx = gx * a + lx * b, dz = gz * a + lz * b, was = Math.max(0, v[0] * dx + v[2] * dz), push = 12 * (1 - 0.45 * Math.min(1, was / 45)); // sürətli maşına təkan az əlavə edir
          v[0] += dx * push; v[2] += dz * push;
          v[1] = Math.max(0, v[1]) + 2.6 + Math.max(0, 1 - h) * 1.6; // alçaqda başlanan salto yerə ilişmir
          const r = Math.PI * 2 / FLIP_TIME;
          c.w[0] = (lx * a - gx * b) * r; c.w[1] = 0; c.w[2] = (lz * a - gz * b) * r; c.flipT = FLIP_TIME;
        } else v[1] = Math.max(v[1], 0) + 8;
        this.emit('jump', c.p[0], c.p[1], c.p[2], 1.4, i);
      } else {
        const roll = clamp((n.roll || 0) + (n.drift ? st : 0), -1, 1), yaw = n.drift ? 0 : st, tilt = frozen ? 0 : clamp((c.airT - 0.12) * 5, 0, 1);
        const k = 1 - Math.exp(-(th || st || roll ? 6.5 : 1.8) * dt), a = th * 2.7 * tilt, b = yaw * 2.4, d = -roll * 4;
        for (let j = 0; j < 3; j++) c.w[j] += (M[j] * a + M[3 + j] * b + M[6 + j] * d - c.w[j]) * k;
        // Oyunçu maşını əymirsə, o özü düzəlir; yerə az qalanda həmişə təkərlər aşağı baxır
        if (soon) { upright(c.q, 1 - Math.exp(-9 * dt)); const q = Math.exp(-10 * dt); c.w[0] *= q; c.w[2] *= q; } else if (!roll && (Math.abs(th) < 0.2 || c.airT < 0)) upright(c.q, 1 - Math.exp(-2.4 * dt));
      }
      spin(c.q, c.w[0], c.w[1], c.w[2], dt);
      v[1] -= GRAV * o.grav * dt;
      const q = Math.exp(-0.05 * dt); v[0] *= q; v[2] *= q;
    }

    const s = Math.hypot(v[0], v[1], v[2]);
    if (s > 96) { const k = 96 / s; v[0] *= k; v[1] *= k; v[2] *= k; }
    c.p[0] += v[0] * dt; c.p[1] += v[1] * dt; c.p[2] += v[2] * dt;

    mat(c.q);
    const ext = Math.abs(M[1]) * CAR.hx + Math.abs(M[4]) * CAR.hy + Math.abs(M[7]) * CAR.hz, low = c.p[1] - ext - CAR.clear;
    if (low < 0 && v[1] > 1) c.p[1] -= low; // qalxanda da kuzov yerə girmir
    if (low < 0.02 && v[1] <= 1) {
      if (!c.ground && v[1] < -4) this.emit('land', c.p[0], 0, c.p[2], -v[1], i);
      if (low < 0) c.p[1] -= low;
      if (c.flipT > 0.12 && M[4] < 0.9) { v[1] = Math.max(1.6, -v[1] * 0.25); // salto yarımçıq kəsilmir: maşın yumbalanıb davam edir
      } else if (M[4] > 0.9 && c.p[1] < CAR.rest + 0.38) {
        if (!c.ground) { c.ground = 1; c.flipT = 0; c.canFlip = 0; c.airT = 0; if (v[1] < -7) { const f = 1 - Math.min(0.09, (-v[1] - 7) * 0.008); v[0] *= f; v[2] *= f; c.airT = -Math.min(0.28, (-v[1] - 7) * 0.025); } }
        v[1] = 0;
      } else {
        v[1] = Math.max(v[1], v[1] < -3 ? -v[1] * 0.2 : 0); c.flipT = 0;
        const f = Math.exp(-1.5 * dt); v[0] *= f; v[2] *= f;
        c.w[0] = c.w[1] = c.w[2] = 0; upright(c.q, 1 - Math.exp(-11 * dt));
      }
    }
    if (c.ground) { c.p[1] += (CAR.rest - c.p[1]) * Math.min(1, 20 * dt); if (c.p[1] > CAR.rest + 0.4) c.ground = 0; }
  }

  // Qabaqdakı maşının arxasında hava müqaviməti azalır
  draft(c, i, gx, gz, sp) {
    if (sp < 18) return 1;
    for (let j = 0; j < this.n; j++) { if (j === i) continue; const o = this.cars[j], dx = o.p[0] - c.p[0], dz = o.p[2] - c.p[2], f = dx * gx + dz * gz; if (f > 3 && f < 17 && Math.abs(dx * gz - dz * gx) < 2 && o.v[0] * gx + o.v[2] * gz > 14) return 0.55; }
    return 1;
  }

  // Maşının 4 küncü divarlara və qapıya qarşı
  carArena(c, i) {
    if (c.dead > 0) return;
    const { L, GW, GD, GH, H } = ARENA;
    if (c.p[1] > H - 1) { c.p[1] = H - 1; if (c.v[1] > 0) c.v[1] = 0; }
    if (wallDist(c.p[0], c.p[2]).d < -3) return; // divardan uzaqdır
    for (let k = 0; k < 4; k++) {
      mat(c.q);
      const sx = k & 1 ? CAR.hx : -CAR.hx, sz = k & 2 ? CAR.hz : -CAR.hz;
      const rx = M[0] * sx + M[6] * sz, ry = M[1] * sx + M[7] * sz, rz = M[2] * sx + M[8] * sz;
      const x = c.p[0] + rx, y = c.p[1] + ry, z = c.p[2] + rz, az = Math.abs(z);
      let nx = 0, nz = 0, d = 0;
      if (GW && az > L && (inMouth(x, y) || Math.abs(c.p[2]) > L - 0.5)) {
        const side = Math.abs(x) - GW, back = az - (L + GD);
        if (side > 0) { d = side; nx = Math.sign(x); }
        if (back > d) { d = back; nx = 0; nz = Math.sign(z); }
        if (y > GH) { if (c.v[1] > 0) c.v[1] = 0; c.p[1] -= y - GH; }
      } else { const w = wallDist(x, z); if (w.d > 0) { d = w.d; nx = w.x; nz = w.z; } }
      if (d <= 0) continue;
      c.p[0] -= nx * d; c.p[2] -= nz * d;
      const vn = c.v[0] * nx + c.v[2] * nz;
      if (vn > 0) {
        if (vn > 7) { this.emit('wall', x, y, z, vn, i); this.hurt(c, i, nx, nz, vn); }
        const e = vn > 4 ? 1.2 : 1; c.v[0] -= nx * vn * e; c.v[2] -= nz * vn * e;
        if (vn > 2.5) { const f = Math.min(0.12, vn * 0.006); c.v[0] *= 1 - f; c.v[2] *= 1 - f; } // metal sürtünməsi; əyri divar boyu sürüşəndə sürət udulmur
      }
      // Divara sürtünəndə burun divar boyu dönür
      const t = clamp(-(rz * nx - rx * nz) * 0.05, -0.05, 0.05) * Math.min(1, d * 6 + Math.max(0, vn) * 0.1);
      spin(c.q, 0, t, 0, 1);
    }
  }

  // Açıq xəritənin maneələri: maşın iki dairə kimi götürülür (ön və arxa), qutu və dairələrə dəyir. Tramplin sürətli maşını havaya qaldırır
  carLand(c, i) {
    if (c.dead > 0) return; const land = ARENA.land; mat(c.q); const fx = M[6], fz = M[8];
    for (const s of [1.15, -1.15]) {
      const x = c.p[0] + fx * s, z = c.p[2] + fz * s;
      for (const o of land.near(x, z)) {
        if (o.gone > this.tick || c.p[1] - .5 > o.h) continue; let nx, nz, d; const dx = x - o.x, dz = z - o.z;
        if (o.r) { const l = Math.hypot(dx, dz) || 1e-4; d = o.r + 1.05 - l; nx = dx / l; nz = dz / l; }
        else { const u = dx * o.c - dz * o.s, v = dx * o.s + dz * o.c, cu = clamp(u, -o.w, o.w), cv = clamp(v, -o.l, o.l); let p = u - cu, q = v - cv, l = Math.hypot(p, q); if (l < 1e-5) { const a = o.w - Math.abs(u), b = o.l - Math.abs(v); if (a < b) { p = Math.sign(u) || 1; q = 0; d = a + 1.05; } else { p = 0; q = Math.sign(v) || 1; d = b + 1.05; } } else { d = 1.05 - l; p /= l; q /= l; } nx = p * o.c + q * o.s; nz = q * o.c - p * o.s; }
        if (d <= 0) continue;
        if (o.light && Math.hypot(c.v[0], c.v[2]) > 2.5) { this.knock(c, i, o); continue; } // yüngül əşya uçub gedir, maşın yalnız bir az yavaşlayır
        c.p[0] += nx * d; c.p[2] += nz * d; const vn = -(c.v[0] * nx + c.v[2] * nz); if (vn <= 0) continue; this.hurt(c, i, -nx, -nz, vn);
        if (vn > 6) this.emit('wall', x - nx, c.p[1], z - nz, vn, i); const e = vn > 4 ? 1.25 : 1; c.v[0] += nx * vn * e; c.v[2] += nz * vn * e; const f = 1 - Math.min(.14, vn * .006); c.v[0] *= f; c.v[2] *= f;
        c.w[1] = clamp(c.w[1] + (fz * nx - fx * nz) * Math.sign(s) * Math.min(vn, 14) * .16, -4, 4);
      }
    }
    for (const m of this.movers) this.carMover(c, i, m);
    if (c.ground) for (const r of land.ramps) { const dx = c.p[0] - r.x, dz = c.p[2] - r.z; if (dx * dx + dz * dz > 40) continue; const u = dx * r.c - dz * r.s, v = dx * r.s + dz * r.c, vf = c.v[0] * r.s + c.v[2] * r.c; if (Math.abs(u) < 3.4 && v > -3.2 && v < 2 && vf > 9) { c.v[1] = Math.min(15, vf * .36); c.ground = 0; c.canFlip = 1; c.airT = -1.6; c.jumpT = 0; c.p[1] += .25; const k = -.45; c.w[0] = r.c * k; c.w[2] = -r.s * k; this.emit('ramp', c.p[0], c.p[1], c.p[2], vf, i); break; } }
  }

  carCar(a, b, ia, ib) {
    if (a.dead > 0 || b.dead > 0) return;
    const ex = b.p[0] - a.p[0], ey = b.p[1] - a.p[1], ez = b.p[2] - a.p[2];
    if (ex * ex + ey * ey + ez * ez > 25) return;
    const R = 1.05;
    mat(a.q); const ax = M[6], ay = M[7], az = M[8];
    mat(b.q); const bx = M[6], by = M[7], bz = M[8];
    let best = 0, nx = 0, ny = 0, nz = 0, sa = 0, sb = 0;
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
      const s = i * 1.15, t = j * 1.15, dx = ex + bx * t - ax * s, dy = ey + by * t - ay * s, dz = ez + bz * t - az * s;
      const l = Math.hypot(dx, dy, dz) || 1e-4, pen = 2 * R - l;
      if (pen > best) { best = pen; nx = dx / l; ny = dy / l; nz = dz / l; sa = s; sb = t; }
    }
    if (!best) return;
    if (a.ground && b.ground) { ny = 0; const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l; }
    if (ny > 0.6 && !b.ground) { b.canFlip = 1; b.airT = Math.min(b.airT, 0.3); } else if (ny < -0.6 && !a.ground) { a.canFlip = 1; a.airT = Math.min(a.airT, 0.3); }
    const ma = a.stat.mass, mb = b.stat.mass, ka = mb / (ma + mb), kb = 1 - ka;
    a.p[0] -= nx * best * ka; a.p[1] -= ny * best * ka; a.p[2] -= nz * best * ka;
    b.p[0] += nx * best * kb; b.p[1] += ny * best * kb; b.p[2] += nz * best * kb;
    const vn = (a.v[0] - b.v[0]) * nx + (a.v[1] - b.v[1]) * ny + (a.v[2] - b.v[2]) * nz;
    if (vn <= 0) return;
    // Səsdən sürətli zərbə: rəqib partlayır
    if (this.opt.demo && (this.opt.ffa || (ia & 1) !== (ib & 1)) && this.phase === PHASE.PLAY && vn > Math.min(24, this.opt.fast * .55)) {
      const va = Math.hypot(a.v[0], a.v[1], a.v[2]), vb = Math.hypot(b.v[0], b.v[1], b.v[2]);
      if (Math.max(va, vb) > this.opt.fast) { const w = va > vb; this.judge(w ? ia : ib, w ? ib : ia, vn); this.blow(w ? b : a, w ? ib : ia, w ? ia : ib); return; }
    }
    { const pa = a.v[0] * nx + a.v[2] * nz, pb = -(b.v[0] * nx + b.v[2] * nz); if (vn > 12 && Math.abs(pa - pb) > 7) this.judge(pa > pb ? ia : ib, pa > pb ? ib : ia, vn); this.hurt(a, ia, nx, nz, vn, pa > pb ? .6 : .9); this.hurt(b, ib, -nx, -nz, vn, pa > pb ? .9 : .6); }
    const J = vn * 1.35, I = 1.6;
    a.v[0] -= nx * J * ka; a.v[1] -= ny * J * ka; a.v[2] -= nz * J * ka;
    b.v[0] += nx * J * kb; b.v[1] += ny * J * kb; b.v[2] += nz * J * kb;
    // Mərkəzdən kənar zərbə maşını fırladır
    a.w[1] = clamp(a.w[1] - (az * sa * nx - ax * sa * nz) * J * ka / I * 0.5, -7, 7);
    b.w[1] = clamp(b.w[1] + (bz * sb * nx - bx * sb * nz) * J * kb / I * 0.5, -7, 7);
    if (vn > 9) { if (a.ground) { a.v[1] = 2.2; a.ground = 0; a.canFlip = 1; a.airT = 0; } if (b.ground) { b.v[1] = 2.2; b.ground = 0; b.canFlip = 1; b.airT = 0; } }
    if (vn > 3) this.emit('crash', (a.p[0] + b.p[0]) / 2, (a.p[1] + b.p[1]) / 2, (a.p[2] + b.p[2]) / 2, vn, -1);
  }
  blow(c, i, by) {
    if (!this.auth) return;
    this.emit('demo', c.p[0], c.p[1], c.p[2], 20, i); this.award(by, 'demos', 25);
    c.dead = 2.5; c.wreck = 1; c.v = [0, 0, 0]; c.boosting = 0; c.spool = 0;
  }

  stepBall(dt) {
    const { p, v, w } = this.ball, o = this.opt;
    if (this.phase === PHASE.COUNTDOWN) return;
    v[1] -= BALL_GRAV * o.ballGrav * dt;
    // Hava müqaviməti v² ilə artır; fırlanan top yana əyilir (Maqnus effekti)
    const s0 = Math.hypot(v[0], v[1], v[2]), k = Math.exp(-(0.02 + 0.0021 * o.ballDrag * s0) * dt), g = 0.012 * dt;
    const mx = (w[1] * v[2] - w[2] * v[1]) * g, my = (w[2] * v[0] - w[0] * v[2]) * g, mz = (w[0] * v[1] - w[1] * v[0]) * g;
    v[0] = v[0] * k + mx; v[1] = v[1] * k + my; v[2] = v[2] * k + mz;
    const e = Math.exp(-0.25 * dt); w[0] *= e; w[1] *= e; w[2] *= e;
    if (p[1] < this.R + 0.02) { // otun yuvarlanma müqaviməti
      const h = Math.hypot(v[0], v[2]), d = 0.9 * o.ballRoll * dt;
      if (h > d) { v[0] -= v[0] / h * d; v[2] -= v[2] / h * d; } else { v[0] = v[2] = 0; w[0] *= 0.9; w[2] *= 0.9; }
    }
    const s = Math.hypot(v[0], v[1], v[2]);
    if (s > MAX_BALL) { const m = MAX_BALL / s; v[0] *= m; v[1] *= m; v[2] *= m; }
    p[0] += v[0] * dt; p[1] += v[1] * dt; p[2] += v[2] * dt;
  }

  // n: səthdən topa doğru normal
  bounce(nx, ny, nz, e, loud) {
    const b = this.ball, v = b.v, w = b.w, vn = v[0] * nx + v[1] * ny + v[2] * nz;
    if (vn >= 0) return;
    const k = vn < -1.2 ? 1 + e : 1;
    v[0] -= nx * vn * k; v[1] -= ny * vn * k; v[2] -= nz * vn * k;
    // Sürtünmə: təmas nöqtəsinin sürəti fırlanma ilə uyğunlaşır; yaş otda zəifdir
    const R = this.R, cx = -nx * R, cy = -ny * R, cz = -nz * R;
    let tx = v[0] + w[1] * cz - w[2] * cy, ty = v[1] + w[2] * cx - w[0] * cz, tz = v[2] + w[0] * cy - w[1] * cx;
    const tn = tx * nx + ty * ny + tz * nz; tx -= tn * nx; ty -= tn * ny; tz -= tn * nz;
    const f = (vn < -1.2 ? 0.22 : 0.05) * (this.opt.wet ? 0.55 : 1);
    v[0] -= tx * f; v[1] -= ty * f; v[2] -= tz * f;
    const g = f * 2.5 / (R * R);
    w[0] -= (cy * tz - cz * ty) * g; w[1] -= (cz * tx - cx * tz) * g; w[2] -= (cx * ty - cy * tx) * g;
    if (loud && vn < -3) this.emit('bounce', b.p[0] + cx, b.p[1] + cy, b.p[2] + cz, -vn, ny > 0.7 ? 0 : 1);
  }

  ballArena(loud) {
    const { L, GW, GH, GD, H } = ARENA, b = this.ball, p = b.p, R = this.R, E = this.opt.ballE;
    if (p[1] < R) { p[1] = R; this.bounce(0, 1, 0, E, loud); }
    if (p[1] > H - R) { p[1] = H - R; this.bounce(0, -1, 0, E, loud); }
    const az = Math.abs(p[2]), sz = p[2] < 0 ? -1 : 1;
    if (az > L) { // qapının içində
      if (Math.abs(p[0]) > GW - R) { const s = Math.sign(p[0]); p[0] = s * (GW - R); this.bounce(-s, 0, 0, 0.2, loud); }
      if (p[1] > GH - R) { p[1] = GH - R; this.bounce(0, -1, 0, 0.2, loud); }
      if (az > L + GD - R) { p[2] = sz * (L + GD - R); this.bounce(0, 0, -sz, 0.12, loud); }
      return;
    }
    if (az > L - R - 0.2 && inMouth(p[0], p[1])) { // dirəklər və üst tir
      this.post(p[0] < 0 ? -GW : GW, Math.min(p[1], GH), sz, loud); this.post(clamp(p[0], -GW, GW), GH, sz, loud);
      return;
    }
    const w = wallDist(p[0], p[2]), nx = w.x, nz = w.z, a = -w.d, F = R + 1; // F: divarın dibindəki əyrilik, top küncdə ilişmir
    if (a < F && p[1] < F && !(az > L - F && Math.abs(p[0]) < GW + R)) {
      const da = F - a, dy = F - p[1], l = Math.hypot(da, dy), lim = F - R;
      if (l > lim) {
        const ux = nx * da / l, uz = nz * da / l, uy = -dy / l, m = l - lim;
        p[0] -= ux * m; p[2] -= uz * m; p[1] -= uy * m; this.bounce(-ux, -uy, -uz, E, loud);
      }
    } else if (a < R) { p[0] -= nx * (R - a); p[2] -= nz * (R - a); this.bounce(-nx, 0, -nz, E, loud); }
  }
  post(qx, qy, sz, loud) {
    const b = this.ball, p = b.p, r = 0.18 + this.R, dx = p[0] - qx, dy = p[1] - qy, dz = p[2] - sz * ARENA.L, d = Math.hypot(dx, dy, dz);
    if (d >= r || d < 1e-5) return;
    const x = dx / d, y = dy / d, z = dz / d, m = r - d;
    p[0] += x * m; p[1] += y * m; p[2] += z * m;
    const hit = b.v[0] * x + b.v[1] * y + b.v[2] * z;
    if (loud && hit < -5) this.emit('post', qx, qy, sz * ARENA.L, -hit, -1);
    this.bounce(x, y, z, 0.7, false);
  }

  // Topun mərkəzinin maşın qutusuna ən yaxın nöqtəsi
  contact(c) {
    if (this.phase === PHASE.GOAL || c.dead > 0) return null;
    const R = this.R, p = this.ball.p, dx = p[0] - c.p[0], dy = p[1] - c.p[1], dz = p[2] - c.p[2];
    if (dx * dx + dy * dy + dz * dz > (R + 2.6) ** 2) return null;
    mat(c.q);
    const x = dx * M[0] + dy * M[1] + dz * M[2], y = dx * M[3] + dy * M[4] + dz * M[5], z = dx * M[6] + dy * M[7] + dz * M[8];
    const cx = clamp(x, -CAR.hx, CAR.hx), cy = clamp(y, -CAR.hy, CAR.hy + 0.15), cz = clamp(z, -CAR.hz, CAR.hz);
    let nx = x - cx, ny = y - cy, nz = z - cz, pen; const d = Math.hypot(nx, ny, nz);
    if (d > R) return null;
    if (d < 1e-5) {
      const ox = CAR.hx - Math.abs(x), oz = CAR.hz - Math.abs(z); ny = 0;
      if (ox < oz) { nx = Math.sign(x) || 1; nz = 0; pen = R + ox; } else { nz = Math.sign(z) || 1; nx = 0; pen = R + oz; }
    } else { nx /= d; ny /= d; nz /= d; pen = R - d; }
    const o = contactOut;
    o.nx = nx * M[0] + ny * M[3] + nz * M[6]; o.ny = nx * M[1] + ny * M[4] + nz * M[7]; o.nz = nx * M[2] + ny * M[5] + nz * M[8];
    o.rx = cx * M[0] + cy * M[3] + cz * M[6]; o.ry = cx * M[1] + cy * M[4] + cz * M[7]; o.rz = cx * M[2] + cy * M[5] + cz * M[8];
    o.pen = pen; return o;
  }

  carBall(c, i) {
    const o = this.contact(c);
    if (!o) return;
    const b = this.ball, { nx, ny, nz, rx, ry, rz } = o, w = c.w, v = b.v;
    b.p[0] += nx * o.pen; b.p[1] += ny * o.pen; b.p[2] += nz * o.pen;
    const ux = c.v[0] + w[1] * rz - w[2] * ry, uy = c.v[1] + w[2] * rx - w[0] * rz, uz = c.v[2] + w[0] * ry - w[1] * rx;
    const vn = (ux - v[0]) * nx + (uy - v[1]) * ny + (uz - v[2]) * nz;
    if (vn <= 0 || this.phase === PHASE.COUNTDOWN) return;
    const danger = vn > 1.5 ? this.heading() : 0;
    const mc = 5 * c.stat.mass / this.opt.ballMass, J = 1.45 * vn / (1 + 1 / mc);
    v[0] += nx * J; v[1] += ny * J; v[2] += nz * J;
    c.v[0] -= nx * J / mc; c.v[2] -= nz * J / mc; if (!c.ground) c.v[1] -= ny * J / mc;
    // Toxunma sürtünməsi topa fırlanma verir: yan vuruş əyri uçur
    const tx = ux - v[0], tz = uz - v[2]; b.w[1] = clamp(b.w[1] + (nz * tx - nx * tz) * 0.12, -14, 14);
    if (vn > 1.5) { // güclü zərbə: mərkəzdən topa doğru əlavə təkan
      const dx = b.p[0] - c.p[0], dy = (b.p[1] - c.p[1]) * 0.45 + 0.12, dz = b.p[2] - c.p[2];
      const l = Math.hypot(dx, dy, dz) || 1, k = Math.min(vn, 40) * 0.36 / Math.sqrt(this.opt.ballMass);
      v[0] += dx / l * k; v[1] += dy / l * k; v[2] += dz / l * k;
      this.emit('hit', b.p[0] - nx * this.R, b.p[1] - ny * this.R, b.p[2] - nz * this.R, vn, i);
      if (this.auth && this.phase === PHASE.PLAY) {
        const team = i & 1, own = team ? 1 : -1, T = this.touches, prev = T[T.length - 1];
        const fresh = !prev || prev.i !== i || this.tick - prev.t > 40;
        if (fresh) {
          this.award(i, 'touches', 0);
          const now = this.heading();
          if (danger === own && now !== own) this.award(i, 'saves', 50);
          if (now === -own) this.award(i, 'shots', 20);
          T.push({ i, t: this.tick }); if (T.length > 12) T.shift();
        } else prev.t = this.tick;
      }
    }
    this.lastTouch = i;
  }
  // Top hansı qapıya doğru uçur: -1, 0 və ya 1
  heading() {
    const { p, v } = this.ball; if (Math.abs(v[2]) < 9) return 0;
    const s = Math.sign(v[2]), t = (s * ARENA.L - p[2]) / v[2]; if (t < 0 || t > 2.4) return 0;
    const y = p[1] + v[1] * t - BALL_GRAV * this.opt.ballGrav * t * t / 2;
    return Math.abs(p[0] + v[0] * t) < ARENA.GW - 0.6 && y < ARENA.GH ? s : 0;
  }

  // Top divarla maşın arasında sıxılıbsa, maşın geri çəkilir
  unpin(c) {
    const o = this.contact(c);
    if (!o || o.pen < 0.01) return;
    const l = Math.hypot(o.nx, o.nz);
    if (l < 0.3) { c.p[1] = Math.max(CAR.rest, c.p[1] - o.ny * o.pen); return; }
    c.p[0] -= o.nx / l * o.pen; c.p[2] -= o.nz / l * o.pen;
    const vn = c.v[0] * o.nx / l + c.v[2] * o.nz / l;
    if (vn > 0) { c.v[0] -= o.nx / l * vn * 0.5; c.v[2] -= o.nz / l * vn * 0.5; }
  }

  stepPads() {
    if (this.opt.nitro) return;
    for (let k = 0; k < PADS.length; k++) {
      if (this.pads[k] > 0) { this.pads[k] = Math.max(0, this.pads[k] - TICK); continue; }
      const P = PADS[k], x = P[0], z = P[1], big = P[2], r = big ? 2.8 : 2.1;
      for (let i = 0; i < this.n; i++) {
        const c = this.cars[i];
        if (c.boost >= 100 || c.dead > 0 || c.p[1] > 2.2 || (c.p[0] - x) ** 2 + (c.p[2] - z) ** 2 > r * r) continue;
        c.boost = Math.min(100, c.boost + (big ? 100 : 12)); if (big) c.dry = 0; this.pads[k] = big ? 11 : 6;
        this.emit('pad', x, 0.4, z, big ? 2 : 1, i); break;
      }
    }
  }

  // Bütün vəziyyət bir Float32Array-ə yazılır (şəbəkə üçün)
  get size() { return 26 + this.n * (24 + CAR_FIELDS.length) + PADS.length; }
  write(o, k = 0) {
    o[k++] = this.tick; o[k++] = this.phase; o[k++] = this.phaseT; o[k++] = this.time;
    o[k++] = this.score[0]; o[k++] = this.score[1]; o[k++] = this.golden; o[k++] = this.scorer; o[k++] = this.lastTouch; o[k++] = this.goalBy ?? -1; const F = this.foul; o[k++] = F ? 1 : 0; for (const q of FOUL_FIELDS) o[k++] = F ? F[q] : 0;
    const b = this.ball;
    for (let j = 0; j < 3; j++) { o[k++] = b.p[j]; o[k++] = b.v[j]; o[k++] = b.w[j]; }
    for (const c of this.cars) {
      for (let j = 0; j < 3; j++) { o[k++] = c.p[j]; o[k++] = c.v[j]; o[k++] = c.w[j]; }
      for (let j = 0; j < 4; j++) o[k++] = c.q[j];
      for (const f of CAR_FIELDS) o[k++] = c[f];
      for (const j of [0, 2]) { o[k++] = Math.round((c.T[j] + 10) * 8) + 2048 * Math.round((c.T[j + 1] + 10) * 8); o[k++] = Math.round(c.A[j] * 1000) + 4096 * Math.round(c.A[j + 1] * 1000); } o[k++] = c.fl | (c.in.bk ? 256 : 0) | c.off << 9; for (const j of [0, 2]) o[k++] = Math.round(c.B[j] + 10) + 1024 * Math.round(c.B[j + 1] + 10);
      const n = c.in;
      o[k++] = c.ground | c.canFlip << 1 | c.prevJump << 2 | c.boosting << 3 | (n.jump ? 16 : 0) | (n.boost ? 32 : 0) | (n.drift ? 64 : 0) | (n.reset ? 128 : 0) | (Math.round(n.roll) + 1) << 8 | c.dry << 10 | (n.up ? 2048 : 0) | (n.dn ? 4096 : 0) | (n.man ? 8192 : 0) | c.pu << 14 | c.pd << 15;
      o[k++] = n.th; o[k++] = n.st; o[k++] = c.lc;
    }
    for (let j = 0; j < this.pads.length; j++) o[k++] = this.pads[j];
    return k;
  }
  read(o, k = 0) {
    this.tick = o[k++]; this.phase = o[k++]; this.phaseT = o[k++]; this.time = o[k++];
    this.score[0] = o[k++]; this.score[1] = o[k++]; this.golden = o[k++]; this.scorer = o[k++]; this.lastTouch = o[k++]; this.goalBy = o[k++]; if (o[k++]) { const F = {}; for (const q of FOUL_FIELDS) F[q] = o[k++]; this.foul = F; } else { this.foul = null; k += FOUL_FIELDS.length; }
    const b = this.ball;
    for (let j = 0; j < 3; j++) { b.p[j] = o[k++]; b.v[j] = o[k++]; b.w[j] = o[k++]; }
    for (const c of this.cars) {
      for (let j = 0; j < 3; j++) { c.p[j] = o[k++]; c.v[j] = o[k++]; c.w[j] = o[k++]; }
      for (let j = 0; j < 4; j++) c.q[j] = o[k++];
      for (const f of CAR_FIELDS) c[f] = o[k++];
      for (const j of [0, 2]) { const t = o[k++], a = o[k++]; c.T[j] = t % 2048 / 8 - 10; c.T[j + 1] = Math.floor(t / 2048) / 8 - 10; c.A[j] = a % 4096 / 1000; c.A[j + 1] = Math.floor(a / 4096) / 1000; } { const f = o[k++]; c.fl = f & 255; c.in.bk = f >> 8 & 1; c.off = f >> 9 & 15; } for (const j of [0, 2]) { const q = o[k++]; c.B[j] = q % 1024 - 10; c.B[j + 1] = Math.floor(q / 1024) - 10; }
      const m = o[k++], n = c.in;
      c.ground = m & 1; c.canFlip = m >> 1 & 1; c.prevJump = m >> 2 & 1; c.boosting = m >> 3 & 1; c.dry = m >> 10 & 1; n.up = m >> 11 & 1; n.dn = m >> 12 & 1; n.man = m >> 13 & 1; c.pu = m >> 14 & 1; c.pd = m >> 15 & 1;
      n.jump = m >> 4 & 1; n.boost = m >> 5 & 1; n.drift = m >> 6 & 1; n.reset = m >> 7 & 1; n.roll = (m >> 8 & 3) - 1;
      n.th = o[k++]; n.st = o[k++]; c.lc = o[k++];
    }
    for (let j = 0; j < this.pads.length; j++) this.pads[j] = o[k++];
    return k;
  }
}
const contactOut = { nx: 0, ny: 0, nz: 0, rx: 0, ry: 0, rz: 0, pen: 0 };
const CAR_FIELDS = ['buf', 'boost', 'jumpT', 'flipT', 'airT', 'spool', 'slip', 'gear', 'shiftT', 'dead', 'wsp', 'fix', 'psi',
 'hp', 'df', 'dr', 'dl', 'dR', 'cards', 'E', 'rst'], ZONES = ['df', 'dr', 'dl', 'dR'], FOUL_FIELDS = ['by', 'on', 'kind', 'pen', 'x', 'z'];
