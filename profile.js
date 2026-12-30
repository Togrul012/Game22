// Oyunçunun adı, maşını, ayarları, tərəqqisi. Yalnız bu brauzerdə saxlanır.
import { cleanLook, cleanCfg, cleanName, DEFAULT_LOOK, DEFAULT_CFG } from './data.js';

const TOT = { matches: 0, wins: 0, goals: 0, assists: 0, saves: 0, shots: 0, demos: 0, points: 0, online: 0, streak: 0, best: 0, topSpeed: 0, topHit: 0, topGoal: 0, minutes: 0, hat: 0, golden: 0, legend: 0, clean: 0, comeback: 0, mvp: 0, post: 0, flips: 0, pads: 0, cups: 0, boostT: 0, airT: 0, arenas: 0, big: 0, tasks: 0, km: 0 };
export const SETTINGS = { gfx: 'auto', showFps: 0, lang: 'az', theme: 'auto', vol: .7, crowd: 1, fov: 0, shake: 1, view: 0, ballcam: 0, map: 1, tags: 1, vib: 1, tmode: 'stick', tsz: 1, topac: .62, sens: 1, lefty: 0, agas: 1, bright: 1, speedfx: 1, wake: 1 };
const read = () => { try { return JSON.parse(localStorage.getItem('mf2') || '{}') || {}; } catch { return {}; } }, d = read();
const pick = (def, src) => { const o = { ...def }; for (const k in def) if (typeof src?.[k] === typeof def[k] && src[k] === src[k]) o[k] = src[k]; return o; };
// Oyunçunun öz düymə düzülüşü: { düymə: [x, y, ölçü] }, ekranın hissəsi ilə
const layOf = l => { const o = {}; if (l && typeof l === 'object') for (const k of ['menu', 'chat', 'view', 'boost', 'jump', 'drift', 'brake', 'gas', 'left', 'right', 'camera', 'stick', 'wheel']) { const v = l[k]; if (Array.isArray(v) && v.length === 3 && v.every(Number.isFinite)) o[k] = v; } return o; };
// Günün tapşırıqları: hər gün üç dənə, tarixə görə seçilir
export const TASKS = [['goals', 3, '{0} qol vur', 80], ['wins', 1, '{0} matç qazan', 80], ['saves', 3, '{0} qurtarış et', 90], ['assists', 2, '{0} ötürmə ver', 90], ['pads', 40, '{0} nitro yastığı yığ', 60], ['shots', 8, 'Qapıya {0} dəfə vur', 70], ['demos', 2, '{0} rəqib partlat', 90], ['flips', 15, '{0} salto et', 60], ['matches', 3, '{0} matç oyna', 80], ['km', 15, '{0} km sür', 70]];
function day(s) { const n = new Date(), id = n.getFullYear() * 1e4 + (n.getMonth() + 1) * 100 + n.getDate(); if (s?.id === id && Array.isArray(s.t) && s.t.length === 3 && s.t.every(x => Number.isInteger(x?.[0]) && TASKS[x[0]] && Number.isFinite(x[1]))) return { id, t: s.t.map(x => [x[0], x[1], x[2] ? 1 : 0]) }; let k = id * 7919 % 2147483647; const p = TASKS.map((_, i) => i), t = []; for (let i = 0; i < 3; i++) { k = k * 16807 % 2147483647; const j = p.splice(k % p.length, 1)[0]; t.push([j, -1, 0]); } return { id, t }; }
let oldName = ''; try { oldName = localStorage.getItem('mf-name') || ''; } catch { /* yaddaş bağlıdır */ }
export const me = { name: cleanName(d.name ?? oldName), look: cleanLook(d.look || { ...DEFAULT_LOOK, n: 1 + Math.random() * 98 | 0 }), cfg: cleanCfg(d.cfg || DEFAULT_CFG), set: pick(SETTINGS, d.set), tot: pick(TOT, d.tot), xp: +d.xp || 0, ach: Array.isArray(d.ach) ? d.ach.filter(x => typeof x === 'string') : [], tier: d.tv === 3 && typeof d.tier === 'string' ? d.tier : '', tv: 3, lay: layOf(d.lay), day: day(d.day), seen: d.seen ? 1 : 0 };
export function save() { try { localStorage.setItem('mf2', JSON.stringify(me)); } catch { /* yaddaş bağlıdır */ } }

