// Mühərrik: quruluş, alışma sırası, dartı, güc, detonasiya və yüklənmə. Ekrandan və səsdən asılı deyil, testdə də işləyir.
export const LAYOUT = ['Sıralı', 'V-şəkilli', 'Oppozit', 'Rotorlu', 'W-şəkilli'];
export const FIRE = ['Bərabər', 'Cüt-cüt', 'Hamısı birdən', 'Qeyri-bərabər'];
export const BOTTOM = ['Zavod', 'Gücləndirilmiş', 'Döymə', 'Titan'], TRAIN = ['Zavod', 'Sport yaylar', 'Pnevmatik', 'Desmo'], COOL = ['Zavod', 'Gücləndirilmiş', 'Sport', 'Ekstrim'];
export const FUELD = ['Adi dizel', 'Yüksək setanlı', 'Biodizel', 'Yarış dizeli'], GBX = ['Mexaniki', 'Sekvental', 'Avtomat', 'İki muftalı', 'CVT'], ELIM = ['Mühərrik kimi', 'Yumşaq', 'Yanacaqla', 'Alışdırma ilə'], ALM = ['Təzyiqlə', 'Həmişə', 'Startda', 'Əyləclə'], MAN = ['Çuqun, zavod', 'Boru, qaynaqlı'], FILT = ['Zavod qutusu', 'Sport konusu'], MOTO = ['Avtomobil', 'Motosikl'];
export const FUEL = ['AI-95', 'AI-98', 'E85', 'Sport yanacağı'], INJ = ['Mexaniki nasos', 'Nasos-forsunka', 'Common Rail'];
export const BOOST = ['Atmosfer', 'Turbo', 'Kompressor', 'Tvin: turbo və kompressor'], TQ = ['Ucuz kopya', 'Zavod', 'Gücləndirilmiş', 'Sport'], BOV = ['Yoxdur', 'Pşşş', 'Titrəyiş', 'Hər ikisi'];
export const LIMIT = ['Yumşaq', 'Sərt', 'Sıçrayan'], CUT = ['Yanacaqla', 'Alışdırma ilə'], VVT = ['Yoxdur', 'Faza dəyişdirici', 'İki profil'], CAMD = ['Zəncir', 'Kəmər', 'Avto'];
export const PIPE = ['Ayrı borular', 'X-boru', 'H-boru'], HEAD = ['Bərabər uzunluqda', 'Fərqli uzunluqda'], MUF = ['Zavod', 'Düz axınlı', 'Kameralı', 'Qoşa barabanlı', 'Yarış', 'Səsboğucusuz'], EXTIP = ['Zavod', 'İri yumru', 'Qoşa', 'Çəp kəsik', 'Oval', 'Dördkünc', 'Yuxarı baxan', 'Üçlük'], TEETH = ['Çəpdişli', 'Düzdişli', 'Yumruqlu', 'Yarış dişliləri'], CLUTCH = ['Zavod', 'Sport', 'Yarış'];
export const PARTS3 = [['bl', 'Silindrlər bloku'], ['hd', 'Silindr başlığı'], ['vc', 'Klapan qapaqları'], ['im', 'Sorma kollektoru'], ['ex', 'Egzoz kollektoru'], ['tb', 'Turbo və kompressor'], ['pn', 'Yağ qabı'], ['gb', 'Sürətlər qutusu'], ['pi', 'Porşenlər'], ['pu', 'Kəmər və qasnaqlar'], ['mf', 'Səsboğucu'], ['np', 'Egzoz ucluğu'], ['fw', 'Nazim çarx'], ['cr', 'Dirsəkli val'], ['ro', 'Şatunlar'], ['ca', 'Paylayıcı vallar'], ['cl', 'Mufta'], ['tc', 'Ön qapaq']];
// Rənglər: birinci dördü materialdır (karbon yüngüldür)
export const HUES = [['Alüminium', 0xb9bfc7], ['Çuqun', 0x4a4d52], ['Karbon', 0x15181c], ['Xrom', 0xf2f5f8], ['Qırmızı', 0xc4121c], ['Narıncı', 0xff6a14], ['Sarı', 0xf7c414], ['Yaşıl', 0x1f9d4d], ['Turş yaşıl', 0x9be52a], ['Firuzə', 0x14b8ae], ['Mavi', 0x1668e3], ['Tünd göy', 0x14235f], ['Bənövşəyi', 0x7a35c9], ['Çəhrayı', 0xf0459a], ['Qızıl', 0xd4a017], ['Bürünc', 0x8a5a2b], ['Titan', 0x8d93a6], ['Yanmış titan', 0x5a5fb8], ['Ağ', 0xf4f5f6], ['Qara', 0x101216]];
const COLS = { bl: 1, hd: 0, vc: 4, im: 0, ex: 16, tb: 0, pn: 19, gb: 0, pi: 3, pu: 19, mf: 16, np: 3, fw: 1, cr: 1, ro: 0, ca: 0, cl: 1, tc: 0 }, CMASS = { bl: 14, hd: 5, vc: 2, im: 4, ex: 3, tb: 3, pn: 3, gb: 9, pi: 1.5, pu: 1, mf: 5, np: .6, fw: 5, cr: 6, ro: 2.5, ca: 2, cl: 2.5, tc: 1.5 };

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, k) => a + (b - a) * k;
// Rəqəmli ayarların həddi: [ən az, ən çox, addım]
export const LIM = { cyl: [1, 16, 1], ang: [15, 180, 5], odd: [30, 420, 5], valves: [2, 5, 1], vrpm: [1500, 12000, 100], cc: [30, 2000, 1], bs: [.6, 1.7, .01], rod: [1.3, 2.4, .01], cr: [6, 24, .1], rev: [2500, 20000, 100], idle: [400, 3000, 50], lcr: [1500, 12000, 100], fly: [.2, 3, .05], mix: [.65, 1.8, .01], pair: [0, 100, 5], bp: [50, 150, 1], er: [60, 110, 1], lt: [-.2, .2, .01], gk: [60, 150, 1], ve: [40, 200, 1], tn: [1, 8, 1], ts: [.4, 2.5, .05], bar: [0, 5, .05], al: [0, 100, 5], wh: [0, 200, 5], bv: [0, 200, 5], nos: [0, 200, 5], inj: [50, 300, 5], ign: [-20, 20, .5], pop: [0, 5, .1], el: [40, 200, 5], eo: [0, 100, 5], ml: [20, 160, 5], md: [6, 40, 1], ins: [0, 200, 5], gr: [0, 200, 5], ps: [0, 200, 5], fd: [2, 6, .05], cm: [70, 140, 1], tp: [1.4, 3.4, .1], ms: [60, 150, 1] };
const PICK = { lay: 5, st: 2, die: 2, inj3: 3, camd: 3, moto: 2, elim: 4, alm: 4, man: 2, filt: 2, dpf: 2, gbx: 5, vvt: 3, fire: 4, bot: 4, train: 4, cool: 4, fuel: 4, boost: 4, tq: 4, bov: 4, lim: 3, cut: 2, lc: 2, ecu: 2, pops: 3, hdr: 2, pipe: 3, muf: 6, tip: 8, teeth: 4, clu: 3 };
export const DEF = { name: '', lay: 0, cyl: 4, ang: 90, st: 0, die: 0, inj3: 2, valves: 4, camd: 0, vvt: 1, vrpm: 5200, fire: 0, odd: 90, ord: null, cc: 500, bs: 1, rod: 1.65, cr: 10.5, rev: 7000, idle: 850, lim: 2, cut: 0, lc: 1, lcr: 4000, fly: 1, mix: .88, ve: 95, bot: 0, train: 0, cool: 0, fuel: 0, boost: 0, tn: 1, ts: 1, tq: 1, bar: 0, al: 0, bov: 1, wh: 100, bv: 100, nos: 100, ecu: 0, inj: 100, ign: 0, pops: 0, pop: 1, el: 100, eo: 40, ml: 70, md: 18, ins: 100, gr: 100, ps: 100, hdr: 0, pipe: 0, muf: 0, tip: 0, g: [3.6, 2.2, 1.55, 1.2, .97, .82], fd: 3.7, teeth: 0, clu: 0, cm: 100, tp: 2.2, ms: 100, moto: 0, pair: 0, bp: 100, er: 100, elim: 0, lt: 0, gk: 100, alm: 0, man: 1, filt: 0, dpf: 0, gbx: 0, col: null, mp: null };
// Avto intiqal: dizel və kiçik mühərrikdə kəmər, qalanlarında zəncir
export const beltOf = s => s.camd === 1 || (s.camd === 2 && (!!s.die || s.cyl < 5)), revLim = s => s.rev * (s.ecu ? s.er / 100 : 1), gearOf = (s, i) => s.g[i] * s.gk / 100;

