// Klaviatura, siçan, gamepad, toxunma və əyilmə. Ctrl qəsdən istifadə olunmur: Ctrl+W brauzer tabını bağlayır.
import { makeInput } from './physics.js';
import { vp, unit, px as X, py as Y } from './view.js';

// Hər iş üçün üç yer var: klaviatura, ikinci düymə (siçan da olar) və gamepad. hold: basılı saxlanan işlər
export const ACTIONS = [
  ['up', 'Qaz', ['KeyW', 'ArrowUp', 'Pad7'], 1], ['down', 'Əyləc və geri', ['KeyS', 'ArrowDown', 'Pad6'], 1], ['left', 'Sola', ['KeyA', 'ArrowLeft', ''], 1], ['right', 'Sağa', ['KeyD', 'ArrowRight', ''], 1],
  ['boost', 'Nitro', ['ShiftLeft', 'Mouse0', 'Pad1'], 1], ['drift', 'Əl əyləci (drift)', ['KeyE', 'Mouse2', 'Pad2'], 1], ['jump', 'Tullan', ['Space', '', 'Pad0'], 1],
  ['gup', 'Ötürücünü qaldır', ['KeyK', 'NumpadAdd', 'Pad5']], ['gdn', 'Ötürücünü endir', ['KeyJ', 'NumpadSubtract', 'Pad4']], ['gear', 'Avtomat / mexanika', ['KeyN', '', '']],
  ['camera', 'Top kamerası', ['KeyC', 'KeyQ', 'Pad3']], ['view', 'Kamera görünüşü', ['KeyV', '', 'Pad11']], ['back', 'Arxaya bax', ['KeyB', '', 'Pad13'], 1], ['reset', 'Yerinə qaytar', ['KeyR', '', 'Pad12'], 1],
  ['horn', 'Siqnal', ['KeyH', '', 'Pad10']], ['map', 'Xəritə', ['KeyM', '', 'Pad14']], ['stats', 'Statistika', ['Tab', '', 'Pad8']], ['chat', 'Hazır mesaj', ['KeyT', '', '']], ['skip', 'Təkrarı keç', ['Enter', '', 'Pad15']], ['full', 'Tam ekran', ['KeyF', '', '']], ['ball', 'Topu gətir', ['KeyG', '', '']], ['slow', 'Vaxtı yavaşlat', ['KeyX', '', '']], ['radio', 'Radio kanalı', ['KeyL', '', '']],

];
const HOLD = new Set(ACTIONS.filter(a => a[3]).map(a => a[0])), OKCODE = /^(Key[A-Z]|Digit\d|Arrow\w+|Numpad\w+|F\d+|Space|Tab|Enter|Shift(Left|Right)|CapsLock|Backquote|Minus|Equal|Bracket(Left|Right)|Semicolon|Quote|Backslash|IntlBackslash|Comma|Period|Slash|Insert|Home|End|Page(Up|Down)|Mouse[0-4]|Pad\d+)$/;
export const cleanKeys = k => { const o = {}; for (const [id, , def] of ACTIONS) { const v = k?.[id]; o[id] = Array.isArray(v) && v.length === 3 && v.every(x => x === '' || OKCODE.test(x)) ? [...v] : [...def]; } return o; };
const PADN = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'Back', 'Start', 'L3', 'R3', '↑', '↓', '←', '→'], NAMES = { Space: 'Boşluq', Mouse0: 'Sol klik', Mouse1: 'Orta klik', Mouse2: 'Sağ klik', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', ShiftLeft: 'Shift', ShiftRight: 'Shift ⇢', NumpadAdd: 'Num +', NumpadSubtract: 'Num −', Backquote: '`', Minus: '−', Equal: '=', BracketLeft: '[', BracketRight: ']', Semicolon: ';', Quote: '\'', Backslash: '\\', IntlBackslash: '\\', Comma: ',', Period: '.', Slash: '/' };
export const keyName = c => (!c ? '·' : NAMES[c] || (c.startsWith('Pad') ? PADN[+c.slice(3)] || c : c.replace(/^(Key|Digit)/, '').replace('Numpad', 'Num ')));
const clamp = v => Math.max(-1, Math.min(1, v));

export class Input {
  constructor(onAction) {
    this.k = {}; this.map = cleanKeys(); this.code = new Map(); this.bind(this.map); this.grab = null; this.man = false; this.gq = []; this.gw = 0; this.active = false; this.out = makeInput(); this.st = 0; this.padPrev = {}; this.onAction = onAction; this.touch = new Touch(this); this.back = false; this.taps = 0; this.was = 0; this.resetT = 0;
    addEventListener('keydown', e => {
      if (e.target instanceof HTMLInputElement && e.target.type !== 'range') return;
      if (this.grab) { e.preventDefault(); if (!e.repeat) this.take(e.code); return; }
      if (e.code === 'Escape' && !e.repeat) { onAction('menu'); return; } if (!this.active || e.ctrlKey || e.metaKey || e.altKey) return;
      const a = this.code.get(e.code); if (a) { if (!matchMedia('(pointer:coarse)').matches) this.touch.show(false); e.preventDefault(); if (!e.repeat) this.press(a); } else if (/^Digit[1-9]$/.test(e.code) && !e.repeat) onAction('say' + (e.code[5] - 1));
    });
    addEventListener('keyup', e => { const a = this.code.get(e.code); if (a) this.k[a] = 0; });
    addEventListener('mousedown', e => { if (this.grab) { e.preventDefault(); this.take('Mouse' + e.button); return; } if (!this.active || !(e.target instanceof HTMLCanvasElement)) return; const a = this.code.get('Mouse' + e.button); if (a) this.press(a); }, true); addEventListener('mouseup', e => { const a = this.code.get('Mouse' + e.button); if (a) this.k[a] = 0; });
    addEventListener('contextmenu', e => { if (!(e.target instanceof HTMLInputElement)) e.preventDefault(); }); addEventListener('blur', () => { this.k = {}; this.touch.release(); });
  }
  bind(map) { this.map = map; this.code.clear(); this.k = {}; for (const [id] of ACTIONS) for (const c of map[id]) if (c) this.code.set(c, id); }
  press(a) { if (a === 'jump') this.tap(); if (a === 'gup' || a === 'gdn') this.shift(a === 'gup' ? 1 : -1); else if (HOLD.has(a)) this.k[a] = 1; else this.onAction(a); }
  shift(d) { if (this.active && this.man && this.gq.length < 3) this.gq.push(d); }
  // Yeni düymə təyin etmək: növbəti basılan düymə gözlənilir. Escape ləğv edir, Delete yeri boşaldır
  wait(done) { this.grab = done; this.padPrev = {}; const g = this.gamepad(); if (g) g.buttons.forEach((b, i) => { this.padPrev[i] = b.pressed; }); const look = () => { if (!this.grab) return; const p = this.gamepad(); if (p) p.buttons.forEach((b, i) => { if (b.pressed && !this.padPrev[i] && this.grab) this.take('Pad' + i); this.padPrev[i] = b.pressed; }); requestAnimationFrame(look); }; look(); }
  take(c) { const f = this.grab; if (c === 'Escape') { this.grab = null; f(null); } else if (c === 'Delete' || c === 'Backspace') { this.grab = null; f(''); } else if (OKCODE.test(c)) { this.grab = null; f(c); } else f(undefined); }
  gamepad() { return navigator.getGamepads?.().find?.(p => p?.connected && p.mapping === 'standard'); }
  // Hər basılma növbəyə yazılır: iki kadr arasında basıb-buraxmaq da, çox sürətli ikiqat basmaq da itmir
  tap() { if (this.active) this.taps = Math.min(2, this.taps + 1); }
  read(dt) {
    const o = this.out, k = this.active ? this.k : {}; o.th = (k.up ? 1 : 0) - (k.down ? 1 : 0); o.bk = k.up && k.down ? 1 : 0;
    const want = (k.left ? 1 : 0) - (k.right ? 1 : 0), step = dt * (want === 0 || want * this.st < 0 ? 14 : 9); // klaviaturada sükan təxminən 0.1 saniyəyə tam dönür
    this.st += Math.max(-step, Math.min(step, want - this.st)); o.st = this.st; o.jump = k.jump ? 1 : 0; o.boost = k.boost ? 1 : 0; o.drift = k.drift ? 1 : 0; o.reset = k.reset || (this.resetT -= dt) > 0 ? 1 : 0; o.roll = 0; this.back = !!k.back;
    o.air = undefined; if (this.active) this.touch.read(o, dt);
    const g = this.gamepad();
    if (g && !this.grab) {
      const b = i => g.buttons[i]?.value || 0, ax = Math.abs(g.axes[0]) > .14 ? g.axes[0] : 0, val = a => { const c = this.map[a][2]; return c.startsWith('Pad') ? b(+c.slice(3)) : 0; }, once = (i, f) => { const v = b(i) > .5; if (v && !this.padPrev[i]) f(); this.padPrev[i] = v; };
      once(9, () => this.onAction('menu')); for (const [id, , , hold] of ACTIONS) { const c = this.map[id][2]; if (!hold && c.startsWith('Pad') && c !== 'Pad9') once(+c.slice(3), () => this.press(id)); }
      if (this.active) { const t = val('up') - val('down'); if (val('up') > .4 && val('down') > .4) o.bk = 1; if (Math.abs(t) > .05) o.th = t; if (ax) o.st = -Math.sign(ax) * Math.min(1, (Math.abs(ax) - .14) / .8); else if (val('left') > .5) o.st = 1; else if (val('right') > .5) o.st = -1; if (val('jump') > .5) o.jump = 1; if (val('boost') > .5) o.boost = 1; if (val('drift') > .5) o.drift = 1; if (val('reset') > .5) o.reset = 1; if (val('back') > .5) this.back = true; if (Math.abs(g.axes[2]) > .5) o.roll = -Math.sign(g.axes[2]); this.pad = g; }
    }
    // Ötürücü: hər basılma bir tik göndərilir, sonra bir tik boş qalır ki, iki sürətli basılma birləşməsin
    o.man = this.man ? 1 : 0; o.up = o.dn = 0; if (this.gw) this.gw = 0; else if (this.gq.length) { this.gq.shift() > 0 ? o.up = 1 : o.dn = 1; this.gw = 1; } if (!this.active) this.gq.length = 0;
    if (this.taps > 0) { if (this.was) o.jump = 0; else { o.jump = 1; this.taps--; } } this.was = o.jump; if (!this.active) this.taps = 0;
    return o;
  }
}

// ---------- Telefon idarəsi ----------
// Hər düymə: [tərəf, kənardan məsafə, 'b' aşağıdan | 't' yuxarıdan, məsafə, en, hündürlük]. Hündürlük varsa, düymə pedal kimi düzbucaqlıdır. Vahid ekranın qısa tərəfinin 1/100-i.
const TOP = { menu: ['l', 10, 't', 8.5, 11], view: ['l', 22.5, 't', 8.5, 11], camera: ['l', 35, 't', 8.5, 11], more: ['l', 47.5, 't', 8.5, 11] };
const MORE = { map: ['l', 60, 't', 21.5, 11], stats: ['l', 75, 't', 21.5, 11], chat: ['l', 90, 't', 21.5, 11], back: ['l', 107, 't', 21.5, 11] };
const PEDALS = { gas: ['r', 12, 'b', 23, 17, 38], brake: ['r', 34, 'b', 16.5, 23, 25], drift: ['r', 33, 'b', 38, 15.5], jump: ['r', 57, 'b', 14.5, 20], slow: ['r', 52, 'b', 35, 14] };
// Bir əllə: qaz özü basılır, baş barmaq ekranın istənilən yerində joystik olur. Yuxarı: nitro, aşağı: əyləc, tək toxunuş: tullanma.
// Üstdəki üç böyük düymə və fasilə həmin barmağın çatdığı qövsdədir
const ONE = { stick: ['r', 31, 'b', 29, 42], gas: ['r', 13, 'b', 62, 20], jump: ['r', 35.5, 'b', 66, 20], slow: ['r', 56, 'b', 60, 13], menu: ['l', 10, 't', 8.5, 13], view: ['l', 24, 't', 8.5, 11], camera: ['l', 36.5, 't', 8.5, 11], more: ['l', 49, 't', 8.5, 11], drift: ['r', 13, 'b', 84, 16], glv: ['r', 33.5, 'b', 92, 15] };
const SHIFT = { gup: ['r', 51.5, 'b', 65.5, 13.5], gdn: ['r', 51.5, 'b', 50.5, 13.5] }; // yalnız mexanikada görünür
const LEFT = { buttons: { left: ['l', 18, 'b', 18, 25], right: ['l', 46, 'b', 18, 25] }, stick: { stick: ['l', 30, 'b', 28, 38] }, wheel: { wheel: ['l', 30, 'b', 27, 48] }, tilt: {} };
// Nöqtənin düymədən məsafəsi: 1-dən kiçik = içəridə
const far = (z, x, y) => { if (!z.h) return Math.hypot(x - z.x, y - z.y) / z.r; const a = Math.abs(x - z.x), b = Math.abs(y - z.y), o = Math.hypot(Math.max(0, a - z.w), Math.max(0, b - z.h)); return o ? 1 + o / z.w : Math.max(a / z.w, b / z.h) * .99; };
const touching = (a, b) => Math.hypot(Math.max(0, Math.abs(a.x - b.x) - a.w - b.w), Math.max(0, Math.abs(a.y - b.y) - a.h - b.h)) < a.r + b.r;
const clampTo = (v, a, b) => Math.max(a, Math.min(b, v));

class Touch {
  constructor(input) {
    this.input = input; this.on = false; this.mode = 'buttons'; this.autoGas = false; this.more = false; this.slow = true; this.stick = null; this.wh = null; this.level = 1; this.brk = 0; this.cut = false; this.ang = 0; this.p = new Map(); this.st = 0; this.tilt = 0; this.sens = 1; this.size = 1; this.lay = {}; this.zones = []; this.unit = 4; this.edit = null;
    this.root = document.getElementById('touch'); this.base = document.getElementById('stick'); this.knob = this.base.firstElementChild; this.wheel = document.getElementById('wheel'); this.held = {}; const opt = { passive: false };
    this.els = Object.fromEntries([...this.root.querySelectorAll('[data-k],[data-once]')].map(b => [b.dataset.k || b.dataset.once, b])); this.els.stick = this.base; this.els.wheel = this.wheel; this.probe = document.getElementById('safe');
    addEventListener('pointerdown', e => { if (e.pointerType === 'touch') this.show(true); }, true);
    for (const n of ['touchstart', 'touchmove']) this.root.addEventListener(n, e => e.preventDefault(), opt); document.addEventListener('gesturestart', e => e.preventDefault());
    this.root.addEventListener('pointerdown', e => {
      if (this.edit) { this.grab(e); return; } if (!input.active) return; e.preventDefault(); const b = this.hit(X(e), Y(e)), left = (X(e) < vp.w * .5) !== this.lefty;
      if (b?.once) { if (b.id === 'gup' || b.id === 'gdn') { input.shift(b.id === 'gup' ? 1 : -1); } else input.onAction(b.id); this.flash(b.el); return; }
      if (!b && left && this.mode === 'stick' && !this.stick) this.seize(e);
      else if (!b && left && this.mode === 'wheel' && !this.wh) { this.wh = { id: e.pointerId, a: this.angle(e) }; this.wheel.classList.add('on'); }
      else if (!b && this.mode === 'one' && !this.stick) this.seize(e);
      else this.p.set(e.pointerId, { x: X(e), y: Y(e), gas: null, nos: false }); this.buttons(true);
    });
    addEventListener('pointermove', e => {
      if (this.edit?.id === e.pointerId) { this.drag(e); return; } const s = this.stick;
      if (s && s.id === e.pointerId) { const r = this.radius; s.dx = X(e) - s.x; s.dy = Y(e) - s.y; const l = Math.hypot(s.dx, s.dy); s.far = Math.max(s.far || 0, Math.hypot(X(e) - s.x0, Y(e) - s.y0)); if (l > r * 1.3) { const k = 1 - r * 1.3 / l; s.x += s.dx * k; s.y += s.dy * k; s.dx *= 1 - k; s.dy *= 1 - k; } this.place(); } // yalnız hesablama mərkəzi sürüşür, joystikin özü yerində qalır
      else if (this.wh?.id === e.pointerId) { const a = this.angle(e); let d = a - this.wh.a; d = Math.atan2(Math.sin(d), Math.cos(d)); this.wh.a = a; this.ang = clampTo(this.ang + d, -2, 2); }
      else if (this.p.has(e.pointerId)) { const q = this.p.get(e.pointerId); q.x = X(e); q.y = Y(e); this.buttons(); }
    });
    const up = e => { if (this.edit?.id === e.pointerId) this.edit.id = null; if (this.stick?.id === e.pointerId) { const q = this.stick; if (this.mode === 'one' && e.type === 'pointerup' && performance.now() - q.t < 230 && q.far < this.unit * 3.5) { input.tap(); this.flash(this.els.jump); } this.stick = null; this.base.classList.remove('on'); this.rest(); } if (this.wh?.id === e.pointerId) { this.wh = null; this.wheel.classList.remove('on'); } if (this.p.delete(e.pointerId)) this.buttons(); }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
    addEventListener('deviceorientation', e => { if (this.mode !== 'tilt' || e.beta === null) return; const a = vp.rot ? 90 : screen.orientation?.angle ?? window.orientation ?? 0; this.tilt = a === 90 ? e.beta : a === -90 || a === 270 ? -e.beta : e.gamma; });
    addEventListener('resize', () => this.layout());
  }
  get radius() { return this.unit * 14.5; }
  // Joystik yerində qalır. Barmaq onun üstünə düşübsə, mərkəz joystikin mərkəzidir; kənara düşübsə, barmağın toxunduğu nöqtədir
  seize(e) { const z = this.zone('stick'), x = X(e), y = Y(e), on = z && Math.hypot(x - z.x, y - z.y) < z.r * 1.15; this.stick = { id: e.pointerId, x: on ? z.x : x, y: on ? z.y : y, dx: on ? x - z.x : 0, dy: on ? y - z.y : 0, t: performance.now(), far: 0, x0: x, y0: y }; this.base.classList.add('on'); this.place(); }
  // Bütün düymələrin yeri bir dəfə hesablanıb yadda saxlanır: toxunanda brauzer heç nə ölçmür
  layout() { // seçilən ölçü ekrana sığmırsa, düymələr bir-birinə dəyməyənə qədər kiçilir
    for (let k = this.size; ; k -= .05) { this.arrange(k); if (k < .6 || !this.clash()) break; } this.rest();
  }
  clash() { const Z = [...this.zones], hu = unit(true), m = 32 * hu + this.safe.l; Z.push({ x: this.lefty ? vp.w - m : m, y: 31.5 * hu + this.safe.t + (vp.h > vp.w ? 52 : 0), r: 13.5 * hu, w: 0, h: 0 }); /* dairəvi xəritə */ for (let i = 0; i < Z.length; i++) for (let j = i + 1; j < Z.length; j++) { const a = Z[i], b = Z[j]; if (!a.own && !b.own && touching(a, b)) return true; } return false; }
  arrange(size) {
    const W = vp.w, H = vp.h, tall = H > W, u = unit(true) * size * (tall ? .84 : 1), cs = getComputedStyle(this.probe), px = k => parseFloat(cs[k]) || 0, safe = { l: px('paddingLeft'), r: px('paddingRight'), t: px('paddingTop'), b: px('paddingBottom') }, T = { ...TOP, ...(this.more && !this.edit ? MORE : {}), ...PEDALS, ...(this.slow ? {} : { slow: null }), ...(this.input.man ? SHIFT : {}), ...(this.free ? { ball: ['r', 68.5, 'b', 32, 13] } : {}), ...LEFT[this.mode], ...(this.one ? { brake: null, left: null, right: null, ...ONE, ...(this.slow ? {} : { slow: null }), ...(this.input.man ? { gup: ['r', 62, 'b', 43, 13], gdn: ['r', 62, 'b', 27, 13] } : {}), ...(this.free ? { ball: ['r', 52, 'b', 84, 12] } : {}) } : {}), ...(this.watch ? Object.fromEntries(['glv', 'gas', 'brake', 'drift', 'jump', 'slow', 'left', 'right', 'stick', 'wheel', 'gup', 'gdn', 'ball', 'back'].map(k => [k, null])) : {}) }; this.unit = u; this.safe = safe; this.zones = [];
    for (const id in this.els) {
      const el = this.els[id], d = T[id]; el.style.display = d ? '' : 'none'; if (!d) continue; const own = !tall && !this.one && this.lay[id]; let [side, dx, vert, dy, dia, tallH = 0] = d; const v = vert === 't' ? u / size : u; let x = dx * v + safe[side], y = dy * v + safe[vert], k = v; if (vert === 't' && tall) y += 52; // yuxarıdakı ikonlar ölçü ayarı ilə böyümür
      if (side === 'r') x = W - x; if (vert === 'b') y = H - y; if (own) { x = own[0] * W; y = own[1] * H; k *= own[2]; } const w = dia * k / 2, h = tallH ? tallH * k / 2 : w; if (this.lefty) x = W - x; x = clampTo(x, w + 2, W - w - 2); y = clampTo(y, h + 2, H - h - 2);
      const s = el.style; s.left = x - w + 'px'; s.top = y - h + 'px'; s.width = w * 2 + 'px'; s.height = h * 2 + 'px'; s.fontSize = Math.max(10, w * .38) + 'px'; this.zones.push({ id, el, x, y, r: tallH ? 0 : w, w: tallH ? w : 0, h: tallH ? h : 0, once: !!el.dataset.once, own: !!own, pad: id === 'stick' || id === 'wheel' });
    }
    let up = 0; for (const z of this.zones) if (z.id === 'gas' || z.id === 'drift' || (this.one && z.id === 'jump')) up = Math.max(up, H - z.y + z.h + z.r); document.documentElement.style.setProperty('--gb', Math.min(up + u * 6, H * .7) + 'px'); // speedometr pedalların üstündə durur
  }  zone(id) { return this.zones.find(z => z.id === id); }
  show(v) { if (this.on === v) return; this.on = v; document.body.classList.toggle('touch', v); if (v) this.layout(); else this.release(); this.input.onAction('touch'); }
  release() { this.stick = this.wh = null; this.ang = 0; this.p.clear(); this.held = {}; for (const id in this.els) this.els[id].classList.remove('on', 'nos'); this.rest(); }
  hit(x, y) { // düymələr görünəndən böyük toxunma sahəsinə malikdir; ən yaxını seçilir
    let best = null, bd = 1.42; for (const z of this.zones) { if (z.pad) continue; const d = far(z, x, y); if (d < bd) { bd = d; best = z; } } return best;
  }
  flash(b) { b.classList.add('on'); setTimeout(() => b.classList.remove('on'), 120); }
  buttons(press) { // barmaq qaldırılmadan bir düymədən o birinə sürüşə bilər
    const h = {}, g = this.zone('gas');
    for (const q of this.p.values()) {
      const b = this.hit(q.x, q.y); if (b?.id === 'gas' && !q.gas) q.gas = { y: q.y };
      if (q.gas && b && b.id !== 'gas' && !b.once && far(b, q.x, q.y) < 1 && b.id !== 'drift') { q.gas = null; q.nos = false; }
      if (q.gas && g) { // qaz pedalı barmağı buraxmır: yuxarı sürüşəndə nitro açılır, aşağı qayıdanda bağlanır
        const lift = q.gas.y - q.y, flame = q.y < g.y - g.h * .5; q.nos = this.one || flame || lift > this.unit * (q.nos ? 4 : 7); h.gas = 1; if (q.nos) h.boost = 1;
      } else if (b && !b.once) h[b.id] = 1;
    }
    for (const z of this.zones) if (!z.once && !z.pad && !!h[z.id] !== !!this.held[z.id]) z.el.classList.toggle('on', !!h[z.id]);
     if (h.jump && !this.held.jump) this.input.tap(); this.held = h;
  }  rest() { if (this.stick) return; this.base.style.transform = ''; this.knob.style.transform = ''; if (this.wheel) this.wheel.firstElementChild.style.transform = `rotate(${this.ang}rad)`; }
  place() { const s = this.stick, z = this.zone('stick'), r = this.radius, l = Math.hypot(s.dx, s.dy) || 1, k = Math.min(1, r / l); if (z) this.knob.style.transform = `translate(${s.dx * k}px,${s.dy * k}px)`; }
  angle(e) { const z = this.zone('wheel'); return Math.atan2(Y(e) - z.y, X(e) - z.x); }
  read(o, dt) {
    if (!this.on) return; const h = this.held, s = this.stick, r = this.radius; let want = 0, th = 0, used = false;
    if (this.mode === 'one') {
      if (s) { const x = clamp(s.dx / (r * .92)), y = clamp(s.dy / r), a = Math.abs(x), hard = a > .8; used = true; want = -Math.sign(x) * Math.min(1, Math.max(0, a - .07) / .8 * this.sens) ** 1.35; const dn = y > .52; if (dn && a > .62) { o.drift = 1; th = 1; } else th = dn ? -1 : hard ? .72 : 1; /* kəskin dönəndə qaz özü azalır, maşın yoldan çıxmır */ if (y < -.62) { o.boost = 1; th = 1; } o.air = Math.abs(y) > .5 ? -Math.sign(y) * (Math.abs(y) - .5) * 2 : 0; this.nosUp = y < -.62; } else this.nosUp = false;
    } else if (this.mode === 'stick') { if (s) { const x = clamp(s.dx / r), y = clamp(s.dy / r), m = Math.hypot(x, y); used = true; want = -Math.sign(x) * Math.min(1, Math.max(0, Math.abs(x) - .08) / .8 * this.sens) ** 1.2; th = y > .6 && Math.abs(x) < .7 ? -1 : m > .16 || this.autoGas ? 1 : 0; o.air = Math.abs(y) > .5 ? -Math.sign(y) * (Math.abs(y) - .5) * 2 : 0; } }
    else if (this.mode === 'tilt') { const a = this.tilt; want = -Math.sign(a) * Math.min(1, Math.max(0, Math.abs(a) - 2.5) / 20 * this.sens); }
    else if (this.mode === 'wheel') { if (!this.wh) this.ang *= Math.exp(-14 * dt); want = -clamp(this.ang / 1.5 * this.sens); const el = this.wheel.firstElementChild, deg = Math.round(this.ang * 57.3); if (deg !== this.deg) { this.deg = deg; el.style.transform = `rotate(${deg}deg)`; } }
    else want = (h.left ? 1 : 0) - (h.right ? 1 : 0);
    if (this.autoGas && th > 0 && !h.gas && !o.boost && !(this.mode === 'stick' && s && s.dy < -r * .6)) th *= this.level; /* avtomatik qazın seçilən gücü */ if (h.gas) { th = 1; used = true; } if (h.brake) { if (th > 0) o.bk = 1; th = -1; used = true; } if (this.autoGas && th === 0) th = this.level; if (this.autoGas && this.brk) { if (th < 0) this.cut = true; else if (h.gas || o.boost || (s && s.dy < -r * .35)) this.cut = false; if (this.cut && th > 0) { th = 0; used = true; } } if (h.gas && h.brake) o.bk = 1; if (used || this.autoGas) o.th = th;
    if (want || this.st) { this.st += (want - this.st) * Math.min(1, dt * (this.mode === 'buttons' ? 12 : this.mode === 'one' ? 18 : 26)); if (Math.abs(this.st) < .01) this.st = 0; o.st = clamp(this.st); }
    if (h.jump) o.jump = 1; if (h.boost) o.boost = 1; if (h.drift) o.drift = 1;
  }

  // Düymələri yerləşdirmə rejimi: barmaqla sürüşdür, seçilənin ölçüsünü dəyiş
  startEdit() { this.release(); this.edit = { id: null, z: null }; document.body.classList.add('edit'); this.layout(); }
  stopEdit() { this.edit = null; document.body.classList.remove('edit'); for (const z of this.zones) z.el.classList.remove('sel'); }
  grab(e) { let best = null, bd = 1.5; for (const z of this.zones) { const d = far(z, X(e), Y(e)); if (d < bd) { bd = d; best = z; } } for (const z of this.zones) z.el.classList.toggle('sel', z === best); if (best) this.edit = { id: e.pointerId, z: best.id, ox: best.x - X(e), oy: best.y - Y(e) }; }
  put(id, x, y, k) { this.lay[id] = [clampTo(this.lefty ? 1 - x / vp.w : x / vp.w, 0, 1), clampTo(y / vp.h, 0, 1), clampTo(k, .6, 1.8)]; this.layout(); this.els[id].classList.add('sel'); }
  drag(e) { const E = this.edit; if (E.z) this.put(E.z, X(e) + E.ox, Y(e) + E.oy, this.lay[E.z]?.[2] || 1); }
  scale(f) { const z = this.edit?.z && this.zone(this.edit.z); if (z) this.put(z.id, z.x, z.y, (this.lay[z.id]?.[2] || 1) * f); }
  resetLay() { for (const k in this.lay) delete this.lay[k]; this.layout(); }
}
