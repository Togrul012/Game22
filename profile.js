// Oyunçunun adı, maşını, ayarları, tərəqqisi. Yalnız bu brauzerdə saxlanır.
import { cleanEng } from './engine.js';
import { cleanX } from './club.js';
import { cleanLook, cleanCfg, cleanName, DEFAULT_LOOK, DEFAULT_CFG, STADIUMS, MODELS, KINDS, kindOf, costOf, sizeOf } from './data.js';

const TOT = { matches: 0, wins: 0, goals: 0, assists: 0, saves: 0, shots: 0, demos: 0, points: 0, online: 0, streak: 0, best: 0, topSpeed: 0, topHit: 0, topGoal: 0, minutes: 0, hat: 0, golden: 0, legend: 0, clean: 0, comeback: 0, mvp: 0, post: 0, flips: 0, pads: 0, cups: 0, boostT: 0, airT: 0, arenas: 0, big: 0, tasks: 0, km: 0, earned: 0, games: 0, golds: 0, missions: 0, bought: 0, items: 0, launch: 0, lands: 0 };
export const SETTINGS = { eup: 1, ecl: 0, edm: 1, talk: 1, voice: 0, radio: 0, rvol: .5, drops: 1, daynight: 1, scene: 1, big: 0, cb: 0, one: 0, up: 1, srv: -1, pv: 0, rmax: 10, lk: 0, rname: '', dsv: 0, gfx: 'auto', showFps: 0, lang: /^(ru|be|kk|ky|uk)/i.test(navigator.language) ? 'ru' : /^(az|tr)/i.test(navigator.language) || /Baku/.test(Intl.DateTimeFormat().resolvedOptions().timeZone || '') ? 'az' : 'en', theme: 'auto', vol: .8, crowd: 1, eng: 1, fov: 0, shake: 1, view: 0, ballcam: 0, map: 1, tags: 1, tmode: 'buttons', tsz: 1, topac: .62, sens: 1, lefty: 0, agas: 0, agl: .8, agb: 0, bright: 1, speedfx: 1, wake: 1, gear: 0, psi: 0, ghost: 1, abs: 1, tc: 0, saver: 0, keys: {} };
// Üç yaddaş yeri: 0-cı köhnə 'mf2' açarıdır, qalanları 'mf2_1', 'mf2_2'. Hansının açıq olduğu 'mfslot'-dadır
const KEY = i => (i ? 'mf2_' + i : 'mf2'), load = i => { try { return JSON.parse(localStorage.getItem(KEY(i)) || '{}') || {}; } catch { return {}; } };
export const SLOTS = 3, slot = (() => { try { const n = +localStorage.getItem('mfslot'); return n > 0 && n < 3 ? n : 0; } catch { return 0; } })();
const d = load(slot), START = 6000;
const pick = (def, src) => { const o = { ...def }; for (const k in def) if (typeof src?.[k] === typeof def[k] && src[k] === src[k]) o[k] = src[k]; return o; };
// Oyunçunun öz düymə düzülüşü: { düymə: [x, y, ölçü] }, ekranın hissəsi ilə
const layOf = l => { const o = {}; if (l && typeof l === 'object') for (const k of ['menu', 'chat', 'view', 'boost', 'jump', 'drift', 'brake', 'gas', 'left', 'right', 'gup', 'gdn', 'camera', 'more', 'slow', 'ball', 'stick', 'wheel']) { const v = l[k]; if (Array.isArray(v) && v.length === 3 && v.every(Number.isFinite)) o[k] = v; } return o; };
// Günün tapşırıqları: hər gün üç dənə, tarixə görə seçilir
export const TASKS = [['goals', 3, '{0} qol vur', 80], ['wins', 1, '{0} matç qazan', 80], ['saves', 3, '{0} qurtarış et', 90], ['assists', 2, '{0} ötürmə ver', 90], ['pads', 40, '{0} nitro yastığı yığ', 60], ['shots', 8, 'Qapıya {0} dəfə vur', 70], ['demos', 2, '{0} rəqib partlat', 90], ['flips', 15, '{0} salto et', 60], ['matches', 3, '{0} matç oyna', 80], ['km', 15, '{0} km sür', 70]];
function day(s) { const n = new Date(), id = n.getFullYear() * 1e4 + (n.getMonth() + 1) * 100 + n.getDate(); if (s?.id === id && Array.isArray(s.t) && s.t.length === 3 && s.t.every(x => Number.isInteger(x?.[0]) && TASKS[x[0]] && Number.isFinite(x[1]))) return { id, t: s.t.map(x => [x[0], x[1], x[2] ? 1 : 0]) }; let k = id * 7919 % 2147483647; const p = TASKS.map((_, i) => i), t = []; for (let i = 0; i < 3; i++) { k = k * 16807 % 2147483647; const j = p.splice(k % p.length, 1)[0]; t.push([j, -1, 0]); } return { id, t }; }
let oldName = ''; try { oldName = localStorage.getItem('mf-name') || ''; } catch { /* yaddaş bağlıdır */ }
function ints(a, n) { return Array.isArray(a) ? [...new Set(a.filter(x => Number.isInteger(x) && x >= 0 && x < n))] : []; }
function ints2(o) { const r = {}; if (o && typeof o === 'object') for (const k in o) if (MODELS[k] && Number.isInteger(o[k]) && o[k] > 0 && o[k] < 1 << 24) r[k] = o[k]; return r; }
function ints3(o, n) { const r = {}; if (o && typeof o === 'object') for (const k in o) if (MODELS[k] && Number.isInteger(o[k]) && o[k] >= 0 && o[k] < n) r[k] = o[k]; return r; }
// Öz mühərrikləri: list yadda saxlananlar (ən çox 24), on maşına qoyulanlar
function engs(o) { const r = { list: [], on: {}, runs: [], ref: +o?.ref || 0 }, num = a => Array.isArray(a) && a.length === 36 && a.every(Number.isFinite); if (Array.isArray(o?.runs)) r.runs = o.runs.filter(q => q && num(q.h) && num(q.t) && ['n', 'H', 'Hr', 'T', 'Tr', 'L', 'rv'].every(k => Number.isFinite(q[k])) && (q.e = cleanEng(q.e))).slice(0, 12); if (Array.isArray(o?.list)) r.list = o.list.map(cleanEng).filter(Boolean).slice(0, 24); if (o?.on && typeof o.on === 'object') for (const k in o.on) if (MODELS[k]) { const e = cleanEng(o.on[k]); if (e) r.on[k] = e; } return r; }
function goods(o) { const r = {}; for (const k of KINDS) r[k] = ints(o?.[k], sizeOf(k)); return r; }
function nums(o) { const r = {}; if (o && typeof o === 'object') for (const k in o) if (/^[a-z]{2,12}\d{0,2}$/.test(k) && Number.isFinite(o[k])) r[k] = o[k]; return r; }
export const me = { x: cleanX(d.x), name: cleanName(d.name ?? oldName), look: cleanLook(d.look || DEFAULT_LOOK), cfg: cleanCfg(d.cfg || DEFAULT_CFG), set: pick(SETTINGS, d.set), tot: pick(TOT, d.tot), xp: +d.xp || 0, ach: Array.isArray(d.ach) ? d.ach.filter(x => typeof x === 'string') : [], tier: d.tv === 3 && typeof d.tier === 'string' ? d.tier : '', tv: 3, big: d.big || !d.made ? 1 : 0, lay: layOf(d.lay), day: day(d.day), seen: d.seen ? 1 : 0, ui: 6, safe: d.safe === 1 || d.safe === 2 ? d.safe : 0, why: typeof d.why === 'string' ? d.why.slice(0, 40) : '', made: d.made ? 1 : 0, coins: Math.max(0, Math.floor(+d.coins || 0)), own: ints(d.own, MODELS.length), tune: ints2(d.tune), best: nums(d.best), mis: Math.max(0, d.mis | 0), items: goods(d.items), gl: nums(d.gl), offer: MODELS[d.offer - 1] && !d.own?.includes(d.offer - 1) ? d.offer : 0, sync: +d.sync || 0, cl: +d.cl || 0, daily: d.daily | 0, lv: d.lv | 0, gems: Math.max(0, Math.floor(+d.gems || 0)), setup: ints3(d.setup, 3125), wing: ints3(d.wing, 25), eng: engs(d.eng), ads: Array.isArray(d.ads) ? [d.ads[0] | 0, +d.ads[1] || 0] : [0, 0], gift: Array.isArray(d.gift) ? [d.gift[0] | 0, Math.min(7, d.gift[1] | 0)] : [0, 0], last: typeof d.last === 'string' ? d.last.slice(0, 24) : '', title: d.title | 0, bg: Array.isArray(d.bg) ? d.bg.filter(x => Array.isArray(x) && x[0] > 0 && x[1] > 0).slice(0, 5) : [] };
// Titullar: 0-cı səviyyəyə görə dəyişir, qalanları nəticəyə görə açılır
export const TITLES = [['Səviyyə adı', '', () => 1], ['Qol maşını', '50 qol vur', T => T.goals >= 50], ['Yol şahini', '200 km yol get', T => T.km >= 200], ['Qızıl əl', '10 qızıl medal al', T => T.golds >= 10], ['Kubok ovçusu', '3 kubok qazan', T => T.cups >= 3], ['Missiya adamı', '50 missiya keç', T => T.missions >= 50], ['Nitro kralı', '140 missiya keç', T => T.missions >= 140], ['Kolleksioner', '10 maşın al', () => me.own.length >= 10], ['Partlayıcı', '50 rəqib partlat', T => T.demos >= 50], ['Səma adamı', '300 salto et', T => T.flips >= 300]];
export const titleOf = l => { const x = me.title > 0 && TITLES[me.title]; return x && x[2](me.tot) ? x[0] : rank(l); };
if (d.made && !d.items) for (const k in me.look) if (KINDS.includes(kindOf(k)) && costOf(k, me.look[k]) && !me.items[kindOf(k)].includes(me.look[k])) me.items[kindOf(k)].push(me.look[k]); // v8-də taxılmış bəzəklər sahibində qalır
if (d.ui < 6 || !d.ui) me.safe = matchMedia('(pointer:coarse)').matches ? me.safe : 0;
if (!me.made && (me.xp > 0 || me.tot.matches > 0)) { me.made = 1; me.own = [me.look.m]; me.coins = START + Math.min(60000, Math.round(me.xp * 3)); if (me.cfg.size === 0) me.cfg.size = 4; } // əvvəlki versiyanın oyunçusu: maşını qalır, tərəqqisinə görə qəpik alır
if (!me.made) { me.coins = START; if (!me.own.length) me.look.m = 6; } // ilk baxılan maşın başlanğıc pula çatır
 if (me.made && !me.own.length && me.coins < 2200) me.coins = START;
