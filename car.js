// Kodla qurulan maşınlar. data.js-dəki profil əyrilərindən kuzov toxunur, bütün hissələr bir torda birləşir:
// hər təpənin "kind" nömrəsi var, rəng, metallıq və işıq şeyderdə bu nömrəyə görə seçilir (1 maşın = 3 çəkiliş).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { CAR } from './physics.js';
import { TEAM, MODELS, PAINTS, FINISHES, TRAILS, GLOWS } from './data.js';

const K = { paint: 0, dark: 1, accent: 2, chrome: 3, head: 4, tail: 5, glass: 6, inside: 7, plate: 8, tire: 9, rim: 10, disc: 11, brake: 12, helmet: 13 }, KN = 14;

// Açar nöqtələr arasında hamar (monoton kubik) interpolyasiya
function curve(pts) {
  return z => {
    if (z <= pts[0][0]) return pts[0][1];
    for (let i = 1; i < pts.length; i++) if (z <= pts[i][0]) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], h = x1 - x0;
      const s = j => { const a = pts[j - 1], b = pts[j], c = pts[j + 1]; if (!a || !c) return 0;
        const p = (b[1] - a[1]) / (b[0] - a[0]), q = (c[1] - b[1]) / (c[0] - b[0]); return p * q <= 0 ? 0 : 2 * p * q / (p + q); };
      const t = (z - x0) / h, m0 = s(i - 1) * h, m1 = s(i) * h;
      return (2 * t ** 3 - 3 * t * t + 1) * y0 + (t ** 3 - 2 * t * t + t) * m0 + (3 * t * t - 2 * t ** 3) * y1 + (t ** 3 - t * t) * m1;
    }
    return pts[pts.length - 1][1];
  };
}
const gauss = (z, c, w) => Math.exp(-(((z - c) / w) ** 2));
const range = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);

function shape(F) {
  const deck = curve(F.deck), shoulder = curve(F.sh), width = curve(F.w), sill = curve(F.sill), roof = curve(F.roof), cabW = curve(F.cw), up = F.lift || 0, tum = F.tum ?? .55, arch = F.R + .06;
  // s: 0 = sağ alt kənar, 0.5 = mərkəz xətti, 1 = sol alt kənar
  function body(z, s, o = 0) {
    const side = s < .5 ? -1 : 1, t = 1 - Math.abs(s - .5) * 2, w = width(z), ys = shoulder(z), yd = deck(z), full = sill(z); let lo = full, x, y;
    if (!F.open) for (const c of [F.zf, F.zr]) { const d = Math.abs(z - c); if (d < arch) lo = Math.max(lo, F.R - up + Math.sqrt(arch * arch - d * d)); }
    lo = Math.min(lo, ys - .02);
    if (t < .5) {
      const yy = lo + (ys - lo) * t * 2, h = (yy - full) / (ys - full || 1);
      x = w * (1 - .13 * Math.max(0, .45 - h) ** 1.4 * 2 - .09 * Math.max(0, h - .6) ** 1.6 * 2);
      x -= .075 * w * gauss(z, -.1, .75) * Math.sin(Math.PI * Math.min(1, h * 1.15)) * (F.open ? 0 : 1); // qapıdakı çuxur
      y = yy;
    } else {
      const u = (t - .5) * 2, x0 = w * (1 - .09 * .4 ** 1.6 * 2); x = x0 * (1 - u);
      y = ys + (yd - ys) * Math.sin(Math.min(1, u * 1.25) * Math.PI / 2) + .035 * Math.sin(Math.PI * Math.min(1, u * 2.2)) * (F.open ? 0 : .3 + gauss(z, F.zf, .6) + gauss(z, F.zr, .6));
      y -= .03 * gauss(z, 1.35, .5) * gauss(u, .62, .16); // kapotdakı batıq xətlər
    }
    return [side * (x + o), y + up + (t >= .5 ? o : 0), z + (z > zN - .2 ? o : z < zT + .2 ? -o : 0)];
  }
  function cabin(z, s, o = 0) {
    const side = s < .5 ? -1 : 1, t = 1 - Math.abs(s - .5) * 2, w = cabW(z), base = Math.min(deck(z), shoulder(z)) - .06, h = Math.max(0, roof(z) - base), tw = w * Math.max(.2, 1 - tum * h), r = .05 * Math.min(1, h * 4);
    let x, y;
    if (t < .5) { const v = t * 2; x = w + (tw - w) * v ** 1.15; y = base + (h - r) * v; } else { const u = (t - .5) * 2; x = tw * (1 - u); y = base + h - r * (1 - Math.sin(u * Math.PI / 2)) ** 1.5; }
    return [side * (x + o * .8), y + up + (t > .3 ? o : 0), z];
  }
  const inner = (z, s) => { const w = Math.min(.62, width(z) * .66), lo = sill(z) + .015, hi = Math.max(lo + .02, Math.min(shoulder(z), deck(z) - .04, shoulder(z - .15), shoulder(z + .15)) - .1), p = [[-w, hi], [-w, lo], [w, lo], [w, hi], [-w, hi]][Math.round(s * 4)]; return [p[0], p[1] + up, z]; };
  const zT = F.deck[0][0], zN = F.deck.at(-1)[0];
  return { body, cabin, inner, deck: z => deck(z) + up, sh: z => shoulder(z) + up, width, sill: z => sill(z) + up, roof: z => roof(z) + up, cabW, zT, zN, arch };
}

