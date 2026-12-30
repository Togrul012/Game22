// Bütün səslər Web Audio ilə yaradılır, səs faylı yoxdur.
import { GEARS } from './physics.js';
// Mühərrik xarakteri: [əsas ton, sərtlik, dərinlik]
const ENG = [[1.12, 1.1, .8], [1.3, 1.2, .7], [.95, .8, .9], [.82, .8, 1.1], [.76, .9, 1.2], [1.1, 1, .8], [.7, 1.25, 1.4], [.98, 1, 1], [1.15, 1.2, .9], [1.4, 1.2, .7], [.72, .7, 1.1], [.6, 1.3, 1.5], [1.75, 1.3, .5], [.92, .9, .9], [.72, 1, 1.3], [1.9, .5, .4], [1.2, .85, .7], [1.02, 1.05, .9], [.66, 1.2, 1.4], [1.35, 1.35, .8]];

export class Sound {
  constructor() { this.ctx = null; this.vol = .7; this.crowdV = 1; this.cars = []; this.max = 6; this.step = 0; this.nextDrum = 8; }
  start() { // yalnız istifadəçinin toxunuşundan sonra
    if (this.ctx) { this.ctx.resume(); return; } const C = window.AudioContext || window.webkitAudioContext; if (!C) return; const c = this.ctx = new C();
    this.master = c.createGain(); this.master.gain.value = this.vol; this.master.connect(c.createDynamicsCompressor()).connect(c.destination);
    const len = c.sampleRate * 3; this.noise = c.createBuffer(1, len, c.sampleRate); const d = this.noise.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    this.crowd = c.createGain(); this.crowd.gain.value = .05; this.crowdM = c.createGain(); this.crowdM.gain.value = this.crowdV; this.crowd.connect(this.crowdM).connect(this.master); // tribuna: iki zolaqlı uğultu
    for (const [f, q, g, rate] of [[420, .6, 1, .7], [950, .8, .5, .9]]) { const s = this.loop(rate), b = this.filter('bandpass', f, q), v = c.createGain(); v.gain.value = g; const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = .13 + f / 6000; lg.gain.value = g * .35; l.connect(lg).connect(v.gain); l.start(); s.connect(b).connect(v).connect(this.crowd); }
    this.rain = c.createGain(); this.rain.gain.value = 0; this.loop(1.3).connect(this.filter('highpass', 1800, .3)).connect(this.rain).connect(this.master); this.setRain(this.rainV || 0);
    this.wind = c.createGain(); this.wind.gain.value = 0; this.windF = this.filter('bandpass', 500, .5); this.loop(.8).connect(this.windF).connect(this.wind).connect(this.master);
    for (let i = 0; i < this.max; i++) {
      const out = c.createGain(), lp = this.filter('lowpass', 500, 1.2), pan = c.createStereoPanner ? c.createStereoPanner() : c.createGain(); out.gain.value = 0;
      const o = [['sawtooth', 1, .5], ['square', .5, .32], ['sawtooth', 2.01, .16]].map(([t, m, g]) => { const x = c.createOscillator(), v = c.createGain(); x.type = t; v.gain.value = g; x.connect(v).connect(lp); x.start(); return [x, m]; });
      const lane = (rate, type, f, q) => { const g = c.createGain(), b = this.filter(type, f, q); g.gain.value = 0; this.loop(rate).connect(b).connect(g).connect(pan); return [g, b]; }; lp.connect(out).connect(pan).connect(this.master);
      const [ng, nf] = lane(1.1, 'bandpass', 700, .7), [tg] = lane(1.6, 'bandpass', 1900, 3), t = c.createOscillator(), tw = c.createGain(); tw.gain.value = 0; t.type = 'sine'; t.connect(tw).connect(pan); t.start(); // turbo fiti
      this.cars.push({ out, lp, o, ng, nf, tg, t, tw, pan, rpm: 60 });
    }
  }
  loop(rate) { const s = this.ctx.createBufferSource(); s.buffer = this.noise; s.loop = true; s.playbackRate.value = rate; s.start(0, Math.random() * 2); return s; }
  filter(t, f, q) { const b = this.ctx.createBiquadFilter(); b.type = t; b.frequency.value = f; b.Q.value = q; return b; }
  setVolume(v) { this.vol = v; if (this.ctx) this.master.gain.setTargetAtTime(v, this.ctx.currentTime, .05); }
  setCrowd(v) { this.crowdV = v; if (this.ctx) this.crowdM.gain.setTargetAtTime(v, this.ctx.currentTime, .05); }
  setRain(v) { this.rainV = v; if (this.ctx) this.rain.gain.setTargetAtTime(v * .05, this.ctx.currentTime, .5); }

