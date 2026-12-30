import * as THREE from 'three';
import { Post } from './post.js';
import { World, PHASE, TICK, REPLAY_TIME, GOAL_TIME, CAR, ARENA, PADS, FAST, makeInput } from './physics.js';
import { Net, InputQueue, quantize, cleanCode, CODE_LEN } from './net.js';
import { Bot } from './bot.js';
import { CarView } from './car.js';
import { BallView } from './ball.js';
import { Stadium } from './stadium.js';
import { Effects } from './effects.js';
import { Input } from './input.js';
import { ChaseCamera, VIEWS } from './camera.js';
import { Sound } from './audio.js';
import { MODELS, PAINTS, FINISHES, DECALS, RIMS, TRAILS, GLOWS, BOOMS, HORNS, BALLS, WEATHERS, SIZES, TIMES, MUTATORS, BOTS, CHATS, BOTNAMES, CAPS, STADIUMS, FIELD_NAMES, fieldOf, cleanLook, cleanCfg, cleanName, worldOptions } from './data.js';
import { me as prof, save, level as lvl, ACH, checkAch, taskState, checkTasks, rank } from './profile.js';
import { t, setLang, translatePage, LANGS } from './i18n.js';
import { THUMBS } from './thumbs.js';

const $ = id => document.getElementById(id), S = prof.set, MAXN = 10, coarse = matchMedia('(pointer:coarse)').matches;
const wait = ms => new Promise(r => setTimeout(r, ms)), paintFrame = () => Promise.race([new Promise(r => requestAnimationFrame(() => setTimeout(r, 0))), wait(120)]);

// ---------- Keyfiyyət pillələri ----------
const TIERS = {
  ultra: { car: 2, mat: 'phys', glass: 1, shadow: 4096, beam: 1, seg: 12, px: 20, crowd: 1, grass: 26000, fall: 5000, sky: 1, fx: 1, parts: 2200, post: [4, 5, true], max: 2, env: 256, scale: 1 },
  high: { car: 2, mat: 'phys', glass: 1, shadow: 2048, beam: 1, seg: 10, px: 16, crowd: 1, grass: 9000, fall: 3500, sky: 1, fx: 1, parts: 1600, post: [0, 5, true], max: 1.5, env: 256, scale: 1 },
  mid: { car: 1, mat: 'std', glass: 1, shadow: 1024, beam: 1, seg: 8, px: 12, crowd: .7, grass: 0, fall: 2000, sky: 1, fx: 1, parts: 1000, post: [0, 4, false], max: 1.25, env: 128, scale: 1 },
  low: { car: 1, mat: 'std', glass: 0, shadow: 0, beam: 0, seg: 6, px: 8, crowd: .32, grass: 0, fall: 900, sky: 1, fx: 0, parts: 500, post: null, max: 1, env: 64, scale: .9 },
  potato: { car: 0, mat: 'lam', glass: 0, shadow: 0, beam: 0, seg: 4, px: 5, crowd: 0, grass: 0, fall: 220, sky: 0, fx: 0, parts: 220, post: null, max: 1, env: 0, scale: .7 },
};
// Telefon üçün ayrıca yüngül yol. flat: meydanın işığı əvvəlcədən hesablanır; cmat: maşının öz materialı; budget: çəkilən piksel sayının həddi; dens, cap: hissəciklərin sıxlığı və ölçüsü
const PH = { glass: 0, shadow: 0, crowd: 0, grass: 0, post: null, mat: 'lam', flat: 1, scale: 1, max: 3 };
const PHONE = {
  ultra: { ...TIERS.mid, budget: 1.7e6, dens: .8 },
  high: { ...PH, car: 1, cmat: 'std', beam: 1, seg: 8, px: 13, fall: 700, sky: 1, fx: 1, parts: 520, cap: 150, dens: .6, env: 128, budget: 2.3e6 },
  mid: { ...PH, car: 1, cmat: 'std', beam: 0, seg: 7, px: 11, fall: 450, sky: 0, fx: 0, parts: 380, cap: 110, dens: .45, env: 64, budget: 1.5e6 },
  low: { ...PH, car: 0, beam: 0, seg: 5, px: 8.5, fall: 260, sky: 0, fx: 0, parts: 240, cap: 80, dens: .3, env: 0, budget: .95e6 },
  potato: { ...PH, car: 0, beam: 0, seg: 4, px: 6.5, fall: 120, sky: 0, fx: 0, parts: 140, cap: 60, dens: .2, env: 0, budget: .52e6 },
};
const ORDER = ['potato', 'low', 'mid', 'high', 'ultra'], TIERNAME = { auto: 'Avto', potato: 'Çox zəif cihaz', low: 'Aşağı', mid: 'Orta', high: 'Yüksək', ultra: 'Ekstrem' };
if (coarse) Object.assign(TIERS, PHONE);
setLang(S.lang);
let renderer; const lost = t => { $('lt').textContent = t; throw new Error(t); };
try { renderer = new THREE.WebGLRenderer({ canvas: $('view'), antialias: coarse, powerPreference: 'high-performance', stencil: false }); } catch { lost(t('Bu brauzerdə 3D qrafika (WebGL 2) işləmir. Brauzeri yenilə və ya aparat sürətləndirməsini yandır.')); }
const gl = renderer.getContext(), GPU = (() => { const e = gl.getExtension('WEBGL_debug_renderer_info'); return String(e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)); })();
function guess() { // videokartın adına, yaddaşa və cihazın növünə görə ilk seçim; sonra kadr vaxtı ölçülür
  const g = GPU, mem = navigator.deviceMemory || 4, cores = navigator.hardwareConcurrency || 4;
  if (/swiftshader|llvmpipe|basic render|software/i.test(g)) return 'potato';
  if (coarse || /Android|iPhone|iPad/i.test(navigator.userAgent)) {
    if (/Apple/i.test(g)) return 'mid'; const a = /Adreno.*?(\d{3})/i.exec(g); if (a) return +a[1] >= 730 && mem >= 6 ? 'mid' : +a[1] >= 610 && mem >= 3 ? 'low' : 'potato';
    if (/Immortalis|Mali-G(71\d|72\d|61[05])|Xclipse/i.test(g) && mem >= 6) return 'mid'; if (/Mali-G(7[6-8]|6[18]|57)/i.test(g) && mem >= 4) return 'low'; if (/Mali|PowerVR|Adreno/i.test(g)) return 'potato'; return mem >= 6 && cores >= 8 ? 'low' : 'potato';
  }
  if (/RTX|RX ?[679]\d{3}|Apple M\d+ (Pro|Max|Ultra)/i.test(g)) return 'ultra'; if (/GTX ?(9[78]|1[06])\d|RX ?[45]\d{2}|RX ?5\d{3}|Apple M\d|Arc\(?T?M?\)? ?A|Quadro/i.test(g)) return 'high'; if (/Iris|Vega|Radeon.*Graphics|680M|780M|Arc|GTX|GT ?1|MX\d/i.test(g)) return 'mid'; return cores >= 8 && mem >= 8 ? 'mid' : 'low';
}
const tierName = () => (S.gfx !== 'auto' && TIERS[S.gfx] ? S.gfx : TIERS[prof.tier] ? prof.tier : guess());

// ---------- Oyun vəziyyəti ----------
const defName = i => BOTNAMES[i];
const rlook = i => cleanLook({ m: (i * 5 + 3) % MODELS.length, p: i % 3 === 0 ? 0 : (i * 7) % PAINTS.length, f: i % 4, d: 1 + (i * 3) % 9, r: (i * 3) % RIMS.length, t: i % TRAILS.length, b: i % BOOMS.length, n: 7 + i * 13 });
let gm = 0, cup = null, free = false, poss = [0, 0]; // gm: 0 matç, 1 kubok, 2 sərbəst məşq
let mode = 'menu', cfg = { ...prof.cfg }, world = new World(), me = 0, net = null, roster = [], bots = [], paused = false, again = new Set(), seenPhase = PHASE.IDLE, seenGolden = 0, countShown = 0, goalAt = 0, code = '';
let hist = [], seq = 0, lastTick = 0, acc = 0, ticks = 0, hidden = false, clock = 0, deadSeen = [], maxDown = 0, statsBy = [], playT = 0, uiPage = 'home', booted = false;
const sound = new Sound(); sound.vol = S.vol; sound.crowdV = S.crowd; if (coarse || (navigator.hardwareConcurrency || 4) <= 4) sound.max = 3; if (coarse) { sound.max = 2; sound.step = .05; }
const input = new Input(action);

const mkBody = () => ({ a: new THREE.Vector3(), b: new THREE.Vector3(), e: new THREE.Vector3(), qa: new THREE.Quaternion(), qb: new THREE.Quaternion(), qe: new THREE.Quaternion(), p: new THREE.Vector3(), q: new THREE.Quaternion() });
const bodies = Array.from({ length: MAXN + 1 }, mkBody), BALL = MAXN; // hər cisim üçün əvvəlki/indiki mövqe və şəbəkə düzəlişinin sönən fərqi
const V = new THREE.Vector3(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), ID = new THREE.Quaternion();
const each = f => { for (let i = 0; i < world.n; i++) f(bodies[i], world.cars[i], true, i); f(bodies[BALL], world.ball, false, BALL); };
const settle = b => { b.a.copy(b.b); b.qa.copy(b.qb); b.e.set(0, 0, 0); b.qe.identity(); };
function capture() { each((b, s, car) => { b.a.copy(b.b); b.qa.copy(b.qb); b.b.fromArray(s.p); if (car) b.qb.fromArray(s.q); if (b.a.distanceToSquared(b.b) > 9) settle(b); }); record(); }
function snapBodies() { each((b, s, car) => { b.b.fromArray(s.p); if (car) b.qb.fromArray(s.q); settle(b); }); }

// ---------- Təkrar üçün yazı: son 6 saniyə ----------
const RN = 360, RS = 3 + MAXN * 10, rec = new Float32Array(RN * RS); let recN = 0, recGoal = 0, replay = null;
function record() {
  if (replay || (world.phase !== PHASE.PLAY && world.phase !== PHASE.GOAL)) return; let o = (recN++ % RN) * RS; rec.set(world.ball.p, o); o += 3;
  for (const c of world.cars) { rec.set(c.p, o); rec.set(c.q, o + 3); rec[o + 7] = c.spool; rec[o + 8] = c.in.st; rec[o + 9] = c.dead > 0 ? 1 : 0; o += 10; }
}
const fake = Array.from({ length: MAXN }, () => ({ p: [0, 0, 0], v: [0, 0, 0], w: [0, 0, 0], in: makeInput(), ground: 1, slip: 0, spool: 0, boosting: 0, dead: 0 })), fakeBall = { v: [0, 0, 0], w: [0, 0, 0] };
function startReplay() {
  if (hidden) return; const from = Math.max(0, recN - RN + 2, recGoal - 205); if (recGoal - from < 60) return; replay = { t: from, end: Math.min(recN - 2, recGoal + 28), z: world.scorer ? -1 : 1, by: world.goalBy >= 0 ? world.goalBy : world.scorer }; $('rep').classList.add('on'); $('hud').classList.add('rp'); $('skip').hidden = mode !== 'practice'; $('goal').classList.remove('on'); ball.clear(); fx.glow.clear(); }