// ---------- Zavod sıraları ----------
const ORD = { 1: [1], 2: [1, 2], 3: [1, 3, 2], 4: [1, 3, 4, 2], 5: [1, 2, 4, 5, 3], 6: [1, 5, 3, 6, 2, 4], 8: [1, 6, 2, 5, 8, 3, 7, 4] };
const VORD = { 2: [1, 2], 4: [1, 4, 3, 2], 6: [1, 2, 3, 4, 5, 6], 8: [1, 8, 4, 3, 6, 5, 7, 2], 10: [1, 10, 9, 4, 3, 6, 5, 8, 7, 2], 12: [1, 12, 5, 8, 3, 10, 11, 2, 7, 6, 9, 4] };
export function factoryOrder(s) {
  const n = s.cyl, T = s.lay === 0 || s.lay === 3 ? ORD : VORD; if (s.lay === 3) return Array.from({ length: n }, (_, i) => i + 1); if (T[n]) return [...T[n]];
  const a = [], b = []; for (let i = 1; i <= n; i++) (i & 1 ? a : b).push(i); const h = a.length, mix = L => { const o = [], m = Math.ceil(L.length / 2); for (let i = 0; i < m; i++) { o.push(L[i]); if (L[L.length - 1 - i] !== L[i]) o.push(L[L.length - 1 - i]); } return o; }, A = mix(a), B = mix(b).reverse(), o = []; for (let i = 0; i < h; i++) { o.push(A[i]); if (B[i] !== undefined) o.push(B[i]); } return o;
}
export const cycleOf = s => (s.st || s.lay === 3 ? 360 : 720);
// Silindrin sırası (0 sol, 1 sağ). V və oppozitdə tək nömrələr solda, W-də dörd sıra
export const bankOf = (s, k) => (s.lay === 1 || s.lay === 2 ? (k - 1) % 2 : s.lay === 4 ? (k - 1) % 4 >> 1 : 0);
// Partlayışlar: [bucaq, silindr]. Dövr daxilində artan sıra ilə
export function flashes(s) {
  const n = s.cyl, C = cycleOf(s), O = s.ord && s.ord.length === n ? s.ord : factoryOrder(s), f = s.fire; return O.map((k, i) => {
    let a = i * C / n; if (f === 1 && n > 1) a = (i >> 1) * C / Math.ceil(n / 2) + (i & 1) * 3; else if (f === 2) a = i * Math.min(12, 68 / n); else if (!f && s.pair && i & 1) a -= s.pair / 100 * (C / n - 3); else if (f === 3 && n > 1) a = i & 1 ? (i - 1) * C / n + Math.min(s.odd, 2 * C / n - 12) : a; return [a, k];
  }).sort((x, y) => x[0] - y[0]);
}
// Porşenin yuxarı nöqtəsi (dirsəkli valın bucağı) hər silindr üçün partlayışdan çıxır
export function throws(s) { const o = []; for (const [a, k] of flashes(s)) o[k - 1] = a; return o; }