function loft(f, zs, ss, o = 0) {
  const pos = [], uv = [], idx = [], n = ss.length;
  zs.forEach((z, i) => ss.forEach((s, j) => { pos.push(...f(z, s, o)); uv.push(j / (n - 1), i / (zs.length - 1)); }));
  for (let i = 0; i < zs.length - 1; i++) for (let j = 0; j < n - 1; j++) { const a = i * n + j, b = a + 1, c = a + n, d = c + 1; idx.push(a, b, c, b, d, c); }
  return geom(pos, uv, idx);
}
function geom(pos, uv, idx) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function cap(f, z, n, flip) { // kuzovun ucunu bağlayır
  const pts = range(0, 1, n).map(s => f(z, s)), pos = [0, pts.reduce((a, p) => a + p[1], 0) / pts.length, z], uv = [.5, .5], idx = [];
  for (const p of pts) { pos.push(...p); uv.push(0, 0); }
  for (let i = 1; i <= pts.length; i++) { const j = i % pts.length + 1; flip ? idx.push(0, j, i) : idx.push(0, i, j); }
  return geom(pos, uv, idx);
}
const box = (w, h, d, x, y, z, rx = 0, ry = 0, rz = 0) => new THREE.BoxGeometry(w, h, d).rotateX(rx).rotateY(ry).rotateZ(rz).translate(x, y, z);
const cyl = (r0, r1, h, seg, x, y, z, rx = 0, rz = 0, open = false) => new THREE.CylinderGeometry(r0, r1, h, seg, 1, open).rotateX(rx).rotateZ(rz).translate(x, y, z);
function rod(a, b, r = .02) { const d = new THREE.Vector3().subVectors(b, a), g = new THREE.CylinderGeometry(r, r, d.length(), 6); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())); const m = a.clone().add(b).multiplyScalar(.5); return g.translate(m.x, m.y, m.z); }
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
function join(parts) { // { kind: [geo...] } → tək həndəsə
  const all = [];
  for (const k in parts) for (const g of parts[k]) { g.setAttribute('kind', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(K[k]), 1)); all.push(g); }
  return mergeGeometries(all);
}