function stopReplay() { if (!replay) return; replay = null; $('rep').classList.remove('on'); $('hud').classList.remove('rp'); ball.clear(); chase.snap = true; chase.rk = -1; }
function skipReplay() { if (replay && mode === 'practice') world.phaseT = .01; }
function playReplay(dt) {
  const R = replay, left = R.end - R.t; R.t = Math.min(R.end, R.t + dt * 60 * (left < 60 ? .5 : .95)); const i = Math.floor(R.t), k = R.t - i, A = (i % RN) * RS, B = ((i + 1) % RN) * RS, L3 = (o, b) => b.p.set(rec[A + o] + (rec[B + o] - rec[A + o]) * k, rec[A + o + 1] + (rec[B + o + 1] - rec[A + o + 1]) * k, rec[A + o + 2] + (rec[B + o + 2] - rec[A + o + 2]) * k);
  L3(0, bodies[BALL]); for (let j = 0; j < 3; j++) fakeBall.v[j] = (rec[B + j] - rec[A + j]) * 60; fakeBall.w[0] = fakeBall.v[2] / 1.6; fakeBall.w[2] = -fakeBall.v[0] / 1.6;
  for (let n = 0; n < world.n; n++) { const o = 3 + n * 10, b = bodies[n], f = fake[n]; L3(o, b); Q.fromArray(rec, A + o + 3); Q2.fromArray(rec, B + o + 3); b.q.slerpQuaternions(Q, Q2, k); for (let j = 0; j < 3; j++) { f.v[j] = (rec[B + o + j] - rec[A + o + j]) * 60; f.p[j] = b.p.getComponent(j); } f.spool = rec[A + o + 7]; f.boosting = f.spool > .2 ? 1 : 0; f.in.st = rec[A + o + 8]; f.dead = rec[A + o + 9]; f.ground = f.p[1] < CAR.rest + .2 ? 1 : 0; }
}

// ---------- Simulyasiya ----------
const ins = Array(MAXN).fill(null);
function myInput() { const i = input.read(TICK), c = world.cars[me]; if (input.touch.on && !c.ground) { if (i.air !== undefined) i.th = i.air; else if (S.agas && !input.touch.held.gas) i.th = 0; } i.air = undefined; if (i.jump && !c.ground && c.canFlip && !c.prevJump && c.flipT <= 0) prof.tot.flips++; if (i.boost && c.boost <= 0 && !world.opt.nitro && clock - emptyAt > 1) { emptyAt = clock; sound.empty(); } return i; }
let emptyAt = 0;
function tick() {
  const i = myInput();
  if (mode === 'guest') { quantize(i); seq++; hist.push({ seq, i: { ...i } }); if (hist.length > 90) hist.shift(); ins.fill(null); ins[me] = i; world.step(ins); net.sendInputs(hist); }
  else {
    for (let k = 0; k < world.n; k++) ins[k] = k === me ? i : bots[k] ? bots[k].think(world) : null; if (net) for (const l of net.links) if (l.slot >= 0) ins[l.slot] = l.queue.next();
    world.step(ins); if (net && ticks % (net.links.length > 1 ? 3 : 2) === 0) net.sendState(world); if (net && ticks % 60 === 0) net.send({ t: 'st', s: world.stats });
  }
  if (net && ticks % 60 === 0) net.pulse();
  if (free && world.cars[1]) { world.cars[1].dead = 1e9; world.time = 599; }
  if (world.phase === PHASE.PLAY) { const c = world.cars[me], sp = Math.hypot(c.v[0], c.v[2]); prof.tot.km += sp * 4 / 3.6e6 * TICK * 1000; if (!c.ground) prof.tot.airT += TICK; if (c.boosting) prof.tot.boostT += TICK; if (world.lastTouch >= 0) poss[world.lastTouch & 1] += TICK;
    playT += TICK; const d = world.score[1 - (me & 1)] - world.score[me & 1]; maxDown = Math.max(maxDown, d); }
  ticks++; capture(); phases();
}
function onState(arr, ack) { // qonaq: ev sahibinin vəziyyətini qəbul et, təsdiqlənməmiş girişləri təkrar oyna
  if (mode !== 'guest' || arr[0] <= lastTick || arr.length !== world.size) return; lastTick = arr[0]; world.read(arr); while (hist.length && hist[0].seq <= ack) hist.shift();
  world.silent = true; ins.fill(null); for (const h of hist) { ins[me] = h.i; world.step(ins); } world.silent = false;
  each((b, s, car) => {
    V.fromArray(s.p).sub(b.b); if (V.lengthSq() > 36) { b.b.fromArray(s.p); if (car) b.qb.fromArray(s.q); settle(b); return; }
    b.a.add(V); b.e.sub(V); b.b.fromArray(s.p); if (car) { Q.fromArray(s.q); Q2.copy(Q).multiply(b.qb.invert()); b.qa.premultiply(Q2); b.qe.multiply(Q2.invert()); b.qb.copy(Q); }
  }); phases();
}
function advance(dt) { if (mode === 'menu' || paused || (rotOn && mode === 'practice')) return; acc = Math.min(.25, acc + dt); while (acc >= TICK && mode !== 'menu') { acc -= TICK; tick(); } }

function phases() { // faza dəyişəndə effektlər; ev sahibində və qonaqda eyni işləyir
  if (world.golden && !seenGolden) { banner(t('Qızıl qol!'), 1.6); sound.cheer(.3, 2); } seenGolden = world.golden; const p = world.phase;
  if (p === PHASE.COUNTDOWN) { const n = Math.ceil(world.phaseT); if (n !== countShown && n > 0) { countShown = n; banner(n, .9); sound.beep(false); } }
  if (p === PHASE.PLAY && !world.golden && world.time < 10 && world.time > 0) { const n = Math.ceil(world.time); if (n !== countShown) { countShown = n; sound.beep(false); } }
  if (p === PHASE.GOAL && !replay && world.opt.replay && world.phaseT < REPLAY_TIME && world.phaseT > REPLAY_TIME - .4) startReplay();
  if (p === seenPhase) return; const old = seenPhase; seenPhase = p; if (p !== PHASE.GOAL) stopReplay();
  if (p === PHASE.COUNTDOWN) { $('goal').classList.remove('on'); if (!$('end').hidden) show(null); fx.clear(); ball.clear(); chase.snap = true; again.clear(); recN = 0; poss = old === PHASE.IDLE || old === PHASE.END ? [0, 0] : poss; if (old === PHASE.END) { playT = 0; maxDown = 0; } }
  if (p === PHASE.PLAY && old === PHASE.COUNTDOWN) { countShown = 0; banner(t('Başla!'), .8); sound.beep(true); sound.whistle(); }
  if (p === PHASE.GOAL) {
    const w = world.scorer, b = world.ball.p, by = world.goalBy, kmh = Math.round(Math.hypot(...lastBallV) * 4); goalAt = clock; recGoal = recN; $('tip').textContent = ''; const look = roster[by]?.look;
    fx.goal([lastBall.x, lastBall.y, lastBall.z], w, look ? look.b : 0); stadium.shakeNet(b[0], b[1], b[2]); sound.goal(); sound.quiet(); stadium.cheer.value = 1; stadium.cheerCol.value.set(w ? 0xff5a08 : 0x1c5cff); input.rumble(260, 1);
    const g = $('goal'), own = by < 0 || (by & 1) !== w; g.style.setProperty('--c', w ? '#ff5a08' : '#0b4dff'); $('gn').textContent = `${own ? t(w ? 'Narıncı' : 'Mavi') : nameOf(by)}, ${kmh} ${t('km/saat')}`; restartAnim(g); restartAnim($('flash')); restartAnim(document.querySelectorAll('.team')[w], 'bump');
    feed(own ? t('Qol!') : `${t('Qol')}: ${nameOf(by)}`, w); if (by === me) { prof.tot.topGoal = Math.max(prof.tot.topGoal, kmh); }
  }
  if (p === PHASE.END) finish();
}
const lastBall = new THREE.Vector3(), lastBallV = [0, 0, 0];

function finish() {
  $('goal').classList.remove('on'); $('stats').hidden = $('chat').hidden = true; const [a, b] = world.score, win = a > b ? 0 : 1, mine = win === (me & 1), T = prof.tot; sound.whistle(3); sound.cheer(.4, 4); fx.party(win); stadium.cheer.value = 1; stadium.cheerCol.value.set(win ? 0xff5a08 : 0x1c5cff);
  const pt = poss[0] + poss[1] || 1, pk = Math.round(poss[0] / pt * 100), pe = $('poss').children; pe[0].textContent = pk + '%'; pe[2].textContent = 100 - pk + '%'; pe[1].style.setProperty('--v', pk + '%'); if (cfg.size === 4) T.big++; T.arenas |= 1 << cfg.arena;
  const s = statsOf(me), pts = world.cars.map((_, i) => statsOf(i).points), mvp = pts.indexOf(Math.max(...pts)), xp = 40 + s.points + (mine ? 100 : 0) + (mvp === me ? 50 : 0), before = lvl(prof.xp).l;
  T.matches++; if (mine) { T.wins++; T.streak++; T.best = Math.max(T.best, T.streak); if (world.golden) T.golden++; if (cfg.bot === 3 && mode === 'practice') T.legend++; if (!world.score[1 - win]) T.clean++; if (maxDown >= 2) T.comeback++; } else T.streak = 0;
  for (const k of ['goals', 'assists', 'saves', 'shots', 'demos', 'points']) T[k] += s[k]; if (s.goals >= 3) T.hat++; if (mvp === me) T.mvp++; if (net && roster.filter(r => !r.bot).length > 1) T.online++; T.minutes += playT / 60; prof.xp += xp; let won = false; if (cup) { cup.on = mine; if (mine && ++cup.r > 2) { won = true; T.cups++; prof.xp += 300; fx.party(win); } } const done = checkTasks(), got = [...done.map(d => [0, t(d.text, d.n)]), ...checkAch().map(a => [1, t(a[1])])]; save();
  $('et').textContent = t(won ? 'Kubok sənindir!' : mine ? 'Qalib gəldin!' : 'Uduzdun'); $('es').innerHTML = `<span class="a">${a | 0}</span>:<span class="b">${b | 0}</span>`; $('etab').replaceChildren(table(mvp)); const now = lvl(prof.xp);
  $('ep').textContent = t('+{0} xal, səviyyə {1}', xp + (won ? 300 : 0), now.l) + (now.l > before ? ' ' + t('(yeni səviyyə!)') : '') + (cup && !won && mine ? '. ' + t('Kubok: {0}/3 mərhələ keçildi', cup.r) : ''); $('again').disabled = false; $('again').textContent = t(cup ? (won || !mine ? 'Yeni kubok' : 'Növbəti mərhələ') : 'Yenidən oyna'); show('end'); got.forEach((g, i) => setTimeout(() => { toast(`${t(g[0] ? 'Nailiyyət' : 'Tapşırıq bitdi')}: ${g[1]}`); sound.award(); }, 900 + i * 2600));
}
const statsOf = i => (mode === 'guest' ? statsBy[i] : world.stats[i]) || { goals: 0, assists: 0, saves: 0, shots: 0, demos: 0, points: 0 };
const nameOf = i => roster[i]?.name || defName(i);
function table(mvp = -1) {
  const tb = document.createElement('table'), row = (tag, cells) => { const r = document.createElement('tr'); for (const c of cells) { const d = document.createElement(tag); d.textContent = c; r.append(d); } tb.append(r); return r; };
  row('th', ['', ...['Xal', 'Qol', 'Ötürmə', 'Qurtarış', 'Zərbə', 'Partlatma'].map(x => t(x))]); const ids = world.cars.map((_, i) => i).sort((a, b) => (a & 1) - (b & 1) || statsOf(b).points - statsOf(a).points);
  for (const i of ids) { const s = statsOf(i), r = row('td', [nameOf(i), s.points, s.goals, s.assists, s.saves, s.shots, s.demos]); r.style.setProperty('--c', i & 1 ? '#ff5a08' : '#0b4dff'); if (i === me) r.classList.add('me'); if (i === mvp) r.classList.add('mvp'); } return tb;
}

