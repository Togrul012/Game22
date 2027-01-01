// Bütün səslər Web Audio ilə yaradılır, səs faylı yoxdur.
import { revOf } from './physics.js';
import { stockOf } from './engine.js';
import { EngineVoice } from './engsnd.js';
// Mühərrik xarakteri: [əsas ton, sərtlik, dərinlik]
const ENG = [[1.12, 1.1, .8], [1.3, 1.2, .7], [.95, .8, .9], [.82, .8, 1.1], [.76, .9, 1.2], [1.1, 1, .8], [.7, 1.25, 1.4], [.98, 1, 1], [1.15, 1.2, .9], [1.4, 1.2, .7], [.72, .7, 1.1], [.6, 1.3, 1.5], [1.75, 1.3, .5], [.92, .9, .9], [.72, 1, 1.3], [1.9, .5, .4], [1.2, .85, .7], [1.02, 1.05, .9], [.66, 1.2, 1.4], [1.35, 1.35, .8],
  [.86, 1.25, 1.2], [1.08, 1.05, .85], [.88, .7, 1], [.98, .85, .9], [1.02, 1.05, 1], [.78, .75, 1.1], [.62, .85, 1.4], [.58, .7, 1.4], [1.45, 1.2, .7], [.7, 1.4, 1.4], [.94, .85, .95], [.6, 1.5, 1.6], [.9, .85, 1], [1.22, 1.25, .85], [2.1, .45, .4], [2.4, .5, .4], [.74, 1, 1.25], [.92, 1, 1], [.52, 1, 1.6], [1.25, 1.3, .85], [1.34, 1.35, 1], [2.2, .6, .5]];
// Stadionun öz səsi: [davamlı layın tezliyi, gücü, dalğalanma tezliyi, təsadüfi səslər]
const PLACE = { city: [180, .012, .05, 'car'], sea: [420, .05, .14, 'gull'], desert: [320, .03, .07, ''], mount: [480, .03, .09, 'bird'], neon: [120, .03, .2, 'zap'], blocks: [200, .012, .06, 'dog'], castle: [300, .014, .08, 'bird'], volcano: [70, .12, .11, 'rumble'], moon: [90, .03, .04, 'radio'], pyramids: [300, .032, .06, ''], sakura: [520, .016, .1, 'bird'], ice: [620, .035, .08, 'crack'], port: [260, .035, .12, 'ship'], jungle: [2600, .012, .5, 'bug'], lake: [520, .025, .13, 'bird'], metro: [170, .018, .05, 'car'], candy: [900, .006, .1, 'bell'], race: [200, .012, .07, 'zoom'], park: [240, .012, .07, 'waltz'], islands: [560, .034, .07, 'bell'] };

// Silindrlərin sırası: hər mühərrik növünün öz tərkibi var [dalğa, tona nisbəti, gücü]
const CYL = { v8: [['sawtooth', 1, .5], ['square', .5, .34], ['sawtooth', 1.5, .24], ['square', 3.02, .1]], l4: [['sawtooth', 1, .46], ['square', .5, .22], ['sawtooth', 2.01, .26], ['square', 4.02, .12]], v12: [['sawtooth', 1, .4], ['sawtooth', 1.5, .28], ['sawtooth', 3.01, .24], ['triangle', 6.02, .2]], ev: [['sine', 2, .5], ['triangle', 4.01, .3], ['sine', 6.03, .26], ['sine', 9.02, .16]], truck: [['square', .5, .5], ['sawtooth', 1, .4], ['square', 1.25, .2], ['sawtooth', 2.51, .14]] };
const cylOf = m => { const [t, , d] = ENG[m] || ENG[0]; return t > 1.85 ? 'ev' : t > 1.28 ? 'v12' : t < .68 || (t < .84 && d >= 1.1 && d < 1.3) ? 'truck' : d >= .95 ? 'v8' : 'l4'; };

