// Əlavələr: xəta kodu, sürət sınağı, gündəlik hədiyyə, kölgə maşın, foto rejimi, qıl payı nitrosu, yavaş finiş, yükləmə məsləhətləri, tez oyun.
import * as THREE from 'three';
import { t } from './i18n.js';
import { px, py, vp } from './view.js';

const $ = id => document.getElementById(id), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), VERSION = 29;
// Xətalar yaddaşda yalnız səhifə açıq olanda qalır, heç yerə göndərilmir. Oyunçu kodu özü kopyalayıb göndərir
const errs = [], note = s => { s = String(s).replace(/https?:\/\/[^\s)]+\//g, '').replace(/\s+/g, ' ').slice(0, 170); if (s && errs.at(-1) !== s) errs.push(s); while (errs.length > 6) errs.shift(); };
addEventListener('error', e => note((e.message || 'resurs') + ' ' + (e.filename || '').split('/').pop().slice(0, 24) + ':' + (e.lineno || 0))); addEventListener('unhandledrejection', e => note('REJ ' + (e.reason?.stack || e.reason)));
{ const w = console.warn; console.warn = (...a) => { for (const x of a) if (x instanceof Error) note('W ' + x.stack); w.apply(console, a); }; }

const TIPS = ['Rəqibin arxasında getsən, külək az olur və daha tez sürətlənirsən', 'Sürüşməyə başlayanda qazı bir az burax: təkər yenidən tutur', 'Qar və buz üçün qış təkəri al: fərq çox böyükdür', 'Döngədən əvvəl əylə, döngədən çıxanda qaz ver', 'Təkər 130 dərəcəyə çatanda sürüşməyi azalt, yoxsa partlayar', 'Qaz və əyləci birlikdə bassan, maşın yerində təkər fırladır', 'Yarışda rəqibin lap yanından keçsən, nitro qazanırsan', 'Nitronu düz yolda işlət, döngədə o maşını çölə aparır', 'Futbolda topa yan yox, düz mərkəzindən vur', 'Hər gün gir: gündəlik hədiyyə yeddinci gündə ən böyükdür', 'Fasilə menyusundakı Foto düyməsi ilə maşının şəklini çək', 'Qarajdakı Ayar bölməsində maşını yola görə alçalt və ya qaldır'];
const GIFT = [50, 70, 90, 110, 140, 170, 250], dayN = () => { const n = new Date(); return Math.floor((n.getTime() - n.getTimezoneOffset() * 60000) / 864e5); };

export class Plus {
  // A: main.js-in verdiyi əlaqələr
  constructor(A) {
    this.A = A; this.fin = 0; this.photo = null; this.want = false; this.nearT = new Float32Array(10); this.nearHp = 0; this.combo = 0; this.comboT = 0; this.ghost = null; this.rec = null; this.page('');
    $('giftB').onclick = () => { A.sound.start(); A.sound.click(); this.giftOpen(); }; $('giftX').onclick = () => { $('giftD').hidden = true; }; $('giftY').onclick = () => this.giftTake();
    $('errB').onclick = () => this.report(); $('testB').onclick = () => this.test(); $('photoB').onclick = () => this.photoOpen(); $('phX').onclick = () => this.photoClose(); $('phS').onclick = () => { this.want = true; }; $('shareR').onclick = () => { A.sound.click(); this.want = 'card'; };
    $('quick').onclick = e => { e.stopPropagation(); A.sound.start(); A.sound.click(); A.quick(); };
    const ph = $('ph'), P = new Map(); let pinch = 0;
    ph.addEventListener('pointerdown', e => { if (e.target !== ph) return; P.set(e.pointerId, [px(e), py(e)]); ph.setPointerCapture(e.pointerId); pinch = 0; });
    ph.addEventListener('pointermove', e => { const p = P.get(e.pointerId), c = this.photo; if (!p || !c) return; const x = px(e), y = py(e); if (P.size === 1) { c.yaw -= (x - p[0]) * .008; c.up = clamp(c.up + (y - p[1]) * .006, .02, 1.45); } p[0] = x; p[1] = y; if (P.size === 2) { const [a, b] = [...P.values()], l = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) c.d = clamp(c.d * pinch / l, 2.6, 26); pinch = l; } });
    for (const n of ['pointerup', 'pointercancel']) ph.addEventListener(n, e => { P.delete(e.pointerId); pinch = 0; }); ph.addEventListener('wheel', e => { if (this.photo) this.photo.d = clamp(this.photo.d * (1 + Math.sign(e.deltaY) * .1), 2.6, 26); }, { passive: true });
    addEventListener('keydown', e => { if (e.code !== 'Escape') return; if (!$('giftD').hidden) { e.stopImmediatePropagation(); $('giftD').hidden = true; } }, true);
    // Yükləmə ekranı hər dəfə açılanda yeni məsləhət
    const load = $('load'); let was = true; new MutationObserver(() => { const off = load.classList.contains('off'); if (was && !off) this.tip(); was = off; }).observe(load, { attributes: true, attributeFilter: ['class'] }); this.tip();
  }
  tip() { $('ltip').textContent = t(TIPS[Math.random() * TIPS.length | 0]); }
  page(id) { const b = $('giftB'); b.hidden = id !== 'home' || !this.giftLeft(); if (id !== 'home') $('giftD').hidden = true; }

  // ---------- Gündəlik hədiyyə: dalbadal girəndə böyüyür, bir gün buraxanda birinci gündən başlayır ----------
  giftLeft() { const g = this.A.prof.gift; return this.A.prof.made && g[0] !== dayN(); }
  giftDay() { const [d, n] = this.A.prof.gift; return d === dayN() ? n : d === dayN() - 1 ? n % 7 + 1 : 1; }
  giftOpen() {
    const k = this.giftDay(), got = !this.giftLeft(); $('giftR').replaceChildren(...GIFT.map((c, i) => { const e = document.createElement('div'), s = document.createElement('small'), b = document.createElement('b'), u = document.createElement('span'); s.textContent = t('Gün {0}', i + 1); b.textContent = '+' + c; u.textContent = i === 6 ? '+1 ◆' : i + 1 < k || (got && i + 1 === k) ? '✓' : ''; e.className = i + 1 === k ? 'now' : i + 1 < k ? 'done' : ''; e.append(s, b, u); return e; }));
    $('giftY').hidden = got; $('giftD').hidden = false;
  }
  giftTake() { const { prof, sound, earn, save, purse, toast } = this.A; if (!this.giftLeft()) return; const k = this.giftDay(); prof.gift = [dayN(), k]; earn(GIFT[k - 1]); if (k === 7) prof.gems++; save(); purse(); sound.award(); toast(t('Hədiyyə: +{0} qəpik', GIFT[k - 1]) + (k === 7 ? ', +1 ◆' : '')); $('giftD').hidden = true; this.page('home'); }

  // ---------- Xəta kodu və sürət sınağı ----------
  report() {
    const A = this.A, n = navigator, s = A.stats(), x = ['NF' + VERSION, A.GPU, s.tier + ' x' + s.scale + ' ' + s.ms + 'ms/' + s.hz + 'Hz', innerWidth + 'x' + innerHeight + '@' + (devicePixelRatio || 1).toFixed(2), 'mem' + (n.deviceMemory || '?') + ' cpu' + (n.hardwareConcurrency || '?'), n.userAgent.replace(/^Mozilla\/5\.0 /, '').slice(0, 120), 'safe' + A.prof.safe + ' ' + (A.prof.why || '-'), A.mode() + ' ' + A.place(), ...(errs.length ? errs : ['xeta yoxdur'])].join('\n');
    const a = $('errT'); a.hidden = false; a.value = x; a.focus(); a.select(); const ok = () => this.A.toast(t('Kod kopyalandı. Onu mesajda göndər')); if (n.clipboard) n.clipboard.writeText(x).then(ok, () => {}); else try { if (document.execCommand('copy')) ok(); } catch { /* əl ilə kopyalanır */ }
  }
  async test() {
    const b = $('testB'), o = $('testR'); if (b.disabled) return; b.disabled = true; o.hidden = false; const T = []; let last = performance.now(); const t0 = last;
    while (last - t0 < 4000) { await new Promise(r => requestAnimationFrame(r)); const n = performance.now(); T.push(n - last); last = n; o.textContent = t('Yoxlanılır…') + ' ' + Math.min(100, Math.round((n - t0) / 40)) + '%'; }
    T.sort((a, b) => a - b); const avg = T.reduce((a, b) => a + b, 0) / T.length, A = this.A, O = A.ORDER, k = A.probe(), i = O.indexOf(A.stats().tier), hz = 1000 / A.stats().hz, j = clamp(k > hz * 1.05 || avg > hz * 1.4 ? i - 1 : k < hz * .38 ? i + 1 : i, 0, Math.max(i, O.indexOf(A.guess())));
    o.textContent = t('Orta {0} FPS, ən yavaş kadrlar {1} FPS. Bu cihaz üçün tövsiyə: {2}', Math.round(1000 / avg), Math.round(1000 / T[Math.floor(T.length * .98)]), t(A.TIERNAME[O[j]])); b.disabled = false;
  }

  // ---------- Foto rejimi ----------
  photoOpen() { const A = this.A; A.sound.click(); this.photo = { yaw: A.yaw() + 2.5, up: .28, d: 6.4 }; document.body.classList.add('photo'); $('ph').hidden = false; }
  photoClose() { this.photo = null; document.body.classList.remove('photo'); $('ph').hidden = true; this.A.sound.click(); }
  cam(camera) { const c = this.photo, p = this.A.pos(), h = Math.cos(c.up) * c.d; camera.position.set(p.x + Math.sin(c.yaw) * h, Math.max(.25, p.y + Math.sin(c.up) * c.d), p.z + Math.cos(c.yaw) * h); camera.lookAt(p.x, p.y + .25, p.z); if (camera.fov !== 46) { camera.fov = 46; camera.updateProjectionMatrix(); } }
  grab(canvas, k) { // draw()-dan dərhal sonra: şəkil hələ kətandadır
    const card = this.want === 'card'; this.want = false; const w = Math.round(canvas.width * k), h = Math.round(canvas.height * k), c = document.createElement('canvas'), g = c.getContext('2d'); c.width = w; c.height = h; g.drawImage(canvas, 0, canvas.height - h, w, h, 0, 0, w, h); const s = Math.max(16, h * .05); g.font = `italic 800 ${s}px "Barlow Condensed",sans-serif`; g.textAlign = 'right'; g.fillStyle = 'rgba(0,0,0,.45)'; const name = t('NİTRO FIRTINASI'); g.fillText(name, w - s * .56, h - s * .5); g.fillStyle = '#fff'; g.fillText(name, w - s * .6, h - s * .55);
    if (card) { // nəticə kartı: səhnənin üstündə oyunun nəticəsi və oyunçunun adı
      const G = g.createLinearGradient(0, 0, w * .75, 0); G.addColorStop(0, 'rgba(5,12,28,.9)'); G.addColorStop(1, 'rgba(5,12,28,0)'); g.fillStyle = G; g.fillRect(0, 0, w, h); g.textAlign = 'left'; const L = [[$('et').textContent, .1, '#fff'], [$('es').textContent, .17, '#ff9a3c'], [this.A.prof.name || t('Oyunçu'), .065, '#cfe0ff'], [this.A.car(), .05, '#9fb4d8']]; let y = h * .28; for (const [x, k, c] of L) { let z = h * k; g.font = `800 ${z}px "Barlow Condensed",sans-serif`; const m = g.measureText(x).width; if (m > w * .62) { z *= w * .62 / m; g.font = `800 ${z}px "Barlow Condensed",sans-serif`; } g.fillStyle = c; y += h * k * .9; g.fillText(x, w * .06, y); y += h * .035; }
    }
    this.A.sound.click(); $('ph').classList.add('fl'); setTimeout(() => $('ph').classList.remove('fl'), 260);
    c.toBlob(async b => { if (!b) return; if (card && this.A.touch() && navigator.canShare) try { const f = new File([b], 'nitro.jpg', { type: 'image/jpeg' }); if (navigator.canShare({ files: [f] })) { await navigator.share({ files: [f] }); return; } } catch (e) { if (e.name === 'AbortError') return; } const u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = 'nitro-' + Date.now() + '.jpg'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 20000); this.shots = (this.shots || 0) + 1; this.A.toast(t('Şəkil yükləmələrdə saxlanıldı')); }, 'image/jpeg', .92);
  }

  // ---------- Kölgə maşın: vaxt yarışlarında öz ən yaxşı gedişin ----------
  get gkey() { return 'mf-gh' + this.A.slot; }
  all() { try { return JSON.parse(localStorage.getItem(this.gkey) || '{}') || {}; } catch { return {}; } }
  start(game, scene, view) {
    this.stop(); const d = game?.def; this.combo = this.comboT = this.fin = 0; this.nearT.fill(0); this.fin = 0; if (!d || !d.key || !d.lower || d.unit !== 's' || d.n !== 1 || !(d.land >= 0)) return; this.rec = { key: d.key, a: [], g: game };
    const o = this.all()[d.key]; if (!this.A.S.ghost || !Array.isArray(o) || o.length < 40) return; const m = new THREE.MeshBasicMaterial({ color: 0x6fd0ff, transparent: true, opacity: .34, depthWrite: false }), G = this.ghost = { a: o, r: new THREE.Group(), m, scene }, wheel = new THREE.CylinderGeometry(view.b.R, view.b.R, view.b.tw, 14).rotateZ(Math.PI / 2); G.own = wheel;
    const body = new THREE.Mesh(view.b.geo, m); G.r.add(body); for (const [x, y, z] of view.b.wheels) { const w = new THREE.Mesh(wheel, m); w.position.set(x, y, z); G.r.add(w); } G.r.traverse(x => { x.frustumCulled = false; }); G.r.visible = false; scene.add(G.r);
  }
  won(g) { if (!g.def.rank || g.result !== 1 || g.fail) return false; this.fin = 1.5; this.A.sound.whoosh(1); return true; } // birinci gələndə finiş ağır çəkilişdə göstərilir
  stop() { const G = this.ghost; if (G) { G.scene.remove(G.r); G.m.dispose(); G.own.dispose(); } this.ghost = this.rec = null; }
  // Yeni rekord: gediş yadda saxlanır (ən çox 8 yarış)
  record() { const R = this.rec; if (!R || R.a.length < 40 || R.a.length > 6000) return; const o = this.all(); delete o[R.key]; o[R.key] = R.a; const k = Object.keys(o); while (k.length > 8) delete o[k.shift()]; try { localStorage.setItem(this.gkey, JSON.stringify(o)); } catch { /* yaddaş doludur */ } }
  frame(dt, real, live) { // live: oyun gedir
    const R = this.rec, A = this.A, w = A.world(); if (this.fin > 0) this.fin -= real;
    if (R && live && !R.g.over) { const c = w.cars[0], n = Math.floor(R.g.t * 5); while (R.a.length / 4 <= n && R.a.length < 6000) R.a.push(Math.round(c.p[0] * 10), Math.round(c.p[1] * 10), Math.round(c.p[2] * 10), Math.round(A.yaw() * 100)); }
    const G = this.ghost; if (G) { const f = R.g.t * 5, i = Math.floor(f) * 4, a = G.a, on = live && i + 7 < a.length; G.r.visible = on; if (on) { const k = f - Math.floor(f), L = j => (a[i + j] + (a[i + 4 + j] - a[i + j]) * k) / 10; let d = (a[i + 7] - a[i + 3]) / 100; d = Math.atan2(Math.sin(d), Math.cos(d)); G.r.position.set(L(0), L(1), L(2)); G.r.rotation.y = a[i + 3] / 100 + d * k; const p = A.pos(); G.m.opacity = .36 * clamp((G.r.position.distanceTo(p) - 3) / 6, .15, 1); } }
    // Qıl payı: rəqibin lap yanından toxunmadan keçmək nitro verir, dalbadal olanda xal artır
    if (!live || !A.race() || !w.auth) return; const me = w.cars[0]; if ((this.comboT -= dt) < 0) this.combo = 0;
    for (let i = 1; i < w.n; i++) { const c = w.cars[i]; if (c.dead > 0) continue; const T = this.nearT; if (T[i] > 0) { T[i] -= dt; if (T[i] <= .001) { T[i] = -4; if (me.hp > this.nearHp - .5) { this.combo++; this.comboT = 7; me.boost = Math.min(100, me.boost + 8); A.gain(3 * this.combo); A.small(t('Qıl payı! +8 nitro') + (this.combo > 1 ? '  ×' + this.combo : '')); A.sound.pad(false); } } continue; } if (T[i] < 0) { T[i] = Math.min(0, T[i] + dt); continue; } const d = Math.hypot(c.p[0] - me.p[0], c.p[2] - me.p[2]), v = Math.hypot(c.v[0] - me.v[0], c.v[2] - me.v[2]); if (d < 4.4 && v > 6 && Math.hypot(me.v[0], me.v[2]) > 14 && w.phase === A.PLAY) { T[i] = .4; this.nearHp = me.hp; } }
  }
}