export const litres = s => s.cc * s.cyl * (s.lay === 3 ? 1 : 1) / 1000, strokeOf = s => 10 * Math.cbrt(4 * s.cc / Math.PI / (s.bs * s.bs)), boreOf = s => strokeOf(s) * s.bs, rodOf = s => strokeOf(s) * s.rod;
export const COLN = 16, ROWN = 8, PEDN = 8, colRpm = (s, i) => s.rev * (i + 1) / COLN, rowLoad = j => Math.round(j * 100 / (ROWN - 1)); // ECU cədvəllərinin oxları
const at = (M, x) => { const p = clamp(x, 0, M.length - 1), i = Math.floor(p), k = p - i; return i + 1 < M.length ? lerp(M[i], M[i + 1], k) : M[i]; };
const grid = (M, s, rpm, load) => { const x = clamp(rpm / s.rev * COLN - 1, 0, COLN - 1), y = clamp(load * (ROWN - 1), 0, ROWN - 1), j = Math.floor(y), r = i => at(M.slice(i * COLN, (i + 1) * COLN), x); return j + 1 < ROWN ? lerp(r(j), r(j + 1), y - j) : r(j); };
const own = (s, k) => (s.ecu && s.mp?.[k]) || null;

// ---------- Doldurma ----------
const area = s => s.tn * s.ts * s.ts / Math.max(.25, litres(s) / 2 * (s.st || s.lay === 3 ? 1.7 : 1) * s.rev / 7000);
export const spoolAt = s => clamp(.2 + .17 * area(s), .16, .82); // turbin tam dövrə çatan nisbi dövr
export function canBoost(s, rpm) { // qurğunun verə bildiyi ən böyük təzyiq
  if (!s.boost) return 0; const x = rpm / s.rev, w = spoolAt(s), eff = [.82, 1, 1.03, 1.06][s.tq], tur = s.bar * Math.min(1, eff) / (1 + Math.exp(-(x - w) / (.045 + .03 * s.ts))) * Math.min(1, .55 + area(s) * 1.1 / Math.max(.3, x)), com = s.bar * (.3 + .7 * Math.min(1, x * 1.15));
  return s.boost === 1 ? tur : s.boost === 2 ? com : Math.max(com * .72, tur);
}
export function boostAt(s, rpm, gear = -1) { let b = canBoost(s, rpm); const M = own(s, 'bo'); if (M) b = Math.min(b, at(M, rpm / s.rev * COLN - 1)); const G = own(s, 'bg'); if (G && gear >= 0) b *= (G[gear] ?? 100) / 100; return s.ecu ? b * s.bp / 100 : b; }
// ---------- Fazalar ----------
export const stockCam = (s, x, e) => (s.vvt ? (e ? Math.round(lerp(8, 24, 1 - Math.abs(x - .5) * 2)) : Math.round(lerp(42, 8, x))) : e ? 14 : 20);
export const camAt = (s, x, e) => { const M = s.vvt ? own(s, e ? 'ce' : 'ci') : null; return M ? at(M, x * COLN - 1) : stockCam(s, x, e); };
export const overlap = s => camAt(s, .1, 0) + camAt(s, .1, 1);
export const lope = s => clamp((overlap(s) - 58) / 30, 0, 1) || (s.vvt ? 0 : clamp((s.ve - 118) / 60, 0, 1)); // boş dövrdə mühərrik "çapır"

