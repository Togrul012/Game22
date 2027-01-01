// Botlar: topa ən yaxın olan hücum edir, digərləri dəstək verir və qapını qoruyur.
import { ARENA, PHASE, PADS, makeInput } from './physics.js';

export class Bot {
  constructor(index, skill = { sp: 1, aim: 0, nitro: 1, air: 1 }) { this.i = index; this.k = skill; this.out = makeInput(); this.stuck = 0; this.back = 0; this.jump = 0; this.turn = this.fwd = this.pin = 0; this.t = index * 37; this.noise = 0; }

  think(world) {
    const out = this.out, K = this.k;
    out.th = out.st = out.roll = out.jump = out.boost = out.drift = out.reset = 0;
    const c = world.cars[this.i], b = world.ball;
    if (world.phase === PHASE.COUNTDOWN) { out.th = world.phaseT < (this.lt ??= .5 + Math.random() * (1.1 + K.aim * 3)) ? 1 : 0; return out; } this.lt = undefined; // bot da launch kontrol işlədir, zəif bot tez-tez səhv edir
    if (world.phase !== PHASE.PLAY || c.dead > 0) { this.stuck = this.back = 0; return out; }
    if (c.hp <= 0) { this.rep = (this.rep || 0) + 1; out.reset = this.rep > 180 ? 1 : 0; return out; } this.rep = 0; // dağılan bot maşınını üç saniyəyə təmir edir
    this.t++;
    if (this.t % 50 === 0) this.noise = (Math.random() - .5) * 2 * K.aim;
    const team = this.i & 1, dir = team ? -1 : 1, { W, L } = ARENA;
    const own = v => v * dir; // hücum istiqamətində koordinat
    const dist = Math.hypot(b.p[0] - c.p[0], b.p[2] - c.p[2]);
    let rank = 0; // komandada topa yaxınlıq sırası; topun arxasında olan üstündür
    const cost = o => Math.hypot(b.p[0] - o.p[0], b.p[2] - o.p[2]) + (own(o.p[2]) > own(b.p[2]) ? 14 : 0) + (o.dead > 0 ? 200 : 0), mine = cost(c);
    for (let j = team; j < world.n; j += 2) if (j !== this.i) { const o = cost(world.cars[j]); if (o < mine || (o === mine && j < this.i)) rank++; }

    const lead = Math.min(1.2, dist / 34);
    const bx = Math.max(-W + 2, Math.min(W - 2, b.p[0] + b.v[0] * lead)), bz = Math.max(-L + 2, Math.min(L - 2, b.p[2] + b.v[2] * lead));
    let gx = -bx, gz = dir * (L + 3) - bz; const gl = Math.hypot(gx, gz); gx /= gl; gz /= gl;
    const behind = own(c.p[2] - bz) < -1;
    let tx, tz, attack = false;
    if (rank === 0) {
      attack = true;
      if (behind) { const off = Math.min(8, dist * .45); tx = Math.max(-W + 1.5, Math.min(W - 1.5, bx - gx * off)); tz = Math.max(-L + 1.5, Math.min(L - 1.5, bz - gz * off)); }
      else { // topun yanından dolanıb geri qayıt
        const side = (Math.abs(c.p[0] - bx) > 1.5 ? Math.sign(c.p[0] - bx) : -Math.sign(bx)) || 1;
        tx = Math.max(-W + 3, Math.min(W - 3, bx + side * (dist < 14 ? 9 : 7))); tz = Math.max(-L + 2, Math.min(L - 2, bz - dir * 13));
      }
    } else if (rank === 1) { tx = b.p[0] * .5 + (this.i % 4 < 2 ? 10 : -10); tz = b.p[2] - dir * 24; } else if (rank === (world.n >> 1) - 1) { tx = b.p[0] * .25; tz = -dir * (L - 9); } // sonuncu qapıçıdır
    else if (rank === 2) { tx = -Math.sign(b.p[0] || 1) * W * .5; tz = b.p[2] - dir * 14; } else { tx = b.p[0] * .3 + (this.i % 4 < 2 ? 12 : -12); tz = b.p[2] - dir * 42; }
    if (!attack) {
      tz = Math.max(-L + 5, Math.min(L - 5, tz));
      if (c.boost < 40 && K.nitro) { // boş vaxtda yaxın nitro topla
        let best = 18; for (let k = 0; k < PADS.length; k++) { if (world.pads[k] > 0) continue; const d = Math.hypot(PADS[k][0] - c.p[0], PADS[k][1] - c.p[2]); if (d < best && own(PADS[k][1]) < own(b.p[2])) { best = d; tx = PADS[k][0]; tz = PADS[k][1]; } }
      }
    }

    const [x, y, z, w] = c.q, yaw = Math.atan2(2 * (x * z + w * y), 1 - 2 * (x * x + y * y)), td = Math.hypot(tx - c.p[0], tz - c.p[2]);
    let a = Math.atan2(tx - c.p[0], tz - c.p[2]) - yaw + (attack ? this.noise : 0);
    a = Math.atan2(Math.sin(a), Math.cos(a));
    const speed = Math.hypot(c.v[0], c.v[2]);
    if (this.fwd > 0) this.fwd--;
    if (this.back > 0 && speed < 1 && ++this.pin > 14) { this.back = 0; this.fwd = 60; } // arxada divar var: irəli çıx
    if (speed > 1) this.pin = 0;
    if (this.back > 0) { this.back--; out.th = -1; out.st = this.turn; return out; }
    this.stuck = speed < 1.5 ? this.stuck + 1 : 0;
    if (this.stuck > 45 && !this.fwd && (attack || td > 6)) { this.stuck = 0; this.back = 30 + Math.random() * 50; this.turn = Math.random() < .7 ? (a > 0 ? -1 : 1) : 0; }

    // Hədəf dönüş dairəsinin içindədirsə, irəli sürməklə ona çatmaq olmur: geri ver
    const rad = 5 + speed * .15, side = Math.abs(Math.sin(a) * td) - rad, ahead = Math.cos(a) * td;
    if (attack && !this.fwd && Math.hypot(side, ahead) < rad - .8 && c.ground) { if (speed < 13) { this.back = 22 + Math.random() * 14; this.turn = a > 0 ? -1 : 1; } else out.drift = 1; }

    out.st = Math.max(-1, Math.min(1, a * 2.6));
    const slow = Math.abs(a) > .8 && speed > 11;
    out.th = slow ? -.4 : K.sp;
    if (!attack && td < 9) out.th = speed > 9 ? -.5 : td < 4 ? 0 : .35;
    if (attack && speed > 34 * K.sp) out.th = 0;
    if (Math.abs(a) > 1.4 && speed > 15) out.drift = 1;
    out.boost = K.nitro && attack && Math.abs(a) < .18 && c.ground && c.boost > 12 && (dist > 30 || (behind && Math.cos(Math.atan2(gx, gz) - yaw) > .55)) && this.t % 240 < 200 * K.nitro ? 1 : 0;
    if (K.air && attack && behind && c.ground && dist < 6 && b.p[1] > world.R + 1.2 && b.p[1] < 5.5 && Math.abs(a) < .35 && Math.random() < K.air * .3) this.jump = 8;
    if (this.jump > 0) { this.jump--; out.jump = 1; }
    return out;
  }
}