  engine(i, car, model, dist, side, on, mine, dt) {
    const e = this.cars[i]; if (!e) return; e.w = (e.w || 0) + dt; if (e.w < this.step) return; dt = e.w; e.w = 0; const t = this.ctx.currentTime, sp = Math.hypot(car.v[0], car.v[1], car.v[2]), near = on && !(car.dead > 0) ? 1 / (1 + dist * dist * .008) : 0, [tone, bite, deep] = ENG[model] || ENG[0], th = Math.abs(car.in.th);
    // Dövrlər fizikadakı real ötürücüdən gəlir
    const lo = car.gear ? GEARS[car.gear - 1] * .72 : 0, hi = Math.min(GEARS[car.gear], 56), rev = Math.max(0, Math.min(1.15, (sp - lo) / (hi - lo)));
    const want = (46 + (sp < .5 ? th * 18 : 26 + rev * 74 + car.gear * 5) + (car.ground ? 0 : 24)) * tone * (car.shiftT > 0 ? .8 : 1); e.rpm += (want - e.rpm) * Math.min(1, dt * 11);
    for (const [o, m] of e.o) o.frequency.setTargetAtTime(e.rpm * m, t, .02); e.lp.frequency.setTargetAtTime((280 + e.rpm * 6.5 + th * 520) * bite, t, .04); e.out.gain.setTargetAtTime(near * (.045 + th * .042) * deep, t, .05);
    e.ng.gain.setTargetAtTime((car.spool || 0) * near * .36, t, .04); e.nf.frequency.setTargetAtTime(500 + (car.spool || 0) * 700, t, .05); e.tg.gain.setTargetAtTime(car.ground && Math.abs(car.slip) > 4 ? near * Math.min(.11, Math.abs(car.slip) * .008) : 0, t, .05);
    e.t.frequency.setTargetAtTime(1500 + rev * 3200, t, .08); e.tw.gain.setTargetAtTime(mine ? near * th * rev * .012 : 0, t, .08); if (e.pan.pan) e.pan.pan.setTargetAtTime(Math.max(-.8, Math.min(.8, side)), t, .05);
    if (mine) { this.wind.gain.setTargetAtTime(on ? Math.max(0, sp - 18) * .0045 : 0, t, .1); this.windF.frequency.setTargetAtTime(350 + sp * 18, t, .1); }
  }
  quiet() { if (!this.ctx) return; const t = this.ctx.currentTime; for (const e of this.cars) for (const g of [e.out, e.ng, e.tg, e.tw]) g.gain.setTargetAtTime(0, t, .06); this.wind.gain.setTargetAtTime(0, t, .06); }
  ambience(dt, live) { // vaxtaşırı təbil və əl çalma ritmi
    if (!this.ctx || !live || (this.nextDrum -= dt) > 0) return; this.nextDrum = 14 + Math.random() * 16; const v = .1 * this.crowdV; if (v < .01) return;
    for (let r = 0; r < 3; r++) for (const b of [0, .32, .64, .8, .96]) { const d = r * 1.3 + b; this.tone(92, 50, v, .16, 'sine', d); this.burst(1500, .8, v * .5, .07, 'bandpass', 0, d); }
  }

