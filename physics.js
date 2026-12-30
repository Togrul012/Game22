// Oyunun fizikası. Qrafikadan asılı deyil: eyni kod ev sahibində, qonaqda və testdə işləyir.
// Oxlar: x = eninə, y = yuxarı, z = uzununa (qapılar ±z tərəfdədir). Maşının burnu lokal +z-dir. Vahidlər: metr, saniyə.

// Meydan ölçüləri: 0 standart, 1 kiçik, 2 böyük, 3 nəhəng (5×5 üçün)
export const FIELDS = [{ W: 44, L: 66, H: 28, R: 16, GW: 9, GH: 6.6, GD: 6.5 }, { W: 36, L: 52, H: 25, R: 14, GW: 8.2, GH: 6.2, GD: 6 }, { W: 49, L: 73, H: 30, R: 17.5, GW: 9.6, GH: 6.8, GD: 6.8 }, { W: 54, L: 80, H: 32, R: 19, GW: 10.4, GH: 7.1, GD: 7 }];
export const ARENA = { ...FIELDS[0], id: 0 };
export const BALL_R = 1.6;
export const CAR = { hx: 1.0, hy: 0.5, hz: 2.2, rest: 0.6, clear: 0.1 };
export const TICK = 1 / 60;
export const PHASE = { IDLE: 0, COUNTDOWN: 1, PLAY: 2, GOAL: 3, END: 4 };
export const GOAL_TIME = 3.4, REPLAY_TIME = 4.6;
export const FAST = 44; // bu sürətdən yuxarı zərbə rəqibi partladır

const SUB = 2, GRAV = 20, BALL_GRAV = 13, MAX_BALL = 62, FLIP_TIME = 0.62;
// Mühərrik: dartı aşağı sürətdə təkərlərin tutuşu ilə, yuxarıda güclə (P / v) məhdudlaşır; hava müqaviməti v² ilə artır
const PULL = 13, POWER = 298, DRAG = 0.0076, NOS = 15, NOS_USE = 21;
// Ötürücülərin son sürətləri (m/s)
export const GEARS = [9, 16, 23, 30, 38, 99];

export const PADS = []; const PAD0 = [];
for (const [x, z] of [[36, 0], [-36, 0], [33, 50], [-33, 50], [33, -50], [-33, -50]]) PAD0.push([x, z, 1]);
for (const [x, z] of [[18, 0], [-18, 0]]) PAD0.push([x, z, 0]);
for (const [x, z] of [[0, 15], [16, 26], [-16, 26], [0, 34], [37, 25], [-37, 25], [11, 45], [-11, 45], [0, 58], [20, 58], [-20, 58], [26, 13], [-26, 13]]) PAD0.push([x, z, 0], [x, -z, 0]);
for (const p of PAD0) PADS.push([...p]);
// Meydanı dəyişir: ölçülər və yastıqlar yerindəcə yenilənir, hamı eyni obyekti görür
export function setArena(id) {
  if (ARENA.id === id || !FIELDS[id]) return; Object.assign(ARENA, FIELDS[id], { id });
  PAD0.forEach(([x, z], i) => { PADS[i][0] = x * ARENA.W / 44; PADS[i][1] = z * ARENA.L / 66; });
}

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const makeInput = () => ({ th: 0, st: 0, roll: 0, jump: 0, boost: 0, drift: 0, reset: 0 });
const STAT = { top: 1, acc: 1, grip: 1, mass: 1, tank: 1 };

