// Telefonun speedometri: rəqəmli göstərici, yanında balaca əqrəbli dövrölçən. Sabit hissələr bir dəfə çəkilir, əqrəb yalnız CSS ilə fırlanır,
// rəqəmlər isə yalnız dəyişəndə kiçik kətanda yenilənir: hər kadrda böyük kətan çəkilmir, ona görə oyun ilişmir
import { tyres4, turboIcon, discTemp, engTemp } from './hudpc.js';
const $ = id => document.getElementById(id), A0 = -135, AW = 270, F = '"Barlow Condensed",sans-serif', LIME = '#b9f227', K = 1.25, SEG = [0x77, 0x24, 0x5d, 0x6d, 0x2e, 0x6b, 0x7b, 0x25, 0x7f, 0x6f];
function digit(c, x, y, h, n, on = '#f4f6f4') { // hissələr: 1 yuxarı, 2 sol yuxarı, 4 sağ yuxarı, 8 orta, 16 sol aşağı, 32 sağ aşağı, 64 aşağı
  const w = h * .52, t = h * .14, g = t * .2, m = n < 0 ? 0 : SEG[n], l = h / 2, H = (px, py) => { c.moveTo(px + g, py); c.lineTo(px + t / 2 + g, py - t / 2); c.lineTo(px + w - t / 2 - g, py - t / 2); c.lineTo(px + w - g, py); c.lineTo(px + w - t / 2 - g, py + t / 2); c.lineTo(px + t / 2 + g, py + t / 2); c.closePath(); }, V = (px, py) => { c.moveTo(px, py + g); c.lineTo(px + t / 2, py + t / 2 + g); c.lineTo(px + t / 2, py + l - t / 2 - g); c.lineTo(px, py + l - g); c.lineTo(px - t / 2, py + l - t / 2 - g); c.lineTo(px - t / 2, py + t / 2 + g); c.closePath(); };
  const P = [[H, x, y], [V, x, y], [V, x + w, y], [H, x, y + l], [V, x, y + l], [V, x + w, y + l], [H, x, y + h]]; for (const lit of [0, 1]) { c.fillStyle = lit ? on : 'rgba(255,255,255,.09)'; c.beginPath(); P.forEach(([f, a, b], i) => { if ((m >> i & 1) === lit) f(a, b); }); c.fill(); }
}
export class Gauge {
  constructor() { this.face = $('gF'); this.nd = $('gN'); this.o = {}; this.at = 0; this.cs = {}; }
  ctx(id) { const c = this.cs[id] ??= $(id).getContext('2d', { willReadFrequently: true }); c.setTransform(K, 0, 0, K, 0, 0); c.clearRect(0, 0, 400, 400); return c; }
  paint(unit) { // sabit hissə: nitro balonu, rəqəm lövhəsi, dövrölçənin siferblatı
    const c = this.ctx('gF'), x = 74, y = 58, X = 212, Y = 80, R = 60, a = 2.356, w = 4.712, P = (q, r) => [X + Math.cos(q) * r, Y + Math.sin(q) * r];
    c.fillStyle = 'rgba(10,12,15,.66)'; c.beginPath(); c.roundRect(212, 44, 184, 92, 12); c.fill();
    c.lineWidth = 13; c.strokeStyle = 'rgba(12,16,12,.66)'; c.beginPath(); c.arc(x, y, 52, Math.PI, 0, true); c.stroke(); c.fillStyle = LIME; c.fillRect(10, 36, 17, 5); c.fillRect(121, 36, 17, 5); c.fillRect(127, 30, 5, 17);
    c.beginPath(); c.roundRect(x - 13, y - 22, 26, 58, 8); c.fill(); c.fillRect(x - 5, y - 34, 10, 13); c.fillRect(x - 12, y - 39, 24, 6); c.fillStyle = '#10160a'; c.beginPath(); c.moveTo(x + 4, y - 13); c.lineTo(x - 9, y + 10); c.lineTo(x - 1, y + 10); c.lineTo(x - 5, y + 28); c.lineTo(x + 9, y + 3); c.lineTo(x + 1, y + 3); c.closePath(); c.fill();
    c.fillStyle = '#0b0d11'; c.beginPath(); c.arc(X, Y, R + 4, 0, 7); c.fill(); c.lineWidth = 2.5; c.strokeStyle = 'rgba(214,222,234,.75)'; c.beginPath(); c.arc(X, Y, R + 3, 0, 7); c.stroke();
    const bar = (f, g, col, l) => { c.strokeStyle = col; c.lineWidth = l; c.beginPath(); c.arc(X, Y, R - 5, a + w * f, a + w * g); c.stroke(); }; bar(0, .88, 'rgba(255,255,255,.28)', 4); bar(.88, 1, '#ff3b22', 7); c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let i = 0; i <= 16; i++) { const q = a + w * i / 16, big = !(i & 1); c.strokeStyle = i > 13 ? '#ff8b78' : '#fff'; c.lineWidth = big ? 3 : 1.5; c.beginPath(); c.moveTo(...P(q, R - 2)); c.lineTo(...P(q, R - (big ? 13 : 9))); c.stroke(); if (big) { c.fillStyle = i > 13 ? '#ff8b78' : '#dfe5ec'; c.font = `800 14px ${F}`; c.fillText(i / 2, ...P(q, R - 21)); } }
    c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.fillStyle = '#eef0ee'; c.font = `800 23px ${F}`; c.fillText(unit.toUpperCase(), 288, 130, 100);
  }
  set(k, v, f) { if (this.o[k] !== v) { this.o[k] = v; f(v); } }
  frame(rev) { this.set('r', Math.round(Math.min(1.02, rev) * 360), v => { this.nd.style.transform = `rotate(${A0 + AW * v / 360}deg)`; }); } // hər kadr: yalnız əqrəb
  draw(kmh, gear, nos, on, shift, c, man, unit, psi, now) {
    this.set('u', unit, v => this.paint(v));
    this.set('s', Math.min(999, kmh) + '|' + man + shift, () => { const d = this.ctx('gS'), s = String(Math.min(999, kmh)).padStart(3, ' '); for (let i = 0; i < 3; i++) digit(d, 12 + i * 36, 34, 46, s[i] === ' ' ? -1 : +s[i]); d.fillStyle = shift ? '#ff5236' : 'rgba(255,255,255,.45)'; d.beginPath(); d.moveTo(104, 4); d.lineTo(113, 18); d.lineTo(95, 18); d.closePath(); d.fill(); if (man) { d.fillStyle = '#ffd23c'; d.font = `800 22px ${F}`; d.textAlign = 'center'; d.fillText('M', 18, 20); } });
    this.set('g', gear, v => { const d = this.ctx('gG'); if (v === 'R') { d.fillStyle = '#ffb347'; d.font = `800 38px ${F}`; d.textAlign = 'center'; d.fillText('R', 17, 32); } else digit(d, 9, 5, 29, +v); });
    this.set('n', Math.round(nos / 2) + '|' + on, () => { const d = this.ctx('gB'), p = nos / 100; if (p <= 0) return; d.lineWidth = 13; d.strokeStyle = nos < 15 ? '#ff5236' : on ? '#f3ffcf' : LIME; d.beginPath(); d.arc(66, 2, 52, Math.PI, Math.PI * (1 - p), true); d.stroke(); });
    if (now - this.at < .35) return; const id = [c.T.map(q => Math.round(q / 3)), c.A.map(q => Math.round(q * 10)), c.fl, c.B.map(q => Math.round(q / 15)), Math.round(c.E), Math.round(c.psi * 5), Math.ceil(c.hp), Math.round((c.df + c.dr * 3 + c.dl * 7 + c.dR * 13) * 9), psi, unit].join(); if (id === this.o.i) return; this.o.i = id; this.at = now; this.side(c, psi);
  }
  side(c, psi) { // təkərlər, əyləc, mühərrik, turbo və can: saniyədə ən çox üç dəfə
    const d = this.ctx('gInfo'), X = 286, hp = Math.ceil(c.hp), hc = hp > 60 ? '#5fe58b' : hp > 30 ? '#ffb347' : '#ff5236'; d.fillStyle = 'rgba(10,12,15,.66)'; for (const [x, y, w, h] of [[4, 0, 256, 96], [266, 0, 130, 96], [4, 102, 256, 42], [266, 102, 130, 42]]) { d.beginPath(); d.roundRect(x, y, w, h, 12); d.fill(); }
    tyres4(d, 132, 48, 1, { T: c.T, A: c.A, fl: c.fl, psi, dmg: [c.df, c.dr, c.dl, c.dR] }); discTemp(d, 34, 123, c.B); engTemp(d, X, 123, c.E); d.textBaseline = 'middle'; d.textAlign = 'left'; turboIcon(d, X, 26, 11, '#8fdcff', 0); d.fillStyle = '#eef6ff'; d.font = `800 30px ${F}`; d.fillText(psi ? Math.round(c.psi * 14.5) : c.psi.toFixed(1), X + 21, 27);
    d.fillStyle = hc; d.fillRect(X - 3, 60, 7, 22); d.fillRect(X - 10.5, 67.5, 22, 7); d.fillText(hp + '%', X + 21, 73); d.textBaseline = 'alphabetic';
  }
  reset() { this.o = {}; this.at = 0; }
}