const OCT = [0, 3, 10, 15];
// Dizeldə bu, püskürtmənin başlanğıc bucağıdır: yük artanda bir az tez, dövr artanda daha tez
export function mbt(s, rpm, load, b) { if (s.die) return clamp(3 + rpm / 1000 * 3.3 + load * 2, 2, 30); return clamp(9 + rpm / 1000 * 2.4 * (7000 / Math.max(6000, s.rev)) + (1 - load) * 17 - b * 4 - (s.cr - 10) * .7, 2, 48); }
export function knockLimit(s, rpm, load, b, lam) { if (s.die) return mbt(s, rpm, load, b) + Math.max(1.5, 9 - b * load * 1.3 - (s.cr - 16) * .5); /* dizeldə həddi silindrin təzyiqi qoyur */ return 25 + OCT[s.fuel] + rpm / s.rev * 12 + (1 - load) * 26 - (s.cr - 10) * 3.1 - b * load * 8.5 + (.88 - lam) * 30 - (s.ve - 95) * .07; }
export const stockLam = (s, load) => (s.die ? lerp(3.2, Math.max(1, s.mix), load) : load > .7 ? (s.boost ? .82 : .88) : load > .35 ? .95 : 1);
export function lamAt(s, rpm, load) { const M = own(s, 'la'), base = M ? grid(M, s, rpm, load) : stockLam(s, load) + (s.die ? 0 : (s.mix - .88) * (load > .3 ? 1 : .4)) + (s.ecu ? s.lt : 0); const need = (1 + boostAt(s, rpm) * .9) * s.ve / 95, inj = s.inj / 100 * (s.boost ? 1 + s.bar * .95 : 1.15); return base * Math.max(1, load * need / inj); } // zəif forsunka çatmayanda qarışıq kasıblaşır
export function stockIgn(s, rpm, load) { const b = canBoost(s, rpm) * load, l = stockLam(s, load); return Math.round(Math.min(mbt(s, rpm, load, b), knockLimit(s, rpm, load, b, l) - (s.die ? 1 : 3)) * 2) / 2; }
export function ignAt(s, rpm, load) { const M = own(s, 'ig'); return (M ? grid(M, s, rpm, load) : stockIgn(s, rpm, load)) + (s.ecu ? s.ign : 0); }
// Xananın rəngi: 0 gec, 1 norma, 2 detonasiyaya yaxın, 3 detonasiya
export function ignState(s, rpm, load, v) { const b = boostAt(s, rpm) * load, k = knockLimit(s, rpm, load, b, lamAt(s, rpm, load)) - v; return k < 0 ? 3 : k < (s.die ? 1 : 2.5) ? 2 : v < mbt(s, rpm, load, b) - (s.die ? 5 : 11) && k > 9 ? 0 : 1; }
export const pedal = (s, p) => { const M = own(s, 'pd'); return M ? clamp(at(M, p * (PEDN - 1)) / 100, 0, 1) : p; };

// ---------- Dartı ----------
export function torqueAt(s, rpm, load = 1, gear = -1) {
  const x = rpm / s.rev, V = litres(s), b = boostAt(s, rpm, gear) * load, lam = lamAt(s, rpm, load), two = s.st || s.lay === 3, vk = s.lay === 3 || s.st ? 0 : s.valves;
  let xp = .6 + (vk ? (vk - 4) * .035 : .12) + (s.bs - 1) * .16 + (100 - s.el) * .0011, wid = two ? (s.lay === 3 ? 1 : 2.1) : 1.15;
  if (s.vvt === 1 && vk) wid = .72; if (s.vvt === 2 && vk) { const hi = rpm >= s.vrpm; xp = hi ? .84 : .46; wid = hi ? 1 : 1.05; } if (s.die) { xp = .46; wid = .95; } else if (s.moto) xp += .05;
  let ve = s.ve / 100 * Math.max(.3, 1 - wid * (x - xp) ** 2) * (vk ? [.92, .96, 1, 1.015][vk - 2] : 1) * (1 + (s.eo - 40) * .0007 * x) * (s.hdr ? .975 : 1) * (1 + [0, .018, .012][s.pipe]) * (1 + [0, .012, .004, -.004, .018, .022][s.muf] * x) * (s.man ? 1 : .985) * (s.filt ? 1 + .012 * x : 1) * (s.dpf && s.die ? .98 : 1);
  if (vk && s.vvt) { const di = (camAt(s, x, 0) - lerp(42, 8, x)) / 60, de = (camAt(s, x, 1) - lerp(8, 24, 1 - Math.abs(x - .5) * 2)) / 60; ve *= 1 - .5 * di * di - .4 * de * de; }
  const air = ve * (1 + b * (s.boost === 2 ? .84 : s.boost === 3 ? .87 : .9)) * (s.die ? 1 : .08 + .92 * load), eff = (1 - Math.min(s.cr, 22) ** -.35) / (1 - 10 ** -.35);
  let k; if (s.die) k = 104 * Math.min(1, 1.5 / lam) * (.25 + .75 * load) * [.88, .97, 1.05][s.inj3] * [1, 1.02, .95, 1.06][s.fuel] * (1 - [.2, .1, .02][s.inj3] * clamp((rpm - 2800) / 2200, 0, 1.3)) * (lam < 1.15 ? 1 - (1.15 - lam) * .9 : 1) * Math.max(.4, 1 - ((ignAt(s, rpm, load) - mbt(s, rpm, load, b)) / 24) ** 2 * 1.2); else { const l = lam - .87; k = 113 * (1 - (l < 0 ? 1.7 : 1.25) * l * l) * [1, 1.005, 1.05, 1.08][s.fuel]; const v = ignAt(s, rpm, load), m = mbt(s, rpm, load, b), kn = v - knockLimit(s, rpm, load, b, lam); k *= Math.max(.3, 1 - ((v - m) / 46) ** 2 * 1.35) * (kn > 0 ? Math.max(.6, 1 - kn * .02) : 1); if (lam > 1.25) k *= .7; }
  const ps = 2 * strokeOf(s) / 1000 * rpm / 60, fr = s.lay === 3 ? 9 + 7 * x * x : 9 + .03 * ps * ps + (s.st ? 0 : 2) + (s.boost === 2 ? 3 + b * 7 : 0);
  return V * ((s.lay === 3 ? 2 : s.st ? 1.45 : 1) * k * air * eff - fr);
}
export const hpOf = (T, rpm) => T * rpm / 7023.5;
export function egt(s, rpm, load) { const lam = lamAt(s, rpm, load), b = boostAt(s, rpm) * load; if (s.die) return Math.round(150 + load * 430 / Math.max(.8, lam / 1.4) + rpm / s.rev * 80 + Math.max(0, mbt(s, rpm, load, b) - ignAt(s, rpm, load)) * 7); return Math.round(330 + load * 330 + rpm / s.rev * 190 + b * 25 + Math.max(0, mbt(s, rpm, load, b) - ignAt(s, rpm, load)) * 6 - Math.abs(lam - 1.02) * 520 + 60 + s.al); }
// Stend: hər 1/40 dövrdə dartı və güc
export function dyno(s) { const o = { r: [], t: [], h: [], b: [], T: 0, Tr: 0, H: 0, Hr: 0, knock: 0, pk: 0 }, top = revLim(s); for (let i = 5; i <= 40; i++) { const r = s.rev * i / 40, t = r > top + 1 ? 0 : Math.max(0, torqueAt(s, r)), h = hpOf(t, r), b = boostAt(s, r), lam = lamAt(s, r, 1); o.r.push(r); o.t.push(t); o.h.push(h); o.b.push(b); if (t > o.T) { o.T = t; o.Tr = r; } if (h > o.H) { o.H = h; o.Hr = r; } const q = ignAt(s, r, 1) - knockLimit(s, r, 1, b, lam); if (s.die) o.pk = Math.max(o.pk, q); else o.knock = Math.max(o.knock, q); } return o; }