const cache = new Map();
function build(m, q) { // q: 0 sadə, 1 orta, 2 ətraflı
  const id = m + ':' + q; if (cache.has(id)) return cache.get(id);
  const F = MODELS[m].form, S = shape(F), { body, cabin, deck, sh, width, sill, roof, zT, zN, arch } = S, PI = Math.PI, sd = [-1, 1], fine = q > 0;
  const P = { paint: [], dark: [], accent: [], chrome: [], head: [], tail: [], inside: [], plate: [], brake: [], helmet: [] };
  const patch = (f, z0, z1, s0, s1, nz = 8, ns = 6, o = .008) => loft(f, range(z0, z1, Math.max(1, Math.round(nz * [.5, .8, 1][q]))), range(s0, s1, Math.max(2, Math.round(ns * [.5, .8, 1][q]))), o);
  const both = (f, z0, z1, s0, s1, ...r) => [patch(f, z0, z1, s0, s1, ...r), patch(f, z0, z1, 1 - s1, 1 - s0, ...r)];
  // Təkər tağlarının kənarında kəsiklər sıxlaşır ki, dairə hamar alınsın
  const zs = new Set(range(zT, zN, [22, 40, 60][q])), an = [6, 10, 14][q];
  if (!F.open) for (const c of [F.zf, F.zr]) for (let i = 0; i <= an; i++) zs.add(c + arch * Math.cos(PI * i / an));
  for (const e of [.015, .04, .08]) { zs.add(zN - e); zs.add(zT + e); }
  const zl = [...zs].sort((a, b) => a - b).filter((z, i, a) => !i || z - a[i - 1] > .008), ns = [16, 32, 48][q];
  P.paint.push(loft(body, zl, range(0, 1, ns)), cap(body, zN, ns / 2, false), cap(body, zT, ns / 2, true));
  P.dark.push(loft(S.inner, range(zT + .06, zN - .06, 26), [0, .25, .5, .75, 1]));

  const [c0, c1] = [F.roof[0][0], F.roof.at(-1)[0]], [r0, r1] = F.rp, wF = width(zN), wR = width(zT), dy0 = deck(zT + .1), R = F.R, tw = F.tw || .3;
  let glass = null; const drv = { x: F.open ? 0 : .34, z: F.open ? .12 : Math.min(.05, r1 - .25) };
  if (F.open) {
    P.paint.push(loft(cabin, range(c0, c1, 18), range(0, 1, 12)));
    P.dark.push(patch(body, -.35, .5, .36, .64, 6, 6, .012));
    // Halo, asqı qolları, ön və arxa qanad
    const h = roof(-.55); P.dark.push(new THREE.TorusGeometry(.33, .035, 6, 18, PI).rotateX(-PI / 2).translate(0, h - .1, .02), rod(V3(0, h - .1, .35), V3(0, deck(.75), .78), .035));
    for (const s of sd) for (const z of [F.zf, F.zr]) for (const [y, dz] of [[R + .1, .22], [R - .08, -.22], [R - .08, .22]]) P.dark.push(rod(V3(s * width(z) * .8, y, z + dz), V3(s * (F.track - .1), y, z), .018));
    P.accent.push(box(1.84, .025, .34, 0, .17, zN - .08), box(1.5, .02, .2, 0, .25, zN - .22, -.25)); for (const s of sd) P.paint.push(box(.03, .24, .5, s * .92, .24, zN - .12));
  } else {
    glass = loft(cabin, range(c0 + .01, c1 - .01, [14, 24, 34][q]), range(0, 1, [12, 20, 32][q])); // şüşə ayrıca tordur
    P.paint.push(patch(cabin, r0, r1, .262, .738, 12, 16, .012), ...both(cabin, c0 + .05, r0, .262, .345, 8, 3, .012), ...both(cabin, r1, c1 - .06, .256, .285, 10, 2, .012));
    const len = c1 - c0;
    if (F.wing !== 'lm') P.paint.push(...both(cabin, c0 + .04, c0 + len * (F.four ? .13 : .2), .03, .27, 5, 5, .012));
    if (F.four) P.dark.push(...both(cabin, -.36, -.28, .03, .262, 1, 5, .012));
    if (F.bright && fine) P.chrome.push(...both(cabin, c0 + .15, c1 - .12, .018, .034, 16, 1, .016));
    P.inside.push(patch(body, c0 + .1, c1 - .1, .31, .69, 10, 8, .006));
    if (fine) { // oturacaqlar, sükan, silgəclər
      const y = Math.min(deck(-.3), roof(drv.z - .4) - .47); if (roof(drv.z - .4) - deck(-.3) > .3) for (const s of sd) P.inside.push(box(.42, .42, .13, s * .34, y + .1, drv.z - .34, -.18), box(.2, .13, .08, s * .34, y + .34, drv.z - .4, -.18));
      P.inside.push(new THREE.TorusGeometry(.15, .018, 6, 16).rotateX(-.5).translate(.34, y + .06, Math.min(drv.z + .42, c1 - .3)));
      P.dark.push(...sd.map(s => box(.5, .014, .022, s * .28, roof(c1 - .13) + .02, c1 - .12, .4, s * .12)));
    }
    P.paint.push(...sd.map(s => new THREE.SphereGeometry(.1, fine ? 14 : 8, fine ? 10 : 6).scale(1.25, .8, .55).translate(s * (F.cw.at(-1)[1] + .26), deck(c1 - .5) + .1, c1 - .5)));
    P.dark.push(...sd.map(s => box(.16, .03, .05, s * (F.cw.at(-1)[1] + .13), deck(c1 - .5) + .06, c1 - .5)));
    // Qapı xətləri, tutacaqlar, kapot xətti
    const dz = F.four ? [.72, -.3, -.95] : [.72, -.72];
    if (fine) { for (const z of dz) P.dark.push(...both(body, z, z + .016, .06, .24, 1, 6, .009)); P.dark.push(patch(body, c1 - .02, c1 - .005, .27, .73, 1, 20, .01)); }
    for (const z of dz.slice(1)) (F.bright ? P.chrome : P.dark).push(...sd.map(s => box(.03, .03, .17, s * (width(z + .2) * .945), sh(z + .2) - .09, z + .2)));
    // Yan yubkalar, ön və arxa bamper
    P.dark.push(...sd.map(s => box(.08, .06, F.zf - F.zr - arch * 2, s * (width(0) * .9), sill(0) + .02, (F.zf + F.zr) / 2)));
    const gh = sh(zN) - sill(zN);
    P.dark.push(box(wF * 1.35, gh * .42, .05, 0, sill(zN) + gh * .52, zN), box(wF * 1.6, .035, .24, 0, sill(zN) - .01, zN - .04));
    P.dark.push(box(wR * 1.55, .11, .05, 0, sill(zT) + .06, zT));
    if (fine) { for (let k = 0; k < 3; k++) P.chrome.push(box(wF * 1.3, .012, .02, 0, sill(zN) + gh * (.4 + k * .11), zN + .024)); }
    if (!F.bumper && !F.lift) for (const k of [-2, -1, 0, 1, 2]) P.dark.push(box(.022, .15, .3, k * .2, sill(zT) - .04, zT + .14, .25)); // diffuzor
  }
  if (F.bumper) { P.chrome.push(box(wF * 2.05, .09, .1, 0, sill(zN) + .1, zN + .04), box(wR * 2.05, .09, .1, 0, sill(zT) + .12, zT - .04)); }
  // İşıqlar
  if (F.round || F.square) {
    const y = sh(zN) - .02, x = width(zN - .1) * .74, z = zN - .06;
    for (const s of sd) if (F.round) { P.chrome.push(cyl(.125, .125, .1, 20, s * x, y + .06, z - .02, PI / 2)); P.head.push(new THREE.SphereGeometry(.105, 14, 8).scale(1, 1, .5).translate(s * x, y + .06, z + .03)); P.tail.push(cyl(.07, .07, .05, 14, s * width(zT + .05) * .7, sh(zT) + .02, zT - .005, PI / 2)); }
    else { P.chrome.push(box(.34, .2, .04, s * (wF - .2), y - .08, zN + .005)); P.head.push(box(.3, .16, .04, s * (wF - .2), y - .08, zN + .015)); P.tail.push(box(.24, .17, .04, s * (wR - .16), sh(zT) - .12, zT - .012)); }
  } else if (F.open) { P.tail.push(box(.12, .1, .03, 0, .42, zT - .01)); } else {
    P.head.push(...both(body, zN - .34, zN - .1, .225, .29, 6, 5, .012), ...both(body, zN - .2, zN - .03, .17, .21, 4, 3, .012));
    P.tail.push(patch(body, zT + .012, zT + .046, .215, .785, 2, 26, .014), ...both(body, zT + .03, zT + .17, .19, .235, 3, 3, .014));
  }
  if (!F.open) P.plate.push(...[[zN + (F.bumper ? .095 : .03), 0, sill(zN) + .1], [zT - (F.bumper ? .095 : .03), PI, sh(zT) - .16]].map(([z, r, y]) => new THREE.PlaneGeometry(.44, .11).rotateY(r).translate(0, y, z)));
  // Egzoz: alov da buradan çıxır
  const ex = []; { const y = F.open ? .5 : sill(zT) + .04, n = F.ex; for (let i = 0; i < n; i++) { const x = n === 1 ? (F.open ? 0 : -wR * .5) : n === 2 ? (i ? 1 : -1) * wR * .55 : (i < 2 ? -1 : 1) * (.3 + (i % 2) * .2); ex.push([x, y, zT - .05]); P.chrome.push(cyl(.07, .08, .16, fine ? 16 : 8, x, y, zT - .02, PI / 2, 0, true)); } }
  // Qanadlar
  const post = (y0, y1, z, x) => P.dark.push(...sd.map(s => box(.045, y1 - y0, .09, s * x, (y0 + y1) / 2, z)));
  if (F.wing === 'gt') { const y = dy0 + .34; P.paint.push(box(1.7, .035, .36, 0, y, zT + .18, .13), ...sd.map(s => box(.03, .2, .44, s * .86, y - .05, zT + .18))); post(dy0 - .05, y, zT + .22, .5); }
  if (F.wing === 'lip') { P.dark.push(box(1.55, .03, .24, 0, dy0 + .13, zT + .12, .16)); post(dy0 - .05, dy0 + .13, zT + .16, .45); }
  if (F.wing === 'rally') { const y = roof(r0) - .02; P.accent.push(box(1.5, .04, .34, 0, y, zT + .2, .16), box(1.5, .03, .2, 0, y - .2, zT + .26, .1)); P.paint.push(...sd.map(s => box(.04, .4, .4, s * .75, y - .1, zT + .22))); post(dy0 - .05, y, zT + .26, .5); }
  if (F.wing === 'lm') { const y = dy0 + .42; P.accent.push(box(1.86, .035, .34, 0, y, zT + .16, .12)); P.paint.push(...sd.map(s => box(.03, .5, .5, s * .93, y - .18, zT + .2))); }
  if (F.wing === 'f1') { P.accent.push(box(1.36, .035, .32, 0, .98, zT + .02, .2), box(1.36, .025, .2, 0, 1.08, zT - .08, .5)); P.paint.push(...sd.map(s => box(.03, .52, .5, s * .68, .88, zT + .02))); P.dark.push(box(.07, .5, .14, 0, .74, zT + .08)); }
  if (F.fin) P.paint.push(box(.025, .34, 1.1, 0, roof(-1.1) - .02, -1.45));
  if (F.spoil) c0 < zT + .4 ? P.paint.push(box(wR * 1.45, .035, .28, 0, roof(r0) + .005, r0 - .12, -.05)) : P.paint.push(box(wR * 1.75, .05, .16, 0, dy0 + .06, zT + .1, .3));
  if (F.scoop) P.dark.push(...both(body, -.98, -.6, .13, .215, 6, 4, .009));
  if (F.hood) P.paint.push(box(.52, .09, .7, 0, deck(1) + .03, 1.02, .02)), P.dark.push(box(.46, .06, .03, 0, deck(1.36) + .035, 1.375));
  if (F.roofscoop) P.paint.push(box(.4, .1, .4, 0, roof(0) + .05, -.05)), P.dark.push(box(.34, .07, .02, 0, roof(0) + .05, .152));
  if (F.rack) { const y = roof((r0 + r1) / 2) + .06, l = r1 - r0; P.chrome.push(...sd.map(s => box(.035, .03, l * .92, s * .52, y, (r0 + r1) / 2))); P.dark.push(...[-.3, .3].map(k => box(1.08, .03, .06, 0, y, (r0 + r1) / 2 + k * l))); }
  if (F.bed) {
    const a = zT + .08, b = c0 - .06, m = (a + b) / 2, y = deck(m); P.dark.push(patch(body, a, b, .29, .71, 4, 6, .012));
    P.paint.push(...sd.map(s => box(.07, .2, b - a, s * width(m) * .87, y + .07, m)), box(width(a) * 1.72, .2, .06, 0, y + .07, a));
  }
  if (F.bar) { const y = roof(r0) + .1, z = c0 - .1; P.chrome.push(box(1.14, .05, .05, 0, y, z), ...sd.map(s => box(.05, y - deck(z), .05, s * .56, (y + deck(z)) / 2, z))); for (const k of [-1.5, -.5, .5, 1.5]) { P.dark.push(cyl(.085, .085, .08, 12, k * .27, y + .11, z, PI / 2)); P.head.push(cyl(.07, .07, .02, 12, k * .27, y + .11, z + .045, PI / 2)); } }
  if (F.pod) for (const k of [-1.5, -.5, .5, 1.5]) { const z = zN - .1, y = deck(zN - .12) + .1; P.dark.push(cyl(.1, .1, .1, 14, k * .24, y, z, PI / 2)); P.head.push(cyl(.082, .082, .02, 14, k * .24, y, z + .055, PI / 2)); }
  if (F.hot) P.accent.push(box(wF * 1.62, .02, .06, 0, sill(zN) + .02, zN + .06), ...sd.map(s => box(.012, .035, 1.5, s * width(0) * .95, sill(0) + .05, 0)));
  // Sürücü
  { const y = F.open ? deck(0) + .12 : Math.min(roof(drv.z) - .19, deck(-.3) + .3); P.helmet.push(new THREE.SphereGeometry(.145, fine ? 16 : 8, fine ? 12 : 6).scale(.92, 1, 1.08).translate(drv.x, y, drv.z)); P.inside.push(box(.2, .07, .05, drv.x, y + .02, drv.z + .135), box(.4, .2, .2, drv.x, y - .24, drv.z - .02)); }
  // Əyləc supportları
  const track = F.track || Math.min(width(F.zf), width(F.zr)) - tw / 2 - .015;
  const wheels = [[-track, R, F.zf], [track, R, F.zf], [-track, R, F.zr], [track, R, F.zr]];
  if (fine) for (const [x, y, z] of wheels) P.brake.push(box(.07, R * .34, R * .2, x + Math.sign(x) * .02, y + R * .12, z - R * .38));
  const out = { geo: join(P), glass, ex, wheels, R, tw, roofY: roof(-.3), shoulder: sh(0) }; cache.set(id, out); return out;
}

