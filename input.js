// Klaviatura, siçan, gamepad, toxunma və əyilmə. Ctrl qəsdən istifadə olunmur: Ctrl+W brauzer tabını bağlayır.
import { makeInput } from './physics.js';

const KEYS = { KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down', KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right', Space: 'jump', ShiftLeft: 'boost', ShiftRight: 'boost', KeyE: 'drift', KeyR: 'reset', KeyB: 'back' };
const ONCE = { KeyC: 'camera', KeyV: 'view', KeyQ: 'camera', KeyH: 'horn', Tab: 'stats', KeyT: 'chat', Enter: 'skip', KeyM: 'map', KeyF: 'full' };
const clamp = v => Math.max(-1, Math.min(1, v));

export class Input {
  constructor(onAction) {
    this.k = {}; this.m = {}; this.active = false; this.vib = 1; this.out = makeInput(); this.st = 0; this.padPrev = {}; this.onAction = onAction; this.touch = new Touch(this); this.back = false;
    addEventListener('keydown', e => {
      if (e.target instanceof HTMLInputElement && e.target.type !== 'range') return;
      if (e.code === 'Escape' && !e.repeat) { onAction('menu'); return; } if (!this.active || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.code in KEYS) { this.k[KEYS[e.code]] = 1; this.touch.show(false); e.preventDefault(); } else if (e.code in ONCE) { e.preventDefault(); if (!e.repeat) onAction(ONCE[e.code]); } else if (/^Digit[1-8]$/.test(e.code) && !e.repeat) onAction('say' + (e.code[5] - 1));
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

// Telefon idarəsi. Sol tərəfdə istənilən yerə toxunanda joystik barmağın altında açılır.
class Touch {
  constructor(input) {
    this.input = input; this.on = false; this.mode = 'stick'; this.autoGas = false; this.stick = null; this.p = new Map(); this.st = 0; this.tilt = 0; this.sens = 1; this.root = document.getElementById('touch'); this.base = document.getElementById('stick'); this.knob = this.base.firstElementChild;
    this.btns = [...this.root.querySelectorAll('[data-k]')]; this.held = {}; const opt = { passive: false };
    addEventListener('pointerdown', e => { if (e.pointerType === 'touch') this.show(true); }, true);
    this.root.addEventListener('touchstart', e => e.preventDefault(), opt); this.root.addEventListener('touchmove', e => e.preventDefault(), opt); document.addEventListener('gesturestart', e => e.preventDefault());
    this.root.addEventListener('pointerdown', e => {
      if (!input.active) return; e.preventDefault(); const b = this.hit(e.clientX, e.clientY), left = (e.clientX < innerWidth * .5) !== this.lefty;
      if (b?.dataset.once) { input.onAction(b.dataset.once); this.flash(b); return; }
      if (!b && left && this.mode === 'stick' && !this.stick) { this.stick = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }; this.base.classList.add('on'); this.place(); } else this.p.set(e.pointerId, [e.clientX, e.clientY]); this.buttons(true);
    });
    addEventListener('pointermove', e => {
      const s = this.stick; if (s && s.id === e.pointerId) { const r = this.radius; s.dx = e.clientX - s.x; s.dy = e.clientY - s.y; const l = Math.hypot(s.dx, s.dy); if (l > r * 1.25) { const k = 1 - r * 1.25 / l; s.x += s.dx * k; s.y += s.dy * k; s.dx *= 1 - k; s.dy *= 1 - k; } this.place(); } // barmaq uzaqlaşanda joystik arxasınca gəlir
      else if (this.p.has(e.pointerId)) { this.p.set(e.pointerId, [e.clientX, e.clientY]); this.buttons(); }
    });
    const up = e => { if (this.stick?.id === e.pointerId) { this.stick = null; this.base.classList.remove('on'); } if (this.p.delete(e.pointerId)) this.buttons(); }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
    addEventListener('deviceorientation', e => { if (this.mode !== 'tilt' || e.beta === null) return; const a = screen.orientation?.angle ?? window.orientation ?? 0; this.tilt = a === 90 ? e.beta : a === -90 || a === 270 ? -e.beta : e.gamma; });
  }
  get radius() { return 58 * (this.size || 1); }
  show(v) { if (this.on === v) return; this.on = v; document.body.classList.toggle('touch', v); if (!v) this.release(); this.input.onAction('touch'); }
  release() { this.stick = null; this.p.clear(); this.held = {}; this.base.classList.remove('on'); for (const b of this.btns) b.classList.remove('on'); }
  hit(x, y) { // düymələr görünəndən böyük toxunma sahəsinə malikdir; ən yaxını seçilir
    let best = null, bd = 1.32; for (const b of this.btns) { const r = b.getBoundingClientRect(); if (!r.width) continue; const d = Math.hypot(x - r.left - r.width / 2, y - r.top - r.height / 2) / (r.width / 2); if (d < bd) { bd = d; best = b; } } return best;
  }
  flash(b) { b.classList.add('on'); setTimeout(() => b.classList.remove('on'), 120); }
  buttons(press) { // barmaq qaldırılmadan bir düymədən o birinə sürüşə bilər
    const h = {}; for (const [x, y] of this.p.values()) { const b = this.hit(x, y); if (b && !b.dataset.once) h[b.dataset.k] = 1; } for (const b of this.btns) if (!b.dataset.once) b.classList.toggle('on', !!h[b.dataset.k]); if (press && Object.keys(h).some(k => !this.held[k])) this.input.rumble(8, .2); this.held = h;
  }
  place() { const s = this.stick, r = this.radius, l = Math.hypot(s.dx, s.dy) || 1, k = Math.min(1, r / l); const f = this.lefty ? -1 : 1; this.base.style.transform = `translate(${this.lefty ? innerWidth - s.x : s.x}px,${s.y}px)`; this.knob.style.transform = `translate(${s.dx * k * f}px,${s.dy * k}px)`; }
  read(o, dt) {
    if (!this.on) return; const h = this.held, s = this.stick, r = this.radius; let want = 0, th = 0, used = false;
    if (this.mode === 'stick') { if (s) { const x = clamp(s.dx / r), y = clamp(s.dy / r), m = Math.hypot(x, y); used = true; want = -Math.sign(x) * Math.min(1, Math.max(0, Math.abs(x) - .1) / .8 * this.sens) ** 1.25; th = y > .5 && Math.abs(x) < .85 ? -1 : m > .16 ? 1 : 0; o.air = -y; } } // toxundun: qaz; aşağı çəkdin: əyləc və geri
    else { th = (h.gas ? 1 : 0) - (h.brake ? 1 : 0); used = !!th; if (this.mode === 'tilt') { const a = this.tilt; want = -Math.sign(a) * Math.min(1, Math.max(0, Math.abs(a) - 2.5) / 20 * this.sens); } else want = (h.left ? 1 : 0) - (h.right ? 1 : 0); }
    if (this.autoGas && th === 0) th = 1; if (used || this.autoGas) o.th = th;
    if (want || this.st) { this.st += (want - this.st) * Math.min(1, dt * (this.mode === 'stick' ? 26 : 12)); if (Math.abs(this.st) < .01) this.st = 0; o.st = clamp(this.st); }
    if (h.jump) o.jump = 1; if (h.boost) o.boost = 1; if (h.drift) o.drift = 1; if (h.back) this.input.back = true;
  }
}