function makeCar(stat) {
  return {
    p: [0, 0, 0], v: [0, 0, 0], q: [0, 0, 0, 1], w: [0, 0, 0],
    boost: 33, jumpT: 0, flipT: 0, airT: 0, spool: 0, slip: 0, gear: 0, shiftT: 0, dead: 0,
    ground: 1, canFlip: 0, prevJump: 0, boosting: 0, in: makeInput(), stat: { ...STAT, ...stat },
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
    this.opt = { n: 2, field: 0, time: 300, cap: 0, replay: 0, demo: 1, grav: 1, ballGrav: 1, ballR: BALL_R, ballMass: 1, ballE: 0.66, ballDrag: 1, ballRoll: 1, nitro: 0, fast: FAST, grip: 1, wet: 0, stats: [], ...opt };
    setArena(this.opt.field); this.R = this.opt.ballR; this.n = this.opt.n;
    this.cars = Array.from({ length: this.n }, (_, i) => makeCar(this.opt.stats[i]));
    this.ball = { p: [0, this.R, 0], v: [0, 0, 0], w: [0, 0, 0] };
    this.pads = new Float32Array(PADS.length);
    this.score = [0, 0]; this.time = this.opt.time;
    this.golden = 0; this.scorer = 0; this.tick = 0; this.lastTouch = -1; this.phaseT = 0;
    this.events = []; this.silent = false;
    this.touches = []; this.resetStats();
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
    this.pads.fill(0); this.touches.length = 0;
    this.phase = PHASE.COUNTDOWN; this.phaseT = 3; this.lastTouch = -1;
  }

  placeCar(i, boost, home) {
    const c = this.cars[i], o = i & 1, s = o ? 1 : -1, [x, z] = SPOT[(i >> 1) % 5], kx = ARENA.W / 44, kz = ARENA.L / 66;
    c.p = [x * s * kx, CAR.rest, s * (home ? ARENA.L - 8 : z * kz)]; c.v = [0, 0, 0]; c.w = [0, 0, 0];
    // Yan maşınlar mərkəzə baxır
    const yaw = Math.atan2(-c.p[0], -c.p[2]); c.q = [0, Math.sin(yaw / 2), 0, Math.cos(yaw / 2)];
    c.boost = this.opt.nitro === 1 ? 100 : this.opt.nitro === 2 ? 0 : boost;
    c.jumpT = c.flipT = c.airT = c.spool = c.slip = c.gear = c.shiftT = c.dead = 0; c.ground = 1; c.canFlip = 0; c.boosting = 0;
  }

  startMatch() {
    this.score[0] = this.score[1] = 0; this.time = this.opt.time; this.golden = 0; this.resetStats(); this.kickoff();
  }

  // inputs[i] boşdursa, maşının son girişi davam edir
  step(inputs) {
    this.tick++;
    const cs = this.cars, n = this.n;
    for (let i = 0; i < n; i++) if (inputs[i]) Object.assign(cs[i].in, inputs[i]);
    let scale = 1;
    if (this.phase === PHASE.COUNTDOWN) {
      this.phaseT -= TICK;
      if (this.phaseT <= 0) { this.phase = PHASE.PLAY; this.phaseT = 0; }
    } else if (this.phase === PHASE.PLAY) {
      if (!this.golden) {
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
    const dt = TICK / SUB * scale;
    for (let s = 0; s < SUB; s++) {
      for (let i = 0; i < n; i++) this.stepCar(cs[i], i, dt);
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) this.carCar(cs[i], cs[j], i, j);
      this.stepBall(dt);
      for (let i = 0; i < n; i++) this.carArena(cs[i]);
      for (let k = 0; k < 2; k++) { for (let i = 0; i < n; i++) this.carBall(cs[i], i); this.ballArena(k === 0); }
      for (let i = 0; i < n; i++) this.unpin(cs[i]);
    }
    this.stepPads();
    if (this.phase === PHASE.PLAY && this.auth && Math.abs(this.ball.p[2]) > ARENA.L + this.R) this.goal();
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
    for (const c of this.cars) { // partlayış maşınları itələyir
      const dx = c.p[0] - b.p[0], dz = c.p[2] - b.p[2], d = Math.hypot(dx, dz) || 1, f = 26 * Math.max(0, 1 - d / 26);
      if (f > 0 && !c.dead) { c.v[0] += dx / d * f; c.v[2] += dz / d * f; c.v[1] += f * 0.45; c.ground = 0; }
    }
    b.v[0] *= 0.25; b.v[1] *= 0.25; b.v[2] *= 0.25;
  }

  stepCar(c, i, dt) {
    if (c.dead > 0) { c.dead -= dt; if (c.dead <= 0) this.placeCar(i, 33, true); return; }
    const o = this.opt, S = c.stat, frozen = this.phase === PHASE.COUNTDOWN || this.phase === PHASE.END || this.phase === PHASE.IDLE;
    const n = c.in, v = c.v, th = frozen ? 0 : n.th, st = frozen ? 0 : n.st;
    const jump = !frozen && n.jump, press = jump && !c.prevJump;
    c.prevJump = jump ? 1 : 0;
    mat(c.q);
    const fx = M[6], fy = M[7], fz = M[8];

    if (n.reset && this.phase === PHASE.PLAY && Math.hypot(v[0], v[1], v[2]) < 4) { this.placeCar(i, 0, true); return; }

    // Nitro: klapan açılanda təzyiq 0.25 saniyəyə yığılır, balon boşaldıqca təzyiq və dartı düşür
    const valve = !frozen && n.boost && c.boost > (c.spool > 0 ? 0 : 1.5), s3 = Math.hypot(v[0], v[1], v[2]); // boşalmış balon yenidən alışmır
    c.boosting = valve ? 1 : 0;
    c.spool = valve ? Math.min(1, c.spool + dt / 0.25) : Math.max(0, c.spool - dt / 0.12);
    if (valve && o.nitro !== 1) c.boost = Math.max(0, c.boost - NOS_USE / S.tank * (0.55 + 0.45 * c.spool) * dt);
    const jet = c.spool > 0 ? NOS * c.spool * (0.72 + 0.28 * Math.min(1, c.boost / 40)) / Math.sqrt(S.mass) * (1.1 - 0.16 * Math.min(1, s3 / 50)) * (c.ground && s3 < 9 ? 0.62 + 0.38 * s3 / 9 : 1) : 0; // yerindən qalxanda təkərlər boşuna fırlanır

    if (c.ground) {
      const yl = 1 / (Math.hypot(fx, fz) || 1), gx = fx * yl, gz = fz * yl, lx = gz, lz = -gx;
      let vf = v[0] * gx + v[2] * gz, vl = v[0] * lx + v[2] * lz;
      const sp = Math.abs(vf), drift = !frozen && n.drift, load = c.airT < 0 ? 0.55 : 1, grip = S.grip * o.grip * load * (1 + 0.00012 * sp * sp); // sürətdə aşağı basma qüvvəsi
      let a = 0, used = 0; if (c.airT < 0) c.airT = Math.min(0, c.airT + dt); // ağır enişdən sonra təkərlər bir an tutmur
      const gas = valve && th >= 0 ? 1 : th;
      if (gas !== 0 && vf * gas < -0.5) { a = Math.sign(gas) * 40 * grip * Math.abs(gas); used = 0.5; } // əyləc
      else if (gas > 0) {
        // Ötürücü dəyişəndə dartı bir anlıq kəsilir
        while (c.gear < 5 && sp > GEARS[c.gear] * S.top) { c.gear++; if (!valve) c.shiftT = 0.1; this.emit('shift', c.p[0], c.p[1], c.p[2], c.gear, i); }
        a = gas * Math.min(PULL * S.acc * Math.min(1, grip + 0.15), POWER * S.acc / Math.max(sp, 1)) * (c.shiftT > 0 ? 0.35 : 1);
        used = 0.25;
      } else if (gas < 0) { if (sp < 14) a = gas * 13 * S.acc; }
      else a = -Math.sign(vf) * Math.min(sp / dt, frozen ? 30 : 3.4); // mühərriklə əyləc və yuvarlanma
      while (c.gear > 0 && sp < GEARS[c.gear - 1] * S.top * 0.78) c.gear--;
      if (c.shiftT > 0) c.shiftT -= dt;
      a += jet - Math.sign(vf) * DRAG * this.draft(c, i, gx, gz, sp) / (S.top * S.top) * vf * vf;
      vf += a * dt;
      // Yan sürüşmə: təkərin tutuşu məhduddur, həddi keçəndə maşın sürüşür
      const lim = (drift ? 11 : 40 * (1 - used * 0.35)) * grip;
      const dv = clamp(vl * (1 - Math.exp(-(drift ? 3 : 14) * dt)), -lim * dt, lim * dt);
      vl -= dv; c.slip = vl;
      let yr = st * 0.2 * vf / (1 + sp * 0.03);
      if (drift) yr *= 1.55; else { const m = 40 * grip * 1.06 / Math.max(sp, 1); yr = clamp(yr, -m, m); }
      yr = clamp(yr, -3.9, 3.9);
      c.w[1] += (yr - c.w[1]) * Math.min(1, 11 / S.mass * dt);
      c.w[0] = c.w[2] = 0;
      v[0] = gx * vf + lx * vl; v[2] = gz * vf + lz * vl;
      spin(c.q, 0, c.w[1], 0, dt);
      upright(c.q, 1 - Math.exp(-14 * dt));
      if (press) { // hidravlik asqı: ağır maşın bir az alçaq qalxır, fırlanma və qazın burnu qaldırması havada davam edir
        v[1] = 8.4 / Math.sqrt(Math.sqrt(S.mass)); const up = -0.3 * Math.max(0, gas) - (valve ? 0.25 : 0); c.w[0] = lx * up; c.w[2] = lz * up; c.ground = 0; c.jumpT = 0.2; c.canFlip = 1; c.airT = 0; this.emit('jump', c.p[0], c.p[1], c.p[2], 1, i); }
    } else {
      c.airT += dt; c.slip = 0;
      if (c.jumpT > 0) { c.jumpT -= dt; if (jump) v[1] += 14 * dt; else c.jumpT = 0; }
      if (jet) { const j = jet * 0.95; v[0] += fx * j * dt; v[1] += fy * j * dt; v[2] += fz * j * dt; }
      if (c.flipT > 0) {
        c.flipT -= dt; if (c.flipT <= 0) c.w[0] = c.w[1] = c.w[2] = 0;
      } else if (press && c.canFlip && c.airT < 1.6) {
        c.canFlip = 0;
        if (Math.abs(th) + Math.abs(st) > 0.3) {
          const yl = 1 / (Math.hypot(fx, fz) || 1), gx = fx * yl, gz = fz * yl, lx = gz, lz = -gx, l = Math.hypot(th, st), a = th / l, b = st / l;
          v[0] += (gx * a + lx * b) * 12; v[2] += (gz * a + lz * b) * 12;
          v[1] = Math.max(0, v[1]) + 2.2;
          const r = Math.PI * 2 / FLIP_TIME;
          c.w[0] = (lx * a - gx * b) * r; c.w[1] = 0; c.w[2] = (lz * a - gz * b) * r; c.flipT = FLIP_TIME;
        } else v[1] = Math.max(v[1], 0) + 8;
        this.emit('jump', c.p[0], c.p[1], c.p[2], 1.4, i);
      } else {
        const roll = clamp((n.roll || 0) + (n.drift ? st : 0), -1, 1), yaw = n.drift ? 0 : st;
        const k = 1 - Math.exp(-(th || st || roll ? 6.5 : 1.8) * dt), a = th * 2.7, b = yaw * 2.4, d = -roll * 4;
        for (let j = 0; j < 3; j++) c.w[j] += (M[j] * a + M[3 + j] * b + M[6 + j] * d - c.w[j]) * k;
      }
      spin(c.q, c.w[0], c.w[1], c.w[2], dt);
      v[1] -= GRAV * o.grav * dt;
      const q = Math.exp(-0.05 * dt); v[0] *= q; v[2] *= q;
    }

    const s = Math.hypot(v[0], v[1], v[2]);
    if (s > 60) { const k = 60 / s; v[0] *= k; v[1] *= k; v[2] *= k; }
    c.p[0] += v[0] * dt; c.p[1] += v[1] * dt; c.p[2] += v[2] * dt;

    mat(c.q);
    const ext = Math.abs(M[1]) * CAR.hx + Math.abs(M[4]) * CAR.hy + Math.abs(M[7]) * CAR.hz, low = c.p[1] - ext - CAR.clear;
    if (low < 0.02 && v[1] <= 1) {
      if (!c.ground && v[1] < -4) this.emit('land', c.p[0], 0, c.p[2], -v[1], i);
      if (low < 0) c.p[1] -= low;
      if (M[4] > 0.9 && c.p[1] < CAR.rest + 0.38) {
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
  carArena(c) {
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
      if (az > L && (inMouth(x, y) || Math.abs(c.p[2]) > L - 0.5)) {
        const side = Math.abs(x) - GW, back = az - (L + GD);
        if (side > 0) { d = side; nx = Math.sign(x); }
        if (back > d) { d = back; nx = 0; nz = Math.sign(z); }
        if (y > GH) { if (c.v[1] > 0) c.v[1] = 0; c.p[1] -= y - GH; }
      } else { const w = wallDist(x, z); if (w.d > 0) { d = w.d; nx = w.x; nz = w.z; } }
      if (d <= 0) continue;
      c.p[0] -= nx * d; c.p[2] -= nz * d;
      const vn = c.v[0] * nx + c.v[2] * nz;
      if (vn > 0) {
        if (vn > 7) this.emit('wall', x, y, z, vn, -1);
        c.v[0] -= nx * vn * 1.2; c.v[2] -= nz * vn * 1.2;
        const f = Math.min(0.12, vn * 0.006); c.v[0] *= 1 - f; c.v[2] *= 1 - f; // metal sürtünməsi
      }
      // Divara sürtünəndə burun divar boyu dönür
      const t = clamp(-(rz * nx - rx * nz) * 0.05, -0.05, 0.05) * Math.min(1, d * 6 + Math.max(0, vn) * 0.1);
      spin(c.q, 0, t, 0, 1);
    }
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
    const ma = a.stat.mass, mb = b.stat.mass, ka = mb / (ma + mb), kb = 1 - ka;
    a.p[0] -= nx * best * ka; a.p[1] -= ny * best * ka; a.p[2] -= nz * best * ka;
    b.p[0] += nx * best * kb; b.p[1] += ny * best * kb; b.p[2] += nz * best * kb;
    const vn = (a.v[0] - b.v[0]) * nx + (a.v[1] - b.v[1]) * ny + (a.v[2] - b.v[2]) * nz;
    if (vn <= 0) return;
    // Səsdən sürətli zərbə: rəqib partlayır
    if (this.opt.demo && (ia & 1) !== (ib & 1) && this.phase === PHASE.PLAY && vn > Math.min(24, this.opt.fast * .55)) {
      const va = Math.hypot(a.v[0], a.v[1], a.v[2]), vb = Math.hypot(b.v[0], b.v[1], b.v[2]);
      if (Math.max(va, vb) > this.opt.fast) { const w = va > vb; this.blow(w ? b : a, w ? ib : ia, w ? ia : ib); return; }
    }
    const J = vn * 1.35, I = 1.6;
    a.v[0] -= nx * J * ka; a.v[1] -= ny * J * ka; a.v[2] -= nz * J * ka;
    b.v[0] += nx * J * kb; b.v[1] += ny * J * kb; b.v[2] += nz * J * kb;
    // Mərkəzdən kənar zərbə maşını fırladır
    a.w[1] = clamp(a.w[1] - (az * sa * nx - ax * sa * nz) * J * ka / I * 0.5, -7, 7);
    b.w[1] = clamp(b.w[1] + (bz * sb * nx - bx * sb * nz) * J * kb / I * 0.5, -7, 7);
    if (vn > 9) { if (a.ground) { a.v[1] = 2.2; a.ground = 0; } if (b.ground) { b.v[1] = 2.2; b.ground = 0; } }
    if (vn > 3) this.emit('crash', (a.p[0] + b.p[0]) / 2, (a.p[1] + b.p[1]) / 2, (a.p[2] + b.p[2]) / 2, vn, -1);
  }
  blow(c, i, by) {
    if (!this.auth) return;
    this.emit('demo', c.p[0], c.p[1], c.p[2], 20, i); this.award(by, 'demos', 25);
    c.dead = 2.5; c.v = [0, 0, 0]; c.boosting = 0; c.spool = 0;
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
        c.boost = Math.min(100, c.boost + (big ? 100 : 14)); this.pads[k] = big ? 9 : 4;
        this.emit('pad', x, 0.4, z, big ? 2 : 1, i); break;
      }
    }
  }

  // Bütün vəziyyət bir Float32Array-ə yazılır (şəbəkə üçün)
  get size() { return 19 + this.n * 26 + PADS.length; }
  write(o, k = 0) {
    o[k++] = this.tick; o[k++] = this.phase; o[k++] = this.phaseT; o[k++] = this.time;
    o[k++] = this.score[0]; o[k++] = this.score[1]; o[k++] = this.golden; o[k++] = this.scorer; o[k++] = this.lastTouch; o[k++] = this.goalBy ?? -1;
    const b = this.ball;
    for (let j = 0; j < 3; j++) { o[k++] = b.p[j]; o[k++] = b.v[j]; o[k++] = b.w[j]; }
    for (const c of this.cars) {
      for (let j = 0; j < 3; j++) { o[k++] = c.p[j]; o[k++] = c.v[j]; o[k++] = c.w[j]; }
      for (let j = 0; j < 4; j++) o[k++] = c.q[j];
      for (const f of CAR_FIELDS) o[k++] = c[f];
      const n = c.in;
      o[k++] = c.ground | c.canFlip << 1 | c.prevJump << 2 | c.boosting << 3 | (n.jump ? 16 : 0) | (n.boost ? 32 : 0) | (n.drift ? 64 : 0) | (n.reset ? 128 : 0) | (Math.round(n.roll) + 1) << 8;
      o[k++] = n.th; o[k++] = n.st; o[k++] = 0;
    }
    for (let j = 0; j < this.pads.length; j++) o[k++] = this.pads[j];
    return k;
  }
  read(o, k = 0) {
    this.tick = o[k++]; this.phase = o[k++]; this.phaseT = o[k++]; this.time = o[k++];
    this.score[0] = o[k++]; this.score[1] = o[k++]; this.golden = o[k++]; this.scorer = o[k++]; this.lastTouch = o[k++]; this.goalBy = o[k++];
    const b = this.ball;
    for (let j = 0; j < 3; j++) { b.p[j] = o[k++]; b.v[j] = o[k++]; b.w[j] = o[k++]; }
    for (const c of this.cars) {
      for (let j = 0; j < 3; j++) { c.p[j] = o[k++]; c.v[j] = o[k++]; c.w[j] = o[k++]; }
      for (let j = 0; j < 4; j++) c.q[j] = o[k++];
      for (const f of CAR_FIELDS) c[f] = o[k++];
      const m = o[k++], n = c.in;
      c.ground = m & 1; c.canFlip = m >> 1 & 1; c.prevJump = m >> 2 & 1; c.boosting = m >> 3 & 1;
      n.jump = m >> 4 & 1; n.boost = m >> 5 & 1; n.drift = m >> 6 & 1; n.reset = m >> 7 & 1; n.roll = (m >> 8 & 3) - 1;
      n.th = o[k++]; n.st = o[k++]; k++;
    }
    for (let j = 0; j < this.pads.length; j++) this.pads[j] = o[k++];
    return k;
  }
}
const contactOut = { nx: 0, ny: 0, nz: 0, rx: 0, ry: 0, rz: 0, pen: 0 };
const CAR_FIELDS = ['boost', 'jumpT', 'flipT', 'airT', 'spool', 'slip', 'gear', 'shiftT', 'dead'];