// ---------- Kütlə və möhkəmlik ----------
export const colOf = (s, k) => s.col?.[k] ?? (k === 'mf' ? (s.col?.ex === 2 ? 16 : s.col?.ex ?? COLS.ex) : COLS[k]);
export const flyOf = s => s.fly * (colOf(s, 'fw') === 2 ? .72 : 1) * (colOf(s, 'cr') === 2 ? .9 : 1) * (colOf(s, 'cl') === 2 ? .94 : 1); // karbon çarx və val: mühərrik dövrü tez yığır
// Mühərrikə yaraşan səsboğucu və ucluq
export const fitExh = s => (s.die ? [3, 6] : s.st || s.rev >= 9500 ? [4, 3] : s.lay === 1 && s.valves === 2 ? [2, 1] : s.cyl >= 10 ? [3, 7] : s.boost ? [1, 3] : s.cyl >= 6 ? [3, 2] : [1, 4]);
export function massOf(s) { const V = litres(s); let m = 34 + V * 17 + s.cyl * (s.lay === 3 ? 15 : 7) + (s.boost === 1 || s.boost === 3 ? s.tn * (4 + s.ts * 5) : 0) + (s.boost > 1 ? 16 : 0) + (s.fly - 1) * 7 + (s.st ? 0 : [0, -2, 1, 3, -4, -7][s.muf]) + [0, 3, 2, -6][s.bot] + s.cool * 5; if (s.die) m = m * 1.3 + (s.dpf ? 9 : 0); if (!s.man) m += 2 + V * 1.3; if (s.moto) m *= .74; if (s.st) m *= .62; for (const k in CMASS) if (colOf(s, k) === 2) m -= Math.min(m * .06, CMASS[k] * (.35 + V * .16)); return Math.round(Math.max(9, m * s.ms / 100)); }
export function stress(s, d = dyno(s)) { // [açar, ad, faiz]
  const V = litres(s), b = s.boost ? Math.max(...d.b) : 0, pi = (s.cr / (s.die ? 17 : 10)) ** 1.1 * (1 + b * .85) * (s.ve / 95) / (s.die ? 1.45 : 1), rv = s.rev * Math.max(1, s.ecu ? s.er / 100 : 1), bar = s.bar * (s.ecu ? s.bp / 100 : 1), ps = 2 * strokeOf(s) / 1000 * rv / 60, kn = Math.max(0, d.knock, d.pk || 0), B = s.bot, lean = s.die ? 0 : Math.max(0, lamAt(s, s.rev * .9, 1) - .98) * 160, o = [];
  o.push(['gas', s.lay === 3 ? 'Korpus sıxlığı' : 'Başlıq araqatı', 58 * pi ** .92 / (1 + .5 * B) + kn * 3]); o.push(['cool', 'Soyutma', 74 * d.H / (230 * (.42 + V / 3.6) * [1, 1.55, 2.4, 3.8][s.cool]) + lean * .3]);
  if (s.lay !== 3) o.push(['rod', 'Şatunlar', (62 * (ps / 23) ** 2 * (1 + (1.7 - s.rod) * .3) + 9 * pi) / (1 + .42 * B)]);
  if (s.boost === 1 || s.boost === 3) o.push(['tur', 'Turbo', 74 * bar / [.9, 1.6, 2.9, 4.6][s.tq] * (1 + s.al * .0022) * (s.ts < .7 ? 1.12 : 1)]); if (s.boost > 1) o.push(['com', 'Kompressor', 70 * bar / [.8, 1.3, 2.4, 4.3][s.tq]]);
  o.push(['pis', s.lay === 3 ? 'Apeks lövhələri' : 'Porşenlər', (s.lay === 3 ? 60 * (s.rev / 9000) ** 1.6 + 7 * pi : 30 * (ps / 23) ** 2 + 32 * pi ** .9) / (1 + .45 * B) + kn * 5 + lean]);
  if (s.lay !== 3 && !s.st) o.push(['val', 'Klapanlar', 70 * (rv / (7300 * [1, 1.3, 2.6, 1.9][s.train] * [.86, .94, 1, 1.05][s.valves - 2])) ** 2 + (beltOf(s) ? 3 : 0) + lean * .5]);
  o.push(['crk', 'Dirsəkli val', (44 * (d.T / V / (s.st || s.lay === 3 ? 150 : 98)) ** .85 + 20 * (s.rev / 8500) ** 1.5 + (s.lay === 0 && s.cyl > 6 ? 5 * (s.cyl - 6) : 0) + (s.fire === 2 ? 14 : 0)) / (1 + .4 * B)]); return o.map(x => [x[0], x[1], Math.max(3, Math.round(x[2]))]);
}
export const worst = S => S.reduce((a, x) => (x[2] > a[2] ? x : a));
export const lifeKm = S => { const m = worst(S)[2]; return m >= 120 ? 0 : Math.round(420 * Math.max(0, 1 - m / 122) ** 1.5) * 1000; };
export const BLOW = 120; // bundan yuxarı yüklənmədə tam qazda mühərrik partlayır