const AW = { goals: 'Qol', assists: 'Qol ötürməsi', saves: 'Qurtarış!', shots: 'Qapıya zərbə', demos: 'Partlatma!' };
function award(who, key, pts) {
  if (who === me && AW[key]) { const a = $('award'); a.textContent = `${t(AW[key])} +${pts}`; restartAnim(a, 'pop'); if (key !== 'shots') sound.award(); }
  if (key === 'saves') { feed(`${t('Qurtarış')}: ${nameOf(who)}`, who & 1); sound.cheer(.25, 1.4); } if (key === 'demos') feed(`${t('Partlatdı')}: ${nameOf(who)}`, who & 1); if (key === 'assists') feed(`${t('Ötürmə')}: ${nameOf(who)}`, who & 1);
}
function events() {
  for (const e of world.events) {
    if (e.type === 'stat') { award(e.who, e.key, e.power); net?.send({ t: 'aw', w: e.who, k: e.key, p: e.power }); continue; }
    const k = 1 / (1 + V.set(e.x, e.y, e.z).distanceTo(camera.position) * .03), T = e.type, mine = e.who === me;
    if (T === 'hit') { fx.hit(e.x, e.y, e.z, e.power, k); sound.hit(e.power, k); ball.squash(world.ball.p[0] - e.x, world.ball.p[1] - e.y, world.ball.p[2] - e.z, e.power); if (mine) { input.rumble(Math.min(70, 12 + e.power * 1.6), .6); prof.tot.topHit = Math.max(prof.tot.topHit, e.power); if (e.power > 26) toastSmall(`${Math.round(Math.hypot(...world.ball.v) * 4)} ${t('km/saat')}`); } }
    else if (T === 'bounce') { if (e.who === 0) fx.bounce(e.x, e.y, e.z, e.power); if (Math.abs(e.z) > ARENA.L + 2) stadium.shakeNet(e.x, e.y, e.z); sound.bounce(e.power, k); ball.squash(world.ball.p[0] - e.x, world.ball.p[1] - e.y, world.ball.p[2] - e.z, e.power * .6); }
    else if (T === 'crash' || T === 'wall') { fx.hit(e.x, e.y, e.z, e.power * .7, k); sound.crash(e.power, k); if (V.distanceTo(bodies[me].p) < 5) input.rumble(40, .7); }
    else if (T === 'post') { fx.hit(e.x, e.y, e.z, e.power * .6, k); sound.post(k); if (world.lastTouch === me) prof.tot.post++; feed(t('Dirək!'), world.lastTouch & 1); }
    else if (T === 'land') { fx.bounce(e.x, 0, e.z, e.power); sound.land(e.power, k); if (mine && e.power > 9) fx.shake = Math.max(fx.shake, Math.min(.3, e.power * .014)); if (mine) input.rumble(14, .3); }
    else if (T === 'pad') { fx.pad(e.x, e.z, e.power > 1, e.who & 1); if (mine) { sound.pad(e.power > 1); prof.tot.pads++; input.rumble(10, .2); } } else if (T === 'jump') sound.jump(k); else if (T === 'shift' && mine) sound.shift(1);
  }
  world.events.length = 0;
  for (let i = 0; i < world.n; i++) { const d = world.cars[i].dead > 0; if (d && !deadSeen[i]) { const p = bodies[i].p; fx.demo(p.x, p.y, p.z, i & 1); sound.demo(1 / (1 + p.distanceTo(camera.position) * .02)); if (i === me) input.rumble(200, 1); } deadSeen[i] = d; }
}

// ---------- Səhnə ----------
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.info.autoReset = false;
const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2(0, .001); const camera = new THREE.PerspectiveCamera(60, 1, .15, 1300), chase = new ChaseCamera(camera);
const key = new THREE.DirectionalLight(), fill = new THREE.DirectionalLight(), hemi = new THREE.HemisphereLight(); fill.position.set(-30, 40, 28); scene.add(key, key.target, fill, hemi);
let stadium, fx, ball, cars = [], post = null, T = TIERS.mid, tName = '', scale = 1, builtFor = '', envRT = null, fpsText = null;
const progress = (t, k) => { $('lt').textContent = t; $('lb').style.width = k * 100 + '%'; };

async function build(force, keep) { // stadion yalnız hava və ya keyfiyyət dəyişəndə yenidən qurulur
  const n = tierName(), id = [n, cfg.weather, cfg.arena, ARENA.id, S.lang].join(); if (id === builtFor && !force) { const n = cars.length; dress(); if (cars.length > n) { draw(); await gpuDone(); } return; }
  $('load').classList.remove('off'); progress(t('Stadion qurulur…'), .15); await paintFrame(); const w = WEATHERS[cfg.weather], tierNew = n !== tName; T = TIERS[n]; tName = n; builtFor = id; if (tierNew) scale = tScale || 1; tScale = 0; T.skyC = new THREE.Color(w.hor).lerp(new THREE.Color(w.fill[0]), .35);
  stadium?.dispose(); fx?.dispose(); envRT?.dispose(); envRT = null; scene.environment = null; stadium = new Stadium(scene, T, cfg.weather, cfg.arena); progress(t('Hava və işıq…'), .5); await paintFrame();
  key.color.set(w.key[0]); key.intensity = w.key[1]; fill.color.set(w.fill[0]); fill.intensity = w.fill[1]; hemi.color.set(w.hemi[0]); hemi.groundColor.set(w.hemi[1]); hemi.intensity = w.hemi[2] * (T.env && !T.flat ? 1 : 2); scene.fog.color.set(w.fog[0]); scene.fog.density = w.fog[1]; key.userData.d = new THREE.Vector3(...w.pos).normalize();
  renderer.shadowMap.enabled = key.castShadow = !!T.shadow; if (T.shadow) { key.shadow.mapSize.set(T.shadow, T.shadow); key.shadow.map?.dispose(); key.shadow.map = null; const r = T.shadow > 3000 ? 42 : T.shadow > 1500 ? 34 : 24; Object.assign(key.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 5, far: 170 }); key.shadow.camera.updateProjectionMatrix(); key.shadow.bias = -.0005; key.shadow.normalBias = .04; }
  fx = new Effects(scene, T, w); fx.onBoom = () => sound.pop(); fx.onPop = i => sound.backfire(near(i)); fx.onIgnite = i => sound.ignite(near(i)); if (tierNew || !post !== !T.post) { post?.dispose(); post = T.post && Post.supported(renderer) ? new Post(renderer, ...T.post) : null; } renderer.toneMappingExposure = w.exp * S.bright; sound.setRain(w.rain || 0);
  if (T.env) { // stadionun özü bir dəfə əks xəritəsinə çəkilir
    const rt = new THREE.WebGLCubeRenderTarget(T.env, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), cc = new THREE.CubeCamera(.5, 1200, rt); cc.position.set(0, 2.5, 0); renderer.toneMapping = THREE.NoToneMapping; const hide = [...[stadium.beams, stadium.halos].filter(Boolean), ...cars.flatMap(c => [c.root, c.ground]), ...(ball ? [ball.sq] : [])], vis = hide.map(h => h.visible); hide.forEach(h => { h.visible = false; }); stadium.setScreen(0, 0, '5:00', '');
    const sh = renderer.shadowMap.enabled; cc.update(renderer, scene); const pm = new THREE.PMREMGenerator(renderer); envRT = pm.fromCubemap(rt.texture); scene.environment = envRT.texture; scene.environmentIntensity = w.env; pm.dispose(); rt.dispose(); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.shadowMap.enabled = sh; hide.forEach((h, i) => { h.visible = vis[i]; });
  }
  if (cars.length) { cars.forEach(c => c.dispose()); cars = []; ball?.dispose(); ball = null; } progress(t('Maşınlar gətirilir…'), .75); await paintFrame(); dress(); resize();
  progress(t('Şeyderlər hazırlanır…'), .9); await paintFrame(); // bütün şeyderlər əvvəlcədən hazırlanır ki, ilk qolda ilişmə olmasın
  fx.shock.visible = fx.glow.mesh.visible = fx.soft.mesh.visible = ball.trail.visible = true; cars.forEach(c => { c.flame.visible = true; }); try { await renderer.compileAsync(scene, camera); } catch { /* tək-tək hazırlanacaq */ } await warm(); fx.shock.visible = false; cars.forEach(c => { c.flame.visible = false; });
  if (keep) return; ready();
}
// Videokart əmrləri bitirənə qədər gözləyir. Bunsuz yükləmə ekranı tez bağlanır və oyunun ilk saniyələri donur
async function gpuDone() { const f = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0), a = performance.now(); if (!f) return; gl.flush(); while (gl.clientWaitSync(f, 0, 0) === gl.TIMEOUT_EXPIRED && performance.now() - a < 20000) await wait(8); gl.deleteSync(f); }
async function warm() { // görünməyən tərəflər və bütün effektlər də bir dəfə çəkilir: matçda ilk dəfə görünən heç nə qalmır
  const cull = [], boom = fx.onBoom; scene.traverse(o => { if (o.frustumCulled) { o.frustumCulled = false; cull.push(o); } }); fx.onBoom = null; fx.goal([0, 2, 0], 0, 0); fx.demo(0, 1, 0, 1); fx.hit(0, 1, 0, 20, 1); fx.update(.016); fx.shock.visible = true; draw(); await gpuDone(); draw(); await gpuDone(); for (const o of cull) o.frustumCulled = true; fx.update(0); fx.clear(); fx.shake = 0; fx.onBoom = boom;
}
function ready() { progress(t('Hazırdır'), 1); $('load').classList.add('off'); last = performance.now(); fAvg = hz; wT = wN = 0; hold = last + 1500; }
const near = i => 1 / (1 + bodies[i].p.distanceTo(camera.position) * .04);
function dress() { // maşınları və topu cari heyətə uyğunlaşdır
  world.n < cars.length && cars.splice(world.n).forEach(c => c.dispose());
  for (let i = 0; i < world.n; i++) { const look = roster[i]?.look || rlook(i), k = JSON.stringify(look) + (i & 1) + builtFor; if (cars[i]?.key === k) continue; cars[i]?.dispose(); cars[i] = new CarView(i & 1, look, { ...T, mat: T.cmat || T.mat, day: WEATHERS[cfg.weather].sun }).addTo(scene); cars[i].key = k; }
  const bk = cfg.ball + ':' + world.R + tName; if (ball?.key !== bk) { ball?.dispose(); ball = new BallView(cfg.ball, world.R, { ...T, mat: T.cmat || T.mat }).addTo(scene); ball.key = bk; } stadium.hidePads(!!world.opt.nitro); tagsFor();
}
// Kətan bir ölçüdə qalır, içində isə yalnız lazım olan hissə çəkilib böyüdülür: dəqiqlik matçın ortasında yaddaş ayırmadan, ani dəyişir
function resize() {
  const w = innerWidth, h = innerHeight, dpr = devicePixelRatio || 1, r = Math.min(dpr, T.max, T.budget ? Math.sqrt(T.budget / (w * h)) : 3200 / Math.max(w, h)) * T.scale * (post ? scale : 1); renderer.setPixelRatio(r); renderer.setSize(w, h, false); post?.setSize(renderer.domElement.width, renderer.domElement.height); camera.aspect = w / h; frameMenu(); applyScale(); rotateHint();
}
function applyScale() {
  const c = renderer.domElement, s = c.style, r = renderer.getPixelRatio(), cw = c.width, ch = c.height; if (post || scale > .995) { renderer.setScissorTest(false); renderer.setViewport(0, 0, cw / r + .01, ch / r + .01); s.transform = ''; fx?.setSize(ch, camera.fov); return; }
  const vw = Math.round(cw * scale), vh = Math.round(ch * scale), a = (vw + .01) / r, b = (vh + .01) / r; renderer.setViewport(0, 0, a, b); renderer.setScissor(0, 0, a, b); renderer.setScissorTest(true); s.transformOrigin = '0 100%'; s.transform = `scale(${cw / vw},${ch / vh})`; fx?.setSize(vh, camera.fov);
}
function setScale(v) { scale = Math.max(MINS, Math.min(1, v)); if (post) resize(); else applyScale(); }
function frameMenu() { const w = innerWidth, h = innerHeight; if (mode === 'menu' && h > w && w <= 600) camera.setViewOffset(w, h, 0, h * (uiPage === 'garage' ? .13 : .22), w, h); else if (mode !== 'menu' && input.touch.on) camera.setViewOffset(w, h, 0, h * .05, w, h); else camera.clearViewOffset(); camera.updateProjectionMatrix(); } // dik telefonda panel aşağıdadır, maşın yuxarıda görünsün
addEventListener('resize', resize); addEventListener('orientationchange', () => setTimeout(resize, 250));
function draw() { renderer.info.reset(); if (post) post.render(scene, camera); else { renderer.setRenderTarget(null); renderer.render(scene, camera); } }
$('view').addEventListener('webglcontextlost', e => { e.preventDefault(); sound.quiet(); }); $('view').addEventListener('webglcontextrestored', () => { cars.length = 0; ball = null; stadium = fx = null; post = null; envRT = null; tName = ''; for (const c of [...scene.children]) if (![key, key.target, fill, hemi].includes(c)) scene.remove(c); build(true); });