  burst(freq, q, gain, dur, type = 'bandpass', to, delay = 0) {
    if (!this.ctx) return; const t = this.ctx.currentTime + delay, s = this.ctx.createBufferSource(), f = this.filter(type, freq, q), g = this.ctx.createGain(); s.buffer = this.noise; if (to) { f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(to, t + dur); }
    g.gain.setValueAtTime(Math.max(.0007, gain), t); g.gain.exponentialRampToValueAtTime(.0006, t + dur); s.connect(f).connect(g).connect(this.master); s.start(t, Math.random() * 2, dur + .05);
  }
  tone(f0, f1, gain, dur, type = 'sine', delay = 0) {
    if (!this.ctx) return; const t = this.ctx.currentTime + delay, o = this.ctx.createOscillator(), g = this.ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0007, gain), t + .008); g.gain.exponentialRampToValueAtTime(.0006, t + dur); o.connect(g).connect(this.master); o.start(t); o.stop(t + dur + .05);
  }
  click() { this.tone(880, 1180, .06, .06, 'triangle'); }
  hit(p, k) { const v = Math.min(1, p / 28) * k; this.tone(165, 48, .9 * v, .24); this.burst(900, .6, .7 * v, .11); if (p > 22) this.cheer(.12, 1.2); }
  bounce(p, k) { this.tone(125, 58, Math.min(.4, p * .02) * k, .16); }
  crash(p, k) { const v = Math.min(1, p / 25) * k; this.burst(2400, .9, .6 * v, .25, 'bandpass', 500); this.tone(90, 40, .6 * v, .2); }
  demo(k) { this.burst(700, .4, .9 * k, .9, 'lowpass', 60); this.tone(110, 30, .8 * k, .7); this.burst(3200, 1, .3 * k, .4, 'bandpass', 900); this.cheer(.2, 1.5); }
  post(k) { this.tone(640, 610, .35 * k, .7, 'triangle'); this.tone(1530, 1490, .18 * k, .5); this.cheer(.22, .8); }
  pad(big) { this.tone(big ? 420 : 620, big ? 1250 : 990, .13, big ? .3 : .12, 'triangle'); }
  jump(k) { this.burst(500, .8, .22 * k, .16, 'bandpass', 1500); }
  shift(k) { this.burst(1900, 1.4, .1 * k, .09, 'bandpass', 700); }
  backfire(k) { this.burst(260, .7, .4 * k, .12, 'lowpass', 70); this.burst(1700, .8, .16 * k, .07); }
  ignite(k) { this.burst(900, .6, .26 * k, .3, 'bandpass', 3200); this.tone(70, 130, .22 * k, .22); }
  land(p, k) { const v = Math.min(1, p / 16) * k; this.tone(74, 36, .5 * v, .2); this.burst(420, .7, .24 * v, .12, 'lowpass', 120); this.burst(3400, 2, .05 * v, .1); }
  empty() { this.burst(3000, 1, .1, .25, 'highpass', 6000); }
  beep(last) { this.tone(last ? 1050 : 620, last ? 1050 : 620, .25, last ? .55 : .2, 'square'); }
  chat() { this.tone(740, 740, .08, .08, 'triangle'); this.tone(990, 990, .08, .1, 'triangle', .08); }
  award() { [660, 880, 1320].forEach((f, i) => this.tone(f, f, .1, .16, 'triangle', i * .08)); }
  thunder() { this.burst(180, .4, .8, 2.6, 'lowpass', 40, .25 + Math.random()); }
  pop() { this.burst(420, .5, .16, .4, 'lowpass', 70); this.burst(2600, .7, .05, .5, 'highpass', 5000, .1); }
  whistle(n = 1) { for (let k = 0; k < n; k++) for (const d of [0, .22]) { const l = k === n - 1 && d ? .75 : .16; this.tone(2350, 2280, .12, l, 'triangle', d + k * .5); this.tone(2480, 2420, .08, l, 'sine', d + k * .5); } }
  horn(kind, k) {
    const n = [[[440, .35, 0], [554, .35, 0]], [[155, .7, 0], [196, .7, 0], [233, .7, 0]], [[392, .16, 0], [523, .3, .18]], [[330, .22, 0], [262, .4, .2]], [[523, .12, 0], [659, .12, .13], [784, .12, .26], [1047, .3, .39]], [], [[277, .9, 0], [330, .9, 0], [370, .9, 0], [440, .9, 0]], [[1760, .08, 0], [1320, .08, .09], [990, .08, .18], [740, .14, .27]]][kind] || [];
    for (const [f, d, t] of n) this.tone(f, f * .995, .13 * k, d, 'sawtooth', t); if (kind === 5) for (let i = 0; i < 3; i++) { this.tone(520, 980, .12 * k, .22, 'triangle', i * .44); this.tone(980, 520, .12 * k, .22, 'triangle', i * .44 + .22); }
  }
  cheer(g, dur) { if (!this.ctx) return; const p = this.crowd.gain, t = this.ctx.currentTime; p.cancelScheduledValues(t); p.setTargetAtTime(g, t, .12); p.setTargetAtTime(.05, t + dur, 1.3); }
  goal() { this.burst(260, .5, 1.1, 1.6, 'lowpass', 50); this.tone(80, 28, 1, 1.1); this.cheer(.55, 3.2); for (const [f, d] of [[233, .1], [233, .5], [311, .9]]) for (const m of [1, 1.5, 2]) this.tone(f * m, f * m * .995, .09, d > .8 ? 1.5 : .34, 'sawtooth', d); }
}
