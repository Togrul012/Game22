// 2× mükafat: real reklam yoxdur. Oyunun öz maşın təklifi göstərilir və həmin maşına endirim verilir.
import { t } from './i18n.js';
import { MODELS, PRICE, GEMCAR, DRIVE, DRIVES, TUNE } from './data.js';
import { me, save } from './profile.js';
import { CARS } from './thumbs.js';

const $ = id => document.getElementById(id), OFF = .2, S = 6; let busy = false;
const money = n => String(n).replace(/\B(?=(\d{3})+$)/g, ' ');
export const priceOf = m => (me.offer === m + 1 ? Math.round(PRICE[m] * (1 - OFF) / 50) * 50 : PRICE[m]);
// Pulqabıya basanda: hər baxış 30 qəpik, 10 baxışdan sonra 5 dəqiqə fasilə
export const PROMO = { coins: 30, max: 10, wait: 300000 };
export function promoLeft() { const [n, at] = me.ads; if (n >= PROMO.max) { const w = at + PROMO.wait - Date.now(); if (w > 0 && w <= PROMO.wait) return { n: 0, wait: w }; me.ads = [0, 0]; } return { n: PROMO.max - me.ads[0], wait: 0 }; }
export function promoSeen() { const n = me.ads[0] + 1; me.ads = [n, n >= PROMO.max ? Date.now() : 0]; }
export async function rewarded() {
  if (busy) return false; busy = true; const left = MODELS.map((_, i) => i).filter(i => !me.own.includes(i) && !GEMCAR[i]);
  // Cibə uyğun maşınlar daha tez-tez təklif olunur
  const near = left.filter(i => PRICE[i] < me.coins * 2.5 + 4000), from = near.length > 2 ? near : left, shop = from.length > 0, i = shop ? from[Math.random() * from.length | 0] : me.look.m;
  $('adImg').src = CARS[i] || 'data:,'; $('adT').textContent = t(MODELS[i].name); $('adOld').textContent = shop ? money(PRICE[i]) : ''; $('adNew').textContent = shop ? money(Math.round(PRICE[i] * (1 - OFF) / 50) * 50) : ''; $('adPr').hidden = !shop;
  $('adP').textContent = shop ? `${t(MODELS[i].kind)}, ${DRIVES[DRIVE[i]][0]}. ` + t('Yalnız sənə: 20% endirim. Qarajda səni gözləyir.') : t('Bütün maşınlar səndədir! {0} tuning hissəsi ilə maşınını daha da gücləndir.', TUNE.length);
  $('ad').hidden = false; const t0 = performance.now();
  return new Promise(done => {
    const end = v => { clearInterval(h); $('ad').hidden = true; $('adX').onclick = null; busy = false; if (v && shop) { me.offer = i + 1; save(); } done(v); };
    const h = setInterval(() => { const s = (performance.now() - t0) / 1000; $('adB').style.width = Math.min(100, s / S * 100) + '%'; $('adS').textContent = Math.max(0, Math.ceil(S - s)); if (s >= S) end(true); }, 100); $('adX').onclick = () => end(false);
  });
}
