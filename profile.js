// Oyunçunun adı, maşını, ayarları, tərəqqisi. Yalnız bu brauzerdə saxlanır.
import { cleanLook, cleanCfg, cleanName, DEFAULT_LOOK, DEFAULT_CFG } from './data.js';

const TOT = { matches: 0, wins: 0, goals: 0, assists: 0, saves: 0, shots: 0, demos: 0, points: 0, online: 0, streak: 0, best: 0, topSpeed: 0, topHit: 0, topGoal: 0, minutes: 0, hat: 0, golden: 0, legend: 0, clean: 0, comeback: 0, mvp: 0, post: 0, flips: 0, pads: 0 };
export const SETTINGS = { gfx: 'auto', fpsCap: 0, showFps: 0, vol: .7, crowd: 1, fov: 0, shake: 1, view: 0, ballcam: 0, map: 1, tags: 1, vib: 1, tmode: 'stick', tsize: 1, topac: .62, sens: 1, lefty: 0, autogas: 0, bright: 1, speedfx: 1, wake: 1 };
const read = () => { try { return JSON.parse(localStorage.getItem('mf2') || '{}') || {}; } catch { return {}; } }, d = read();
const pick = (def, src) => { const o = { ...def }; for (const k in def) if (typeof src?.[k] === typeof def[k] && src[k] === src[k]) o[k] = src[k]; return o; };
let oldName = ''; try { oldName = localStorage.getItem('mf-name') || ''; } catch { /* yaddaş bağlıdır */ }
export const me = { name: cleanName(d.name ?? oldName), look: cleanLook(d.look || { ...DEFAULT_LOOK, n: 1 + Math.random() * 98 | 0 }), cfg: cleanCfg(d.cfg || DEFAULT_CFG), set: pick(SETTINGS, d.set), tot: pick(TOT, d.tot), xp: +d.xp || 0, ach: Array.isArray(d.ach) ? d.ach.filter(x => typeof x === 'string') : [], tier: typeof d.tier === 'string' ? d.tier : '', seen: d.seen ? 1 : 0 };
export function save() { try { localStorage.setItem('mf2', JSON.stringify(me)); } catch { /* yaddaş bağlıdır */ } }

export const level = xp => { const l = Math.floor(Math.sqrt(xp / 120)) + 1, a = 120 * (l - 1) ** 2, b = 120 * l ** 2; return { l, k: (xp - a) / (b - a), left: Math.ceil(b - xp) }; };
const T = me.tot;
export const ACH = [
  ['goal1', 'İlk qol', 'Bir qol vur', () => T.goals >= 1], ['win1', 'İlk qələbə', 'Bir matç qazan', () => T.wins >= 1], ['hat', 'Het-trik', 'Bir matçda 3 qol vur', () => T.hat >= 1], ['save1', 'Divar', 'Qapını xilas et', () => T.saves >= 1],
  ['assist', 'Komanda oyunçusu', 'Qol ötürməsi ver', () => T.assists >= 1], ['demo', 'Partlayış', 'Rəqibi partlat', () => T.demos >= 1], ['g25', 'Bombardir', '25 qol vur', () => T.goals >= 25], ['g100', 'Yüzlük', '100 qol vur', () => T.goals >= 100],
  ['w10', 'Çempion', '10 matç qazan', () => T.wins >= 10], ['w50', 'Əfsanə', '50 matç qazan', () => T.wins >= 50], ['streak', 'Dayandırmaq olmur', 'Dalbadal 5 qələbə', () => T.best >= 5], ['speed', 'Raket', '200 km/saat sürət yığ', () => T.topSpeed >= 200],
  ['hit', 'Top mərmisi', 'Topa 45 m/s güclə vur', () => T.topHit >= 45], ['gspeed', 'Tor yırtıldı', '180 km/saat sürətli qol vur', () => T.topGoal >= 180], ['golden', 'Qızıl adam', 'Qızıl qolla qazan', () => T.golden >= 1], ['legend', 'Əfsanəni yendim', '"Əfsanə" botu məğlub et', () => T.legend >= 1],
  ['clean', 'Quru hesab', 'Qol buraxmadan qazan', () => T.clean >= 1], ['back', 'Qayıdış', '2 qol geridən qazan', () => T.comeback >= 1], ['online', 'Dostlar', 'Onlayn matç oyna', () => T.online >= 1], ['mvp', 'Matçın ulduzu', '5 dəfə MVP ol', () => T.mvp >= 5],
  ['saves', 'Qapıçı', '25 qurtarış et', () => T.saves >= 25], ['demos', 'Dağıdıcı', '20 rəqib partlat', () => T.demos >= 20], ['flips', 'Akrobat', '100 salto et', () => T.flips >= 100], ['pads', 'Nitro ovçusu', '500 nitro yastığı yığ', () => T.pads >= 500],
  ['hour', 'Bir saat', 'Meydanda 60 dəqiqə keçir', () => T.minutes >= 60], ['post', 'Tir!', 'Dirəyə 5 dəfə vur', () => T.post >= 5],
];
export function checkAch() { const n = ACH.filter(a => !me.ach.includes(a[0]) && a[3]()); for (const a of n) { me.ach.push(a[0]); me.xp += 100; } return n; }