export const level = xp => { const l = Math.floor(Math.sqrt(xp / 120)) + 1, a = 120 * (l - 1) ** 2, b = 120 * l ** 2; return { l, k: (xp - a) / (b - a), left: Math.ceil(b - xp) }; };
const T = me.tot; for (const x of me.day.t) if (x[1] < 0) x[1] = T[TASKS[x[0]][0]];
export const taskState = () => me.day.t.map(([i, from, done]) => { const [k, n, text, xp] = TASKS[i], v = Math.max(0, Math.min(n, Math.floor((T[k] - from) * 10) / 10)); return { n, text, xp, v: done ? n : v, done: !!done }; });
export function checkTasks() { const got = []; me.day.t.forEach((x, i) => { const s = taskState()[i]; if (!x[2] && s.v >= s.n) { x[2] = 1; me.xp += s.xp; T.tasks++; got.push(s); } }); return got; }
export const RANKS = ['Təzəgələn', 'Həvəskar', 'Sürücü', 'Yarışçı', 'Forvard', 'Peşəkar', 'Usta', 'Ulduz', 'Çempion', 'Əfsanə']; export const rank = l => RANKS[Math.min(RANKS.length - 1, Math.floor((l - 1) / 3))];
export const ACH = [
  ['goal1', 'İlk qol', 'Bir qol vur', () => T.goals >= 1], ['win1', 'İlk qələbə', 'Bir matç qazan', () => T.wins >= 1], ['hat', 'Het-trik', 'Bir matçda 3 qol vur', () => T.hat >= 1], ['save1', 'Divar', 'Qapını xilas et', () => T.saves >= 1],
  ['assist', 'Komanda oyunçusu', 'Qol ötürməsi ver', () => T.assists >= 1], ['demo', 'Partlayış', 'Rəqibi partlat', () => T.demos >= 1], ['g25', 'Bombardir', '25 qol vur', () => T.goals >= 25], ['g100', 'Yüzlük', '100 qol vur', () => T.goals >= 100],
  ['w10', 'Çempion', '10 matç qazan', () => T.wins >= 10], ['w50', 'Əfsanə', '50 matç qazan', () => T.wins >= 50], ['streak', 'Dayandırmaq olmur', 'Dalbadal 5 qələbə', () => T.best >= 5], ['speed', 'Raket', '200 km/saat sürət yığ', () => T.topSpeed >= 200],
  ['hit', 'Top mərmisi', 'Topa 45 m/s güclə vur', () => T.topHit >= 45], ['gspeed', 'Tor yırtıldı', '180 km/saat sürətli qol vur', () => T.topGoal >= 180], ['golden', 'Qızıl adam', 'Qızıl qolla qazan', () => T.golden >= 1], ['legend', 'Əfsanəni yendim', '"Əfsanə" botu məğlub et', () => T.legend >= 1],
  ['clean', 'Quru hesab', 'Qol buraxmadan qazan', () => T.clean >= 1], ['back', 'Qayıdış', '2 qol geridən qazan', () => T.comeback >= 1], ['online', 'Dostlar', 'Onlayn matç oyna', () => T.online >= 1], ['mvp', 'Matçın ulduzu', '5 dəfə MVP ol', () => T.mvp >= 5],
  ['saves', 'Qapıçı', '25 qurtarış et', () => T.saves >= 25], ['demos', 'Dağıdıcı', '20 rəqib partlat', () => T.demos >= 20], ['flips', 'Akrobat', '100 salto et', () => T.flips >= 100], ['pads', 'Nitro ovçusu', '500 nitro yastığı yığ', () => T.pads >= 500],
  ['hour', 'Bir saat', 'Meydanda 60 dəqiqə keçir', () => T.minutes >= 60], ['post', 'Tir!', 'Dirəyə 5 dəfə vur', () => T.post >= 5],
  ['cup', 'Kubok sahibi', 'Bot kubokunu qazan', () => T.cups >= 1], ['cup5', 'Kubok kolleksiyası', '5 kubok qazan', () => T.cups >= 5], ['five', 'Böyük meydan', '5 × 5 matç oyna', () => T.big >= 1], ['tour', 'Səyyah', 'Altı stadionun hamısında oyna', () => T.arenas === 63],
  ['task10', 'Tapşırıqçı', '10 tapşırıq bitir', () => T.tasks >= 10], ['km100', 'Uzaq yol', '100 km sür', () => T.km >= 100], ['g250', 'Qol maşını', '250 qol vur', () => T.goals >= 250], ['w100', 'Yüz qələbə', '100 matç qazan', () => T.wins >= 100],
  ['air', 'Pilot', 'Havada 5 dəqiqə keçir', () => T.airT >= 300], ['nos', 'Nitro həvəskarı', '10 dəqiqə nitro yandır', () => T.boostT >= 600], ['hat5', 'Het-trik ustası', '5 dəfə het-trik et', () => T.hat >= 5], ['assist25', 'Pasör', '25 ötürmə ver', () => T.assists >= 25],
  ['m100', 'Veteran', '100 matç oyna', () => T.matches >= 100], ['on10', 'Şəbəkə ulduzu', '10 onlayn matç oyna', () => T.online >= 10],
];
export function checkAch() { const n = ACH.filter(a => !me.ach.includes(a[0]) && a[3]()); for (const a of n) { me.ach.push(a[0]); me.xp += 100; } return n; }