// Təkər: radius 1, en 1; maşına görə ölçülənir
function buildWheel(style, q) {
  const id = 'w' + style + q; if (cache.has(id)) return cache.get(id);
  const seg = [14, 24, 36][q], PI = Math.PI, P = { tire: [], rim: [], disc: [] };
  const prof = [[.67, -.5], [.9, -.5], [.975, -.43], [1, -.3], [1, -.16], [.985, -.15], [.985, -.11], [1, -.1], [1, .1], [.985, .11], [.985, .15], [1, .16], [1, .3], [.975, .43], [.9, .5], [.67, .5]];
  P.tire.push(new THREE.LatheGeometry((q ? prof : prof.filter((_, i) => [0, 1, 3, 12, 14, 15].includes(i))).map(p => new THREE.Vector2(...p)), seg).rotateZ(PI / 2).scale(-1, 1, 1));
  { const g = P.tire[0], ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } g.computeVertexNormals(); }
  P.rim.push(cyl(.68, .68, .94, seg, 0, 0, 0, 0, PI / 2, true), new THREE.TorusGeometry(.67, .035, q ? 8 : 4, seg).rotateY(PI / 2).scale(.8, 1, 1).translate(.46, 0, 0), cyl(.13, .16, .14, 14, .4, 0, 0, 0, PI / 2));
  const spoke = (n, off, w, d, tilt = 0, x = .4, len = .6, y = .37) => { for (let i = 0; i < n; i++) for (const o of off) P.rim.push(box(d, len, w, x, y, 0).rotateX(o + tilt).rotateX(i * PI * 2 / n)); };
  const lean = (n, w, a) => { for (let i = 0; i < n; i++) P.rim.push(box(.1, .62, w, 0, 0, 0).rotateX(a).translate(.4, .38, 0).rotateX(i * PI * 2 / n)); };
  if (style === 0) spoke(5, [-.13, .13], .09, .13);
  if (style === 1) spoke(5, [0], .2, .16);
  if (style === 2) { lean(12, .045, .5); lean(12, .045, -.5); }
  if (style === 3) lean(18, .07, .75);
  if (style === 4) spoke(3, [-.2, 0, .2], .1, .15);
  if (style === 5) spoke(10, [0], .075, .14);
  if (style === 6) lean(7, .13, .35);
  if (style === 8) spoke(6, [0], .13, .15);
  if (style === 9) { spoke(5, [0], .16, .1); lean(5, .05, .62); lean(5, .05, -.62); }
  if (style === 7) { P.rim.push(cyl(.5, .62, .1, seg, .4, 0, 0, 0, PI / 2), new THREE.SphereGeometry(.3, 14, 8).scale(.35, 1, 1).translate(.44, 0, 0)); }
  if (q) for (let i = 0; i < 5; i++) { const a = i * PI * 2 / 5; P.disc.push(cyl(.02, .02, .05, 6, .48, Math.cos(a) * .085, Math.sin(a) * .085, 0, PI / 2)); }
  P.disc.push(cyl(.52, .52, .08, seg, .08, 0, 0, 0, PI / 2));
  const g = join(P); cache.set(id, g); return g;
}

