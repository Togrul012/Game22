// Mühərrikin səsi: hər silindrin partlayışı öz bucağında yazılır, sonra kollektor, borular və səsboğucudan keçir.
// Nəticə bir neçə dövr üçün hazır dövrəvi səsdir. Oyun yalnız sürətini dəyişir, ona görə telefonda çox yüngüldür.
import { flashes, cycleOf, bankOf, boostAt, lope, infoOf } from './engine.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
function rng(seed) { let k = seed % 2147483647 || 7; return () => (k = k * 16807 % 2147483647) / 2147483647; }

// Səsboğucunun növü: [açıqlıq, əlavə açıqlıq, kəsmə tezliyi, əks-səda, gövdənin öz tonu (Hz), onun gücü]
const MUFF = [[1, 0, 1, 1, 0, 0], [1.15, .1, 1.25, .45, 210, .25], [1, .05, .95, 1.5, 132, .8], [.85, 0, .78, .9, 98, .6], [1.25, .2, 1.45, .3, 620, .35], [1, 1, 1.7, 0, 0, 0]];
// Ucluq: [öz tonu (Hz), gücü]
const TIPF = [[0, 0], [165, .4], [245, .25], [1750, .32], [310, .22], [880, .28], [400, .5], [1250, .3]];
export function renderLoop(s, rpm, load, sr) {
  const C = cycleOf(s), T = C / 6 / rpm, x = rpm / s.rev, n = Math.max(4, Math.min(64, Math.round((x < .2 ? 1.1 : .8) / T))), N = Math.round(T * n * sr), L = [new Float32Array(N), new Float32Array(N)], I = new Float32Array(N), M = new Float32Array(N), F = flashes(s), R = rng(s.cc * 7 + s.cyl * 131 + Math.round(rpm)), W = Array.from({ length: s.cyl }, () => R());
  const b = boostAt(s, rpm) * load, V = Math.sqrt(s.cc / 500), two = s.st, rot = s.lay === 3, big = Math.cbrt(s.cc / 500);
  // Təzyiq dalğası: klapan açılanda kəskin qalxır, sonra boşalır. İki taktlı və vankeldə pəncərə qəfil açılır
  const ope = clamp(s.eo / 100 * MUFF[s.muf | 0][0] + MUFF[s.muf | 0][1], 0, 1), tau = clamp((1.17 - .42 * ope) * (rot ? .00034 : two ? .0005 : (s.die ? .0014 : .00095) * big) * (1 + .35 * (1 - x)), .00025, .0026), amp = (.32 + .68 * load) * (1 + b * .25), lp = lope(s), hd = s.hdr ? .0017 * (s.el / 100) : .0002, idle2 = two && load < .3;
  const plen = Math.min(N - 1, Math.round(sr * tau * 9)), pulse = new Float32Array(plen); for (let i = 0; i < plen; i++) { const q = i / sr / tau; pulse[i] = q * Math.exp(1 - q) - .34 * Math.max(0, q - 2.2) * Math.exp(1 - (q - 2.2) * .8) * .8; }
  const rasp = (.05 + load * .16 + b * .04) * (s.gr / 100) * (1 - .35 * x) * (.7 + ope * .75), split = s.lay === 0 && s.cyl > 5 ? (s.die ? .0003 : s.hdr || !s.man ? .0008 : .00034 + x * .00034) * s.el / 100 : 0; let nz = 0; // split: sıralı altılıqda 1–3 və 4–6 silindrlərin boruları ayrı toplanır, dərin xırıltı buradan gəlir
  for (let c = 0; c < n; c++) for (const [a, k] of F) {
    let g = amp * (1 + (W[k - 1] - .5) * .16 + (R() - .5) * (.1 + (1 - load) * .1)); if (idle2 && R() < .4) g *= .12; /* iki taktlı boş dövrdə hər dəfə alışmır */ if (lp && x < .3 && R() < lp * .38) g *= .15; const half = split && k > s.cyl / 2 ? 1 : 0; if (half) g *= .93;
    const bank = bankOf(s, k), del = hd * ((k * 37 % s.cyl) / Math.max(1, s.cyl)) + half * split + (R() - .5) * .00012 * (1 - x), at = Math.round(((c * C + a) / 6 / rpm + del) * sr), B = L[bank]; for (let i = 0; i < plen; i++) { const j = (at + i) % N; nz += ((R() - .5) * 2 - nz) * .5; B[j] += pulse[i] * g * (1 + nz * rasp * 3.4); }
    // Sorma: klapan açılanda hava dalğası (partlayışdan təxminən bir dövrə əvvəl)
    const ia = Math.round(((c * C + a + C * .52) / 6 / rpm) * sr), il = Math.min(N, Math.round(sr * .0026)); for (let i = 0; i < il; i++) I[(ia + i) % N] += Math.sin(i / il * Math.PI) * g * (.7 + R() * .6);
    // Klapan və forsunka çıqqıltısı, dizeldə yanacağın sərt alışması
    const kn = s.die ? (1 + load * .25) * [1.5, 1.15, .7][s.inj3] * [1, .78, .9, .85][s.fuel] : .05 + (s.train === 3 ? .05 : 0), kl = Math.min(N, Math.round(sr * (s.die ? .0032 : .0011))), fr = (s.die ? 1750 + W[k - 1] * 900 : 3600 + W[k - 1] * 1500) * 6.2832 / sr; if (s.die) { // dizel: yanacaq sərt alışır, blok zəng kimi səslənir. Common Rail əvvəlcə kiçik hissə püskürdür
      const q = kn * (.75 + R() * .5), w1 = (820 + W[k - 1] * 160) * 6.2832 / sr, w2 = (1950 + W[k - 1] * 500) * 6.2832 / sr, w3 = Math.min(sr * .4, 3900 + W[k - 1] * 900) * 6.2832 / sr, dl = Math.min(N, Math.round(sr * .0075)), pre = s.inj3 > 1 ? Math.round(.0011 * sr) : 0; for (const [o, v] of pre ? [[-pre, .3], [0, 1]] : [[0, 1]]) for (let i = 0; i < dl; i++) { const u = i / sr; M[(at + o + i + N) % N] += v * q * (Math.sin(i * w1) * Math.exp(-u * 520) * .95 + Math.sin(i * w2) * Math.exp(-u * 900) * .8 + Math.sin(i * w3) * Math.exp(-u * 1700) * .5 + (R() - .5) * Math.exp(-u * 2600) * 1.1); }
    } else for (let i = 0; i < kl; i++) M[(at + i) % N] += Math.sin(i * fr) * Math.exp(-i / kl * 5) * kn * (.7 + R() * .5);
  }
  // Borular: açıq ucdan qayıdan dalğa (tək harmoniklər), uzun boru aşağı ton verir
  const comb = (buf, len, fb, damp) => { const D = Math.max(2, Math.round(2 * len / 480 * sr)), o = new Float32Array(N); let z = 0; for (let p = 0; p < 2; p++) for (let i = 0; i < N; i++) { const d = o[(i - D % N + N) % N]; z += (d - z) * damp; o[i] = buf[i] - fb * z; } return o; };
  const len = s.el / 100, dual = s.lay === 1 || s.lay === 2 || s.lay === 4; let A = comb(L[0], (two ? .75 : 1.15) * len, two ? .62 : .46, .55), O = new Float32Array(N);
  if (dual) { const Q = comb(L[1], 1.15 * len * (s.pipe ? 1 : 1.09), .46, .55), d = s.pipe === 1 ? Math.round(.0004 * sr) : s.pipe === 2 ? Math.round(.0007 * sr) : 0, w = s.pipe === 1 ? .95 : s.pipe === 2 ? .8 : .62; for (let i = 0; i < N; i++) O[i] = s.pipe ? A[i] + Q[(i - d + N) % N] * w + Q[i] * (1 - w) * .4 : A[i] + Q[i] * w; } else O = A;
  O = comb(O, 2.6 * len, .3, .35);
  // Səsboğucu: açıq olanda hər şey keçir, bağlı olanda yalnız alçaq tonlar. Uzunluq və diametr boğulan tonu seçir
  const mu = MUFF[s.muf | 0], tp = TIPF[s.tip | 0], op = clamp(s.eo / 100 * mu[0] + mu[1], 0, 1) * (s.dpf ? .55 : 1) * (s.man ? 1 : .9), cut = clamp(mu[2] * (s.die ? .62 : 1) *(760 + 6400 * op ** 1.35) * (1.25 - s.md / 80) * (.75 + load * .5) * (s.boost === 1 || s.boost === 3 ? .72 : 1) * (.7 + x * .6), 160, sr * .42), k1 = 1 - Math.exp(-6.2832 * cut / sr); let y1 = 0, y2 = 0; const mD = Math.max(1, Math.round(s.ml / 100 * 2 / 420 * sr)), mg = .5 * (1 - op) * clamp(s.md / 18, .4, 1.6) * mu[3], G = new Float32Array(N);
  for (let p = 0; p < 2; p++) for (let i = 0; i < N; i++) { const v = O[i] + O[(i - mD % N + N) % N] * mg; y1 += (v - y1) * k1; y2 += (y1 - y2) * (op > .8 ? 1 : k1); G[i] = y2; }
  for (const [f, v] of [[mu[4], mu[5]], tp]) { if (!v) continue; const fc = 2 * Math.sin(Math.PI * Math.min(f, sr * .15) / sr), Y = new Float32Array(N); let l = 0, h = 0; for (let p = 0; p < 3; p++) for (let i = 0; i < N; i++) { h += fc * (G[i] - l - .32 * h); l += fc * h; if (p === 2) Y[i] = h; } for (let i = 0; i < N; i++) G[i] += Y[i] * v * .32; }
  // Sorma və mexaniki səs zolaqlı süzgəcdən keçir
  const fi = 2 * Math.sin(Math.PI * clamp(210 + 520 * x, 100, 1500) / sr), H = new Float32Array(N); let lo = 0, ba = 0; const ing = s.ins / 100 * (s.filt ? 1.6 : 1) * (.16 + load * .5) * V * (s.boost ? .55 : 1), res = .5; for (let p = 0; p < 2; p++) for (let i = 0; i < N; i++) { const hi = I[i] + (R() - .5) * I[i] * .8 - lo - res * ba; ba += fi * hi; lo += fi * ba; H[i] = ba * ing; }
  let mean = 0; for (let i = 0; i < N; i++) { G[i] = G[i] * V + H[i] + M[i] * (s.die ? 1.5 + load * .5 : .5 + x * .5) * .5; mean += G[i]; } mean /= N;
  let e = 0; for (let i = 0; i < N; i++) { G[i] -= mean; e += G[i] * G[i]; } const k = 1 / Math.sqrt(e / N + 1e-9), dr = (.8 + load * .7 * (s.gr / 100)) * (s.die ? .9 : 1 / (1 + .05 * Math.max(0, s.cyl - 3) * x)); for (let i = 0; i < N; i++) G[i] = Math.tanh(G[i] * k * dr * .8) * .55; return G;
}