if (!(d.ui >= 5)) { me.set.tmode = 'buttons'; me.set.agas = 0; me.lay = {}; me.seen = 0; } // pedallı yeni idarə: köhnə düzülüş ona uyğun gəlmir
let gone = false;
// Yaddaş yerləri: siyahı, keçid, yenisi, silmək. Keçid səhifəni təzələyir ki, bütün hissələr yeni profildən başlasın
export const slots = () => Array.from({ length: SLOTS }, (_, i) => { const s = i === slot ? me : load(i); return s.made || (s.xp > 0) ? { name: cleanName(s.name), xp: +s.xp || 0, coins: s.coins | 0, cars: s.own?.length | 0, now: i === slot } : null; });
export function openSlot(i) { save(); gone = true; try { if (!localStorage.getItem(KEY(i))) localStorage.setItem(KEY(i), JSON.stringify({ set: me.set, lay: me.lay, tier: me.tier, tv: 3, safe: me.safe, ui: 6 })); localStorage.setItem('mfslot', i); } catch { /* yaddaş bağlıdır */ } location.reload(); }
export function wipeSlot(i) { try { localStorage.removeItem(KEY(i)); } catch { /* yaddaş bağlıdır */ } if (i === slot) { gone = true; try { const j = [0, 1, 2].find(k => load(k).made); localStorage.setItem('mfslot', j ?? 0); } catch { /* yaddaş bağlıdır */ } location.reload(); } }
export function earn(n) { n = Math.round(n); if (n > 0) { me.coins += n; me.tot.earned += n; } return n; }
export function spend(n) { if (me.coins < n) return false; me.coins -= n; return true; }
export function spendGems(n) { if (me.gems < n) return false; me.gems -= n; return true; }
export const has = m => me.own.includes(m);
export const hasItem = (k, i) => !costOf(k, i) || me.items[kindOf(k)].includes(i);
export function gainItem(k, i) { if (!hasItem(k, i)) { me.items[kindOf(k)].push(i); T.items++; } }
// Profilin bütün məlumatı bir yerdə: fayla yazmaq, Google Drive-a göndərmək və başqa cihaza keçirmək üçün
export const dump = () => ({ app: 'nitro', v: 9, at: Date.now(), data: JSON.parse(JSON.stringify(me)) });
export function restore(o) { const x = o?.data; if (o?.app !== 'nitro' || !x || typeof x !== 'object' || !x.made || !Array.isArray(x.own) || !x.tot) return false; x.set = { ...x.set, gfx: me.set.gfx }; x.tier = me.tier; x.safe = me.safe; gone = true; try { localStorage.setItem(KEY(slot), JSON.stringify(x)); } catch { gone = false; return false; } location.reload(); return true; }
let onSave = null; export const watch = f => { onSave = f; };
export function save() { me.sync = Date.now(); try { if (!gone) localStorage.setItem(KEY(slot), JSON.stringify(me)); } catch { /* yaddaş bağlıdır */ } onSave?.(); }