const DECAL = /* glsl */`
uniform vec3 uC[${KN}],uE[${KN}];uniform float uR[${KN}],uM[${KN}];uniform float uDecal,uFinish,uCoat;uniform vec3 uAcc,uSky;uniform sampler2D uTag;varying float vK;varying vec3 vP,vNo;varying vec2 vT;
float hh(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
float ln(float d,float w){float a=fwidth(d);return 1.-smoothstep(w-a,w+a,d);}
vec3 decal(vec3 c,vec3 p,vec3 n){
  float up=step(.35,n.y),sd=1.-step(.55,n.y),ax=abs(p.x);int d=int(uDecal+.5);
  if(d==1)c=mix(c,uAcc,up*ln(abs(ax-.17),.085));
  else if(d==2){c=mix(c,uAcc,sd*ln(abs(p.y-.56-p.z*.03),.05));c=mix(c,uAcc,sd*ln(abs(p.y-.45-p.z*.03),.014));}
  else if(d==3){float f=1.25-.95*pow(abs(sin(p.y*9.+p.x*7.*up+nn(p.xy*4.)*1.6)),.6)+nn(p.yz*3.)*.25;float k=smoothstep(0.,.03,p.z-f+.15);c=mix(c,mix(vec3(1.,.12,.0),vec3(1.,.72,.02),smoothstep(.0,.8,p.z-f)),k);}
  else if(d==4){vec2 q=(n.y>.55?p.xz:p.yz)*7.;q.x*=1.1547;q.y+=mod(floor(q.x),2.)*.5;q=abs(fract(q)-.5);float e=abs(max(q.x*1.5+q.y,q.y*2.)-1.);c=mix(c,uAcc,ln(e,.09)*smoothstep(1.2,-1.6,p.z));}
  else if(d==5){vec2 q=floor((n.y>.55?p.xz:p.yz)*7.);float k=mod(q.x+q.y,2.);c=mix(c,mix(vec3(.012),vec3(.9),k),smoothstep(-.9,-.92,p.z+.1*sin(p.y*8.)));}
  else if(d==6){float s=p.z*.7+p.y-.35;c=mix(c,vec3(.0,.33,.62),step(abs(s),.11));c=mix(c,vec3(.8,.02,.05),step(abs(s-.24),.11));c=mix(c,vec3(.0,.4,.16),step(abs(s-.48),.11));}
  else if(d==7){vec2 q=(n.y>.55?p.xz:p.yz)*2.6;float a=nn(q)+.5*nn(q*2.3);c=mix(c,c*.35,step(.78,a));c=mix(c,uAcc*.8,step(.8,nn(q*1.3+9.)));}
  else if(d==8)c=mix(c,uAcc,ln(p.y-.62+.05*sin(p.z*1.4),0.));
  else if(d==9){vec2 q=vec2(.5-(p.z+.1)*sign(p.x)/.74,(p.y-.35)/.52);if(sd>.5&&q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){vec4 t=texture2D(uTag,vec2(q.x,q.y*.5));c=mix(c,t.rgb,t.a);}c=mix(c,uAcc,up*ln(ax,.13));}
  else if(d==10){vec2 q=(n.y>.55?p.xz:p.yz)*6.;q.x+=mod(floor(q.y),2.)*.5;c=mix(c,uAcc,ln(length(fract(q)-.5),.3*smoothstep(1.6,-2.2,p.z)));}
  else if(d==11){float y=p.y-.52-.16*abs(fract(p.z*1.15)-.5)*4.*step(.5,sd)+.16;c=mix(c,uAcc,sd*ln(abs(y),.045));c=mix(c,uAcc,up*ln(abs(ax-.12-.2*abs(fract(p.z*1.1)-.5)),.05));}
  else if(d==12){float h=p.z*.23+.5+p.y*.2;c=mix(c,clamp(abs(fract(h+vec3(0.,.667,.333))*6.-3.)-1.,0.,1.),.85);}
  else if(d==13){vec2 q=(n.y>.55?p.xz:p.yz)*4.5;vec2 g=abs(fract(q)-.5);c=mix(c,uAcc,max(ln(.5-g.x,.03),ln(.5-g.y,.03))*smoothstep(-2.2,1.8,p.z));}
  return c;}
`;
// Bir proqram bütün maşınlara çatır; fərqlər yalnız uniform-lardadır
function patchShader(s) {
  Object.assign(s.uniforms, this.userData.u);
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float kind;varying float vK;varying vec3 vP,vNo;varying vec2 vT;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvK=kind;vP=position;vNo=normal;vT=uv;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + DECAL)
    .replace('#include <color_fragment>', `#include <color_fragment>
      int kk=int(vK+.5);float isP=kk==0?1.:0.;vec3 no=normalize(vNo),kc=uC[kk];
      if(kk==0){float fr=pow(1.-clamp(abs(dot(normalize(vNormal),normalize(vViewPosition))),0.,1.),2.);
        if(uFinish>4.5){vec2 q=floor((no.y>.55?vP.xz:vP.yz)*42.);kc*=.45+.75*mod(q.x+floor(q.y*.5),2.);}
        else if(uFinish>2.5&&uFinish<3.5)kc=mix(kc,kc.gbr*.8+.12,fr);
        else if(uFinish<.5)kc*=.9+.35*hh(floor(vP.xy*170.)+floor(vP.z*170.));
        kc=decal(kc,vP,no);}
      else if(kk==8)kc=texture2D(uTag,vec2(vT.x,.5+vT.y*.5)).rgb;
      diffuseColor.rgb=kc;`)
    .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=uR[kk];').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=uM[kk];')
    .replace('#include <emissivemap_fragment>', `totalEmissiveRadiance=uE[kk];
      #ifdef GLOSS
      {vec3 gn=normalize(vNormal),gv=normalize(vViewPosition);float gf=1.-abs(dot(gn,gv));gf*=gf;float sheen=smoothstep(.86,.98,no.y)*.1+smoothstep(.5,.9,no.y)*pow(gf,2.)*.5;float met=uM[kk];
      totalEmissiveRadiance+=(kk==9||kk==7?.0:1.)*uSky*(gf*gf*(.25+.5*isP*uCoat)+sheen*(.5+uCoat*.5))+kc*uSky*met*(.35+.5*smoothstep(-.2,.9,no.y));}
      #endif`)
    .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\nmaterial.clearcoat*=isP*uCoat;\n#endif');
}

