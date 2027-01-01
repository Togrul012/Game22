// Ekranın məntiqi ölçüsü. Telefon dik tutulanda bütün səhifə 90° çevrilir: oyun həmişə yan vəziyyətdə görünür.
// Android-də ilk toxunuş tam ekranı və yan kilidi yandırır, onda çevirməyə ehtiyac qalmır. iPhone belə kilid vermir, orada çevrilmə qalır.
export const vp = { w: innerWidth, h: innerHeight, rot: false, x: 0 };
// Düymələrin və göstəricilərin vahidi, piksel. Telefonda ekran böyük olsa da, düymələr barmaq ölçüsündə qalır
export const unit = touch => (touch ? Math.max(3.1, Math.min(4.3, Math.min(vp.w, vp.h) * .0092)) : Math.max(3.2, Math.min(7.2, Math.min(vp.w, vp.h) / 100)));
const coarse = matchMedia('(pointer:coarse)').matches, root = document.documentElement, rules = [];
for (const s of document.styleSheets) try { for (const r of s.cssRules) if (r instanceof CSSMediaRule && /width|height|orientation/.test(r.media.mediaText)) rules.push([r, r.media.mediaText]); } catch { /* yad üslub */ }
// Çevrilmiş səhifədə brauzerin öz şərtləri səhv ölçüyə baxır, ona görə onları biz hesablayırıq
const fits = q => q.split(/\band\b/).every(p => {
  const m = /(max|min)-(width|height)\s*:\s*([\d.]+)px/.exec(p); if (m) { const v = m[2] === 'width' ? vp.w : vp.h; return m[1] === 'max' ? v <= +m[3] : v >= +m[3]; }
  return /portrait/.test(p) ? vp.h > vp.w : true;
});
const typing = () => { const a = document.activeElement; return a instanceof HTMLInputElement && a.type !== 'range'; };
export function measure() {
  if (typing() && coarse) return; // klaviatura açılanda ekran kiçilir, oyun isə yerində qalmalıdır
  const W = innerWidth, H = innerHeight; vp.rot = coarse && H > W && W < 700 && !root.dataset.up; /* bir əlli rejimdə telefon dik tutulur */ vp.w = vp.rot ? H : W; vp.h = vp.rot ? W : H;
  // Bəzi Android telefonlarda tam ekranda səhifə ekrandan ensiz qalır: 3D şəkil həmin zolağı da örtür
  const full = document.fullscreenElement || matchMedia('(display-mode:fullscreen),(display-mode:standalone)').matches, gap = screen.width - W; vp.x = coarse && !vp.rot && W > H && full && gap > 1 && gap < 160 ? Math.ceil(gap) : 0;
  root.style.setProperty('--xw', vp.x + 'px'); root.classList.toggle('rot', vp.rot); const s = root.style; s.setProperty('--W', vp.w + 'px'); s.setProperty('--H', vp.h + 'px'); s.setProperty('--vw', vp.w / 100 + 'px'); s.setProperty('--vh', vp.h / 100 + 'px');
  for (const [r, q] of rules) { const v = fits(q) ? 'all' : 'not all'; if (r.media.mediaText !== v) r.media.mediaText = v; }
}
// Barmağın yeri çevrilmiş səhifənin öz koordinatlarında
export const px = e => (vp.rot ? e.clientY : e.clientX), py = e => (vp.rot ? innerWidth - e.clientX : e.clientY);
measure(); addEventListener('resize', measure);
for (const [o, n] of [[document, 'fullscreenchange'], [screen.orientation || window, 'change']]) o.addEventListener(n, () => { for (const ms of [150, 600, 1600]) setTimeout(() => dispatchEvent(new Event('resize')), ms); }); // telefon yeni ölçünü gec bildirir
addEventListener('focusout', () => setTimeout(() => dispatchEvent(new Event('resize')), 350));
