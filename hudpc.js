// Kompüter ekranının öz göstəriciləri: dairəvi əqrəbli cihaz və bütün meydanı göstərən radar. Telefondakı xəritə və rəqəmli speedometr main.js-dədir.
import { ARENA, PADS, airOf, DISC, ENGT } from './physics.js';
import { t as tr } from './i18n.js';

const F = '"Barlow Condensed", "Arial Narrow", Arial, sans-serif', A0 = Math.PI * .75, A1 = Math.PI * 2.25, SW = A1 - A0, ICE = '#7fe0ff';
const face = document.createElement('canvas'); let faceKey = '';
// Tərpənməyən hissə bir dəfə çəkilir: halqa, bölgülər, rəqəmlər
function drawFace(R, top) {
  const k = top; if (faceKey === k) return; faceKey = k; face.width = face.height = R * 2; const c = face.getContext('2d'); c.translate(R, R);
  const g = c.createRadialGradient(0, -R * .2, R * .1, 0, 0, R); g.addColorStop(0, 'rgba(24,34,52,.92)'); g.addColorStop(.72, 'rgba(8,13,24,.9)'); g.addColorStop(1, 'rgba(3,6,12,.94)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, R - 4, 0, 7); c.fill();
  const m = c.createLinearGradient(-R, -R, R, R); m.addColorStop(0, '#dfe9f5'); m.addColorStop(.35, '#56657c'); m.addColorStop(.6, '#1c2638'); m.addColorStop(1, '#9fb2ca'); c.strokeStyle = m; c.lineWidth = 6; c.beginPath(); c.arc(0, 0, R - 5, 0, 7); c.stroke();
  const N = top / 20; for (let i = 0; i <= N * 4; i++) { const a = A0 + SW * i / (N * 4), big = i % 4 === 0, r0 = R - 34, r1 = r0 - (big ? 20 : 9), hot = i / (N * 4) > .8; c.strokeStyle = hot ? '#ff4b3a' : big ? '#f2f7ff' : 'rgba(200,216,236,.55)'; c.lineWidth = big ? 4 : 2; c.beginPath(); c.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); c.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); c.stroke(); if (big && i % 8 === 0 && i && i < N * 4) { c.fillStyle = hot ? '#ff8a7a' : '#dbe7f6'; c.font = `700 ${R * .125 | 0}px ${F}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(i * 5, Math.cos(a) * (r1 - 19), Math.sin(a) * (r1 - 19)); } }
}
// d: { kmh, gear, nos (0..100 və ya -1 sonsuz), rev, on, unit, man, hot, psi (bar), hp, dmg: [ön, arxa, sol, sağ] }
export function dial(cv, d) {
  const c = cv.getContext('2d'), S = cv.width, R = S / 2, top = 360, k = Math.min(1, d.kmh / top); drawFace(R, top); c.clearRect(0, 0, S, S); c.drawImage(face, 0, 0); c.save(); c.translate(R, R); c.lineCap = 'butt';
  // Xarici qövs: nitro. Daxili nazik qövs: mühərrikin dövrü
  const n = d.nos < 0 ? 1 : d.nos / 100, col = n < .15 ? '#ff4b3a' : d.on ? '#ffffff' : '#27c4ff'; c.lineWidth = 11; c.strokeStyle = 'rgba(39,196,255,.16)'; c.beginPath(); c.arc(0, 0, R - 20, A0, A1); c.stroke(); if (n > 0) { c.strokeStyle = col; if (d.on) { c.shadowColor = '#27c4ff'; c.shadowBlur = 18; } c.beginPath(); c.arc(0, 0, R - 20, A0, A0 + SW * n); c.stroke(); c.shadowBlur = 0; }
  c.lineWidth = 5; c.strokeStyle = d.rev > .92 ? '#ff4b3a' : '#ffb347'; c.beginPath(); c.arc(0, 0, R * .47, A0, A0 + SW * d.rev); c.stroke();
  const a = A0 + SW * k; c.save(); c.rotate(a); const g = c.createLinearGradient(0, 0, R - 40, 0); g.addColorStop(0, 'rgba(255,75,58,0)'); g.addColorStop(.42, 'rgba(255,75,58,.25)'); g.addColorStop(1, '#ff5a3c'); c.fillStyle = g; c.shadowColor = '#ff5a3c'; c.shadowBlur = 10; c.beginPath(); c.moveTo(R * .42, -5); c.lineTo(R - 40, -1.5); c.lineTo(R - 40, 1.5); c.lineTo(R * .42, 5); c.fill(); c.restore();
  c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.font = `800 ${R * .42 | 0}px ${F}`; c.fillText(d.kmh, 0, R * .06); c.fillStyle = ICE; c.font = `700 ${R * .1 | 0}px ${F}`; c.fillText(d.unit, 0, R * .19);
  c.fillStyle = d.rev > .92 ? '#ff4b3a' : '#f2f7ff'; c.font = `800 ${R * .25 | 0}px ${F}`; c.fillText(d.gear, 0, R * .44); if (d.man) { c.font = `800 ${R * .085 | 0}px ${F}`; c.fillStyle = '#ffd23c'; c.fillText('M', R * .13, R * .3); }
  // Solda təkərin temperaturu, sağda turbo təzyiqi
  const hot = d.hot > 125 ? '#ff4b3a' : d.hot > 100 ? '#ffb347' : d.hot < 45 ? '#7fc4ff' : '#7dffa8'; c.font = `800 ${R * .135 | 0}px ${F}`; c.fillStyle = hot; c.fillText(Math.round(d.hot) + '°', -R * .33, R * .49); c.fillStyle = '#eaf6ff'; c.fillText(d.pu ? Math.round(d.psi * 14.5) : d.psi.toFixed(1), R * .33, R * .49);
  tyreIcon(c, -R * .25, R * .31, R * .06, hot); turboIcon(c, R * .25, R * .31, R * .06, '#7fe0ff', d.psi);
  c.font = `700 ${R * .075 | 0}px ${F}`; c.fillStyle = 'rgba(214,232,255,.85)'; c.fillText(d.pu ? 'PSI' : tr('bar'), R * .36, R * .575); c.fillText('°C', -R * .36, R * .575);
  shell(c, 0, R * .635, R * .23, d.dmg); const h = d.hp / 100, w = R * .62; c.fillStyle = 'rgba(255,255,255,.14)'; c.beginPath(); c.roundRect(-w / 2, R * .77, w, R * .05, R * .025); c.fill(); if (h > .02) { c.fillStyle = h > .6 ? '#46d977' : h > .3 ? '#ffb347' : '#ff4b3a'; c.beginPath(); c.roundRect(-w / 2, R * .77, w * h, R * .05, R * .025); c.fill(); }
  c.font = `700 ${R * .085 | 0}px ${F}`; c.fillStyle = col; c.fillText(d.nos < 0 ? 'NOS ∞' : 'NOS ' + Math.round(d.nos), -R * .155, R * .925); c.fillStyle = '#f2f7ff'; c.fillText(Math.ceil(d.hp) + '%', R * .185, R * .925); c.restore();
}
const HEAT = (q, flat) => (flat ? '#ff3b2f' : q >= 130 ? '#ff4b3a' : q > 112 ? '#ffb347' : q < 45 ? '#7fc4ff' : '#7dffa8');
// Dörd təkər: hər birinin öz istiliyi və təzyiqi, ortada maşının zədəsi. Mərkəz x, y; ölçüsü 236 × 88
export function tyres4(c, x, y, s, o) {
  c.save(); c.translate(x, y); c.scale(s, s); c.save(); c.rotate(-Math.PI / 2); shell(c, 0, 0, 40, o.dmg); c.restore(); c.textBaseline = 'middle';
  for (let k = 0; k < 4; k++) {
    const q = o.T[k], flat = o.fl >> k & 1, L = k & 1 ? 1 : -1, v = k < 2 ? -23 : 23, col = HEAT(q, flat), p = airOf(flat ? 0 : o.A[k], q), odd = flat || o.fl >> k & 16 || p < 1.9 || p > 3.4; c.fillStyle = col; c.beginPath(); c.roundRect(L * 23 - 5, v - 11, 10, 22, 3.5); c.fill(); if (flat) { c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.moveTo(L * 23 - 6, v - 8); c.lineTo(L * 23 + 6, v + 8); c.moveTo(L * 23 + 6, v - 8); c.lineTo(L * 23 - 6, v + 8); c.stroke(); }
    c.textAlign = L < 0 ? 'right' : 'left'; c.font = `800 30px ${F}`; c.fillText(Math.round(q) + '°', L * 33, v + 2); c.fillStyle = odd ? '#ffb347' : '#eaf6ff'; c.font = `700 25px ${F}`; c.textAlign = L < 0 ? 'left' : 'right'; c.fillText(o.psi ? Math.round(p * 14.5) : p.toFixed(1), L * 118, v + 2);
  } c.textBaseline = 'alphabetic'; c.restore();
}
export function tyrePanel(cv, o) { const c = cv.getContext('2d'), W = cv.width, H = cv.height; c.clearRect(0, 0, W, H); c.fillStyle = 'rgba(8,13,24,.78)'; c.beginPath(); c.roundRect(0, 0, W, H, 18); c.fill(); tyres4(c, W / 2, 55, 1.12, o); c.fillStyle = 'rgba(200,216,236,.18)'; c.fillRect(12, 108, W - 24, 2); discTemp(c, 24, 134, o.B); engTemp(c, W - 88, 134, o.E); }
const DC = q => (q >= DISC.fade ? '#ff4b3a' : q > DISC.glow ? '#ffb347' : '#eaf6ff'), hi = (a, b) => Math.round(Math.max(a, b) / 5) * 5;
// Əyləc disklərinin istiliyi: ön və arxa ox
export function discTemp(c, x, y, B) {
  const f = hi(B[0], B[1]), r = hi(B[2], B[3]), col = DC(Math.max(f, r)); c.save(); c.strokeStyle = c.fillStyle = col; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 11, 0, 7); c.stroke(); c.beginPath(); c.arc(x, y, 3.6, 0, 7); c.fill(); c.lineWidth = 6; c.beginPath(); c.arc(x, y, 11.5, -.9, .5); c.stroke();
  c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = `800 28px ${F}`; c.fillStyle = DC(f); c.fillText(f + '°', x + 19, y + 2); const w = c.measureText(f + '°').width; c.fillStyle = 'rgba(214,232,255,.5)'; c.fillText('/', x + 25 + w, y + 2); c.fillStyle = DC(r); c.fillText(r + '°', x + 38 + w, y + 2); c.restore();
}
// Mühərrikin suyunun istiliyi: termometr
export function engTemp(c, x, y, E) { const col = E >= ENGT.hot ? '#ff4b3a' : E > 108 ? '#ffb347' : E < 60 ? '#7fc4ff' : '#eaf6ff'; c.save(); c.fillStyle = c.strokeStyle = col; c.beginPath(); c.arc(x, y + 5, 6, 0, 7); c.fill(); c.fillRect(x - 2.5, y - 13, 5, 16); c.lineWidth = 2.5; for (const k of [-10, -4]) { c.beginPath(); c.moveTo(x + 5, y + k); c.lineTo(x + 11, y + k); c.stroke(); } c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = `800 28px ${F}`; c.fillText(Math.round(E) + '°', x + 17, y + 2); c.restore(); }
// Səviyyə nişanı: altıbucaq və nömrə
export function badge(c, x, y, r, n) { c.fillStyle = '#f0a552'; c.strokeStyle = '#1a120a'; c.lineWidth = r * .15; c.beginPath(); for (let i = 0; i < 6; i++) c.lineTo(x + Math.sin(i * 1.0472) * r, y - Math.cos(i * 1.0472) * r); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#1a120a'; c.font = `800 ${r * 1.25 | 0}px ${F}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n, x, y + r * .1); c.textBaseline = 'alphabetic'; }
export function tyreIcon(c, x, y, r, col) { c.save(); c.translate(x, y); c.strokeStyle = col; c.lineWidth = r * .5; c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); c.lineWidth = r * .16; c.beginPath(); for (let i = 0; i < 5; i++) { c.moveTo(0, 0); c.lineTo(Math.sin(i * 1.2566) * r * .8, Math.cos(i * 1.2566) * r * .8); } c.stroke(); c.restore(); }
export function turboIcon(c, x, y, r, col, a = 0) { c.save(); c.translate(x, y); c.strokeStyle = col; c.lineWidth = r * .24; c.beginPath(); c.arc(0, 0, r * 1.05, -.2, 5.2); c.lineTo(r * 1.7, -r * 1.05); c.stroke(); c.fillStyle = col; c.rotate(a * 9); for (let i = 0; i < 5; i++) { c.rotate(1.2566); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(r * .35, -r * .5, r * .1, -r * .78); c.lineTo(-r * .16, -r * .6); c.fill(); } c.restore(); }
// Yuxarıdan baxılan maşın: əzilən tərəflər sarıdan qırmızıya keçir. g: [ön, arxa, sol, sağ]
export function shell(c, x, y, s, g) {
  const T = v => (v < .12 ? 'rgba(190,214,238,.5)' : v < .5 ? '#ffd23c' : v < .85 ? '#ff8a2c' : '#ff3b2f'), q = s / 10; c.save(); c.translate(x, y); c.scale(q, q); c.lineJoin = 'round';
  const P = (v, f) => { c.fillStyle = T(v); c.beginPath(); f(); c.closePath(); c.fill(); };
  P(g[0], () => { c.moveTo(4.4, -4.2); c.lineTo(8.6, -3.7); c.quadraticCurveTo(10.4, 0, 8.6, 3.7); c.lineTo(4.4, 4.2); }); P(g[1], () => { c.moveTo(-5, -4.2); c.lineTo(-9.2, -3.8); c.lineTo(-9.2, 3.8); c.lineTo(-5, 4.2); });
  P(g[2], () => { c.moveTo(-4.5, -4.4); c.lineTo(3.9, -4.4); c.lineTo(2.4, -2.7); c.lineTo(-3.6, -2.7); }); P(g[3], () => { c.moveTo(-4.5, 4.4); c.lineTo(3.9, 4.4); c.lineTo(2.4, 2.7); c.lineTo(-3.6, 2.7); });
  c.fillStyle = 'rgba(214,232,255,.28)'; c.beginPath(); c.roundRect(-3.4, -2.2, 5.6, 4.4, 1); c.fill(); c.restore();
}

