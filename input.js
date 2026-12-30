// Klaviatura, siçan, gamepad, toxunma və əyilmə. Ctrl qəsdən istifadə olunmur: Ctrl+W brauzer tabını bağlayır.
import { makeInput } from './physics.js';

const KEYS = { KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down', KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right', Space: 'jump', ShiftLeft: 'boost', ShiftRight: 'boost', KeyE: 'drift', KeyR: 'reset', KeyB: 'back' };
const ONCE = { KeyC: 'camera', KeyV: 'view', KeyQ: 'camera', KeyH: 'horn', Tab: 'stats', KeyT: 'chat', Enter: 'skip', KeyM: 'map', KeyF: 'full', KeyG: 'ball' };
const clamp = v => Math.max(-1, Math.min(1, v));

export class Input {
  constructor(onAction) {
    this.k = {}; this.m = {}; this.active = false; this.vib = 1; this.out = makeInput(); this.st = 0; this.padPrev = {}; this.onAction = onAction; this.touch = new Touch(this); this.back = false;
    addEventListener('keydown', e => {
      if (e.target instanceof HTMLInputElement && e.target.type !== 'range') return;
      if (e.code === 'Escape' && !e.repeat) { onAction('menu'); return; } if (!this.active || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.code in KEYS) { this.k[KEYS[e.code]] = 1; this.touch.show(false); e.preventDefault(); } else if (e.code in ONCE) { e.preventDefault(); if (!e.repeat) onAction(ONCE[e.code]); } else if (/^Digit[1-9]$/.test(e.code) && !e.repeat) onAction('say' + (e.code[5] - 1));
    });
    addEventListener('keyup', e => { if (e.code in KEYS) this.k[KEYS[e.code]] = 0; });
    addEventListener('mousedown', e => { if (this.active && e.target instanceof HTMLCanvasElement) this.m[e.button] = 1; }); addEventListener('mouseup', e => { this.m[e.button] = 0; });
    addEventListener('contextmenu', e => { if (!(e.target instanceof HTMLInputElement)) e.preventDefault(); }); addEventListener('blur', () => { this.k = {}; this.m = {}; this.touch.release(); });
  }
  read(dt) {
    const o = this.out, k = this.active ? this.k : {}, m = this.active ? this.m : {}; o.th = (k.up ? 1 : 0) - (k.down ? 1 : 0);
    const want = (k.left ? 1 : 0) - (k.right ? 1 : 0), step = dt * (want === 0 || want * this.st < 0 ? 14 : 9); // klaviaturada sükan təxminən 0.1 saniyəyə tam dönür
    this.st += Math.max(-step, Math.min(step, want - this.st)); o.st = this.st; o.jump = k.jump ? 1 : 0; o.boost = k.boost || m[0] ? 1 : 0; o.drift = k.drift || m[2] ? 1 : 0; o.reset = k.reset ? 1 : 0; o.roll = 0; this.back = !!k.back;
    o.air = undefined; if (this.active) this.touch.read(o, dt);
    const g = navigator.getGamepads?.().find?.(p => p?.connected && p.mapping === 'standard');
    if (g) {
      const b = i => g.buttons[i]?.value || 0, ax = Math.abs(g.axes[0]) > .14 ? g.axes[0] : 0, once = (i, a) => { const v = b(i) > .5; if (v && !this.padPrev[i]) this.onAction(a); this.padPrev[i] = v; };
      once(3, 'camera'); once(9, 'menu'); once(8, 'stats'); once(11, 'view'); once(10, 'horn');
      if (this.active) { const t = b(7) - b(6); if (Math.abs(t) > .05) o.th = t; if (ax) o.st = -Math.sign(ax) * Math.min(1, (Math.abs(ax) - .14) / .8); if (b(0) > .5) o.jump = 1; if (b(1) > .5) o.boost = 1; if (b(2) > .5) o.drift = 1; if (b(12) > .5) o.reset = 1; if (b(4) > .5) o.roll = 1; else if (b(5) > .5) o.roll = -1; if (b(13) > .5) this.back = true; this.pad = g; }
    }
    return o;
  }
  rumble(ms, k) { // titrəyiş: telefon və gamepad
    if (!this.vib) return; if (this.touch.on) { try { navigator.vibrate?.(ms); } catch { /* dəstək yoxdur */ } } this.pad?.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms * 2, strongMagnitude: k, weakMagnitude: k }).catch?.(() => {});
  }
}