export class Sound {
  get cv() { return this.out ? 0 : this.crowdV; } // açıq xəritədə tribuna yoxdur
  constructor() { this.ctx = null; this.vol = .7; this.crowdV = 1; this.engV = 1; this.phone = false; this.out = false; this.cars = []; this.max = 6; this.step = 0; this.nextDrum = 8; this.weak = false; this.live0 = 0; }
  // Davamlı səs layı: susanda səs xəttindən ayrılır ki, telefon onu boş yerə hesablamasın
  bed(g, v, tc = .06) { const t = this.ctx.currentTime; if (v > .0004) { g.offAt = 0; if (!g.con) { g.con = 1; g.connect(g.to || this.master); } } else if (g.con) { if (!g.offAt) g.offAt = t + tc * 7; else if (t > g.offAt) { g.con = 0; g.offAt = 0; g.disconnect(); return; } } else return; g.gain.setTargetAtTime(v, t, tc); }
  room(gain) { return this.live0 < (this.weak ? 14 : this.phone ? 26 : 90) || (gain > .12 && this.live0 < (this.weak ? 22 : this.phone ? 36 : 120)); } // eyni anda çalan qısa səslərin həddi
  limit(n) { if (this.max <= n) return; this.max = n; if (this.ctx) for (const e of this.cars.slice(n)) { for (const g of [e.out, e.ng, e.tg, e.tw]) g.gain.setTargetAtTime(0, this.ctx.currentTime, .05); setTimeout(() => e.pan.disconnect(), 400); } }
  start() { // yalnız istifadəçinin toxunuşundan sonra
    if (this.ctx) { this.ctx.resume(); return; } const C = window.AudioContext || window.webkitAudioContext; if (!C) return; let c; try { c = new C(this.phone ? { latencyHint: this.weak ? .16 : .09, ...(this.weak ? { sampleRate: 24000 } : {}) } : undefined); } catch { c = new C(); } this.ctx = c; // telefonda böyük bufer: prosessor məşğul olanda səs qırılmır
    this.master = c.createGain(); this.master.gain.value = this.vol; const dc = c.createDynamicsCompressor(); dc.threshold.value = -15; dc.ratio.value = 6; dc.attack.value = .004; dc.release.value = .16; this.master.connect(dc).connect(c.destination);
    const len = c.sampleRate * 3; this.noise = c.createBuffer(1, len, c.sampleRate); const d = this.noise.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    this.crowd = c.createGain(); this.crowd.gain.value = .05; this.crowdM = c.createGain(); this.crowdM.gain.value = this.cv; this.crowd.connect(this.crowdM).connect(this.master); // tribuna: iki zolaqlı uğultu
    for (const [f, q, g, rate] of [[420, .6, 1, .7], [950, .8, .5, .9]]) { const s = this.loop(rate), b = this.filter('bandpass', f, q), v = c.createGain(); v.gain.value = g; const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = .13 + f / 6000; lg.gain.value = g * .35; l.connect(lg).connect(v.gain); l.start(); s.connect(b).connect(v).connect(this.crowd); }
    this.rain = c.createGain(); this.rain.gain.value = 0; this.loop(1.3).connect(this.filter('highpass', 1800, .3)).connect(this.rain); this.setRain(this.rainV || 0);
    this.wind = c.createGain(); this.wind.gain.value = 0; this.windF = this.filter('bandpass', 500, .5); this.loop(.8).connect(this.windF).connect(this.wind);
    this.air = c.createGain(); this.air.gain.value = 0; this.airF = this.filter('bandpass', 340, .8); const gust = c.createOscillator(), gg = c.createGain(); gust.frequency.value = .11; gg.gain.value = 170; gust.connect(gg).connect(this.airF.frequency); gust.start(); this.loop(.5).connect(this.airF).connect(this.air); this.setWind(this.windV || 0); // havanın küləyi
    this.sq = c.createGain(); this.sq.gain.value = 0; this.sqF = this.filter('bandpass', 1150, 2.6); this.sqO = [1, 1.013, 1.5].map((m, i) => { const o = c.createOscillator(), g = c.createGain(); o.type = i > 1 ? 'triangle' : 'sawtooth'; o.frequency.value = 820 * m; g.gain.value = i > 1 ? .3 : .5; o.connect(g).connect(this.sqF); o.start(); return [o, m]; }); this.sqF.connect(this.sq); // təkərin cığıltısı
    this.dirt = c.createGain(); this.dirt.gain.value = 0; this.loop(.9).connect(this.filter('bandpass', 480, .6)).connect(this.dirt); // torpaq və qar xışıltısı
    this.place = c.createGain(); this.place.gain.value = 0; this.placeF = this.filter('bandpass', 300, .6); this.placeL = c.createOscillator(); this.placeG = c.createGain(); this.placeG.gain.value = 0; this.placeL.connect(this.placeG).connect(this.place.gain); this.placeL.start(); this.loop(.6).connect(this.placeF).connect(this.place).connect(this.master); this.setPlace(this.bg);
    for (let i = 0; i < this.max; i++) {
      const out = c.createGain(), lp = this.filter('lowpass', 500, 1.2), pan = c.createStereoPanner ? c.createStereoPanner() : c.createGain(); out.gain.value = 0;
      const o = CYL.v8.map(([t, m, g]) => { const x = c.createOscillator(), v = c.createGain(); x.type = t; v.gain.value = g; x.connect(v).connect(lp); x.start(); return [x, m, v]; }), thin = this.phone && (i > 0 || this.weak); // telefonda yalnız öz maşınının tam səsi var
      const lane = (rate, type, f, q) => { const g = c.createGain(), b = this.filter(type, f, q); g.gain.value = 0; if (!thin) { this.loop(rate).connect(b).connect(g); g.to = pan; } return [g, b]; }; lp.connect(out).connect(pan).connect(this.master);
      const [ng, nf] = lane(1.1, 'bandpass', 700, .7), [tg] = lane(1.6, 'bandpass', 1900, 3), t = c.createOscillator(), tw = c.createGain(); tw.gain.value = 0; t.type = 'sine'; if (!thin) { t.connect(tw); tw.to = pan; t.start(); } // turbo fiti
      this.cars.push({ out, lp, o, ng, nf, tg, t, tw, pan, rpm: 60 });
    }
  }
  loop(rate) { const s = this.ctx.createBufferSource(); s.buffer = this.noise; s.loop = true; s.playbackRate.value = rate; s.start(0, Math.random() * 2); return s; }
  filter(t, f, q) { const b = this.ctx.createBiquadFilter(); b.type = t; b.frequency.value = f; b.Q.value = q; return b; }
  setVolume(v) { this.vol = v; if (this.ctx) this.master.gain.setTargetAtTime(v, this.ctx.currentTime, .05); }
  setCrowd(v) { this.crowdV = v; if (this.ctx) this.crowdM.gain.setTargetAtTime(this.cv, this.ctx.currentTime, .05); }
  setRain(v) { this.rainV = v; if (this.ctx) this.bed(this.rain, v * .05, .5); }