// Kompüterin kiçik xəritəsi: maşının istiqaməti həmişə yuxarıdır, sürət artdıqca xəritə uzaqlaşır
const chart = document.createElement('canvas'), CK = 2.2; let chartKey = '';
function drawChart() {
  if (chartKey === ARENA.id) return; chartKey = ARENA.id; const { W: w, L, R, GW, GD } = ARENA, k = ARENA.land ? Math.min(CK, 1500 / (L * 2)) : CK, q0 = chart.width = Math.ceil(w * 2 * k) + 20, q1 = chart.height = Math.ceil((L + GD) * 2 * k) + 20, q = chart.getContext('2d'); chart.k = k; q.translate(q0 / 2, q1 / 2);
  if (ARENA.land) { paintLand(q, k, -1); return; } const box = (a, b, r) => { q.beginPath(); q.roundRect(-a * k, -b * k, a * 2 * k, b * 2 * k, r * k); };
  box(w, L, R); q.fillStyle = '#1f7a4d'; q.fill(); q.save(); q.clip(); for (let i = 0; i < 14; i += 2) { q.fillStyle = 'rgba(255,255,255,.07)'; q.fillRect(-w * k, (-L + i * L / 7) * k, w * 2 * k, L * k / 7); } q.restore(); q.strokeStyle = '#eafff2'; q.lineWidth = 3; box(w, L, R); q.stroke(); q.beginPath(); q.moveTo(-w * k, 0); q.lineTo(w * k, 0); q.stroke(); q.beginPath(); q.arc(0, 0, 11 * k, 0, 7); q.stroke();
  for (const s of [-1, 1]) { q.fillStyle = s < 0 ? '#ff6a1c' : '#3f86ff'; q.fillRect(-GW * k, s < 0 ? -(L + GD) * k : L * k, GW * 2 * k, GD * k); q.strokeRect(-GW * 1.8 * k, s < 0 ? -L * k : (L - 16) * k, GW * 3.6 * k, 16 * k); }
}
let yaw = 0, zoom = 1;
// d: { x, z, yaw, sp, path: [[x, z]…], marks, cars, ball, pads, north }
export function navi(cv, d) {
  drawChart(); const c = cv.getContext('2d'), S = cv.width, R = S / 2, D = R - 33, k0 = chart.k; yaw += Math.atan2(Math.sin(d.yaw - yaw), Math.cos(d.yaw - yaw)) * .3; zoom += (Math.max(.95, 1.75 - d.sp * .017) - zoom) * .06; const Z = zoom * S / 420, k = Z * CK, sn = Math.sin(yaw), cs = Math.cos(yaw), oy = D * .3;
  const at = (x, z, lim = 0) => { const a = -(x - d.x) * k, b = -(z - d.z) * k; let u = a * cs - b * sn, v = a * sn + b * cs + oy; const l = Math.hypot(u, v), out = lim && l > lim; if (out) { u *= lim / l; v *= lim / l; } return [u, v, out]; };
  c.clearRect(0, 0, S, S); c.save(); c.translate(R, R); c.beginPath(); c.arc(0, 0, D, 0, 7); c.fillStyle = 'rgba(9,14,22,.9)'; c.fill(); c.save(); c.clip(); c.translate(0, oy); c.rotate(yaw); c.translate(d.x * k, d.z * k); c.scale(k / k0, k / k0); c.drawImage(chart, -chart.width / 2, -chart.height / 2); c.restore();
  c.save(); c.beginPath(); c.arc(0, 0, D, 0, 7); c.clip(); if (d.path?.length) { c.lineJoin = c.lineCap = 'round'; for (const [s, l] of [['rgba(6,30,60,.8)', 15], ['#31b6ff', 9]]) { c.strokeStyle = s; c.lineWidth = l; c.beginPath(); d.path.forEach((p, i) => { const [u, v] = at(p[0], p[1]); i ? c.lineTo(u, v) : c.moveTo(u, v); }); c.stroke(); } }
  if (d.pads) for (let i = 0; i < 6; i++) { const [u, v, o] = at(PADS[i][0], PADS[i][1], D); if (o) continue; c.fillStyle = d.pads[i] > 0 ? 'rgba(39,196,255,.25)' : '#27c4ff'; c.beginPath(); c.moveTo(u + 3, v - 10); c.lineTo(u - 6, v + 2); c.lineTo(u, v + 2); c.lineTo(u - 3, v + 10); c.lineTo(u + 6, v - 2); c.lineTo(u, v - 2); c.fill(); }
  const sh = c.createRadialGradient(0, 0, D * .72, 0, 0, D); sh.addColorStop(0, 'rgba(6,10,18,0)'); sh.addColorStop(1, 'rgba(6,10,18,.75)'); c.fillStyle = sh; c.fillRect(-D, -D, D * 2, D * 2); c.restore();
  for (const [x, z, col] of d.marks || []) { if (Math.abs(z) > 900) continue; const [u, v, o] = at(x, z, D - 9); c.fillStyle = col; c.strokeStyle = 'rgba(0,0,0,.65)'; c.lineWidth = 2; c.beginPath(); c.arc(u, v, o ? 5 : 7, 0, 7); c.stroke(); c.fill(); }
  for (const o of d.cars) { if (o.me) continue; const [u, v, e] = at(o.x, o.z, D - 10); c.save(); c.translate(u, v); c.fillStyle = o.team ? '#ff7a2c' : '#4f92ff'; c.strokeStyle = 'rgba(0,0,0,.75)'; c.lineWidth = 2.5; c.beginPath(); if (e) c.arc(0, 0, 6, 0, 7); else { c.rotate(yaw - o.yaw); c.moveTo(0, -12); c.lineTo(8, 9); c.lineTo(0, 5); c.lineTo(-8, 9); c.closePath(); } c.stroke(); c.fill(); c.restore(); }
  if (d.ball) { const [u, v] = at(d.ball.x, d.ball.z, D - 11); c.fillStyle = '#fff'; c.strokeStyle = '#0b0f16'; c.lineWidth = 4; c.beginPath(); c.arc(u, v, 10, 0, 7); c.stroke(); c.fill(); c.fillStyle = '#0b0f16'; c.beginPath(); for (let i = 0; i < 5; i++) c.lineTo(u + Math.sin(i * 1.2566) * 4.6, v - Math.cos(i * 1.2566) * 4.6); c.fill(); }
  // Öz maşının: işıqlı ox
  c.save(); c.translate(0, oy); c.shadowColor = '#27c4ff'; c.shadowBlur = 16; c.fillStyle = '#fff'; c.strokeStyle = '#0a4d80'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -19); c.lineTo(13, 14); c.lineTo(0, 7); c.lineTo(-13, 14); c.closePath(); c.fill(); c.shadowBlur = 0; c.stroke(); c.restore();
  // Çərçivə: səviyyə halqası (telefondakı kimi aşağıdan dolur), kompas bölgüləri, şimal və səviyyənin nömrəsi
  const g = c.createLinearGradient(-R, -R, R, R); g.addColorStop(0, '#e8f1fb'); g.addColorStop(.4, '#4d5c72'); g.addColorStop(.65, '#1a2433'); g.addColorStop(1, '#8fa4bd'); c.strokeStyle = 'rgba(14,18,26,.8)'; c.lineWidth = 17; c.beginPath(); c.arc(0, 0, D + 9, 0, 7); c.stroke(); c.strokeStyle = d.glow > 0 ? '#ffe2b0' : '#f0a552'; c.lineWidth = 13 + d.glow * 5; c.beginPath(); c.arc(0, 0, D + 9, Math.PI / 2, Math.PI / 2 + Math.PI * 2 * Math.max(.012, d.xp)); c.stroke(); c.strokeStyle = g; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, D + 19, 0, 7); c.stroke(); c.save(); c.rotate(yaw); for (let i = 0; i < 24; i++) { c.rotate(Math.PI / 12); if (i === 23) continue; c.fillStyle = i % 6 === 5 ? '#7fe0ff' : 'rgba(214,232,255,.45)'; c.fillRect(-1.5, -D + 3, 3, i % 6 === 5 ? 10 : 6); } c.restore();
  const nx = Math.sin(yaw) * (D - 15), ny = -Math.cos(yaw) * (D - 15); c.fillStyle = '#ff4b3a'; c.beginPath(); c.arc(nx, ny, 15, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = `800 21px ${F}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(d.north, nx, ny + 1); badge(c, 0, D - 3, 30, d.lv); c.restore();
}

// Açıq xəritənin planı: yol açıq, binalar tünd. q-nun mərkəzi xəritənin ortasındadır
export function paintLand(q, k, f) {
  const l = ARENA.land, w = l.W * k, h = l.L * k, X = v => v * k * f; q.save(); q.beginPath(); q.roundRect(-w, -h, w * 2, h * 2, l.R * k); q.fillStyle = 'rgba(58,66,78,.92)'; q.fill(); q.clip(); q.lineJoin = 'round';
  const road = (c, m) => { q.strokeStyle = c; q.lineWidth = m; q.beginPath(); l.route.forEach((p, i) => (i ? q.lineTo(X(p[0]), X(p[1])) : q.moveTo(X(p[0]), X(p[1])))); q.closePath(); q.stroke(); };
  q.fillStyle = 'rgba(20,24,31,.9)'; for (const o of l.obs) { if (o.big < 1.1) continue; q.save(); q.translate(X(o.x), X(o.z)); if (o.r) { q.beginPath(); q.arc(0, 0, o.r * k, 0, 7); q.fill(); } else { q.rotate(-o.y); q.fillRect(-o.w * k, -o.l * k, o.w * 2 * k, o.l * 2 * k); } q.restore(); }
  road('rgba(0,0,0,.45)', l.def.road * k * .8 + 3); road('#c3c8cf', l.def.road * k * .8); q.fillStyle = '#ff8a1e'; for (const r of l.ramps) { q.beginPath(); q.arc(X(r.x), X(r.z), Math.max(2, 2.6 * k), 0, 7); q.fill(); }
  const [x, z, y] = l.at(0); q.translate(X(x), X(z)); q.rotate(-y); const e = l.def.road * k * .5, a = Math.max(1.5, e / 5); for (let i = -5; i < 5; i++) for (let j = 0; j < 2; j++) { q.fillStyle = (i + j) & 1 ? '#111' : '#fff'; q.fillRect(i * a, (j - 1) * a, a, a); } q.restore(); q.strokeStyle = 'rgba(214,240,255,.5)'; q.lineWidth = 2; q.beginPath(); q.roundRect(-w, -h, w * 2, h * 2, l.R * k); q.stroke();
}
// Radar: meydan tam görünür, sənin hücum etdiyin qapı həmişə yuxarıdadır
const field = document.createElement('canvas'); let fieldKey = '';
export function radar(cv, d) {
  const c = cv.getContext('2d'), W = cv.width, H = cv.height, k = Math.min((W - 28) / (ARENA.W * 2), (H - 30) / ((ARENA.L + ARENA.GD) * 2)), f = d.flip ? 1 : -1, X = x => W / 2 + x * k * f, Y = z => H / 2 + z * k * f, key = [ARENA.id, W, H, d.flip].join();
  if (key !== fieldKey) {
    fieldKey = key; field.width = W; field.height = H; const q = field.getContext('2d'), { W: w, L, R, GW, GD } = ARENA, g = q.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(12,22,40,.86)'); g.addColorStop(1, 'rgba(6,11,20,.86)'); q.fillStyle = g; q.beginPath(); q.roundRect(1, 1, W - 2, H - 2, 18); q.fill(); q.strokeStyle = 'rgba(127,224,255,.45)'; q.lineWidth = 2; q.stroke();
    if (ARENA.land) { q.save(); q.translate(W / 2, H / 2); paintLand(q, k, f); q.restore(); } else {
    q.save(); q.beginPath(); q.roundRect(X(0) - w * k, Y(0) - L * k, w * 2 * k, L * 2 * k, R * k); q.fillStyle = 'rgba(39,140,90,.28)'; q.fill(); q.clip(); for (let i = 0; i < 12; i += 2) { q.fillStyle = 'rgba(255,255,255,.045)'; q.fillRect(0, Y(0) - L * k + i * L * k / 6, W, L * k / 6); } q.restore();
    q.strokeStyle = 'rgba(214,240,255,.75)'; q.lineWidth = 2; q.beginPath(); q.roundRect(X(0) - w * k, Y(0) - L * k, w * 2 * k, L * 2 * k, R * k); q.stroke(); q.beginPath(); q.moveTo(X(-w), Y(0)); q.lineTo(X(w), Y(0)); q.stroke(); q.beginPath(); q.arc(X(0), Y(0), 9 * k, 0, 7); q.stroke();
    for (const s of [-1, 1]) { q.fillStyle = s > 0 ? '#ff6a1c' : '#3f86ff'; const y = Y(s * L), h = GD * k * Math.sign(Y(s * (L + 1)) - y); q.fillRect(X(0) - GW * k, y, GW * 2 * k, h); q.strokeRect(X(0) - GW * 1.8 * k, Math.min(y, Y(s * (L - 13))), GW * 3.6 * k, 13 * k); } }
  }
  c.clearRect(0, 0, W, H); c.drawImage(field, 0, 0);
  if (d.pads) for (let i = 0; i < (ARENA.land ? 6 : PADS.length); i++) { const P = PADS[i]; c.fillStyle = d.pads[i] > 0 ? 'rgba(39,196,255,.2)' : '#27c4ff'; c.beginPath(); c.arc(X(P[0]), Y(P[1]), P[2] ? 4.5 : 1.8, 0, 7); c.fill(); }
  for (const [x, z, col] of d.marks || []) { if (Math.abs(z) > 900) continue; c.fillStyle = col; c.beginPath(); c.arc(X(x), Y(z), 4.5, 0, 7); c.fill(); }
  for (const o of d.cars) { c.save(); c.translate(X(o.x), Y(o.z)); c.rotate(-o.yaw + (d.flip ? Math.PI : 0)); const s = o.me ? 1.35 : 1; c.scale(s, s); c.fillStyle = o.me ? '#ffffff' : o.team ? '#ff7a2c' : '#4f92ff'; c.strokeStyle = o.me ? '#27c4ff' : 'rgba(0,0,0,.7)'; c.lineWidth = o.me ? 2.5 : 1.5; c.beginPath(); c.moveTo(0, -9); c.lineTo(6, 7); c.lineTo(0, 3.5); c.lineTo(-6, 7); c.closePath(); c.stroke(); c.fill(); c.restore(); }
  if (d.ball) { c.fillStyle = '#fff'; c.strokeStyle = '#0b0f16'; c.lineWidth = 2.5; c.beginPath(); c.arc(X(d.ball.x), Y(d.ball.z), 6.5, 0, 7); c.stroke(); c.fill(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1.5; c.beginPath(); c.arc(X(d.ball.x), Y(d.ball.z), 10 + Math.min(14, d.ball.y), 0, 7); c.stroke(); }
}