function tex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
let under, beam, blob;
function glowTextures() {
  if (under) return;
  const field = (w, h, f) => tex(w, h, c => { const d = c.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = (y * w + x) * 4, [v, a] = f((x + .5) / w * 2 - 1, (y + .5) / h); d.data[o] = d.data[o + 1] = d.data[o + 2] = v; d.data[o + 3] = Math.max(0, Math.min(1, a)) * 255; } c.putImageData(d, 0, 0); });
  const soft = (x, y, s) => { const X = Math.max(0, Math.abs(x) - .3) / .7, Y = Math.max(0, Math.abs(y * 2 - 1) - .5) / .5; return Math.max(0, 1 - Math.hypot(X, Y)) ** s; };
  under = field(64, 128, (x, y) => [255, soft(x, y, 1.8)]); blob = field(64, 128, (x, y) => [0, soft(x, y, 1.1) * 1.3]);
  beam = field(128, 256, (x, y) => { const t = 1 - y; let a = 0; for (const s of [-.3, .3]) a += Math.exp(-(((x - s * (1 - t * .3)) / (.09 + t * .36)) ** 2) * 2.2); return [255, a * (1 - t) ** 1.6 * Math.min(1, t * 9) * Math.max(0, 1 - Math.abs(x)) ** .4 * .8]; });
}

export const rainbow = (t, out) => out.setHSL((t * .35) % 1, 1, .55);
const lin = h => new THREE.Color(h);