// Səsi dəyişən ayarların açarı: qalan dəyişikliklər səsi yenidən hesablatmır
export const soundKey = s => [s.lay, s.cyl, s.ang, s.st, s.die, s.inj3, s.fire, s.odd, s.pair, s.fuel * s.die, s.dpf, s.man, s.filt, s.bp * s.ecu, s.ord || '', s.cc, s.rev, s.ve, s.train, s.boost, s.bar, s.tn, s.ts, s.tq, s.vvt, s.gr, s.el, s.eo, s.ml, s.md, s.ins, s.hdr, s.pipe, s.muf, s.tip, s.mp?.ci || '', s.mp?.ce || ''].join('|');
export const BANDS = [.11, .2, .34, .52, .74, .98]; const CACHE = new Map(), QUEUE = []; let busy = false;
// Zolaqlar bir-bir, kadrların arasında hesablanır: oyun donmur
function work() { const j = QUEUE.shift(); if (!j) { busy = false; return; } const { c, s, i, sr, load } = j; if (!c.dead) { const rpm = Math.max(s.idle, s.rev * BANDS[i]), d = renderLoop(s, rpm, load, sr), b = c.ctx.createBuffer(1, d.length, sr); b.copyToChannel(d, 0); c.b[i] = [b, rpm]; c.n++; } setTimeout(work, 12); }
export function bank(ctx, s, lite = 0) { const key = soundKey(s) + '|' + lite; let c = CACHE.get(key); if (c && c.ctx === ctx) { CACHE.delete(key); CACHE.set(key, c); return c; } c = { ctx, b: [], n: 0, C: cycleOf(s), die: s.die }; CACHE.set(key, c); if (CACHE.size > 26) { const [k0, v0] = CACHE.entries().next().value; v0.dead = 1; CACHE.delete(k0); } const sr = lite ? 16000 : 26000; for (const i of lite ? [1, 3, 4, 5] : [2, 0, 1, 3, 4, 5]) QUEUE.push({ c, s, i, sr, load: BANDS[i] < .15 ? .3 : .85 }); if (!busy) { busy = true; setTimeout(work, 0); } return c; }