  setWind(v) { this.windV = v; if (this.ctx) this.bed(this.air, this.weak ? 0 : v * .16, .8); }
  setPlace(bg, out = this.out) { this.bg = bg; this.out = out; if (this.ctx) this.crowdM.gain.setTargetAtTime(this.cv, this.ctx.currentTime, .2); const p = PLACE[bg]; if (!this.ctx || !p) return; this.placeF.frequency.value = p[0]; this.placeL.frequency.value = p[2]; this.live(this.on); }
  live(v) { this.on = v; const p = PLACE[this.bg]; if (!this.ctx || !p) return; const t = this.ctx.currentTime; this.place.gain.setTargetAtTime(v ? p[1] : 0, t, .4); this.placeG.gain.setTargetAtTime(v ? p[1] * .6 : 0, t, .4); }
  oddity(kind) { // stadionun ətrafından gələn təsadüfi səslər
    const r = Math.random, T = (a, b, g, d, w, at) => this.tone(a, b, g, d, w, at); if (kind === 'bird') for (let i = 0, n = 3 + r() * 4 | 0, f = 2400 + r() * 1500; i < n; i++) T(f, f * (1.1 + r() * .4), .012, .07, 'sine', i * .11);
    else if (kind === 'gull') for (let i = 0; i < 3; i++) T(1500, 900, .014, .24, 'triangle', i * .3); else if (kind === 'car') T(330 + r() * 120, 320, .012, .35, 'sawtooth'); else if (kind === 'zap') { T(2200, 160, .012, .18, 'sawtooth'); this.burst(4000, 2, .014, .1); } else if (kind === 'dog') for (const d of [0, .26]) { T(420, 240, .022, .1, 'sawtooth', d); this.burst(900, 1, .02, .08, 'bandpass', 400, d); }
    else if (kind === 'rumble') { this.burst(90, .4, .3, 2.2, 'lowpass', 34); T(44, 28, .16, 1.8); } else if (kind === 'radio') { for (let i = 0; i < 4; i++) T(1200 + r() * 700, 1300, .01, .06, 'square', i * .1); this.burst(2400, 3, .016, .3, 'bandpass', 0, .42); } else if (kind === 'crack') { this.burst(3200, 3, .05, .06); this.burst(700, 1, .06, .5, 'lowpass', 90, .04); } else if (kind === 'ship') { T(98, 96, .05, 1.8, 'sawtooth'); T(147, 145, .03, 1.8, 'sawtooth'); }
    else if (kind === 'bug') for (let i = 0; i < 10; i++) T(4300, 4200, .006, .03, 'triangle', i * .06); else if (kind === 'bell') [1047, 1319, 1568, 2093].forEach((f, i) => T(f, f, .012, .6, 'sine', i * .14)); else if (kind === 'zoom') { T(520, 210, .02, 1.3, 'sawtooth'); this.burst(900, .8, .03, 1.2, 'bandpass', 300); } else if (kind === 'waltz') [392, 523, 659, 392, 587, 698, 392, 659, 784].forEach((f, i) => T(f, f, i % 3 ? .008 : .014, .22, 'square', i * .2));
  }