export const level = xp => { const l = Math.floor(Math.sqrt(xp / 120)) + 1, a = 120 * (l - 1) ** 2, b = 120 * l ** 2; return { l, k: (xp - a) / (b - a), left: Math.ceil(b - xp) }; };
const T = me.tot; for (const x of me.day.t) if (x[1] < 0) x[1] = T[TASKS[x[0]][0]];
export const taskState = () => me.day.t.map(([i, from, done]) => { const [k, n, text, xp] = TASKS[i], v = Math.max(0, Math.min(n, Math.floor((T[k] - from) * 10) / 10)); return { n, text, xp, v: done ? n : v, done: !!done }; });
export function checkTasks() { const got = []; me.day.t.forEach((x, i) => { const s = taskState()[i]; if (!x[2] && s.v >= s.n) { x[2] = 1; me.xp += s.xp; earn(60); me.gems++; T.tasks++; got.push(s); } }); return got; }
export const RANKS = ['Yeni gələn', 'Həvəskar', 'Sürücü', 'Yarışçı', 'Forvard', 'Peşəkar', 'Usta', 'Ulduz', 'Çempion', 'Əfsanə']; export const rank = l => RANKS[Math.min(RANKS.length - 1, Math.floor((l - 1) / 3))];
export const LISTS = { games: 99, missions: 99, lands: 14 };
 // main.js əsl sayları yazır