export class CarView {
  // tier: { car: 0..2, mat: 'phys' | 'std' | 'lam', glass: 0|1, shadow, beam }
  constructor(team, look, tier) {
    glowTextures(); this.team = team; this.look = look; this.model = MODELS[look.m];
    const q = tier.car, B = this.b = build(look.m, q), paintHex = PAINTS[look.p][1], own = paintHex < 0, fin = FINISHES[look.f];
    this.paint = lin(own ? [0x0a48ff, 0xff6408][team] : paintHex); this.col = lin(TEAM[team]);
    const lum = this.paint.r * .3 + this.paint.g * .59 + this.paint.b * .11, acc = own ? lin(0xf2f5f8) : this.col.clone().lerp(lin(lum > .5 ? 0x000000 : 0xffffff), .08);
    const C = Array.from({ length: KN }, () => new THREE.Color()), E = Array.from({ length: KN }, () => new THREE.Color(0)), R = new Float32Array(KN), M = new Float32Array(KN);
    const set = (k, c, m, r, e) => { C[K[k]].set(c); M[K[k]] = m; R[K[k]] = r; if (e) E[K[k]].copy(e); };
    set('paint', this.paint, fin[1], fin[2]); set('dark', 0x0b0c0e, .3, .5); set('accent', acc, .2, .35); set('chrome', 0xdde1e6, 1, .12); set('head', 0xffffff, 0, .2, new THREE.Color(1.5, 1.65, 1.9)); set('tail', 0x500000, 0, .3);
    set('glass', 0x05070a, .9, .05); set('inside', 0x101216, .1, .8); set('plate', 0xffffff, 0, .5); set('tire', 0x0f1012, 0, .88); set('rim', [0xc4c9d0, 0xaab0b8, 0xd9b45a, 0x5a6068, 0xe8ebee, 0x30343a, 0xc4c9d0, 0xe4e7ea, 0x1c1f24, 0xd8dce2][look.r], .85, .24); set('disc', 0x6a6e74, .9, .4); set('brake', this.model.form.hot ? 0xd01010 : TEAM[team], .2, .4); set('helmet', TEAM[team], .1, .25);
    if (tier.mat === 'lam') { C[K.chrome].multiplyScalar(.8); C[K.glass].set(0x141b26); }
    this.E = E;
    const tag = this.tag = tex(256, 256, (c, w) => { // yuxarı yarı: nömrə nişanı; aşağı yarı: yarış nömrəsi
      const f = '"Barlow Condensed","Arial Narrow",Arial,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillStyle = '#f7f8fa'; c.fillRect(0, 0, w, 128); c.fillStyle = '#0a5fb4'; c.fillRect(0, 0, 26, 128); c.fillStyle = '#10151d'; c.font = `800 104px ${f}`; c.fillText('99 MF ' + String(look.n).padStart(3, '0'), w / 2 + 12, 70, 210);
      c.fillStyle = '#fff'; c.beginPath(); c.arc(w / 2, 192, 62, 0, 7); c.fill(); c.fillStyle = '#10151d'; c.font = `800 100px ${f}`; c.fillText(look.n, w / 2, 198, 96);
    });
    this.u = { uC: { value: C }, uE: { value: E }, uR: { value: R }, uM: { value: M }, uDecal: { value: look.d }, uFinish: { value: look.f }, uCoat: { value: fin[3] }, uAcc: { value: acc }, uTag: { value: tag }, uSky: { value: tier.skyC || new THREE.Color(.3, .4, .6) } };
    const Mt = { phys: THREE.MeshPhysicalMaterial, std: THREE.MeshStandardMaterial, lam: THREE.MeshLambertMaterial }[tier.mat];
    const mat = this.mat = new Mt({ side: THREE.DoubleSide, ...(tier.mat === 'phys' ? { clearcoat: 1, clearcoatRoughness: .035 } : {}) }); if (tier.mat !== 'lam') mat.envMapIntensity = 1.2;
    mat.userData.u = this.u; mat.onBeforeCompile = patchShader; mat.customProgramCacheKey = () => 'car' + tier.mat; if (tier.mat === 'lam') mat.defines = { GLOSS: 1 };
    this.root = new THREE.Group(); this.body = new THREE.Group(); this.body.position.y = -CAR.rest; this.root.add(this.body);
    const hull = this.hull = new THREE.Mesh(B.geo, mat); hull.castShadow = tier.shadow; this.body.add(hull);
    this.own = [mat, tag];
    if (B.glass) {
      const G = tier.mat === 'lam' ? new THREE.MeshLambertMaterial({ color: 0x0c1119, emissive: 0x0a0f18 }) : new THREE.MeshStandardMaterial({ color: 0x05070a, metalness: .9, roughness: .04, envMapIntensity: 1.5, transparent: !!tier.glass, opacity: tier.glass ? .62 : 1 });
      G.side = tier.glass ? THREE.FrontSide : THREE.DoubleSide; const g = this.glass = new THREE.Mesh(B.glass, G); g.castShadow = tier.shadow; g.renderOrder = 1; this.body.add(g); this.own.push(G);
    }
    this.wheels = new THREE.InstancedMesh(buildWheel(look.r, q), mat, 4); this.wheels.castShadow = tier.shadow; this.wheels.frustumCulled = false; this.body.add(this.wheels); this._o = new THREE.Object3D(); this._o.scale.set(B.tw, B.R, B.R); this._o.rotation.order = 'YXZ';
    // Alt parıltı, faraların yerdəki işığı, kölgə xəritəsi olmayanda yumşaq ləkə kölgə
    const flat = (t, w, h, z, c, o, add = true) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h).rotateX(-Math.PI / 2).rotateY(Math.PI).translate(0, 0, z), new THREE.MeshBasicMaterial({ map: t, color: c, transparent: true, opacity: o, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, depthWrite: false, fog: false })); m.renderOrder = add ? 2 : 1; this.own.push(m.material, m.geometry); return m; };
    this.ground = new THREE.Group(); const gl = GLOWS[look.g][1]; this.glowC = gl === -1 ? this.col : lin(gl > 0 ? gl : 0); this.rain = gl === -2;
    this.under = flat(under, 4.4, 7.2, 0, this.glowC, .6); this.ground.add(this.under); this.under.visible = gl !== 0; this.uo = tier.day ? .28 : .5;
    if (tier.beam) this.ground.add(this.beam = flat(beam, 5.6, 9.5, 6.6, 0xcfdcff, .2));
    if (!tier.shadow) this.ground.add(this.blob = flat(blob, 3.1, 5.6, 0, 0xffffff, .8, false));
    // Nitro alovu: bütün egzozlar bir torda
    const tr = TRAILS[look.t][1]; this.trail = new THREE.Color(); this.trainbow = tr === -2; this.trail.copy(lin(tr >= 0 ? tr : TEAM[team]));
    const cone = (r, l, s) => new THREE.ConeGeometry(r, l, tier.car ? 14 : 7, 5, true).rotateX(-Math.PI / 2).translate(0, 0, -l / 2).setAttribute('hot', new THREE.Float32BufferAttribute(new Float32Array(tier.car ? 15 * 6 : 8 * 6).fill(s), 1));
    const fg = mergeGeometries(B.ex.flatMap(e => [cone(.13, 1.7, 0).translate(...e), cone(.07, .85, 1).translate(...e)])), z0 = B.ex[0][2];
    this.fu = { p: { value: 0 }, t: { value: 0 }, c: { value: this.trail } };
    this.flame = new THREE.Mesh(fg, new THREE.ShaderMaterial({ uniforms: this.fu, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      vertexShader: `attribute float hot;uniform float p,t;varying float l,h;void main(){vec3 q=position;float d=${z0.toFixed(3)}-q.z;h=hot;l=clamp(d/mix(1.7,.85,hot),0.,1.);float w=.75+.25*sin(t*71.+position.x*9.)*sin(t*43.+hot*3.);q.z=${z0.toFixed(3)}-d*p*w;q.xy+=vec2(sin(t*60.+d*9.),cos(t*53.+d*8.))*.03*l;gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}`,
      fragmentShader: `uniform float p;uniform vec3 c;varying float l,h;void main(){float dia=.75+.5*pow(abs(sin(l*13.)),4.);gl_FragColor=vec4(mix(c*2.6+c.gbr*.15,vec3(3.,3.1,3.5),h)*(1.-l)*dia*p,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        }` })); this.flame.visible = false; this.body.add(this.flame); this.own.push(fg, this.flame.material);
    this.spin = this.steer = this.lean = this.pitch = this.pv = this.lv = this.lastVf = this.fl = this.hy = this.hv = this.lastVy = 0; this.wasG = 1; this.shown = true; this._f = new THREE.Vector3();
    this.setWheels(0, 0, 0, 1);
  }

  addTo(scene) { this.scene = scene; scene.add(this.root, this.ground); return this; }
  dispose() { this.scene?.remove(this.root, this.ground); this.wheels.dispose(); for (const o of this.own) o.dispose(); }

  setWheels(steer, pitch, lean, g) {
    const o = this._o;
    this.b.wheels.forEach(([x, y, z], i) => { const left = x < 0; o.position.set(x, y + (g ? z * pitch - x * lean - this.hy : this.droop), z); o.rotation.set(left ? -this.spin : this.spin, (z > 0 ? steer : 0) + (left ? Math.PI : 0), 0); o.updateMatrix(); this.wheels.setMatrixAt(i, o.matrix); });
    this.wheels.instanceMatrix.needsUpdate = true;
  }

  update(car, pos, quat, dt, t) {
    const on = !(car.dead > 0); if (on !== this.shown) { this.shown = on; this.root.visible = this.ground.visible = on; } if (!on) return;
    this.root.position.copy(pos); this.root.quaternion.copy(quat);
    const f = this._f.set(0, 0, 1).applyQuaternion(quat), v = car.v, vf = v[0] * f.x + v[1] * f.y + v[2] * f.z;
    // Asqı: sürətlənmə və dönüşdə kuzov yayla yırğalanır
    const acc = dt > 0 ? Math.max(-60, Math.min(60, (vf - this.lastVf) / dt)) : 0; this.lastVf = vf;
    const g = car.ground ? 1 : 0, h = Math.min(dt, .033), soft = this.model.stat.mass;
    this.pv += ((-acc * .0014 * soft * g - this.pitch) * 160 - this.pv * 15) * h; this.pitch += this.pv * h;
    this.lv += ((car.w[1] * vf * .0009 * soft * g - this.lean) * 160 - this.lv * 15) * h; this.lean += this.lv * h;
    // Şaquli yay: enişdə kuzov çökür və geri qalxır, tullanışda asqı açılır, yolda yüngül titrəyir
    if (g && !this.wasG) { this.hv += Math.max(-2.4, Math.min(0, this.lastVy) * .16); this.pv += Math.min(0, this.lastVy) * -.012; } else if (!g && this.wasG && v[1] > 3) this.hv += .9; this.wasG = g; if (!g) this.lastVy = v[1]; else this.hv += (Math.random() - .5) * Math.min(1, Math.abs(vf) / 30) * .16;
    this.hv += (-this.hy * 210 / soft - this.hv * 13) * h; this.hy = Math.max(-.17, Math.min(.09, this.hy + this.hv * h)); this.droop = (this.droop || 0) + ((g ? 0 : -.1) - (this.droop || 0)) * Math.min(1, 16 * h); this.body.position.y = -CAR.rest + this.hy;
    this.pitch = Math.max(-.085, Math.min(.085, this.pitch)); this.lean = Math.max(-.09, Math.min(.09, this.lean));
    this.body.rotation.set(this.pitch, 0, this.lean);
    this.spin = (this.spin + (vf + (g && Math.abs(vf) < 9 && (car.boosting || car.in.th > .9) && vf > .2 ? (9 - vf) * 1.6 : 0)) / this.b.R * h) % (Math.PI * 200);
    this.steer += (car.in.st * .45 / (1 + Math.abs(vf) * .02) - this.steer) * Math.min(1, 14 * h);
    this.setWheels(this.steer, this.pitch, this.lean, g);
    const brake = car.in.th < 0 && vf > 1, rev = car.in.th < 0 && vf < -.5; this.E[K.tail].setRGB(brake ? 9 : rev ? 3 : 1.5, rev ? 2.4 : .05, rev ? 2.2 : .03);
    this.fl += ((car.spool || 0) - this.fl) * Math.min(1, 22 * h); this.flame.visible = this.fl > .03; this.fu.p.value = this.fl; this.fu.t.value = t;
    if (this.trainbow) rainbow(t, this.trail); if (this.rain) rainbow(t + this.team * .5, this.under.material.color);
    const k = Math.max(0, 1 - (pos.y - CAR.rest) / 5);
    this.ground.position.set(pos.x, .035, pos.z); this.ground.rotation.y = Math.atan2(f.x, f.z);
    this.under.material.opacity = this.uo * k; if (this.beam) this.beam.material.opacity = .42 * k * k * this.uo; if (this.blob) this.blob.material.opacity = .85 * k;
    this.ground.visible = k > .01;
  }
}