// Bir mühərrikin səsi. out: AudioNode
export class EngineVoice {
  constructor(ctx, out, lite = 0) { this.ctx = ctx; this.lite = lite; this.g = ctx.createGain(); this.g.gain.value = 0; this.lp = ctx.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.Q.value = .6; this.lp.frequency.value = 2500; this.sh = ctx.createBiquadFilter(); this.sh.type = 'lowshelf'; this.sh.frequency.value = 190; this.sh.gain.value = lite ? 2 : 4; if (lite) this.lp.connect(this.sh).connect(this.g).connect(out); else { this.pk = ctx.createBiquadFilter(); this.pk.type = 'peaking'; this.pk.frequency.value = 2900; this.pk.Q.value = .7; this.pk.gain.value = -4; this.lp.connect(this.sh).connect(this.pk).connect(this.g).connect(out); } this.src = []; this.key = ''; }
  set(s) { const k = soundKey(s); if (k === this.key) return; this.key = k; this.bank = bank(this.ctx, { ...s }, this.lite); this.stale = this.src; this.src = []; }
  drop(e, t) { e.g.gain.setTargetAtTime(0, t, .04); e.o.stop(t + .3); e.o.onended = () => e.g.disconnect(); }
  // Səs parçasının harada oxunduğunu hesablayır: qonşu zolaqlar eyni partlayışda üst-üstə düşür, keçiddə səs itmir və dalğalanmır
  walk(e, t) { const d = t - e.t; if (d <= 0) return; const q = Math.exp(-d / .018); e.p += e.tr * d + (e.r - e.tr) * .018 * (1 - q); e.r = e.tr + (e.r - e.tr) * q; e.t = t; }
  // rpm: dövr, load: 0–1, vol: ucalıq, rate: ağır çəkiliş və doppler
  play(rpm, load, vol, rate = 1) {
    const B = this.bank; if (!B) return; const c = this.ctx, t = c.currentTime; this.g.gain.setTargetAtTime(vol * (.5 + load * .5), t, .04); this.lp.frequency.setTargetAtTime(Math.min(14500, this.lp.frequency.maxValue || 14500, ((B.die ? 4200 : 1500) + (B.die ? 6500 : 11500) * load ** .9 + rpm * .4) * (.4 + .6 * rate)), t, .05);
    if (vol < .0005) { if (this.src.some(Boolean) && (this.off ??= t) < t - .6) { for (const e of this.src) if (e) this.drop(e, t); this.src = []; } return; } this.off = undefined;
    for (const e of this.src) if (e) this.walk(e, t); const L = []; B.b.forEach((x, i) => { if (x) L.push([i, x[0], x[1]]); }); if (!L.length) return; if (this.stale) { for (const e of this.stale) if (e) this.drop(e, t); this.stale = null; } L.sort((a, b) => a[2] - b[2]); let hi = L.findIndex(x => x[2] >= rpm); if (hi < 0) hi = L.length - 1; const lo = Math.max(0, hi - 1), a = L[lo], b = L[hi], k = lo === hi ? 1 : clamp(Math.log(rpm / a[2]) / Math.log(b[2] / a[2]), 0, 1), W = { [a[0]]: Math.cos(k * Math.PI / 2) ** 1.5 }; W[b[0]] = lo === hi ? 1 : Math.sin(k * Math.PI / 2) ** 1.5;
    for (const [i, buf, r] of L) { const w = W[i] || 0; let e = this.src[i]; if (w < .02) { if (e) { this.drop(e, t); this.src[i] = null; } continue; } if (!e) { const o = c.createBufferSource(), g = c.createGain(); o.buffer = buf; o.loop = true; g.gain.value = 0; o.connect(g).connect(this.lp); const v = clamp(rpm / r * rate, .02, 6), t0 = t + .025; let p = Math.random() * buf.duration; for (const [j, , r2] of L) { const x = this.src[j]; if (!x || j === i) continue; const c2 = B.C / 6 / r2, n = (x.p + x.tr * (t0 - t)) / c2; p = n * (B.C / 6 / r) % buf.duration; break; } o.playbackRate.value = v; o.start(t0, p); e = this.src[i] = { o, g, p, r: v, tr: v, t: t0 }; } e.tr = clamp(rpm / r * rate, .02, 6); e.o.playbackRate.setTargetAtTime(e.tr, t, .018); e.g.gain.setTargetAtTime(w, t, .03); }
  }
  mute() { const t = this.ctx.currentTime; this.g.gain.setTargetAtTime(0, t, .05); for (const e of this.src) if (e) this.drop(e, t); this.src = []; }
  close() { const t = this.ctx.currentTime; for (const e of [...this.src, ...(this.stale || [])]) if (e) this.drop(e, t); this.src = []; this.key = ''; this.g.gain.setTargetAtTime(0, t, .05); setTimeout(() => this.g.disconnect(), 500); }
}
export const rpmMax = s => infoOf(s).Hr;