// ---------- Hazır mühərriklər ----------
const R6 = [3.6, 2.2, 1.55, 1.2, .97, .82];
const P = (id, name, o) => ({ ...DEF, id, name, ...o });
export const ENGINES = [
  P('v8m', 'V8 masl-kar', { lay: 1, cyl: 8, ang: 90, cc: 712, bs: 1.15, cr: 9.6, valves: 2, vvt: 0, rev: 6200, idle: 720, ve: 92, hdr: 1, el: 125, eo: 65, md: 14, gr: 150, fly: 1.5, muf: 2, tip: 1, g: [2.95, 1.9, 1.35, 1, .82], fd: 3.6, pops: 1, col: { vc: 5, bl: 5, im: 3 } }),
  P('l5t', '5 silindrli turbo', { cyl: 5, cc: 496, cr: 9, rev: 7200, boost: 1, bar: 1.3, ts: 1.15, bot: 1, cool: 1, hdr: 1, gr: 120, eo: 55, bov: 3, muf: 1, tip: 3, col: { vc: 4, im: 3 } }),
  P('l4a', 'Atmosfer dördlük', { cc: 499, cr: 11, vvt: 2, vrpm: 5600, rev: 8200, train: 1, ve: 104, bs: 1.02, el: 90, eo: 50, col: { vc: 4 } }),
  P('l4t', 'Turbo dördlük', { cc: 499, cr: 9.4, rev: 7000, boost: 1, bar: 1.2, bot: 1, cool: 1, bov: 3, pops: 1, col: { vc: 19, im: 0 } }),
  P('v660', 'V6, 60 dərəcə', { lay: 1, cyl: 6, ang: 60, cc: 583, cr: 10.8, rev: 7200, train: 1, pipe: 2, eo: 45, col: { vc: 0, im: 19 } }),
  P('v690', 'Qeyri-bərabər V6, 90 dərəcə', { lay: 1, cyl: 6, ang: 90, fire: 3, odd: 90, cc: 633, cr: 9.2, valves: 2, vvt: 0, rev: 5800, idle: 700, hdr: 1, eo: 60, gr: 140, fly: 1.3, col: { vc: 10 } }),
  P('v8k', 'Kompressorlu V8', { lay: 1, cyl: 8, ang: 90, cc: 775, bs: 1.12, cr: 9, valves: 2, vvt: 0, rev: 6600, train: 1, boost: 2, bar: .8, bot: 1, cool: 1, hdr: 1, pipe: 1, eo: 80, md: 12, gr: 170, wh: 140, pops: 1, muf: 2, tip: 2, g: [2.95, 1.9, 1.35, 1, .82], fd: 3.6, col: { vc: 19, tb: 3, bl: 4 } }),
  P('v10', 'Yarış V10', { lay: 1, cyl: 10, ang: 72, cc: 500, bs: 1.45, cr: 13, rev: 12000, train: 2, bot: 2, cool: 2, fuel: 1, ve: 118, idle: 1600, fly: .4, eo: 100, md: 10, ml: 25, el: 70, hdr: 0, vvt: 0, pops: 2, muf: 4, g: [3.1, 2.35, 1.85, 1.5, 1.25, 1.05, .9], teeth: 3, col: { vc: 2, im: 2, ex: 17 } }),
  P('v2', 'V-tvin, 45 dərəcə', { lay: 1, cyl: 2, ang: 45, fire: 3, odd: 315, cc: 900, bs: .88, cr: 9.5, valves: 2, vvt: 0, rev: 5400, idle: 780, fly: 1.8, hdr: 1, eo: 85, md: 8, ml: 45, gr: 170, tip: 3, col: { vc: 3, bl: 19, im: 3 } }),
  P('p270', 'İkisilindrli, 270 dərəcə', { cyl: 2, fire: 3, odd: 270, cc: 449, bs: 1.12, cr: 11.5, rev: 8500, train: 1, vvt: 0, idle: 1150, fly: .7, eo: 65, md: 9, ml: 45, col: { vc: 10 } }),
  P('f6', 'Oppozit altılıq', { lay: 2, cyl: 6, ang: 180, cc: 633, bs: 1.25, cr: 12, rev: 8600, train: 1, bot: 1, cool: 1, ve: 108, fuel: 1, eo: 70, el: 85, pops: 1, muf: 3, tip: 2, g: [3.75, 2.38, 1.72, 1.34, 1.08, .88], teeth: 1, col: { vc: 19, im: 0 } }),
  P('f4', 'Oppozit dördlük', { lay: 2, cyl: 4, ang: 180, cc: 614, bs: 1.25, cr: 8.6, rev: 7000, boost: 1, bar: 1.1, bot: 1, cool: 1, hdr: 1, gr: 150, eo: 65, bov: 2, col: { vc: 10, im: 4 } }),
  P('t1', 'İkitaktlı, 1 silindr', { cyl: 1, st: 1, vvt: 0, cc: 125, bs: 1, cr: 13, rev: 12500, bot: 1, idle: 1500, fly: .3, ve: 105, eo: 90, md: 6, ml: 25, el: 55, cool: 1, col: { hd: 0, bl: 0, vc: 4 } }),
  P('t2', 'İkitaktlı, 2 silindr', { cyl: 2, st: 1, vvt: 0, cc: 249, bs: 1.03, cr: 11.5, rev: 11000, bot: 1, idle: 1350, fly: .4, ve: 108, eo: 85, md: 7, ml: 25, el: 60, cool: 2, col: { hd: 0, bl: 0, vc: 7 } }),
  P('d6', 'Dizel altılıq', { cyl: 6, die: 1, cc: 498, bs: .93, cr: 16.5, rev: 5000, idle: 700, vvt: 0, boost: 1, bar: 1.7, ts: 1, tq: 2, cool: 1, bot: 1, fly: 1.6, eo: 30, el: 130, mix: 1.35, bov: 0, muf: 3, camd: 2, man: 0, dpf: 1, lim: 0, g: [4.1, 2.4, 1.6, 1.15, .86, .7], fd: 3.2, col: { vc: 19, bl: 1 } }),
  P('w2', 'İki rotorlu Vankel', { lay: 3, cyl: 2, cc: 654, cr: 9.7, rev: 9000, idle: 950, fly: .5, bot: 1, cool: 2, eo: 85, md: 9, ml: 35, vvt: 0, boost: 1, bar: .8, ts: 1.05, ve: 88, bov: 3, pops: 2, col: { bl: 0, im: 3 } }),
  P('bb4', 'Big Bang dördlük', { cyl: 4, fire: 2, cc: 250, bs: 1.4, cr: 12.8, rev: 13500, train: 2, bot: 2, cool: 2, ve: 114, idle: 1500, muf: 4, tip: 3, fly: .45, fuel: 1, eo: 95, md: 8, ml: 25, el: 65, vvt: 0, col: { vc: 2, ex: 17 } }),
  P('v12', 'Atmosfer V12', { lay: 1, cyl: 12, ang: 60, cc: 500, bs: 1.18, cr: 12, rev: 8900, train: 1, bot: 1, cool: 2, fuel: 1, ve: 106, eo: 75, el: 80, pipe: 1, pops: 1, muf: 3, tip: 7, g: [3.2, 2.2, 1.65, 1.3, 1.05, .88, .75], col: { vc: 4, im: 2 } }),
  P('w16', 'W16, dörd turbin', { lay: 4, cyl: 16, ang: 90, cc: 500, bs: 1, cr: 9, rev: 6900, boost: 1, tn: 4, ts: 1.2, bar: 1.3, tq: 2, bot: 2, cool: 3, fuel: 1, eo: 55, pipe: 1, wh: 130, g: [3.2, 2.2, 1.65, 1.3, 1.05, .88, .75], fd: 3.4, col: { vc: 3, im: 2 } }),
  P('l3t', 'Turbo üçlük', { cyl: 3, cc: 400, bs: .92, cr: 10, rev: 6800, boost: 1, ts: .75, bar: 1.1, bot: 1, cool: 1, eo: 40, gr: 110, col: { vc: 8 } }),
];
const E = id => ENGINES.findIndex(e => e.id === id);
// Hər maşının zavod mühərriki (sıra MODELS ilə eynidir). -1: elektrik
const FIT = ['v10', 'w16', 'v660', 'v8m', 'd6', 'l4t', 'v8m', 'v690', 'f4', 'v10', 'l4a', 'v8k', 'v10', 'l4a', 'v660', '', 'p270', 'v12', 'd6', 'v10', 'w2', 'f6', 'v12', 'l4a', 'v8m', 'd6', 'd6', 'f4', 'f4', 'v8k', 'l5t', 'v8k', 'l3t', 'l5t', '', '', 'l4t', 'v690', 'd6', 'f6', 'w16', ''].map(E);
export const stockOf = m => (FIT[m] >= 0 ? ENGINES[FIT[m]] : null);