  // Maşının mühərriki: öz yığdığı və ya zavod variantı. Elektrik maşınlarda əvvəlki fit qalır
  voice(e, i, model, en, nz = 0) { let s = en || stockOf(model); if (s && nz && s.tip !== nz) { if (e.nz?.[0] !== s || e.nz[1] !== nz) e.nz = [s, nz, { ...s, tip: nz }]; s = e.nz[2]; } if (!s) { if (e.ev) { e.ev.close(); e.ev = null; } return null; } e.ev ??= new EngineVoice(this.ctx, e.pan, this.phone && (i > 0 || this.weak) || this.weak ? 1 : 0); e.ev.set(s); return s; }
  engine(i, car, model, dist, side, on, mine, dt, en, nz = 0) {
    const e = this.cars[i]; if (!e) return; e.w = (e.w || 0) + dt; if (e.w < this.step) return; dt = e.w; e.w = 0; const t = this.ctx.currentTime, sp = Math.hypot(car.v[0], car.v[1], car.v[2]), near = on && !(car.dead > 0) && !(car.hp <= 0) ? 1 / (1 + dist * dist * .008) : 0, [tone, bite, deep] = ENG[model] || ENG[0], th = Math.abs(car.in.th);
    if (e.m !== model) { e.m = model; CYL[cylOf(model)].forEach(([w, m, g], k) => { const q = e.o[k]; q[0].type = w; q[1] = m; q[2].gain.setTargetAtTime(g * (k === 3 && this.phone ? 2 : 1), t, .03); }); }
    // Dövrlər fizikadakı real ötürücüdən gəlir
    const rev = Math.max(0, revOf(car, sp) * 1.25 - .25), eng = this.voice(e, i, model, en, nz);
    const slipW = car.ground ? car.wsp || 0 : 0, want = (46 + (slipW > .3 && sp < 12 ? 20 + slipW * 88 : car.lc > 0 && sp < 1 ? 12 + car.lc * 92 : sp < .5 ? th * 18 : 26 + rev * 74 + car.gear * 5) + (car.ground ? 0 : 24)) * tone * (car.shiftT > 0 ? [.92, .68, .74, .95, .84][car.stat?.box | 0] : 1); e.rpm += (want - e.rpm) * Math.min(1, dt * 11);
    for (const [o, m] of e.o) o.frequency.setTargetAtTime(e.rpm * m, t, .02); e.lp.frequency.setTargetAtTime((420 + e.rpm * 8 + th * 900) * bite * (this.phone ? 1.6 : 1), t, .04); e.out.gain.setTargetAtTime(eng ? 0 : near * (mine ? .15 + th * .13 : .09 + th * .07) * (.7 + .3 * deep) * this.engV, t, .05);
    if (!!eng !== !!e.dis) { e.dis = !!eng; eng ? e.out.disconnect() : e.out.connect(e.pan); } // köhnə səs xətti işləmirsə, hesablanmır
    if (eng) { const w0 = slipW > .3 && sp < 20 ? .32 + slipW * .64 : car.lc > 0 && sp < 1 ? Math.min(1, car.lc) : revOf(car, sp), cut = car.shiftT > 0 ? [.94, .72, .78, .96, .88][car.stat?.box | 0] : 1, lim = w0 > .985 && th > .5 ? (Math.floor(t * 17) & 1 ? .93 : 1) : 1, w = Math.max(eng.idle, eng.rev * Math.min(1, w0) * cut * lim) + (car.ground ? 0 : th * eng.rev * .12); e.r2 = (e.r2 || eng.idle) + (w - (e.r2 || eng.idle)) * Math.min(1, dt * (car.shiftT > 0 ? 24 : 13)); e.ev.play(Math.max(eng.idle * .8, e.r2), on ? (lim < 1 || (car.shiftT > 0 && car.stat?.box) ? .25 : Math.max(car.boosting ? 1 : 0, th * (car.in.th > 0 ? 1 : .5))) : 0, near * (mine ? .5 : .34) * this.engV); }
    this.bed(e.ng, (car.spool || 0) * near * .36, .04); e.nf.frequency.setTargetAtTime(500 + (car.spool || 0) * 700, t, .05); this.bed(e.tg, !mine && car.ground && !(car.kind > 1) && Math.abs(car.slip) > 4 ? near * Math.min(.14, Math.abs(car.slip) * .012) : 0, .05);
    const psi = car.psi || 0; const wh = eng ? (eng.boost ? eng.wh / 100 * (eng.boost === 2 ? 1.5 : 1) : 0) : 1; const sc = eng?.boost === 2, ty = sc ? 'triangle' : 'sine'; if (e.t.type !== ty) e.t.type = ty; e.t.frequency.setTargetAtTime((sc ? 420 + rev * 3900 : 1300 + psi * 1700 + rev * 1500) / (eng ? eng.ts ** .4 : 1), t, .09); this.bed(e.tw, mine ? near * (sc ? (.008 + .055 * rev) * (.3 + .7 * Math.max(0, th)) : Math.min(.075, psi * .042)) * this.engV * wh : 0, .07); /* kompressor dövrlə ulayır, klapan səsi çıxarmır */
    if (mine) { // sürüşən təkər: quru yolda cığıltı, torpaqda və qarda xışıltı
      const s = car.ground && on ? Math.max(Math.min(1, Math.max(0, Math.abs(car.slip) - 2.6) / 11), slipW * .95, car.in.th < 0 && sp > 14 ? .35 : 0) : 0, soft = car.kind > 1; this.bed(this.sq, soft ? 0 : s * (car.kind === 1 ? .05 : .15), .05); const f = 640 + s * 420 + Math.min(300, sp * 8) + Math.sin(t * 23) * 26; for (const [o, m] of this.sqO) o.frequency.setTargetAtTime(f * m, t, .04); this.sqF.frequency.setTargetAtTime(f * 1.35, t, .05);
      this.bed(this.dirt, car.ground && on ? (soft ? Math.min(.2, sp * .004 + s * .16) : 0) : 0, .07);
    } if (e.pan.pan) e.pan.pan.setTargetAtTime(Math.max(-.8, Math.min(.8, side)), t, .05);
    if (mine && on) { const now = this.ctx.currentTime; if (((e.th > .8 && th < .25) || (car.shiftT > 0 && !e.sh)) && psi > .32 && now - (e.bo || 0) > .55) { e.bo = now; this.blowoff(Math.min(1.5, psi * .95) * (eng ? eng.bv / 100 : 1), eng ? (eng.boost & 1 ? eng.bov : 0) : 3); } e.sh = car.shiftT > 0; e.th = th; const sl = car.ground && Math.abs(car.slip) > 7; if (sl && !e.sl && sp > 8) this.chirp(Math.min(1, Math.abs(car.slip) / 16)); e.sl = sl; }
    if (mine && on && car.fl & 15 && car.ground && sp > 2.5 && t > (e.rim || 0)) { e.rim = t + Math.max(.075, 1.5 / sp); this.burst(240 + Math.random() * 120, 1.4, .16, .06, 'bandpass', 100); if (car.kind < 2) this.burst(2600 + Math.random() * 1300, 5, .05, .07); } // disk yolu döyəcləyir
    if (mine) { this.bed(this.wind, on ? Math.max(0, sp - 18) * .0045 : 0, .1); this.windF.frequency.setTargetAtTime(350 + sp * 18, t, .1); }
  }
  quiet() { if (!this.ctx) return; const t = this.ctx.currentTime; for (const e of this.cars) e.ev?.mute(); for (const e of this.cars) for (const g of [e.out, e.ng, e.tg, e.tw, this.sq, this.dirt]) g.gain.setTargetAtTime(0, t, .06); this.wind.gain.setTargetAtTime(0, t, .06); }
  ambience(dt, live) { // vaxtaşırı təbil və əl çalma ritmi
    if (this.ctx && live !== !!this.on) this.live(live); if (live && (this.nextOdd = (this.nextOdd ?? 4) - dt) < 0) { this.nextOdd = 5 + Math.random() * 9; const k = PLACE[this.bg]?.[3]; if (k) this.oddity(k); }
    if (!this.ctx || !live || (this.nextDrum -= dt) > 0) return; this.nextDrum = 14 + Math.random() * 16; const v = .1 * this.cv; if (v < .01) return;
    const beat = [[0, .32, .64, .8, .96], [0, .25, .5, 1], [0, .5, .75, 1.1], [0, .16, .32, .64, .96]][Math.random() * 4 | 0]; if (Math.random() < .35) this.chant(v); for (let r = 0; r < 3; r++) for (const b of beat) { const d = r * 1.3 + b; this.tone(92, 50, v, .16, 'sine', d); this.burst(1500, .8, v * .5, .07, 'bandpass', 0, d); }
  }