export const ACH = [
  ['goal1', 'İlk qol', 'Bir qol vur', () => T.goals >= 1], ['win1', 'İlk qələbə', 'Bir matç qazan', () => T.wins >= 1], ['hat', 'Het-trik', 'Bir matçda 3 qol vur', () => T.hat >= 1], ['save1', 'Divar', 'Qapını xilas et', () => T.saves >= 1],
  ['assist', 'Komanda oyunçusu', 'Qol ötürməsi ver', () => T.assists >= 1], ['demo', 'Partlayış', 'Rəqibi partlat', () => T.demos >= 1], ['g25', 'Bombardir', '25 qol vur', () => T.goals >= 25], ['g100', 'Yüzlük', '100 qol vur', () => T.goals >= 100],
  ['w10', 'Çempion', '10 matç qazan', () => T.wins >= 10], ['w50', 'Əfsanə', '50 matç qazan', () => T.wins >= 50], ['streak', 'Dayandırılmaz', 'Dalbadal 5 qələbə', () => T.best >= 5], ['speed', 'Raket', '250 km/saat sürət yığ', () => T.topSpeed >= 250],
  ['hit', 'Top mərmisi', 'Topa 45 m/s güclə vur', () => T.topHit >= 45], ['gspeed', 'Tor yırtıldı', '180 km/saat sürətli qol vur', () => T.topGoal >= 180], ['golden', 'Qızıl adam', 'Qızıl qolla qazan', () => T.golden >= 1], ['legend', 'Əfsanəni yendim', '"Əfsanə" botu məğlub et', () => T.legend >= 1],
  ['clean', 'Quru hesab', 'Qol buraxmadan qazan', () => T.clean >= 1], ['back', 'Qayıdış', '2 qol geridən qazan', () => T.comeback >= 1], ['online', 'Dostlar', 'Onlayn matç oyna', () => T.online >= 1], ['mvp', 'Matçın ulduzu', '5 dəfə MVP ol', () => T.mvp >= 5],
  ['saves', 'Qapıçı', '25 qurtarış et', () => T.saves >= 25], ['demos', 'Dağıdıcı', '20 rəqib partlat', () => T.demos >= 20], ['flips', 'Akrobat', '100 salto et', () => T.flips >= 100], ['pads', 'Nitro ovçusu', '500 nitro yastığı yığ', () => T.pads >= 500],
  ['hour', 'Bir saat', 'Meydanda 60 dəqiqə keçir', () => T.minutes >= 60], ['post', 'Tir!', 'Dirəyə 5 dəfə vur', () => T.post >= 5],
  ['cup', 'Kubok sahibi', 'Bot kubokunu qazan', () => T.cups >= 1], ['cup5', 'Kubok kolleksiyası', '5 kubok qazan', () => T.cups >= 5], ['five', 'Böyük meydan', '5 × 5 matç oyna', () => T.big >= 1], ['tour', 'Səyyah', 'Altı fərqli stadionda oyna', () => bits(T.arenas) >= 6], ['world', 'Dünya turu', 'Bütün stadionlarda oyna', () => bits(T.arenas) >= STADIUMS.length],
  ['task10', 'Tapşırıqçı', '10 tapşırıq bitir', () => T.tasks >= 10], ['km100', 'Uzaq yol', '100 km sür', () => T.km >= 100], ['g250', 'Qol maşını', '250 qol vur', () => T.goals >= 250], ['w100', 'Yüz qələbə', '100 matç qazan', () => T.wins >= 100],
  ['air', 'Pilot', 'Havada 5 dəqiqə keçir', () => T.airT >= 300], ['nos', 'Nitro həvəskarı', '10 dəqiqə nitro yandır', () => T.boostT >= 600], ['hat5', 'Het-trik ustası', '5 dəfə het-trik et', () => T.hat >= 5], ['assist25', 'Pasör', '25 ötürmə ver', () => T.assists >= 25],
  ['m100', 'Veteran', '100 matç oyna', () => T.matches >= 100], ['on10', 'Şəbəkə ulduzu', '10 onlayn matç oyna', () => T.online >= 10],
  ['game1', 'Əyləncə vaxtı', 'Bir mini oyun oyna', () => T.games >= 1], ['gold5', 'Qızıl yığan', 'Mini oyunlarda 5 qızıl medal al', () => T.golds >= 5], ['golds', 'Mini oyunlar kralı', 'Bütün mini oyunlarda qızıl medal al', () => T.golds >= LISTS.games], ['mis5', 'Yola çıxan', '5 missiya keç', () => T.missions >= 5], ['misall', 'Karyera zirvəsi', 'Bütün missiyaları keç', () => T.missions >= LISTS.missions],
  ['car3', 'Kolleksiyaçı', '3 maşının olsun', () => me.own.length >= 3], ['car10', 'Qaraj sahibi', '10 maşının olsun', () => me.own.length >= 10], ['rich', 'Varlı sürücü', 'Cəmi 50 000 qəpik qazan', () => T.earned >= 50000], ['tuned', 'Usta mexanik', 'Bir maşını tam tuning et', () => Object.values(me.tune).includes((1 << 24) - 1)],
  ['mis20', 'Karyeraçı', '20 missiya keç', () => T.missions >= 20], ['item10', 'Zövqlü', '10 bəzək al', () => T.items >= 10], ['item50', 'Dizayner', '50 bəzək al', () => T.items >= 50], ['launch', 'Dəqiq start', '10 dəfə ideal start et', () => T.launch >= 10], ['lands', 'Yol adamı', 'Bütün açıq xəritələrdə sür', () => bits(T.lands) >= LISTS.lands]];
export function checkAch() { const n = ACH.filter(a => !me.ach.includes(a[0]) && a[3]()); for (const a of n) { me.ach.push(a[0]); me.xp += 100; earn(80); me.gems++; } return n; }

function bits(n) { let c = 0; for (; n; n &= n - 1) c++; return c; }