// Gələn mühərriki yoxlayır: hədlər, siyahılar, cədvəllər. Səhv məlumat zavod qiymətinə düşür
const num = (v, L, d) => (Number.isFinite(+v) && v !== null && v !== '' ? clamp(Math.round(+v / L[2]) * L[2], L[0], L[1]) : d);
// Köhnə saxlanmış cədvəllər (6 × 10) yeni ölçüyə (8 × 16) köçürülür
const OLDLEN = { ig: 60, la: 60, bo: 10, ci: 10, ce: 10, pd: 11 }, regrid = (M, k) => { if (k === 'pd') return Array.from({ length: PEDN }, (_, i) => at(M, i * 10 / (PEDN - 1))); const row = R => Array.from({ length: COLN }, (_, i) => at(R, (i + 1) / COLN * 10 - 1)); if (M.length === 10) return row(M); const Q = Array.from({ length: 6 }, (_, j) => row(M.slice(j * 10, j * 10 + 10))); return Array.from({ length: ROWN }, (_, j) => Array.from({ length: COLN }, (_, i) => at(Q.map(r => r[i]), j * 5 / (ROWN - 1)))).flat(); };
export const MAPLEN = { ig: COLN * ROWN, la: COLN * ROWN, bo: COLN, bg: 9, ci: COLN, ce: COLN, pd: PEDN }, MAPLIM = { ig: [-10, 60], la: [.6, 4], bo: [0, 5], bg: [0, 150], ci: [0, 60], ce: [0, 60], pd: [0, 100] };
export function cleanEng(x) {
  if (!x || typeof x !== 'object') return null; const s = {}; s.name = String(x.name ?? '').replace(/[<>&"]/g, '').slice(0, 28); if (typeof x.id === 'string' && E(x.id) >= 0) s.id = x.id;
  for (const k in LIM) s[k] = +num(x[k], LIM[k], DEF[k]).toFixed(3); for (const k in PICK) { const v = x[k] | 0; s[k] = v >= 0 && v < PICK[k] ? v : DEF[k]; }
  if (s.lay === 3) { s.cyl = Math.min(4, s.cyl); s.st = s.die = 0; } if (s.lay === 4) s.cyl = Math.max(4, s.cyl - s.cyl % 4); else if (s.lay === 1 || s.lay === 2) s.cyl = Math.max(2, s.cyl - s.cyl % 2); if (s.lay === 0) s.cyl = Math.min(12, s.cyl);
  if (s.die) { s.cr = Math.max(13, s.cr); s.mix = Math.max(1, s.mix); s.vvt = Math.min(1, s.vvt); s.rev = Math.min(6000, s.rev); s.bov = s.bov > 1 ? 2 : 0; s.pops = 0; if (s.elim === 3) s.elim = 0; } else { s.cr = Math.min(18, s.cr); s.mix = Math.min(1.3, s.mix); s.dpf = 0; } if (s.st) s.vvt = 0;
  s.idle = Math.min(s.idle, s.rev * .4); s.ord = Array.isArray(x.ord) && x.ord.length === s.cyl && new Set(x.ord).size === s.cyl && x.ord.every(v => Number.isInteger(v) && v > 0 && v <= s.cyl) ? [...x.ord] : null;
  { const g = Array.isArray(x.g) ? x.g.map(Number).filter(v => v >= .4 && v <= 7).slice(0, 10) : []; g.sort((a, b) => b - a); for (let i = 1; i < g.length; i++) if (g[i - 1] - g[i] < .02) g[i] = +(g[i - 1] - .03).toFixed(3); s.g = g.length > 1 && g[g.length - 1] > .3 ? g : [...R6]; }
  s.col = {}; for (const [k] of PARTS3) { const v = x.col?.[k]; if (Number.isInteger(v) && v >= 0 && v < HUES.length) s.col[k] = v; }
  s.mp = null; if (x.mp && typeof x.mp === 'object') for (const k in MAPLEN) { let M = x.mp[k]; if (Array.isArray(M) && M.length === OLDLEN[k] && M.every(v => Number.isFinite(v))) M = regrid(M, k); if (Array.isArray(M) && M.length === MAPLEN[k] && M.every(v => Number.isFinite(v))) (s.mp ??= {})[k] = M.map(v => +clamp(v, ...MAPLIM[k]).toFixed(2)); } return s;
}
// Boş yer tutmasın: zavoddan fərqlənən hər şey saxlanır
export const same = (a, b) => JSON.stringify(cleanEng(a)) === JSON.stringify(cleanEng(b));

// ---------- Maşına təsir ----------
const DY = new Map(), quick = s => { const k = JSON.stringify(s); let d = DY.get(k); if (!d) { d = dyno(s); d.S = stress(s, d); d.m = massOf(s); if (DY.size > 60) DY.clear(); DY.set(k, d); } return d; };
export const infoOf = quick;
// Maşının xarakteristikasına təsir. Güc sərhədlidir: heç bir mühərrik oyunu qırmır, amma fərq aydın hiss olunur
export function engineStat(st, x, m) {
  const ref = quick(stockOf(m) || ENGINES[E('v660')]), d = quick(x), r = Math.max(.02, d.H / ref.H), tm = d.T / ref.T; st.acc *= clamp(r ** .3 * tm ** .12, .55, 1.5); st.top *= clamp(r ** .14, .72, 1.16); st.mass *= clamp((1 + (d.m - ref.m) / 1500) * x.cm / 100, .7, 1.45);
  const n = 40, tq = [], mean = d.t.reduce((a, v) => a + v, 0) / d.t.length || 1; for (let i = 0; i <= 10; i++) tq.push(+clamp(d.t[clamp(Math.round(i * 4) - 5, 0, 35)] / mean * .93, .15, 1.6).toFixed(3)); st.tq = tq; void n;
  const s = clamp((revLim(x) / (stockOf(m)?.rev || 7000)) ** .25, .85, 1.2); let last = 0; st.gears = x.g.map(g => { const v = clamp(63 * 3.03 / (g * x.gk / 100 * x.fd) * s, 5, 95); last = Math.max(last + .6, v); return +last.toFixed(2); }); st.pull = clamp(1 / Math.max(.6, st.gears[st.gears.length - 1] / 63) ** .25, .9, 1.15);
  if (x.teeth) st.box = [st.box, 2, 4, 4][x.teeth]; st.shift *= [1, 1.12, 1.3, 1.5][x.teeth] * [1, 1.1, 1.2][x.clu] * [1, 1.25, .95, 1.35, 1.2][x.gbx] * clamp(1 / flyOf(x) ** .15, .85, 1.25); st.bar = x.boost ? .3 + x.bar * .55 : .05; st.nos *= clamp(x.nos / 100, .05, 1.5); st.air = x.tp; st.al = x.boost ? x.al / 100 : 0; const w = worst(d.S)[2]; st.over = w > BLOW ? w / 100 : 0; if (x.cool > 1) st.cool *= .8; return st;
}
