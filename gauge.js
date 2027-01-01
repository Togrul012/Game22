// Telefonun speedometri. Siferblat bir dəfə çəkilir, əqrəb isə yalnız CSS ilə fırlanır: hər kadrda kətan yenidən çəkilmir, ona görə oyun ilişmir
import { tyres4, turboIcon, discTemp, engTemp } from './hudpc.js';
const $ = id => document.getElementById(id), A0 = -128, AW = 256, F = '"Barlow Condensed",sans-serif';
export class Gauge {
  constructor() { this.root = $('gauge'); this.face = $('gF'); this.info = $('gInfo'); this.nd = $('gN'); this.sp = $('gS'); this.un = $('gU'); this.gr = $('gG'); this.ni = $('gB').firstElementChild; this.nb = $('gB'); this.o = {}; this.at = 0; }
  paint(red) { // siferblat
    const c = this.face.getContext('2d'), R = 156; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 320, 320); c.translate(160, 160); const g = c.createRadialGradient(0, -30, 20, 0, 0, R); g.addColorStop(0, 'rgba(34,38,46,.9)'); g.addColorStop(1, 'rgba(8,10,14,.9)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, R, 0, 7); c.fill(); c.lineWidth = 4; c.strokeStyle = 'rgba(214,222,234,.6)'; c.beginPath(); c.arc(0, 0, R - 3, 0, 7); c.stroke();
    const a = k => (A0 + AW * k - 90) * Math.PI / 180; c.lineWidth = 11; c.strokeStyle = '#ff3b22'; c.beginPath(); c.arc(0, 0, R - 15, a(red), a(1)); c.stroke(); c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let i = 0; i <= 40; i++) { const k = i / 40, big = i % 5 === 0, q = a(k), r0 = R - 10, r1 = R - (big ? 32 : 20); c.strokeStyle = k >= red ? '#ff8b78' : '#f2f5f8'; c.lineWidth = big ? 5 : 2; c.beginPath(); c.moveTo(Math.cos(q) * r0, Math.sin(q) * r0); c.lineTo(Math.cos(q) * r1, Math.sin(q) * r1); c.stroke(); if (big) { c.fillStyle = k >= red ? '#ff8b78' : '#f2f5f8'; c.font = `800 30px ${F}`; c.fillText(i / 5, Math.cos(q) * (R - 50), Math.sin(q) * (R - 50) + 2); } }
  }
  set(k, v, f) { if (this.o[k] !== v) { this.o[k] = v; f(v); } }
  frame(rev) { this.set('r', Math.round(rev * 400), v => { this.nd.style.transform = `rotate(${A0 + AW * v / 400}deg)`; }); } // hər kadr: yalnız əqrəb
  draw(kmh, gear, nos, on, shift, c, man, unit, psi, now) {
    this.set('f', .88, v => this.paint(v)); this.set('s', Math.min(999, kmh), v => { this.sp.textContent = v; }); this.set('u', unit, v => { this.un.textContent = v; }); this.set('g', (man ? 'M' : '') + gear, v => { this.gr.textContent = v; }); this.set('h', shift, v => this.gr.classList.toggle('sh', v));
    this.set('n', Math.round(nos / 2), v => { this.ni.style.transform = `scaleX(${v / 50})`; }); this.set('k', on ? 2 : nos < 15 ? 1 : 0, v => { this.nb.className = ['', 'dry', 'on'][v]; });
    if (now - this.at < .35) return; const id = [c.T.map(q => Math.round(q / 3)), c.A.map(q => Math.round(q * 10)), c.fl, c.B.map(q => Math.round(q / 15)), Math.round(c.E), Math.round(c.psi * 5), Math.ceil(c.hp), Math.round((c.df + c.dr * 3 + c.dl * 7 + c.dR * 13) * 9), psi, unit].join(); if (id === this.o.i) return; this.o.i = id; this.at = now; this.side(c, psi);
  }
  side(c, psi) { // təkərlər, əyləc, mühərrik, turbo və can: saniyədə ən çox üç dəfə
    const d = this.ic ??= this.info.getContext('2d', { willReadFrequently: true }); d.clearRect(0, 0, 256, 250); d.fillStyle = 'rgba(10,12,15,.68)'; for (const [y, h] of [[0, 96], [102, 44], [152, 44], [202, 44]]) { d.beginPath(); d.roundRect(0, y, 256, h, 12); d.fill(); }
    tyres4(d, 128, 48, 1, { T: c.T, A: c.A, fl: c.fl, psi, dmg: [c.df, c.dr, c.dl, c.dR] }); discTemp(d, 34, 124, c.B); engTemp(d, 34, 173, c.E); d.textBaseline = 'middle'; d.textAlign = 'left'; turboIcon(d, 150, 173, 11, '#8fdcff', 0); d.fillStyle = '#eef6ff'; d.font = `800 28px ${F}`; d.fillText(psi ? Math.round(c.psi * 14.5) : c.psi.toFixed(1), 172, 175);
    const hp = Math.ceil(c.hp), hc = hp > 60 ? '#5fe58b' : hp > 30 ? '#ffb347' : '#ff5236'; d.fillStyle = hc; d.fillRect(30.5, 213, 7, 22); d.fillRect(23, 220.5, 22, 7); d.fillText(hp + '%', 54, 226); d.fillStyle = 'rgba(255,255,255,.16)'; d.fillRect(122, 219, 118, 10); d.fillStyle = hc; d.fillRect(122, 219, 118 * hp / 100, 10);
  }
  reset() { this.o = {}; this.at = 0; }
}