  burst(freq, q, gain, dur, type = 'bandpass', to, delay = 0) {
    if (!this.ctx || !this.room(gain)) return; const t = this.ctx.currentTime + delay, s = this.ctx.createBufferSource(); this.live0++; s.onended = () => { this.live0--; }; const f = this.filter(type, freq, q), g = this.ctx.createGain(); s.buffer = this.noise; if (to) { f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(to, t + dur); }
    g.gain.setValueAtTime(Math.max(.0007, gain), t); g.gain.exponentialRampToValueAtTime(.0006, t + dur); s.connect(f).connect(g).connect(this.master); s.start(t, Math.random() * 2, dur + .05);
  }
  tone(f0, f1, gain, dur, type = 'sine', delay = 0) {
    if (!this.ctx || !this.room(gain)) return; const t = this.ctx.currentTime + delay, o = this.ctx.createOscillator(); this.live0++; o.onended = () => { this.live0--; }; const g = this.ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0007, gain), t + .008); g.gain.exponentialRampToValueAtTime(.0006, t + dur); o.connect(g).connect(this.master); o.start(t); o.stop(t + dur + .05);
  }
  // Əlavə effektlər
  back() { this.tone(760, 520, .05, .08, 'triangle'); }
  toggle(v) { this.tone(v ? 700 : 900, v ? 1050 : 620, .05, .07, 'triangle'); this.burst(3800, 3, .03, .03); }
  swap() { this.burst(1400, .8, .1, .16, 'bandpass', 3000); this.tone(240, 330, .09, .12, 'triangle'); }
  spray() { this.burst(5200, .7, .07, .32, 'highpass', 7000); }
  crank(tone = 1) { for (let i = 0; i < 4; i++) this.tone(120 * tone, 92 * tone, .09, .09, 'sawtooth', i * .11); this.burst(300, .6, .3, .5, 'lowpass', 90, .46); this.tone(60 * tone, 150 * tone, .24, .4, 'sawtooth', .46); this.tone(150 * tone, 72 * tone, .2, .7, 'sawtooth', .84); }
  blowoff(k, kind = 3) { if (!kind || k < .02) return; if (kind & 1) { this.burst(3900, 1.1, .2 * k, .34, 'bandpass', 1200); this.burst(6200, 1, .08 * k, .22, 'highpass', 3000, .03); } if (kind & 2) for (let i = 0, n = kind > 2 ? 4 : 8; i < n; i++) this.burst(2300 - i * 170, 3, (.17 - i * .014) * k, .045, 'bandpass', 700, (kind > 2 ? .1 : 0) + i * (.05 + i * .004)); } // klapan "pşşş", sonra qısa titrəyiş
  stall() { for (let i = 0; i < 5; i++) { this.tone(104 - i * 5, 74 - i * 4, .1, .1, 'sawtooth', i * .15); this.burst(420, .8, .07, .08, 'lowpass', 160, i * .15); } this.burst(240, .6, .12, .3, 'lowpass', 70, .78); } // starter fırlanır, mühərrik işə düşmür
  repair() { for (let i = 0; i < 6; i++) this.burst(2600 + i * 160, 7, .1, .045, 'bandpass', 0, i * .07); this.tone(900, 1350, .06, .12, 'triangle', .46); this.crank(1); }
  grind() { for (let i = 0; i < 7; i++) this.burst(1500 + Math.random() * 900, 5, .16, .035, 'bandpass', 0, i * .035); this.tone(190, 150, .09, .26, 'sawtooth'); }
  knock(k) { this.tone(170, 80, .2 * k, .13, 'triangle'); this.burst(780, .9, .2 * k, .12); this.burst(2600, 1.4, .07 * k, .08); }
  tyre(k) { this.burst(700, .4, .95 * k, .3, 'lowpass', 90); this.tone(170, 34, .8 * k, .24); this.burst(3600, .8, .45 * k, .09); this.leak(k * .8); for (let i = 0; i < 5; i++) this.burst(300 + i * 40, 1.6, .22 * k, .06, 'bandpass', 0, .22 + i * .09); }
  leak(k) { this.burst(5200, .7, .16 * k, .9, 'highpass', 2600, .04); }
  dent(d, k) { const v = Math.min(1, d / 9) * k; this.burst(1300, .7, .4 * v, .16, 'bandpass', 300); this.tone(130, 52, .34 * v, .16, 'square'); if (d > 3) this.metal(v * .8); }
  part(kind, k) { if (kind === 3) this.glass(k * 1.1); else { this.metal(k); for (let i = 0; i < 3; i++) this.tone(420 - i * 60, 260, .08 * k, .09, 'square', .28 + i * .16); if (kind === 1) this.glass(k * .7); } }
  broke(k) { this.burst(500, .6, .4 * k, .9, 'bandpass', 120); for (let i = 0; i < 6; i++) this.tone(120 - i * 11, 70 - i * 6, .16 * k, .12, 'sawtooth', i * .13); }
  // Axındakı maşının siqnalı: 0 qısa, 1 uzun, 2 iki dəfə; bus: qalın səs
  honk(kind, k, bus, p = 1) { if (kind === 3) { this.tone(760 * p, 1180 * p, .05 * k, .26, 'square'); this.tone(764 * p, 1172 * p, .045 * k, .26, 'sawtooth'); this.tone(560 * p, 560 * p, .05 * k, .24, 'square', .31); return; } const f = bus ? 185 : 392 * p, L = kind === 1 ? .95 : kind === 2 ? .16 : .32, one = at => { for (const m of [1, 1.26]) { this.tone(f * m, f * m * .992, .075 * k, L, 'sawtooth', at); if (!this.weak) this.tone(f * m * .5, f * m * .5, .05 * k, L, 'square', at); } }; one(0); if (kind === 2) one(.26); }
  yell() { const f = 460 + Math.random() * 260; this.tone(f, f * 1.45, .035, .16, 'sawtooth'); this.tone(f * 1.5, f * 1.1, .02, .22, 'triangle', .1); }
  chirp(k) { this.burst(2300, 7, .16 * k, .2, 'bandpass', 1500); this.tone(1180, 860, .03 * k, .18, 'sawtooth'); }
  glass(k) { for (let i = 0; i < 6; i++) this.tone(2600 + Math.random() * 3200, 2200 + Math.random() * 2000, .035 * k, .1 + Math.random() * .2, 'triangle', Math.random() * .16); this.burst(5600, .8, .16 * k, .3, 'highpass', 8000); }
  metal(k) { for (const f of [311, 497, 823, 1390]) this.tone(f * (.94 + Math.random() * .12), f * .9, .06 * k, .3, 'square', Math.random() * .03); }
  net(k) { this.burst(1500, .7, .3 * k, .45, 'bandpass', 500); this.burst(4200, .8, .1 * k, .3, 'highpass', 2500, .05); }
  whoosh(k) { this.burst(500, .9, .24 * k, .4, 'bandpass', 1900); }
  flip(k) { this.burst(700, 1, .2 * k, .28, 'bandpass', 2600); this.tone(260, 520, .06 * k, .2, 'triangle'); }
  ooh(v = .1) { v *= this.cv; for (let i = 0; i < 7; i++) { const f = 190 + i * 34 + Math.random() * 20; this.tone(f * 1.18, f * .8, v * .35, .9 + Math.random() * .3, 'sawtooth', Math.random() * .08); } this.burst(620, 1.4, v * 2, 1, 'bandpass', 380); }
  clap(v = .1) { v *= this.cv; const n = this.phone ? 4 : 1; for (let i = 0; i < 46; i += n) this.burst(1300 + Math.random() * 1400, 1.6, v * (.3 + Math.random() * .7) * (1 - i / 60), .035, 'bandpass', 0, i * .04 + Math.random() * .06); }
  chant(v) { [[196, .3, 0], [196, .3, .36], [247, .5, .72], [220, .3, 1.3], [196, .7, 1.66]].forEach(([f, d, at]) => { for (const m of [1, 1.01, 1.5]) this.tone(f * m, f * m * .98, v * .28, d, 'sawtooth', at); }); }
  heart() { this.tone(64, 40, .5, .13); this.tone(58, 36, .36, .15, 'sine', .17); }
  slow(on) { this.tone(on ? 620 : 130, on ? 90 : 560, .16, .5, 'triangle'); this.burst(on ? 2400 : 300, .7, .14, .5, 'bandpass', on ? 260 : 2600); }
  rewind() { for (let i = 0; i < 9; i++) this.tone(420 + i * 130, 640 + i * 130, .04, .05, 'square', i * .035); }
  confetti() { this.burst(1800, .8, .22, .1); this.burst(6000, .6, .08, .7, 'highpass', 4000, .06); }
  levelup() { [523, 659, 784, 1047, 1319].forEach((f, i) => { this.tone(f, f, .11, .3, 'triangle', i * .09); this.tone(f * 2, f * 2, .04, .3, 'sine', i * .09); }); }
  victory() { for (const [f, d, at] of [[392, .16, 0], [392, .16, .18], [392, .16, .36], [523, .5, .54], [466, .3, 1.08], [523, .22, 1.4], [659, .9, 1.64]]) for (const m of [1, 1.26, 1.5]) this.tone(f * m, f * m, .07, d, 'sawtooth', at + .3); this.clap(.12); }
  defeat() { for (const [f, d, at] of [[392, .4, 0], [370, .4, .42], [349, .4, .84], [311, 1.1, 1.26]]) for (const m of [1, 1.19]) this.tone(f * m, f * m * .985, .07, d, 'triangle', at + .3); this.ooh(.06); }
  launch(p) { this.burst(420, .7, .5, .5, 'bandpass', 2400); this.tone(90, 260, .34, .5, 'sawtooth'); this.chirp(1); if (p > 1) this.backfire(1); }
  buy() { this.tone(988, 988, .09, .07, 'square'); this.tone(1319, 1319, .09, .1, 'square', .07); this.tone(1760, 1760, .09, .3, 'square', .16); this.burst(5000, 2, .06, .2, 'highpass', 0, .16); }
  ready() { this.tone(1320, 1760, .05, .14, 'sine'); }
  coin() { this.tone(988, 988, .08, .07, 'square'); this.tone(1319, 1319, .08, .3, 'square', .07); }
  click() { this.tone(880, 1180, .06, .06, 'triangle'); }
  hit(p, k) { const v = Math.min(1, p / 28) * k; this.tone(165, 48, .9 * v, .24); this.burst(900, .6, .7 * v, .11); if (p > 22) this.cheer(.12, 1.2); if (p > 14) this.tone(420, 150, .22 * v, .09, 'triangle'); if (p > 30) this.burst(200, .5, .6 * v, .4, 'lowpass', 40); }
  bounce(p, k) { this.tone(125, 58, Math.min(.4, p * .02) * k, .16); }
  crash(p, k) { const v = Math.min(1, p / 25) * k; this.burst(2400, .9, .6 * v, .25, 'bandpass', 500); this.tone(90, 40, .6 * v, .2); if (p > 9) this.metal(v); if (p > 18) this.glass(v); }
  demo(k) { this.burst(700, .4, .9 * k, .9, 'lowpass', 60); this.tone(110, 30, .8 * k, .7); this.burst(3200, 1, .3 * k, .4, 'bandpass', 900); this.glass(k); this.metal(k); this.burst(180, .4, .5 * k, 1.8, 'lowpass', 34, .12); this.cheer(.2, 1.5); }
  post(k) { this.tone(640, 610, .35 * k, .7, 'triangle'); this.tone(1530, 1490, .18 * k, .5); this.tone(2710, 2690, .07 * k, .9); this.ooh(.12); }
  pad(big) { this.tone(big ? 420 : 620, big ? 1250 : 990, .13, big ? .3 : .12, 'triangle'); }
  jump(k) { this.burst(500, .8, .22 * k, .16, 'bandpass', 1500); }
  // Hər qutunun öz səsi: avtomat yumşaq, robot zərbəli, mexanika iki klik, ikili mufta qısa "prr", sekvental sərt metal
  shift(k, up = 1, box = 2) {
    if (box === 0) { this.tone(up ? 150 : 110, up ? 95 : 140, .07 * k, .16); this.burst(500, .8, .06 * k, .14, 'lowpass', 180); }
    else if (box === 1) { this.burst(3400, .9, .07 * k, .16, 'highpass', 1800); this.tone(130, 58, .2 * k, .13, 'triangle', .1); this.burst(900, 1.2, .16 * k, .06, 'bandpass', 400, .12); }
    else if (box === 2) { this.burst(1900, 1.4, .15 * k, .05, 'bandpass', 700); this.tone(190, 110, .1 * k, .06, 'square'); this.burst(2700, 2, .15 * k, .045, 'bandpass', 900, .1); this.tone(150, 80, .12 * k, .07, 'square', .1); }
    else if (box === 3) { for (let i = 0; i < 3; i++) this.burst(330 - i * 40, 1.1, .2 * k, .035, 'bandpass', 140, i * .026); this.tone(up ? 240 : 160, up ? 130 : 230, .06 * k, .06, 'sawtooth'); }
    else { this.burst(2300, 2.2, .3 * k, .035, 'bandpass', 900); this.tone(310, 90, .2 * k, .07, 'square'); this.burst(4200, 4, .1 * k, .05, 'bandpass', 0, .02); }
  }
  // 2-ci mərhələdən sonra egzozun çırtıltısı
  crackle(k, s) { this.burst(190 + Math.random() * 190, .8, (.2 + s * .1) * k, .05 + Math.random() * .04, 'lowpass', 70); this.burst(1300 + Math.random() * 1500, 1, (.09 + s * .04) * k, .035); }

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
    const n = [[[440, .35, 0], [554, .35, 0]], [[155, .7, 0], [196, .7, 0], [233, .7, 0]], [[392, .16, 0], [523, .3, .18]], [[330, .22, 0], [262, .4, .2]], [[523, .12, 0], [659, .12, .13], [784, .12, .26], [1047, .3, .39]], [], [[277, .9, 0], [330, .9, 0], [370, .9, 0], [440, .9, 0]], [[1760, .08, 0], [1320, .08, .09], [990, .08, .18], [740, .14, .27]],
      [[82, 1.5, 0], [123, 1.5, 0], [165, 1.5, 0]], [[220, .09, 0], [880, .06, .1], [330, .09, .17], [1100, .06, .27], [165, .2, .34]], [[392, .1, 0], [392, .1, .13], [392, .1, .26], [523, .5, .39], [659, .5, .39], [784, .5, .39]], [], [], [[1200, .1, 0], [900, .1, .1], [1500, .1, .2], [700, .1, .3], [1800, .24, .4]],
      [[587, .14, 0], [659, .1, .14], [698, .22, .24], [659, .1, .46], [587, .1, .56], [554, .12, .66], [587, .5, .78]], [], [[523, .05, 0], [659, .05, .06], [784, .05, .12], [1047, .05, .18], [784, .05, .24], [1047, .05, .3], [1319, .16, .36]], [], [[110, .5, 0], [165, .5, 0], [110, .7, .62], [165, .7, .62]], [[392, .2, 0], [523, .2, .22], [523, .1, .44], [587, .1, .55], [659, .34, .66], [523, .34, 1.02]]][kind] || [];
    for (const [f, d, t] of n) this.tone(f, f * .995, .13 * k, d, 'sawtooth', t); if (kind === 11) for (const d of [0, .24]) { this.tone(620, 300, .2 * k, .15, 'square', d); this.burst(1100, 4, .2 * k, .13, 'bandpass', 600, d); } if (kind === 15) for (const [a, b, d, at] of [[700, 900, .14, 0], [900, 820, .1, .18], [880, 1250, .3, .32], [1250, 640, .5, .62]]) { this.tone(a, b, .16 * k, d, 'sawtooth', at); this.tone(a * 2, b * 2, .05 * k, d, 'square', at); } if (kind === 17) for (const at of [0, .34, .68]) for (const [m, g] of [[1, .2], [2.76, .1], [5.4, .05]]) this.tone(1050 * m, 1046 * m, g * k, .5, 'sine', at); if (kind === 12) { this.tone(150, 32, .8 * k, 1); this.tone(75, 30, .5 * k, 1.1, 'triangle'); } if (kind === 5) for (let i = 0; i < 3; i++) { this.tone(520, 980, .12 * k, .22, 'triangle', i * .44); this.tone(980, 520, .12 * k, .22, 'triangle', i * .44 + .22); }
  }
  cheer(g, dur) { if (!this.ctx) return; const p = this.crowd.gain, t = this.ctx.currentTime; p.cancelScheduledValues(t); p.setTargetAtTime(g, t, .12); p.setTargetAtTime(.05, t + dur, 1.3); }
  goal() { this.clap(.1); this.confetti(); this.burst(260, .5, 1.1, 1.6, 'lowpass', 50); this.tone(80, 28, 1, 1.1); this.cheer(.55, 3.2); for (const [f, d] of [[233, .1], [233, .5], [311, .9]]) for (const m of [1, 1.5, 2]) this.tone(f * m, f * m * .995, .09, d > .8 ? 1.5 : .34, 'sawtooth', d); }
}