// ---------- Telefon idarəsi ----------
// Yerlər baş barmağın çatdığı qövsə görə seçilib. Hər düymə: [tərəf, kənardan məsafə, 'b' aşağıdan | 't' yuxarıdan, məsafə, diametr], ölçü vahidi ekranın qısa tərəfinin 1/100-i.
const TOP = { menu: ['l', 9, 't', 9, 12.5], chat: ['l', 23.5, 't', 9, 12.5], view: ['l', 38, 't', 9, 12.5] };
const AUTO = { boost: ['r', 22, 'b', 25, 28], jump: ['r', 53, 'b', 18, 26], drift: ['r', 48, 'b', 47, 19.5], brake: ['r', 20, 'b', 55, 19.5], camera: ['r', 36, 'b', 70, 14.5] };
const MANUAL = { gas: ['r', 21, 'b', 22, 27], boost: ['r', 21, 'b', 52, 23], jump: ['r', 50, 'b', 18, 24], drift: ['r', 47, 'b', 44, 18.5], brake: ['r', 72, 'b', 42, 18.5], camera: ['r', 38, 'b', 68, 14] };
const LEFT = { buttons: { left: ['l', 18, 'b', 21, 27], right: ['l', 49, 'b', 21, 27] }, stick: { stick: ['l', 30, 'b', 30, 40] }, wheel: { wheel: ['l', 32, 'b', 31, 54] }, tilt: {} };
const clampTo = (v, a, b) => Math.max(a, Math.min(b, v));