// Kadr tezliyi: hədd yoxdur, məqsəd ekranın öz tezliyidir (60, 90, 120, 144 Hz). Kadr gecikəndə dəqiqlik ani azalır, ehtiyat olanda qayıdır
const MINS = .5, RATES = [60, 72, 75, 90, 100, 120, 144, 165, 240]; let fAvg = 16, hz = 1000 / 60, goalMs = hz, wT = 0, wN = 0, hold = 0, ceil = 1, ceilAt = 0, tried = -1e9, cut = null, futile = 0, good = 0, lite = 0, tScale = 0; const dl = new Float32Array(90); let di = 0;
function adapt(ms) {
  if (ms > 250) return; fAvg += (ms - fAvg) * .06; dl[di++ % 90] = ms;
  if (di % 90 === 0) { const p = dl.slice().sort()[18]; let best = 60; for (const r of RATES) if (Math.abs(1000 / r - p) < Math.abs(1000 / best - p)) best = r; if (1000 / best < hz * .95) goalMs = hz = 1000 / best; }
  if (mode === 'menu' || paused || !$('menu').hidden) { wT = wN = 0; return; } wT += ms; wN++; if (wT < 500) return; const avg = wT / wN, now = performance.now(); wT = wN = 0; if (now < hold) return;
  if (now - ceilAt > 40000) { ceil = 1; goalMs = hz; }
  if (avg > goalMs * 1.1) {
    good = 0; if (now - tried < 3000) { ceil = scale - .06; ceilAt = now; } futile = cut && avg > cut.avg * .96 ? futile + 1 : 0;
    if (futile > 1) { setScale(cut.from); cut = null; futile = 0; ceilAt = now; hold = now + 20000; lighten(); return; } // piksel azaltmaq kömək etmir: yük prosessordadır və ya telefon özü tezliyi məhdudlaşdırır
    if (scale > MINS + .01) { cut = { avg, from: cut ? cut.from : scale }; setScale(scale * Math.max(.78, Math.min(.93, Math.sqrt(goalMs / avg)))); hold = now + 250; }
    else if (avg < 17.6 && goalMs < 15) { goalMs = 1000 / 60; ceilAt = now; } else { hold = now + 3000; lighten(); }
  } else { cut = null; futile = 0; good += .5; if (good > 4 && scale < Math.min(1, ceil)) { good = 0; tried = now; setScale(Math.min(ceil, scale + .07)); } }
}
function lighten() { // tərkibi yüngülləşdirir; heç biri şeyderi yenidən yığmır, ona görə ilişmə olmur
  lite++; if (lite === 1) { fx.density = fx.base * .5; if (sound.max > 2) sound.max = 2; } if (lite === 2) { stadium.lite(); stadium.setCrowd(.4); }
  if (lite === 3 && S.gfx === 'auto') { const i = ORDER.indexOf(tName); if (i > 0) { prof.tier = ORDER[i - 1]; save(); } } // növbəti matç bir pillə yüngül başlayır
}
// Yükləmədə real sınaq: oyun kamerası ilə bir neçə kadr çəkilir, vaxtı ölçülür, pillə və dəqiqlik buna görə seçilir
function probe() {
  const g = renderer.getContext(), px = new Uint8Array(4), sync = () => { renderer.setRenderTarget(null); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); }; camera.clearViewOffset(); camera.fov = 74; camera.position.set(4, 3.4, -ARENA.L * .62); camera.lookAt(0, 1.5, 0); camera.updateProjectionMatrix(); draw(); draw(); sync(); let best = 1e9;
  for (let k = 0; k < 3; k++) { const a = performance.now(); draw(); draw(); draw(); sync(); best = Math.min(best, (performance.now() - a) / 3); } frameMenu(); return best;
}
async function tune() {
  if (S.gfx !== 'auto') return; let up = false;
  for (let k = 0; k < 4; k++) {
    scale = 1; resize(); const ms = probe(), room = hz * .7, i = ORDER.indexOf(tName); lastProbe = +ms.toFixed(2);
    if (ms > room) { const s = Math.sqrt(room / ms); if (s < .64 && i > 0) { prof.tier = ORDER[i - 1]; await build(true, true); if (up) { probe(); break; } continue; } setScale(Math.max(.55, s)); }
    else if (ms < room * .42 && i < (coarse ? 3 : ORDER.indexOf(guess())) && !up && !k) { up = true; prof.tier = ORDER[i + 1]; await build(true, true); continue; } break;
  }
  prof.tier = tName; tScale = scale; save();
}
let lastProbe = 0;
// ---------- HUD ----------
const old = {}, text = (id, v) => { if (old[id] !== v) { old[id] = v; $(id).textContent = v; } }, restartAnim = (e, c = 'on') => { e.classList.remove(c); void e.offsetWidth; e.classList.add(c); };
let bannerOff = 0, toastOff = 0; function banner(t, sec) { const b = $('banner'); b.textContent = t; b.classList.toggle('long', String(t).length > 8); b.style.animationDuration = sec + 's'; restartAnim(b, 'pop'); clearTimeout(bannerOff); bannerOff = setTimeout(() => { b.textContent = ''; }, sec * 1000); }
function toast(t) { const e = $('toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toastOff); toastOff = setTimeout(() => e.classList.remove('on'), 2400); }
function toastSmall(t) { const a = $('award'); a.textContent = t; restartAnim(a, 'pop'); }
function feed(t, team) { const d = document.createElement('div'); d.textContent = t; d.style.setProperty('--c', team ? '#ff5a08' : '#2f74ff'); $('feed').append(d); while ($('feed').children.length > 4) $('feed').firstChild.remove(); setTimeout(() => d.remove(), 4500); }
const fmt = t => { const s = Math.ceil(t); return `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`; };
let tagEls = []; function tagsFor() { $('tags').replaceChildren(); tagEls = world.cars.map((_, i) => { if (i === me && mode !== 'menu') return null; const d = document.createElement('div'); d.append(nameOf(i)); d.style.setProperty('--c', i & 1 ? '#ff5a08' : '#0b4dff'); d.style.setProperty('--f', i & 1 ? '#160700' : '#fff'); d.style.display = 'none'; $('tags').append(d); return d; }); }
const mc = $('map').getContext('2d'), mbg = document.createElement('canvas'); mbg.width = 150; mbg.height = 214; let mapT = 0, mapKey = '';
function minimap() {
  const w = 150, h = 214, k = 97 / ARENA.L, f = me & 1 ? 1 : -1, X = x => w / 2 + x * k * f, Y = z => h / 2 + z * k * f, id = ARENA.id + ':' + f; mc.clearRect(0, 0, w, h);
  if (mapKey !== id) { // fon bir dəfə çəkilir
    mapKey = id; const c = mbg.getContext('2d'); c.clearRect(0, 0, w, h); c.fillStyle = 'rgba(8,16,26,.62)'; c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2; c.beginPath(); c.roundRect(X(-ARENA.W * f), Y(-ARENA.L * f), ARENA.W * 2 * k, ARENA.L * 2 * k, ARENA.R * k); c.fill(); c.stroke(); c.beginPath(); c.moveTo(X(-ARENA.W), Y(0)); c.lineTo(X(ARENA.W), Y(0)); c.stroke();
    for (const s of [-1, 1]) { c.fillStyle = s > 0 ? '#ff5a08' : '#2f74ff'; c.fillRect(X(0) - ARENA.GW * k, Y(s * ARENA.L) - (s * f > 0 ? 0 : 7), ARENA.GW * 2 * k, 7); }
  } mc.drawImage(mbg, 0, 0); mc.lineWidth = 2;
  if (!world.opt.nitro) for (let i = 0; i < 6; i++) { mc.fillStyle = world.pads[i] > 0 ? 'rgba(255,255,255,.2)' : '#ffd23c'; mc.beginPath(); mc.arc(X(PADS[i][0]), Y(PADS[i][1]), 3.2, 0, 7); mc.fill(); }
  world.cars.forEach((c, i) => { if (c.dead > 0) return; const q = c.q, a = Math.atan2(2 * (q[0] * q[2] + q[1] * q[3]), 1 - 2 * (q[0] ** 2 + q[1] ** 2)) + (f < 0 ? Math.PI : 0); mc.save(); mc.translate(X(c.p[0]), Y(c.p[2])); mc.rotate(-a); mc.fillStyle = i & 1 ? '#ff5a08' : '#2f74ff'; mc.strokeStyle = i === me ? '#fff' : 'rgba(0,0,0,.5)'; mc.beginPath(); mc.moveTo(0, 9); mc.lineTo(6, -6); mc.lineTo(-6, -6); mc.closePath(); mc.fill(); mc.stroke(); mc.restore(); });
  mc.fillStyle = '#fff'; mc.strokeStyle = '#000'; mc.beginPath(); mc.arc(X(world.ball.p[0]), Y(world.ball.p[2]), 5.5, 0, 7); mc.fill(); mc.stroke();
}
function hud(dt) {
  const c = world.cars[me], time = free ? '∞' : world.golden ? t('Qızıl') : fmt(world.time), sp = Math.hypot(...c.v), kmh = Math.round(sp * 4), lo = c.gear ? [9, 16, 23, 30, 38][c.gear - 1] * .72 : 0, hi = [9, 16, 23, 30, 38, 56][c.gear], rev = Math.max(.06, Math.min(1, (sp - lo) / (hi - lo)));
  text('s0', world.score[0]); text('s1', world.score[1]); text('clock', time); $('clock').classList.toggle('hot', !!world.golden || world.time < 30); if (old.goldc !== world.golden) { old.goldc = world.golden; $('clock').style.fontSize = world.golden ? '.8em' : ''; }
  const bv = world.opt.nitro === 1 ? 100 : Math.round(c.boost); if (old.bar !== bv) { old.bar = bv; $('bar').style.strokeDasharray = `${405.3 * bv / 100} 541`; } text('bv', world.opt.nitro === 2 ? '' : bv); if (old.on !== c.boosting) { old.on = c.boosting; $('gauge').classList.toggle('on', !!c.boosting); }
  const rv = Math.round(rev * 40); if (old.rv !== rv) { old.rv = rv; $('rev').style.strokeDasharray = `${329.9 * rv / 40} 440`; } text('kmh', kmh); text('gear', c.in.th < 0 && c.in.th * (c.v[0] * 0 + 1) < 0 && sp < 13 && sp > .5 && !c.gear ? 'R' : c.gear + 1); if (kmh > prof.tot.topSpeed) prof.tot.topSpeed = kmh;
  text('net', (net && net.links.length ? `${Math.round(net.ping)} ms` : '') + (S.showFps ? ` ${Math.round(1000 / fAvg)} FPS` : '')); stadium.setScreen(world.score[0], world.score[1], time, world.phase === PHASE.GOAL ? t('QOL!') : '', world.scorer ? '#ff5a08' : '#0b4dff');
  const sf = S.speedfx && !coarse ? Math.max(0, Math.min(1, (sp - 36) / 20)) : 0, so = Math.round(sf * 20) / 20; if (old.so !== so) { old.so = so; $('speedfx').style.opacity = so * .8; } if (S.map && (mapT -= dt) < 0) { mapT = coarse ? .1 : .05; minimap(); }
  const a = $('arrow'), p = V.copy(bodies[BALL].p).project(camera), out = p.z > 1 || Math.abs(p.x) > 1 || Math.abs(p.y) > 1; // top ekrandan kənardadırsa, ox onun istiqamətini göstərir
  if (out && world.phase === PHASE.PLAY) { let x = p.x, y = p.y; if (p.z > 1) { x = -x; y = -Math.abs(y) - .2; } const m = Math.max(Math.abs(x) / .88, Math.abs(y) / .7) || 1; x /= m; y /= m; a.style.display = 'block'; a.style.transform = `translate(${(x + 1) / 2 * innerWidth}px,${(1 - y) / 2 * innerHeight}px) rotate(${Math.atan2(x * innerWidth, y * innerHeight)}rad)`; old.ar = 1; } else if (old.ar) { a.style.display = 'none'; old.ar = 0; }
  tagEls.forEach((e, i) => { if (!e) return; const b = bodies[i].p, d = b.distanceTo(camera.position), q = V.set(b.x, b.y + 2.1, b.z).project(camera), ok = (S.tags || e.children.length) && q.z < 1 && (d < 60 || !coarse) && Math.abs(q.x) < 1.05 && Math.abs(q.y) < 1.05 && !(world.cars[i].dead > 0) && !replay; e.style.display = ok ? 'block' : 'none'; if (ok) e.style.transform = `translate(${(q.x + 1) / 2 * innerWidth}px,${(1 - q.y) / 2 * innerHeight}px) translate(-50%,-100%) scale(${Math.max(.62, Math.min(1, 26 / d))})`; });
}

// ---------- Kadr ----------
let last = performance.now(); const focus = new THREE.Vector3(), lookM = new THREE.Matrix4(), lx = new THREE.Vector3(), ly = new THREE.Vector3();
function frame(now) { requestAnimationFrame(frame); const ms = now - last; last = now; if (ms <= 0 || !stadium || !ball || !$('load').classList.contains('off')) return; adapt(ms); render(Math.min(.1, ms / 1000)); }
function shadowFollow() { // kölgə xəritəsi baxılan yerin ardınca gedir, piksellərə yapışdırılır ki, titrəməsin
  if (!key.castShadow) return; const d = key.userData.d, r = key.shadow.camera.right, tx = r * 2 / key.shadow.mapSize.x; if (mode === 'menu') focus.set(0, 0, 0); else { camera.getWorldDirection(focus); focus.y = 0; focus.normalize().multiplyScalar(r * .55).add(camera.position); focus.y = 0; }
  lookM.lookAt(d, V.set(0, 0, 0), key.up); lx.setFromMatrixColumn(lookM, 0); ly.setFromMatrixColumn(lookM, 1); const a = focus.dot(lx), b = focus.dot(ly); focus.addScaledVector(lx, Math.round(a / tx) * tx - a).addScaledVector(ly, Math.round(b / tx) * tx - b); key.target.position.copy(focus); key.position.copy(focus).addScaledVector(d, 85); key.target.updateMatrixWorld();
}
function render(dt) {
  clock += dt; advance(dt); if (world.phase === PHASE.PLAY) { lastBall.copy(bodies[BALL].b); for (let j = 0; j < 3; j++) lastBallV[j] = world.ball.v[j]; }
  const al = paused || mode === 'menu' ? 1 : acc / TICK, dec = Math.exp(-11 * dt), live = mode !== 'menu', goal = world.phase === PHASE.GOAL;
  if (replay) playReplay(dt); else each((b, s, car) => { b.e.multiplyScalar(dec); b.qe.slerp(ID, 1 - dec); b.p.lerpVectors(b.a, b.b, al).add(b.e); if (car) b.q.slerpQuaternions(b.qa, b.qb, al).premultiply(b.qe); const m = car ? .3 : world.R; if (b.p.y < m) b.p.y = m; });
  const vdt = paused ? 0 : goal && !replay && clock - goalAt < 1.3 ? dt * .3 : dt; ball.visible = !goal || !!replay; const garage = mode === 'menu' && uiPage === 'garage';
  for (let i = 0; i < world.n; i++) {
    const c = replay ? fake[i] : world.cars[i], b = bodies[i]; cars[i].update(c, b.p, b.q, vdt, clock); if (mode === 'menu') cars[i].root.visible = cars[i].ground.visible = !garage || i === 0;
    if (live && !paused) fx.trail(i, cars[i], c, b.q, vdt, clock, world.phase === PHASE.COUNTDOWN); if (live && sound.ctx) { const d = V.copy(b.p).sub(camera.position), l = d.length(), side = d.dot(lx.setFromMatrixColumn(camera.matrixWorld, 0)) / (l + 1); if (i < sound.max) sound.engine(sound.max < world.n ? (i === me ? 0 : i === 0 ? me % sound.max : i) : i, world.cars[i], cars[i].look.m, l, side, !paused && !goal && world.phase !== PHASE.END && !hidden, i === me, dt); }
  }
  if (garage) ball.visible = false;
  chase.back = input.back && live;
  if (!live) chase.orbit(clock, dt, garage); else if (replay) { const k = replay.t < replay.end - 125 ? 2 : replay.t < replay.end - 58 ? 0 : 1; chase.replay(k, bodies[BALL].p, bodies[replay.by].p, replay.z, dt); } else if (goal) chase.goal(world.ball.p[2], clock - goalAt, dt, fx.shake); else if (world.cars[me].dead > 0) chase.spectate(bodies[me].p, clock, dt); else chase.chase(world.cars[me], bodies[me].p, bodies[me].q, bodies[BALL].p, dt, fx.shake);
  ball.update(replay ? fakeBall : world.ball, bodies[BALL].p, live ? vdt : 0, camera.position, 13 * world.opt.ballGrav || 13); events(); fx.update(vdt); tips(dt); if (stadium.update(clock, dt, world.pads, camera.position)) sound.thunder(); if (stadium.w.storm) key.intensity = stadium.w.key[1] * (1 + stadium.flash.value * 1.6); sound.ambience(dt, live && !paused);
  if (post) { post.u.sp.value += ((live && !goal ? Math.max(0, Math.min(1, (chase.speed - 26) / 26)) : 0) - post.u.sp.value) * Math.min(1, dt * 5); post.u.tm.value = clock % 7; post.u.hit.value = Math.min(1, fx.shake); } shadowFollow(); if (live) hud(dt); draw();
}

// Gizli tabda requestAnimationFrame dayanır; matç dayanmasın deyə taymer Worker-dən gəlir
const beat = new Worker(URL.createObjectURL(new Blob(['let t;onmessage=e=>{clearInterval(t);if(e.data)t=setInterval(()=>postMessage(0),16)}'], { type: 'text/javascript' }))); let beatAt = 0; let TITLE = document.title;
beat.onmessage = () => { if (!hidden) return; const n = performance.now(); if (net) advance((n - beatAt) / 1000); beatAt = n; world.events.forEach(e => { if (e.type === 'stat') net?.send({ t: 'aw', w: e.who, k: e.key, p: e.power }); }); world.events.length = 0; };
function visibility() { hidden = document.hidden; beatAt = last = performance.now(); beat.postMessage(hidden); if (hidden) { sound.quiet(); if (mode === 'practice' && !paused && world.phase !== PHASE.END) togglePause(true); save(); } else { document.title = TITLE; if (mode !== 'menu') awake(); } }
document.addEventListener('visibilitychange', visibility);
let lock = null; async function awake() { if (S.wake) try { lock = await navigator.wakeLock?.request('screen'); } catch { /* icazə yoxdur */ } }
async function fullscreen(force) { const e = document.documentElement; try { if (!document.fullscreenElement) await e.requestFullscreen?.({ navigationUI: 'hide' }); else if (!force) await document.exitFullscreen(); await screen.orientation?.lock?.('landscape'); } catch { /* iPhone və kompüterdə kilid yoxdur */ } }

// ---------- Menyu ----------
const PAGES = ['home', 'setup', 'online', 'garage', 'profile', 'settings', 'help', 'wait', 'pause', 'end']; let backTo = 'home';
function show(id) { uiPage = id; for (const p of PAGES) $(p).hidden = p !== id; $('menu').hidden = !id; $('menu').classList.toggle('dim', mode !== 'menu'); $('hud').hidden = mode === 'menu'; input.active = mode !== 'menu' && !id; frameMenu(); if (id) { input.touch.release(); $(id).scrollTop = 0; } rotateHint(); if (id === 'home') refreshHome(); if (id === 'profile') refreshProfile(); if (id === 'garage') refreshGarage(); if (id === 'setup') refreshSetup(); }
let rotOk = false, rotOn = false; function rotateHint() { $('rotate').hidden = !(rotOn = coarse && mode !== 'menu' && !rotOk && innerHeight > innerWidth && innerWidth < 700); if (rotOn) input.touch.release(); }
$('noRotate').onclick = () => { rotOk = true; rotateHint(); };
function refreshHome() { const l = lvl(prof.xp), e = $('lvl'); e.children[0].textContent = `${t('Səviyyə')} ${l.l}, ${t(rank(l.l))}`; e.querySelector('u').style.width = l.k * 100 + '%'; e.children[2].textContent = t('{0} xal qalıb', l.left); }
function refreshProfile() {
  $('name').value = prof.name; const o = prof.tot, L = [[o.matches, 'matç'], [o.wins, 'qələbə'], [o.goals, 'qol'], [o.assists, 'ötürmə'], [o.saves, 'qurtarış'], [o.demos, 'partlatma'], [o.best, 'ən uzun seriya'], [Math.round(o.topSpeed), 'km/saat rekord'], [o.cups, 'kubok'], [Math.round(o.km), 'km yol'], [Math.round(o.topGoal), 'km/saat ən sürətli qol'], [Math.round(o.minutes), 'dəqiqə oyun']];
  $('tasks').replaceChildren(...taskState().map(k => { const d = document.createElement('div'), a = document.createElement('b'), n = document.createElement('span'), i = document.createElement('i'); a.textContent = t(k.text, k.n); n.textContent = k.done ? '✓ +' + k.xp : Math.floor(k.v) + '/' + k.n; i.style.setProperty('--v', k.v / k.n * 100 + '%'); d.append(a, n, i); return d; })); $('totals').replaceChildren(...L.map(([v, n]) => { const d = document.createElement('div'), b = document.createElement('b'), s = document.createElement('span'); b.textContent = v; s.textContent = t(n); d.append(b, s); return d; }));
  $('achT').textContent = `${t('Nailiyyətlər')} ${prof.ach.length}/${ACH.length}`; $('ach').replaceChildren(...ACH.map(([id, n, d]) => { const e = document.createElement('div'), s = document.createElement('span'), b = document.createElement('b'); b.textContent = t(n); s.append(b, '. ' + t(d)); e.append(s); if (prof.ach.includes(id)) e.className = 'on'; return e; }));
}
// ‹ dəyər › seçim sətri
const onLang = []; function opt(host, label, list, get, set) {
  const row = document.createElement('div'); row.className = 'opt'; const l = document.createElement('span'), a = document.createElement('button'), v = document.createElement('b'), b = document.createElement('button'); const name = () => { l.textContent = t(label); a.ariaLabel = `${t(label)}: ${t('əvvəlki')}`; b.ariaLabel = `${t(label)}: ${t('növbəti')}`; draw(); }; a.textContent = '‹'; b.textContent = '›'; a.type = b.type = 'button'; v.setAttribute('aria-live', 'polite');
  const draw = () => { v.textContent = t(list[get()]); }, go = d => { set((get() + d + list.length) % list.length); draw(); sound.click(); }; a.onclick = () => go(-1); b.onclick = () => go(1); row.append(l, a, v, b); $(host).append(row); name(); onLang.push(name); row.redraw = draw; return row;
}
function slider(host, label, min, max, step, get, set) { const row = document.createElement('div'), l = document.createElement('label'), r = document.createElement('input'); row.className = 'opt'; const name = () => { l.textContent = r.ariaLabel = t(label); }; name(); onLang.push(name); r.type = 'range'; Object.assign(r, { min, max, step }); r.value = get(); r.oninput = () => { set(+r.value); save(); }; row.append(l, r); $(host).append(row); }
const names = a => a.map(x => x[0]), C = prof.cfg, cset = k => v => { C[k] = v; save(); $('mutInfo').textContent = t(MUTATORS[C.mut].info); };
const gmRow = opt('cfg', 'Rejim', ['Matç', 'Kubok', 'Sərbəst məşq'], () => gm, v => { gm = v; refreshSetup(); });
opt('cfg', 'Ölçü', names(SIZES), () => C.size, cset('size')); opt('cfg', 'Meydan', FIELD_NAMES, () => C.field, cset('field')); opt('cfg', 'Hava', WEATHERS.map(w => w.name), () => C.weather, v => { cset('weather')(v); }); const botRow = opt('cfg', 'Botlar', names(BOTS), () => C.bot, cset('bot')); opt('cfg', 'Qayda', MUTATORS.map(m => m.name), () => C.mut, cset('mut')); opt('cfg', 'Vaxt', names(TIMES), () => C.time, cset('time')); opt('cfg', 'Qol limiti', names(CAPS), () => C.cap, cset('cap')); opt('cfg', 'Top', BALLS, () => C.ball, cset('ball')); opt('cfg', 'Təkrar', ['Yox', 'Var'], () => C.replay, cset('replay')); opt('cfg', 'Partlatma', ['Yox', 'Var'], () => C.demo, cset('demo'));
STADIUMS.forEach((s, i) => { const b = document.createElement('button'), m = document.createElement('img'), n = document.createElement('span'); b.type = 'button'; m.src = THUMBS[i] || 'data:,'; m.alt = ''; n.textContent = s.name; b.append(m, n); b.onclick = () => { C.arena = i; save(); sound.click(); refreshSetup(); }; $('arenas').append(b); });
function refreshSetup() { [...$('arenas').children].forEach((b, i) => { b.classList.toggle('on', i === C.arena); b.setAttribute('aria-pressed', i === C.arena); }); $('arenaInfo').textContent = t(STADIUMS[C.arena].info); $('mutInfo').textContent = t(MUTATORS[C.mut].info); const room = setupFor === 'room'; gmRow.hidden = room; const k = room ? 0 : gm; botRow.hidden = k > 0; $('start').textContent = t(room ? 'Otağı aç' : k === 1 ? 'Kuboka başla' : k === 2 ? 'Məşqə başla' : 'Matça başla'); $('arenaInfo').textContent += k === 1 ? '. ' + t('Kubok: üç matç, hər dəfə daha güclü botlar və başqa stadion.') : k === 2 ? '. ' + t('Rəqib və vaxt yoxdur. Topu istənilən an özünə çağıra bilərsən.') : ''; }

const K = prof.look, lset = k => v => { K[k] = v; save(); refreshGarage(); roster[0] = { name: prof.name, look: { ...K } }; dress(); }, lookRows = [];
{ const rows = [['Model', MODELS.map(m => m.name), 'm'], ['Boya növü', names(FINISHES), 'f'], ['Naxış', DECALS, 'd'], ['Disk', RIMS, 'r'], ['Nitro izi', names(TRAILS), 't'], ['Alt işıq', names(GLOWS), 'g'], ['Qol effekti', BOOMS, 'b'], ['Siqnal', HORNS, 'h'], ['Nömrə', Array.from({ length: 100 }, (_, i) => String(i)), 'n']]; for (const [l, list, k] of rows) lookRows.push(opt('look', l, list, () => K[k], v => { lset(k)(v); if (k === 'h') { sound.start(); sound.horn(v, 1); } if (k === 'b') { fx.goal([0, 2, 6], 0, v); fx.confetti = 0; } if (k === 't') flameT = 1.2; })); }
let flameT = 0; PAINTS.forEach(([n, c], i) => { const b = document.createElement('button'); b.type = 'button'; const nm = () => { b.title = b.ariaLabel = t(n); }; nm(); onLang.push(nm); b.style.background = c < 0 ? 'linear-gradient(135deg,#0b4dff 50%,#ff5a08 50%)' : '#' + c.toString(16).padStart(6, '0'); b.onclick = () => { lset('p')(i); sound.click(); }; $('paints').append(b); });
function refreshGarage() { const m = MODELS[K.m]; $('carName').textContent = m.name; $('carKind').textContent = t(m.kind); const s = m.stat; $('carStats').replaceChildren(...[['Sürət', (s.top - .85) / .27], ['Dartı', (s.acc - .9) / .2], ['Tutuş', (s.grip - .9) / .22], ['Çəki', (s.mass - .7) / .8], ['Nitro', (s.tank - .7) / .7]].map(([n, v]) => { const d = document.createElement('div'), i = document.createElement('i'); d.textContent = t(n); i.style.setProperty('--v', Math.max(6, Math.min(100, v * 100)) + '%'); d.append(i); return d; })); [...$('paints').children].forEach((b, i) => b.classList.toggle('on', i === K.p)); lookRows.forEach(r => r.redraw()); }
$('rand').onclick = () => { const r = n => Math.random() * n | 0; Object.assign(K, { m: r(MODELS.length), p: r(PAINTS.length), f: r(FINISHES.length), d: r(DECALS.length), r: r(RIMS.length), t: r(TRAILS.length), g: r(GLOWS.length), b: r(BOOMS.length), h: r(HORNS.length), n: r(100) }); lset('n')(K.n); sound.click(); };
{ let px = null; const v = $('view'); v.addEventListener('pointerdown', e => { if (uiPage === 'garage') { px = e.clientX; chase.ga ??= .7; } }); addEventListener('pointermove', e => { if (px !== null) { chase.ga -= (e.clientX - px) * .008; px = e.clientX; } }); addEventListener('pointerup', () => { px = null; }); addEventListener('pointercancel', () => { px = null; }); }

const sset = (k, f) => v => { S[k] = v; save(); f?.(v); }, GF = ['auto', 'potato', 'low', 'mid', 'high', 'ultra'];
opt('setG', 'Keyfiyyət', GF.map(g => TIERNAME[g]), () => Math.max(0, GF.indexOf(S.gfx)), v => { S.gfx = GF[v]; prof.tier = ''; save(); clearTimeout(gfxT); gfxT = setTimeout(async () => { lite = 0; await build(); await tune(); ready(); gpuNote(); }, 700); }); let gfxT = 0;
opt('setG', 'FPS göstər', ['Yox', 'Bəli'], () => S.showFps, sset('showFps')); slider('setG', 'Parlaqlıq', .7, 1.4, .05, () => S.bright, v => { S.bright = v; renderer.toneMappingExposure = WEATHERS[cfg.weather].exp * v; });
const gpuNote = () => { $('gpu').textContent = t('Hazırda: {0}, ekran {1} Hz. Kadr həddi yoxdur, dəqiqlik özü tənzimlənir.', t(TIERNAME[tName]), Math.round(1000 / hz)); };
slider('setA', 'Ümumi səs', 0, 1, .05, () => S.vol, v => { S.vol = v; sound.setVolume(v); }); slider('setA', 'Tribuna', 0, 1.6, .1, () => S.crowd, v => { S.crowd = v; sound.setCrowd(v); });
const applySet = () => { chase.view = S.view; chase.ball = !!S.ballcam; chase.fov = S.fov; chase.shakeK = S.shake; $('map').hidden = !S.map; input.vib = S.vib; const h = input.touch; h.mode = S.tmode; h.size = S.tsz; h.sens = S.sens; h.lefty = !!S.lefty; h.autoGas = !!S.agas; h.lay = prof.lay; document.documentElement.style.setProperty('--to', S.topac); document.body.classList.toggle('lefty', !!S.lefty); h.release(); h.layout(); };
opt('setC', 'Görünüş', names(VIEWS), () => S.view, sset('view', applySet)); opt('setC', 'Top kamerası', ['Yox', 'Var'], () => S.ballcam, sset('ballcam', applySet)); slider('setC', 'Baxış bucağı', -8, 20, 1, () => S.fov, v => { S.fov = v; applySet(); }); slider('setC', 'Titrəmə', 0, 1.5, .1, () => S.shake, v => { S.shake = v; applySet(); }); opt('setC', 'Mini xəritə', ['Yox', 'Var'], () => S.map, sset('map', applySet)); opt('setC', 'Ad lövhələri', ['Yox', 'Var'], () => S.tags, sset('tags')); opt('setC', 'Sürət cizgiləri', ['Yox', 'Var'], () => S.speedfx, sset('speedfx'));
const TM = ['stick', 'wheel', 'buttons', 'tilt']; opt('setT2', 'Sükan', ['Joystik', 'Sükan çarxı', 'Oxlar', 'Telefonu əymək'], () => Math.max(0, TM.indexOf(S.tmode)), async v => { S.tmode = TM[v]; save(); applySet(); if (S.tmode === 'tilt') try { await window.DeviceOrientationEvent?.requestPermission?.(); } catch { toast(t('Əyilmə sensoruna icazə verilmədi.')); } });
opt('setT2', 'Avtomatik qaz', ['Yox', 'Var'], () => S.agas, sset('agas', applySet)); opt('setT2', 'Solaxay', ['Yox', 'Var'], () => S.lefty, sset('lefty', applySet)); slider('setT2', 'Düymə ölçüsü', .75, 1.45, .05, () => S.tsz, v => { S.tsz = v; applySet(); }); slider('setT2', 'Görünmə', .15, .9, .05, () => S.topac, v => { S.topac = v; applySet(); }); slider('setT2', 'Sükan həssaslığı', .6, 1.6, .1, () => S.sens, v => { S.sens = v; applySet(); }); opt('setT2', 'Titrəyiş', ['Yox', 'Var'], () => S.vib, sset('vib', applySet));

// ---------- Dil və tema ----------
function theme() { const d = S.theme === 'auto' ? matchMedia('(prefers-color-scheme:dark)').matches : S.theme === 'dark'; document.documentElement.dataset.theme = d ? 'dark' : 'light'; document.querySelector('meta[name=theme-color]').content = d ? '#0e131b' : '#ffffff'; $('theme').lastElementChild.textContent = t(d ? 'Qara' : 'Ağ'); }
matchMedia('(prefers-color-scheme:dark)').addEventListener('change', theme); const TH = ['auto', 'light', 'dark'];
const thRow = opt('setL', 'Tema', ['Telefondakı kimi', 'Ağ', 'Qara'], () => Math.max(0, TH.indexOf(S.theme)), v => { S.theme = TH[v]; save(); theme(); }), lgRow = opt('setL', 'Dil', LANGS.map(l => l[1]), () => Math.max(0, LANGS.findIndex(l => l[0] === S.lang)), v => language(LANGS[v][0]));
$('theme').onclick = () => { S.theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; save(); theme(); thRow.redraw(); sound.click(); };
function language(l) { S.lang = l; save(); setLang(l); translatePage(document.body); document.documentElement.style.setProperty('--kmh', JSON.stringify(t('km/saat'))); onLang.forEach(f => f()); lgRow.redraw(); theme(); document.querySelectorAll('[data-lang]').forEach(b => { b.classList.toggle('on', b.dataset.lang === l); b.setAttribute('aria-pressed', b.dataset.lang === l); }); if (booted) gpuNote(); if (mode === 'menu') { if (roster[1]) roster[1].name = t('Rəqib'); tagsFor(); } if (uiPage === 'home') refreshHome(); if (uiPage === 'garage') refreshGarage(); TITLE = document.title = t('Maşın Futbolu'); }
document.querySelectorAll('[data-lang]').forEach(b => { b.onclick = () => { language(b.dataset.lang); sound.click(); }; });

// ---------- Düymələri yerləşdirmək ----------
$('goEdit').onclick = () => { sound.click(); $('hud').hidden = false; input.touch.on = true; document.body.classList.add('touch'); applySet(); input.touch.startEdit(); };
$('edM').onclick = () => input.touch.scale(1 / 1.08); $('edP').onclick = () => input.touch.scale(1.08); $('edR').onclick = () => input.touch.resetLay();
$('edOk').onclick = () => { input.touch.stopEdit(); if (!coarse) { input.touch.on = false; document.body.classList.remove('touch'); } save(); $('hud').hidden = mode === 'menu'; toast(t('Düymələr yadda saxlandı')); };

// ---------- İlk matç üçün qısa öyrətmə ----------
let tipN = -1, tipT = 0; const TIPS = coarse ? ['Sol barmağını yana çək: maşın dönür. Qaz özü işləyir.', 'Nitro düyməsini basılı saxla: sürət yığ.', 'Tullan düyməsinə iki dəfə bas: salto ilə topa vur.', 'Düymələrin yerini Ayarlar bölməsində dəyişə bilərsən.'] : ['W A S D ilə sür, Shift ilə nitro yandır.', 'Boşluq düyməsinə iki dəfə bas: salto ilə topa vur.', 'C düyməsi kameranı topa bağlayır.'];
function tips(dt) { if (tipN < 0 || paused || world.phase !== PHASE.PLAY || (tipT -= dt) > 0) return; tipT = 5.5; if (tipN >= TIPS.length) { $('tip').textContent = ''; tipN = -1; prof.seen = 1; save(); return; } $('tip').textContent = t(TIPS[tipN++]); }

function menuWorld() { // menyu fonu: sənin maşının, rəqib və top
  world = new World(true, { field: fieldOf(cfg) }); roster = [{ name: prof.name, look: { ...K } }, { name: t('Rəqib'), look: rlook(1) }]; me = 0; const [a, b] = world.cars, qy = y => [0, Math.sin(y / 2), 0, Math.cos(y / 2)]; a.p = [-1.9, CAR.rest, 1.2]; a.q = qy(.75); b.p = [2.9, CAR.rest, -1.2]; b.q = qy(-.5); a.in.st = .6; b.in.st = -.5; world.ball.p = [.5, world.R, -5]; world.phase = PHASE.IDLE; placeGarage(); }
function placeGarage() { if (mode !== 'menu') return; const a = world.cars[0]; a.p = uiPage === 'garage' ? [0, CAR.rest, 0] : [-1.9, CAR.rest, 1.2]; snapBodies(); }
async function toMenu(err = '') {
  net?.close(); net = null; mode = 'menu'; paused = false; bots = []; cup = null; free = false; input.touch.free = false; $('tip').textContent = ''; tipN = -1; stopReplay(); sound.quiet(); lock?.release?.(); lock = null; $('goal').classList.remove('on'); $('banner').textContent = ''; $('feed').replaceChildren(); $('stats').hidden = $('chat').hidden = true; $('speedfx').style.opacity = 0; old.so = 0; code = ''; menuWorld(); if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  seenPhase = PHASE.IDLE; $('err').textContent = err; show('home'); if (stadium) { stadium.cheer.value = 0; fx.clear(); if (booted) { await build(); await swapIn(); } }
}
async function swapIn() { if (!$('load').classList.contains('off')) ready(); }
async function begin(m, c, slot, list) { // m: practice | host | guest
  stopReplay(); fx?.clear(); for (const i of ['goal', 'flash']) $(i).classList.remove('on'); $('stats').hidden = $('chat').hidden = true; $('feed').replaceChildren(); $('banner').textContent = $('award').textContent = ''; $('arrow').style.display = 'none';
  lite = 0; poss = [0, 0]; $('tip').textContent = ''; tipN = m === 'practice' && !prof.seen && !free ? 0 : -1; tipT = 1.2; input.touch.free = free; if (input.touch.on) input.touch.layout(); cfg = cleanCfg(c); me = slot; roster = list; world = new World(m !== 'guest', worldOptions(cfg, roster.map(r => r.look))); mode = m; bots = roster.map((r, i) => (r.bot && m !== 'guest' ? new Bot(i, BOTS[cfg.bot][1]) : null)); paused = false; hist = []; seq = lastTick = acc = ticks = recN = 0; seenPhase = PHASE.IDLE; seenGolden = countShown = 0; deadSeen = []; maxDown = playT = 0; statsBy = []; replay = null; again.clear(); Object.keys(old).forEach(k => delete old[k]);
  text('n0', teamName(0)); text('n1', teamName(1)); world.startMatch(); snapBodies(); chase.snap = true; show(null); document.activeElement?.blur(); if (coarse) fullscreen(true); awake(); if (coarse) input.touch.show(true); const run = paused; paused = true; await build(); if (mode !== m) return; paused = run; dress(); acc = 0;
}
const teamName = t => { const l = roster.filter((_, i) => (i & 1) === t); return l.length === 1 ? l[0].name : tr(t ? 'Narıncı' : 'Mavi'); }, tr = s => t(s);
const myEntry = () => ({ name: prof.name || t('Oyunçu'), look: { ...K } }), fillBots = (n, first) => Array.from({ length: n }, (_, i) => (i === 0 && first ? first : { name: BOTNAMES[i], look: rlook(i), bot: 1 }));
function togglePause(force) {
  if (mode === 'menu') { if (uiPage !== 'home') uiPage === 'wait' ? toMenu() : back(); return; } if (world.phase === PHASE.END) return; if (!$('chat').hidden) { $('chat').hidden = true; if (force !== true) return; } if (uiPage === 'settings') { back(); return; }
  const open = $('pause').hidden || force === true; paused = open && mode === 'practice'; $('pt').textContent = t(mode === 'practice' ? 'Fasilə' : 'Menyu'); $('pp').textContent = mode === 'practice' ? t('Oyun dayandırılıb.') : t('Matç davam edir.') + (code ? ' ' + t('Otağın kodu') + ': ' + code : ''); $('share').hidden = !(mode === 'host' && code); if (paused) sound.quiet(); show(open ? 'pause' : null);
}
function action(a) {
  if (a === 'touch') { if (S) document.body.classList.toggle('touch', input.touch.on); frameMenu(); return; } if (a === 'menu') { togglePause(); return; } if (a === 'full') { fullscreen(); return; } if (mode === 'menu') return;
  if (a === 'camera') { S.ballcam = S.ballcam ? 0 : 1; save(); applySet2(); banner(t(S.ballcam ? 'Top kamerası' : 'Arxa kamera'), .5); } else if (a === 'view') { S.view = (S.view + 1) % VIEWS.length; save(); applySet2(); banner(t(VIEWS[S.view][0]), .5); } else if (a === 'map') { S.map = S.map ? 0 : 1; save(); applySet2(); }
  else if (a === 'stats') { const e = $('stats'); e.hidden = !e.hidden; if (!e.hidden) e.replaceChildren(table()); } else if (a === 'skip') skipReplay(); else if (a === 'ball') bringBall(); else if (a === 'horn') { if (clock - hornAt < .7) return; hornAt = clock; horn(me); net?.send({ t: 'horn', w: me }); } else if (a === 'chat') { $('chat').hidden = !$('chat').hidden; if (input.touch.on && !$('chat').hidden) input.touch.release(); } else if (a.startsWith('say')) { if (clock - sayAt < .8) return; sayAt = clock; say(me, +a.slice(3)); net?.send({ t: 'say', w: me, i: +a.slice(3) }); $('chat').hidden = true; }
}
const applySet2 = () => { chase.view = S.view; chase.ball = !!S.ballcam; $('map').hidden = !S.map; }; let hornAt = -9, sayAt = -9;
function bringBall() { if (!free || world.phase !== PHASE.PLAY) return; const c = world.cars[me], q = c.q, x = 2 * (q[0] * q[2] + q[3] * q[1]), z = 1 - 2 * (q[0] ** 2 + q[1] ** 2), b = world.ball; b.p = [Math.max(-ARENA.W + 6, Math.min(ARENA.W - 6, c.p[0] + x * 16)), 5, Math.max(-ARENA.L + 8, Math.min(ARENA.L - 8, c.p[2] + z * 16))]; b.v = [c.v[0] * .7, 3, c.v[2] * .7]; b.w = [0, 0, 0]; ball.clear(); c.boost = 100; }
function horn(i) { const l = roster[i]?.look; if (l) sound.horn(l.h, i === me ? .8 : 1 / (1 + bodies[i].p.distanceTo(camera.position) * .02)); }
function say(i, k) { if (!CHATS[k]) return; sound.chat(); feed(`${nameOf(i)}: ${t(CHATS[k])}`, i & 1); const e = tagEls[i]; if (e) { e.querySelector('em')?.remove(); const m = document.createElement('em'); m.textContent = t(CHATS[k]); e.append(m); setTimeout(() => m.remove(), 2800); } }
CHATS.forEach((c, i) => { const b = document.createElement('button'), n = document.createElement('i'), x = document.createElement('span'), nm = () => { x.textContent = t(c); }; nm(); onLang.push(nm); n.textContent = i < 9 ? i + 1 : ''; b.append(n, x); b.onclick = () => action('say' + i); $('chat').append(b); });

// ---------- Otaq ----------
const link = () => location.href.split('#')[0] + '#' + code, send = () => roster.map(r => ({ name: r.name, look: r.look, bot: r.bot ? 1 : 0 }));
const cleanRoster = l => (Array.isArray(l) && [2, 4, 6, 8, 10].includes(l.length) ? l.map((r, i) => ({ name: cleanName(r?.name) || BOTNAMES[i], look: cleanLook(r?.look), bot: r?.bot ? 1 : 0 })) : null);
function rosterChanged() { for (const i of roster.keys()) if (cars[i]) world.cars[i].stat = { ...MODELS[roster[i].look.m].stat }; text('n0', teamName(0)); text('n1', teamName(1)); if (stadium && ball) dress(); }
const alive = l => net && net.links.includes(l), okSlot = (l, w) => (net?.host ? w === l.slot : Number.isInteger(w) && w >= 0 && w < world.n && w !== me);
const callbacks = {
  join(l) { if (!net.host) { l.send({ t: 'hi', ...myEntry() }); $('wt').textContent = t('Otağa daxil olursan…'); } },
  leave(l) { const s = l.slot; if (s < 0 || !roster[s]) return; feed(t('{0} çıxdı', roster[s].name), s & 1); toast(t('{0} çıxdı, yerinə bot oynayır.', roster[s].name)); roster[s] = { ...roster[s], name: BOTNAMES[s], bot: 1 }; bots[s] = new Bot(s, BOTS[cfg.bot][1]); rosterChanged(); net.send({ t: 'roster', r: send() }); },
  async msg(l, m) {
    if (net?.host) {
      if (m.t === 'hi' && l.slot < 0) {
        const first = !roster.some((r, i) => i && !r.bot), n = SIZES[C.size][1] * 2; if (mode === 'menu') roster = fillBots(n, myEntry()); const s = [1, 2, 3, 4, 5, 6, 7, 8, 9].find(i => roster[i]?.bot); if (s === undefined) { l.send({ t: 'full' }); return; } l.slot = s; roster[s] = { name: cleanName(m.name) || BOTNAMES[s], look: cleanLook(m.look) }; bots[s] = null; l.queue = new InputQueue();
        if (hidden) { document.title = '⚽ ' + t('Oyunçu qoşuldu!'); sound.whistle(); } if (mode === 'menu') { const c = { ...C }; l.send({ t: 'start', c, s, r: send() }); await begin('host', c, 0, roster); } else { l.send({ t: 'start', c: cfg, s, r: send() }); if (first) { world.startMatch(); snapBodies(); } rosterChanged(); } net?.send({ t: 'roster', r: send() }, l); toast(t('{0} qoşuldu!', roster[s].name));
      } else if (m.t === 'again' && l.slot >= 0) { again.add(l.slot); if (world.phase === PHASE.END) $('ep').textContent = t('{0} yenidən oynamaq istəyir.', nameOf(l.slot)); restart(); }
      else if ((m.t === 'say' || m.t === 'horn') && l.slot >= 0) { const n = performance.now(); if (n - (l.talk || 0) < 500) return; l.talk = n; const o = { t: m.t, w: l.slot, i: m.i | 0 }; m.t === 'say' ? say(l.slot, m.i) : horn(l.slot); net.send(o, l); }
      return;
    }
    if (m.t === 'start') { const r = cleanRoster(m.r); if (!r || !(m.s > 0 && m.s < r.length)) return; await begin('guest', m.c, m.s, r); } else if (mode !== 'guest') return;
    else if (m.t === 'roster') { const r = cleanRoster(m.r); if (r && r.length === world.n) { roster = r; rosterChanged(); } } else if (m.t === 'aw' && okSlot(null, m.w) | (m.w === me) && AW[m.k]) award(m.w, m.k, m.p | 0); else if (m.t === 'st' && Array.isArray(m.s)) statsBy = m.s.slice(0, MAXN).map(s => Object.fromEntries(['goals', 'assists', 'saves', 'shots', 'demos', 'points'].map(k => [k, s?.[k] | 0]))); else if (m.t === 'say' && okSlot(null, m.w)) say(m.w, m.i); else if (m.t === 'horn' && okSlot(null, m.w)) horn(m.w);
  }, state: onState, close(r) { toMenu(r); if (r) toast(r); },
};
function restart() { const humans = roster.map((r, i) => (r.bot ? -1 : i)).filter(i => i >= 0); if (world.phase === PHASE.END && (mode === 'practice' || (mode === 'host' && humans.every(i => again.has(i))))) { world.startMatch(); snapBodies(); phases(); } }
function online(title, note) { $('err').textContent = $('err2').textContent = ''; net?.close(); net = new Net(callbacks); $('wt').textContent = t(title); $('wp').textContent = note; $('bigcode').textContent = ''; $('copy').hidden = $('warm').hidden = true; show('wait'); }
let setupFor = 'practice'; const page = id => () => { sound.start(); sound.click(); backTo = mode === 'menu' ? 'home' : 'pause'; if (id === 'garage') { uiPage = 'garage'; chase.ga = .7; } show(id); placeGarage(); };
function back() { const t = uiPage === 'setup' && setupFor === 'room' ? 'online' : backTo; save(); show(t); placeGarage(); }
document.querySelectorAll('[data-back]').forEach(b => { b.onclick = () => { sound.click(); back(); }; });
$('goPlay').onclick = () => { setupFor = 'practice'; $('setT').textContent = t('Oyna'); page('setup')(); }; $('goOnline').onclick = page('online'); $('goGarage').onclick = page('garage'); $('goProfile').onclick = page('profile'); $('goSettings').onclick = $('pset').onclick = page('settings'); $('goHelp').onclick = page('help');
$('create').onclick = () => { setupFor = 'room'; $('setT').textContent = t('Otağın qaydaları'); page('setup')(); };
$('start').onclick = () => {
  sound.start(); free = false; cup = null; if (setupFor === 'practice') { if (gm === 1) { cup = { r: 0, a: C.arena }; cupMatch(); } else if (gm === 2) { free = true; begin('practice', { ...C, size: 0, cap: 0, replay: 0 }, 0, fillBots(2, myEntry())); } else begin('practice', { ...C }, 0, fillBots(SIZES[C.size][1] * 2, myEntry())); return; }
  online('Otaq hazırlanır…', t('Bir neçə saniyə çəkir.')); net.createRoom(SIZES[C.size][1] * 2 - 1, c => { code = c; $('wt').textContent = t('Otağın kodu'); $('bigcode').textContent = c; $('wp').textContent = t('Kodu və ya linki dostlarına göndər. Birincisi qoşulan kimi matç başlayır, qalanları oyun gedə-gedə də girə bilər.'); $('copy').hidden = $('warm').hidden = false; $('copy').textContent = t(navigator.share && coarse ? 'Linki göndər' : 'Linki kopyala'); });
};
function cupMatch() { const c = { ...C, arena: (cup.a + cup.r) % STADIUMS.length, bot: cup.r + 1, time: 1 }; begin('practice', c, 0, fillBots(SIZES[C.size][1] * 2, myEntry())); banner(t(['Dörddəbir final', 'Yarımfinal', 'Final'][cup.r]), 2.2); }
$('warm').onclick = () => begin('host', { ...C }, 0, fillBots(SIZES[C.size][1] * 2, myEntry()));
function join(raw) { const c = cleanCode(raw); if (c.length !== CODE_LEN) { $('err2').textContent = t('Kod {0} simvoldan ibarətdir.', CODE_LEN); $('code').focus(); return; } sound.start(); online('Otağa qoşulursan…', t('Kod') + ': ' + c); net.joinRoom(c); }
$('joinForm').onsubmit = e => { e.preventDefault(); join($('code').value); };
$('copy').onclick = $('share').onclick = async () => { const u = link(); try { if (navigator.share && coarse) { await navigator.share({ title: t('Maşın Futbolu'), text: t('Gəl oynayaq! Kod: {0}', code), url: u }); return; } await navigator.clipboard.writeText(u); toast(t('Link kopyalandı')); } catch (e) { if (e?.name !== 'AbortError') { $('wp').textContent = u; toast(u); } } };
$('cancel').onclick = $('leave').onclick = $('quit').onclick = () => { save(); toMenu(); }; $('resume').onclick = () => togglePause(); $('skip').onclick = skipReplay;
$('again').onclick = () => { if (cup) { if (!cup.on || cup.r > 2) cup = { r: 0, a: C.arena }; cupMatch(); return; } again.add(me); if (mode !== 'practice') { net.send({ t: 'again' }); if (roster.filter(r => !r.bot).length > 1) { $('again').disabled = true; $('again').textContent = t('Digərləri gözlənilir…'); } } restart(); };
$('name').onchange = () => { prof.name = cleanName($('name').value); $('name').value = prof.name; save(); }; addEventListener('pagehide', () => { save(); net?.close(); });

// ---------- Başlanğıc ----------
await Promise.race([Promise.all(['MAŞINƏ', 'QOL', 'ГОЛ'].map(x => document.fonts.load('800 40px "Barlow Condensed"', x))), wait(2500)]).catch(() => {});
applySet(); cfg = cleanCfg({ ...C }); mode = 'menu'; language(S.lang); menuWorld(); show('home'); if (coarse) input.touch.show(true); await build(true, true); await tune(); booted = true; ready(); gpuNote(); visibility(); requestAnimationFrame(frame);
const invite = cleanCode(location.hash.slice(1)); if (invite.length === CODE_LEN) { $('code').value = invite; backTo = 'home'; show('online'); $('err2').textContent = t('Dəvət kodu yazıldı. "Qoşul" düyməsini bas.'); }
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});

// Yoxlama üçün
window.__game = { get world() { return world; }, get net() { return net; }, get mode() { return mode; }, get hist() { return hist; }, get cars() { return cars; }, get ball() { return ball; }, get fx() { return fx; }, get stadium() { return stadium; }, get replay() { return replay; }, get roster() { return roster; }, get post() { return post; }, get me() { return me; }, BALL, bodies, renderer, scene, camera, chase, input, prof, begin, build, tune, setScale, language, action, get T() { return T; }, get probe() { return lastProbe; }, get free() { return free; }, get cup() { return cup; }, applySet, toMenu, GPU, guess, TIERS, show, fillBots, stats: () => ({ ms: +fAvg.toFixed(1), tier: tName, scale: +scale.toFixed(2), hz: Math.round(1000 / hz), lite, post: !!post, calls: renderer.info.render.calls, tris: renderer.info.render.triangles, size: [renderer.domElement.width, renderer.domElement.height] }), render };