class Touch {
  constructor(input) {
    this.input = input; this.on = false; this.mode = 'stick'; this.autoGas = true; this.stick = null; this.wh = null; this.ang = 0; this.p = new Map(); this.st = 0; this.tilt = 0; this.sens = 1; this.size = 1; this.lay = {}; this.zones = []; this.unit = 4; this.edit = null;
    this.root = document.getElementById('touch'); this.base = document.getElementById('stick'); this.knob = this.base.firstElementChild; this.wheel = document.getElementById('wheel'); this.held = {}; const opt = { passive: false };
    this.els = Object.fromEntries([...this.root.querySelectorAll('[data-k],[data-once]')].map(b => [b.dataset.k || b.dataset.once, b])); this.els.stick = this.base; this.els.wheel = this.wheel; this.probe = document.getElementById('safe');
    addEventListener('pointerdown', e => { if (e.pointerType === 'touch') this.show(true); }, true);
    for (const n of ['touchstart', 'touchmove']) this.root.addEventListener(n, e => e.preventDefault(), opt); document.addEventListener('gesturestart', e => e.preventDefault());
    this.root.addEventListener('pointerdown', e => {
      if (this.edit) { this.grab(e); return; } if (!input.active) return; e.preventDefault(); const b = this.hit(e.clientX, e.clientY), left = (e.clientX < innerWidth * .5) !== this.lefty;
      if (b?.once) { input.onAction(b.id); this.flash(b.el); return; }
      if (!b && left && this.mode === 'stick' && !this.stick) { this.stick = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }; this.base.classList.add('on'); this.place(); }
      else if (!b && left && this.mode === 'wheel' && !this.wh) { this.wh = { id: e.pointerId, a: this.angle(e) }; this.wheel.classList.add('on'); }
      else this.p.set(e.pointerId, [e.clientX, e.clientY]); this.buttons(true);
    });
    addEventListener('pointermove', e => {
      if (this.edit?.id === e.pointerId) { this.drag(e); return; } const s = this.stick;
      if (s && s.id === e.pointerId) { const r = this.radius; s.dx = e.clientX - s.x; s.dy = e.clientY - s.y; const l = Math.hypot(s.dx, s.dy); if (l > r * 1.25) { const k = 1 - r * 1.25 / l; s.x += s.dx * k; s.y += s.dy * k; s.dx *= 1 - k; s.dy *= 1 - k; } this.place(); } // barmaq uzaqlaşanda joystik arxasınca gəlir
      else if (this.wh?.id === e.pointerId) { const a = this.angle(e); let d = a - this.wh.a; d = Math.atan2(Math.sin(d), Math.cos(d)); this.wh.a = a; this.ang = clampTo(this.ang + d, -2, 2); }
      else if (this.p.has(e.pointerId)) { this.p.set(e.pointerId, [e.clientX, e.clientY]); this.buttons(); }
    });
    const up = e => { if (this.edit?.id === e.pointerId) this.edit.id = null; if (this.stick?.id === e.pointerId) { this.stick = null; this.base.classList.remove('on'); this.rest(); } if (this.wh?.id === e.pointerId) { this.wh = null; this.wheel.classList.remove('on'); } if (this.p.delete(e.pointerId)) this.buttons(); }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
    addEventListener('deviceorientation', e => { if (this.mode !== 'tilt' || e.beta === null) return; const a = screen.orientation?.angle ?? window.orientation ?? 0; this.tilt = a === 90 ? e.beta : a === -90 || a === 270 ? -e.beta : e.gamma; });
    addEventListener('resize', () => this.layout());
  }
  get radius() { return this.unit * 14.5; }
  // Bütün düymələrin yeri bir dəfə hesablanıb yadda saxlanır: toxunanda brauzer heç nə ölçmür
  layout() { // seçilən ölçü ekrana sığmırsa, düymələr bir-birinə dəyməyənə qədər kiçilir
    for (let k = this.size; ; k -= .05) { this.arrange(k); if (k < .6 || !this.clash()) break; } this.rest();
  }
  clash() { const Z = this.zones; for (let i = 0; i < Z.length; i++) for (let j = i + 1; j < Z.length; j++) { const a = Z[i], b = Z[j]; if (!a.own && !b.own && Math.hypot(a.x - b.x, a.y - b.y) < a.r + b.r) return true; } return false; }
  arrange(size) {
    const W = innerWidth, H = innerHeight, tall = H > W, u = clampTo(Math.min(W, H) / 100, 3.2, 5.4) * size * (tall ? .84 : 1), cs = getComputedStyle(this.probe), px = k => parseFloat(cs[k]) || 0, safe = { l: px('paddingLeft'), r: px('paddingRight'), t: px('paddingTop'), b: px('paddingBottom') }, T = { ...TOP, ...(this.free ? { ball: TOP.chat, chat: null } : {}), ...(this.autoGas || this.mode === 'stick' ? AUTO : MANUAL), ...LEFT[this.mode] }; this.unit = u; this.zones = [];
    for (const id in this.els) {
      const el = this.els[id], d = T[id]; el.style.display = d ? '' : 'none'; if (!d) continue; const own = !tall && this.lay[id]; let [side, dx, vert, dy, dia] = d, x = dx * u + safe[side], y = dy * u + safe[vert]; if (vert === 't' && tall) y += 52; dia *= u;
      if (side === 'r') x = W - x; if (vert === 'b') y = H - y; if (own) { x = own[0] * W; y = own[1] * H; dia *= own[2]; } const r = dia / 2; if (this.lefty) x = W - x; x = clampTo(x, r + 2, W - r - 2); y = clampTo(y, r + 2, H - r - 2);
      const s = el.style; s.left = x - r + 'px'; s.top = y - r + 'px'; s.width = s.height = dia + 'px'; s.fontSize = Math.max(11, dia * .19) + 'px'; this.zones.push({ id, el, x, y, r, once: !!el.dataset.once, own: !!own, pad: id === 'stick' || id === 'wheel' });
    }
  }
  zone(id) { return this.zones.find(z => z.id === id); }
  show(v) { if (this.on === v) return; this.on = v; document.body.classList.toggle('touch', v); if (v) this.layout(); else this.release(); this.input.onAction('touch'); }
  release() { this.stick = this.wh = null; this.ang = 0; this.p.clear(); this.held = {}; for (const id in this.els) this.els[id].classList.remove('on'); this.rest(); }
  hit(x, y) { // düymələr görünəndən böyük toxunma sahəsinə malikdir; ən yaxını seçilir
    let best = null, bd = 1.42; for (const z of this.zones) { if (z.pad) continue; const d = Math.hypot(x - z.x, y - z.y) / z.r; if (d < bd) { bd = d; best = z; } } return best;
  }
  flash(b) { b.classList.add('on'); setTimeout(() => b.classList.remove('on'), 120); }
  buttons(press) { // barmaq qaldırılmadan bir düymədən o birinə sürüşə bilər
    const h = {}; for (const [x, y] of this.p.values()) { const b = this.hit(x, y); if (b && !b.once) h[b.id] = 1; } for (const z of this.zones) if (!z.once && !z.pad && !!h[z.id] !== !!this.held[z.id]) z.el.classList.toggle('on', !!h[z.id]); if (press && Object.keys(h).some(k => !this.held[k])) this.input.rumble(8, .2); this.held = h;
  }
  rest() { if (this.stick) return; this.base.style.transform = ''; this.knob.style.transform = ''; if (this.wheel) this.wheel.firstElementChild.style.transform = `rotate(${this.ang}rad)`; }
  place() { const s = this.stick, z = this.zone('stick'), r = this.radius, l = Math.hypot(s.dx, s.dy) || 1, k = Math.min(1, r / l); if (z) this.base.style.transform = `translate(${s.x - z.x}px,${s.y - z.y}px)`; this.knob.style.transform = `translate(${s.dx * k}px,${s.dy * k}px)`; }
  angle(e) { const z = this.zone('wheel'); return Math.atan2(e.clientY - z.y, e.clientX - z.x); }
  read(o, dt) {
    if (!this.on) return; const h = this.held, s = this.stick, r = this.radius; let want = 0, th = 0, used = false;
    if (this.mode === 'stick') { if (s) { const x = clamp(s.dx / r), y = clamp(s.dy / r), m = Math.hypot(x, y); used = true; want = -Math.sign(x) * Math.min(1, Math.max(0, Math.abs(x) - .08) / .8 * this.sens) ** 1.2; th = y > .6 && Math.abs(x) < .7 ? -1 : m > .16 || this.autoGas ? 1 : 0; o.air = Math.abs(y) > .2 ? -y : 0; } }
    else if (this.mode === 'tilt') { const a = this.tilt; want = -Math.sign(a) * Math.min(1, Math.max(0, Math.abs(a) - 2.5) / 20 * this.sens); }
    else if (this.mode === 'wheel') { if (!this.wh) this.ang *= Math.exp(-14 * dt); want = -clamp(this.ang / 1.5 * this.sens); const el = this.wheel.firstElementChild, deg = Math.round(this.ang * 57.3); if (deg !== this.deg) { this.deg = deg; el.style.transform = `rotate(${deg}deg)`; } }
    else want = (h.left ? 1 : 0) - (h.right ? 1 : 0);
    if (h.gas) { th = 1; used = true; } if (h.brake) { th = -1; used = true; } if (this.autoGas && th === 0) th = 1; if (used || this.autoGas) o.th = th;
    if (want || this.st) { this.st += (want - this.st) * Math.min(1, dt * (this.mode === 'buttons' ? 12 : 26)); if (Math.abs(this.st) < .01) this.st = 0; o.st = clamp(this.st); }
    if (h.jump) o.jump = 1; if (h.boost) o.boost = 1; if (h.drift) o.drift = 1;
  }

  // Düymələri yerləşdirmə rejimi: barmaqla sürüşdür, seçilənin ölçüsünü dəyiş
  startEdit() { this.release(); this.edit = { id: null, z: null }; document.body.classList.add('edit'); this.layout(); }
  stopEdit() { this.edit = null; document.body.classList.remove('edit'); for (const z of this.zones) z.el.classList.remove('sel'); }
  grab(e) { let best = null, bd = 1.5; for (const z of this.zones) { const d = Math.hypot(e.clientX - z.x, e.clientY - z.y) / z.r; if (d < bd) { bd = d; best = z; } } for (const z of this.zones) z.el.classList.toggle('sel', z === best); if (best) this.edit = { id: e.pointerId, z: best.id, ox: best.x - e.clientX, oy: best.y - e.clientY }; }
  put(id, x, y, k) { this.lay[id] = [clampTo(this.lefty ? 1 - x / innerWidth : x / innerWidth, 0, 1), clampTo(y / innerHeight, 0, 1), clampTo(k, .6, 1.8)]; this.layout(); this.els[id].classList.add('sel'); }
  drag(e) { const E = this.edit; if (E.z) this.put(E.z, e.clientX + E.ox, e.clientY + E.oy, this.lay[E.z]?.[2] || 1); }
  scale(f) { const z = this.edit?.z && this.zone(this.edit.z); if (z) this.put(z.id, z.x, z.y, (this.lay[z.id]?.[2] || 1) * f); }
  resetLay() { for (const k in this.lay) delete this.lay[k]; this.layout(); }
}
