// Kodla qurulan maşınlar. data.js-dəki profil əyrilərindən kuzov toxunur, bütün hissələr bir torda birləşir:
// hər təpənin "kind" nömrəsi var, rəng, metallıq və işıq şeyderdə bu nömrəyə görə seçilir (1 maşın = 3 çəkiliş).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { CAR, DISC } from './physics.js';
import { EngineModel } from './eng3d.js';
import { bayParts, lidParts, struts } from './bay.js';
import { Addon } from './addon.js';
import { TEAM, MODELS, PAINTS, FINISHES, TRAILS, GLOWS, popsOf, digit5, SET0, WING0, wheelOf } from './data.js';

const K = { paint: 0, dark: 1, accent: 2, chrome: 3, head: 4, tail: 5, glass: 6, inside: 7, spoil: 8, tire: 9, rim: 10, disc: 11, brake: 12, helmet: 13, siren1: 14, siren2: 15, suit: 16, visor: 17, lamp: 18, gold: 19, topc: 20 }, KN = 21;
const KIT = ['', '', 'gt', 'lip', 'rally', 'lm', 'duck', 'dual', 'giga', 'triple', 'shark', 'wings']; // WINGS sırası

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
  const flare = z => (F.ffl || 0) * gauss(z, F.zf, .5) + (F.rfl || 0) * gauss(z, F.zr, .52); // genişlənmiş krılolar
  // s: 0 = sağ alt kənar, 0.5 = mərkəz xətti, 1 = sol alt kənar
  function body(z, s, o = 0) {
    const side = s < .5 ? -1 : 1, t = 1 - Math.abs(s - .5) * 2, w = width(z), ys = shoulder(z), yd = deck(z), full = sill(z); let lo = full, x, y;
    if (!F.open) for (const c of [F.zf, F.zr]) { const d = Math.abs(z - c); if (d < arch) lo = Math.max(lo, F.R - up + Math.sqrt(arch * arch - d * d)); }
    lo = Math.min(lo, ys - .02);
    if (t < .5) {
      const yy = lo + (ys - lo) * t * 2, h = (yy - full) / (ys - full || 1);
      x = w * (1 - .13 * Math.max(0, .45 - h) ** 1.4 * 2 - .09 * Math.max(0, h - .6) ** 1.6 * 2);
      x -= .075 * w * gauss(z, -.1, .75) * Math.sin(Math.PI * Math.min(1, h * 1.15)) * (F.open ? 0 : 1); // qapıdakı çuxur
      y = yy; if (F.ffl || F.rfl) x += flare(z) * Math.min(1, .45 + h);
    } else {
      const u = (t - .5) * 2, x0 = w * (1 - .09 * .4 ** 1.6 * 2); x = (x0 + (F.ffl || F.rfl ? flare(z) : 0)) * (1 - u);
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
  const inner = (z, s) => { const w = Math.min(.62, width(z) * .66), lo = sill(z) + .015, hi = S.tub && z > S.tub[0] - .015 && z < S.tub[1] + .015 ? S.tub[2] - .02 : Math.max(lo + .02, Math.min(shoulder(z), deck(z) - .04, shoulder(z - .15), shoulder(z + .15)) - .1), p = [[-w, hi], [-w, lo], [w, lo], [w, hi], [-w, hi]][Math.round(s * 4)]; return [p[0], p[1] + up, z]; };
  const zT = F.deck[0][0], zN = F.deck.at(-1)[0];
  const S = { flare, body, cabin, inner, deck: z => deck(z) + up, sh: z => shoulder(z) + up, width, sill: z => sill(z) + up, roof: z => roof(z) + up, cabW, zT, zN, arch, tub: null }; return S;
}

function loft(f, zs, ss, o = 0, hole) {
  const pos = [], uv = [], idx = [], n = ss.length;
  zs.forEach((z, i) => ss.forEach((s, j) => { pos.push(...f(z, s, o)); uv.push(j / (n - 1), i / (zs.length - 1)); }));
  for (let i = 0; i < zs.length - 1; i++) for (let j = 0; j < n - 1; j++) { if (hole && zs[i] > hole[0] - .001 && zs[i + 1] < hole[1] + .001 && ss[j] > hole[2] - .001 && ss[j + 1] < 1.001 - hole[2]) continue; const a = i * n + j, b = a + 1, c = a + n, d = c + 1; idx.push(a, b, c, b, d, c); }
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
  for (const k in parts) for (const g of parts[k]) { if (!g.index) g.setIndex([...Array(g.attributes.position.count).keys()]); /* daş formaları indekssiz gəlir */ g.setAttribute('kind', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(K[k]), 1)); all.push(g); }
  return mergeGeometries(all);
}

const cache = new Map(), NOKIT = [0, 0, 0, 0, 0, 0, WING0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], FLARE = [0, .075, .05, .035, .12];
const TOPC = [0, 0, 0, 0xf2e8d2, 0, 0xff8a10, 0, 0xff8fb8, 0x101216, 0xe0202c, 0xff5a08, 0, 0xe00a38];
// Heç bir maşının işlətmədiyi kuzov torlarını yaddaşdan silir (qarajda çox hissə sınayanda)
export function trimCars(views) { if (cache.size < 34) return; const live = new Set(views.filter(Boolean).map(v => v.b)); for (const [k, b] of cache) if (k[0] !== 'w' && !live.has(b)) { b.geo.dispose(); b.glass?.dispose(); cache.delete(k); } } // dam bəzəklərinin öz rəngi (TOPS sırası)
function build(m, q, wk = 0, top = 0, kit = NOKIT) { // q: 0 sadə, 1 orta, 2 ətraflı; wk: spoyler növü (0 = zavod); kit: [ön bufer, arxa bufer, ön krılo, arxa krılo, kapot, fara, spoylerin ölçüsü]
  const id = m + ':' + q + ':' + wk + ':' + top + ':' + kit; if (cache.has(id)) return cache.get(id);
  const [fb, rb, ffk, rfk, hd, hl, wz, yb, gz, rq, fn, dm, jl, pq, qr, ml, kf, nz, nc] = MODELS[m].form.open ? [kit[0], kit[1], 0, 0, 0, 0, kit[6], 0, 0, 0, 0, 0, 0, 0, kit[14], 0, 0, kit[17], kit[18]] : kit, F = { ...MODELS[m].form, ffl: FLARE[ffk], rfl: FLARE[rfk] }, S = shape(F), { body, cabin, deck, sh, width, sill, roof, zT, zN, arch } = S, PI = Math.PI, sd = [-1, 1], fine = q > 0;
  const P = { paint: [], dark: [], accent: [], chrome: [], head: [], tail: [], inside: [], spoil: [], brake: [], helmet: [], siren1: [], siren2: [], suit: [], visor: [], lamp: [], gold: [], topc: [] };
  const patch = (f, z0, z1, s0, s1, nz = 8, ns = 6, o = .008) => loft(f, range(z0, z1, Math.max(1, Math.round(nz * [.5, .8, 1][q]))), range(s0, s1, Math.max(2, Math.round(ns * [.5, .8, 1][q]))), o);
  const both = (f, z0, z1, s0, s1, ...r) => [patch(f, z0, z1, s0, s1, ...r), patch(f, z0, z1, 1 - s1, 1 - s0, ...r)];
  // Təkər tağlarının kənarında kəsiklər sıxlaşır ki, dairə hamar alınsın
  const zs = new Set(range(zT, zN, [22, 40, 60][q])), an = [6, 10, 14][q];
  if (!F.open) for (const c of [F.zf, F.zr]) for (let i = 0; i <= an; i++) zs.add(c + arch * Math.cos(PI * i / an));
  for (const e of [.015, .04, .08]) { zs.add(zN - e); zs.add(zT + e); }
  const [r0, r1] = F.rp, c1 = F.roof.at(-1)[0], drv = { x: F.open ? 0 : .34, z: F.open ? .12 : Math.min(.05, r1 - .25) }, ns = [16, 32, 48][q], sH = Math.round(.33 * ns) / ns;
  if (fine && !F.open) { const a = Math.max(F.zr + arch + .05, drv.z - .62), b = Math.min(c1 - .22, F.zf - arch - .04, drv.z + .8); S.tub = [a, b, sill(0) - (F.lift || 0) + .1]; zs.add(a); zs.add(b); }
  const T = S.tub, up = F.lift || 0;
  const zl = [...zs].sort((a, b) => a - b).filter((z, i, a) => !i || z - a[i - 1] > .008 || T && (z === T[0] || z === T[1]));
  P.paint.push(loft(body, zl, range(0, 1, ns), 0, T && [T[0], T[1], sH]), cap(body, zN, ns / 2, false), cap(body, zT, ns / 2, true));
  P.dark.push(loft(S.inner, [...range(zT + .06, zN - .06, 26), ...(T ? [T[0] - .02, T[0] - .01, T[1] + .01, T[1] + .02] : [])].sort((a, b) => a - b), [0, .25, .5, .75, 1]));
  if (T) { // salonun çuxuru: döşəmə, yan divarlar, ön panel, arxa divar
    const fl = T[2] + up, wall = z => loft((k, s) => { const p = body(z, s); return k ? [p[0], fl, z] : p; }, [0, 1], range(sH, 1 - sH, 12));
    P.inside.push(loft((z, s) => { const i = Math.round(s * 3), p = body(z, i < 2 ? sH : 1 - sH); return i % 3 ? [p[0], fl, z] : p; }, range(T[0], T[1], 8), [0, 1 / 3, 2 / 3, 1]), wall(T[0]), wall(T[1]));
    P.dark.push(box(1.16, .1, .2, 0, deck(T[1]) - .03, T[1] - .06)); P.chrome.push(box(.2, .012, .012, 0, deck(T[1]) - .04, T[1] - .165));
  }

  const c0 = F.roof[0][0], wF = width(zN), wR = width(zT), dy0 = deck(zT + .1), R = F.R, tw = F.tw || .3;
  let glass = null; const hatch = !F.open && c0 < zT + .4, head = F.open ? deck(0) + .14 : fine ? Math.min(roof(drv.z) - .185, Math.max(T[2] + up + .86, deck(-.3) + .3)) : Math.min(roof(drv.z) - .19, deck(-.3) + .3);
  if (F.open) {
    P.paint.push(loft(cabin, range(c0, c1, 18), range(0, 1, 12)));
    P.dark.push(patch(body, -.35, .5, .36, .64, 6, 6, .012));
    // Halo, asqı qolları, ön və arxa qanad
    const h = roof(-.55); P.dark.push(new THREE.TorusGeometry(.33, .035, 6, 18, PI).rotateX(-PI / 2).translate(0, h - .1, .02), rod(V3(0, h - .1, .35), V3(0, deck(.75), .78), .035));
    for (const s of sd) for (const z of [F.zf, F.zr]) for (const [y, dz] of [[R + .1, .22], [R - .08, -.22], [R - .08, .22]]) P.dark.push(rod(V3(s * width(z) * .8, y, z + dz), V3(s * (F.track - .1), y, z), .018));
    P.accent.push(box(1.84, .025, .34, 0, .17, zN - .08), box(1.5, .02, .2, 0, .25, zN - .22, -.25)); for (const s of sd) P.paint.push(box(.03, .24, .5, s * .92, .24, zN - .12));
  } else {
    if (!F.cage) glass = loft(cabin, range(F.cab ? r1 : c0 + .01, c1 - .01, F.cab ? 8 : [14, 24, 34][q]), range(F.cab ? .2 : 0, F.cab ? .8 : 1, [12, 20, 32][q])); // şüşə ayrıca tordur
    if (F.cage) { const y = roof(r0 + .2) + .06, a = [.62, deck(c0) - .04, c0 + .1], b = [.5, y, r0 + .1], c = [.5, y, r1], d = [.62, deck(c1 - .1) - .04, c1 - .1], v = (p, s) => V3(p[0] * s, p[1], p[2]); for (const s of sd) P.chrome.push(rod(v(a, s), v(b, s), .032), rod(v(b, s), v(c, s), .032), rod(v(c, s), v(d, s), .032)); for (const p of [b, c]) P.chrome.push(rod(v(p, -1), v(p, 1), .032)); P.chrome.push(rod(v(a, 1), v(b, -1), .024), rod(v(a, -1), v(b, 1), .024)); }
    else if (F.cab) { P.paint.push(patch(cabin, r1 - .02, r1 + .05, .2, .8, 2, 16, .014), ...both(cabin, r1, c1 - .06, .2, .235, 10, 2, .012)); for (const s of sd) P.chrome.push(new THREE.TorusGeometry(.17, .024, 6, 16, PI).translate(s * .34, deck(drv.z - .62) + .06, drv.z - .58), box(.05, .16, .05, s * .34 - .17, deck(drv.z - .62), drv.z - .58), box(.05, .16, .05, s * .34 + .17, deck(drv.z - .62), drv.z - .58)); P.dark.push(patch(body, c0 - .1, Math.min(drv.z - .66, T ? T[0] : 0), .3, .7, 4, 8, .03)); }
    else P.paint.push(patch(cabin, r0, r1, .262, .738, 12, 16, .012), ...both(cabin, c0 + .05, r0, .262, .345, 8, 3, .012), ...both(cabin, r1, c1 - .06, .256, .285, 10, 2, .012));
    const len = c1 - c0;
    if (F.wing !== 'lm' && !F.cab) P.paint.push(...both(cabin, c0 + .04, c0 + len * (F.four ? .13 : .2), .03, .27, 5, 5, .012));
    if (F.four) P.dark.push(...both(cabin, -.36, -.28, .03, .262, 1, 5, .012));
    if (F.box) { P.paint.push(...both(cabin, c0 + .04, -.3, .02, .27, 12, 5, .012)); P.accent.push(...both(cabin, c0 + .1, -.36, .08, .125, 12, 2, .02)); P.dark.push(...both(cabin, -.98, -.96, .03, .24, 1, 4, .018)); }
    if (F.rib) { for (let z = c0 + .5; z < r1 - .2; z += .62) P.paint.push(...both(cabin, z, z + .1, .02, .27, 1, 5, .012)); P.paint.push(...both(cabin, c0 + .05, r1, .215, .27, 12, 2, .012)); P.dark.push(...both(cabin, c0 + .1, r1, .03, .045, 12, 1, .018)); }
    if (F.bright && fine) P.chrome.push(...both(cabin, c0 + .15, c1 - .12, .018, .034, 16, 1, .016));
    if (!T) P.inside.push(patch(body, c0 + .1, c1 - .1, .31, .69, 10, 8, .006)); else { P.dark.push(patch(body, T[1], c1 - .04, .31, .69, 4, 10, .006)); if (c0 + .1 < T[0] - .05 && !F.cab) P.dark.push(patch(body, c0 + .1, T[0], .31, .69, 6, 8, .006)); }
    if (fine) { // oturacaqlar, sükan, silgəclər
      for (const s of sd) P.inside.push(box(.42, .62, .12, s * .34, head - .36, drv.z - .24, -.16), box(.42, .12, .46, s * .34, head - .72, drv.z + .02, -.1), box(.22, .15, .08, s * .34, head + .03, drv.z - .27, -.16), ...sd.map(k => box(.06, .5, .2, s * .34 + k * .2, head - .38, drv.z - .18, -.16)));
      P.dark.push(...sd.map(s => box(.5, .014, .022, s * .28, roof(c1 - .13) + .02, c1 - .12, .4, s * .12)).slice(F.cage ? 2 : 0));
    }
    if (!gz) P.paint.push(...sd.map(s => new THREE.SphereGeometry(.1, fine ? 14 : 8, fine ? 10 : 6).scale(1.25, .8, .55).translate(s * (F.cw.at(-1)[1] + .26), deck(c1 - .5) + .1, c1 - .5)));
    if (gz < 3) P.dark.push(...sd.map(s => box(.16, .03, .05, s * (F.cw.at(-1)[1] + .13), deck(c1 - .5) + .06, c1 - .5)));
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
  if (hl) { // seçilmiş faralar: arxa işıqlar maşının özününkü qalır
    const y = sh(zN - .12) - .02, x = width(zN - .12) * .72, z = zN - .05, H = hl === 5 ? P.lamp : P.head, lamp = (a, b, r, c = z) => { P.dark.push(cyl(r + .02, r + .035, .12, 18, a, b, c - .02, PI / 2)); H.push(new THREE.SphereGeometry(r, 14, 8).scale(1, 1, .5).translate(a, b, c + .035)); };
    for (const s of sd) { if (hl === 1) { lamp(s * x, y, .1); lamp(s * (x - .23), y - .02, .075); } if (hl === 3) { P.dark.push(box(.42, .12, .1, s * (x - .06), y + .01, z, 0, 0, s * .34)); H.push(box(.36, .055, .05, s * (x - .06), y - .005, z + .045, 0, 0, s * .34)); } if (hl === 4) for (let i = 0; i < 4; i++) { P.dark.push(box(.11, .12, .1, s * (x - i * .12), y - .01, z)); H.push(box(.078, .078, .05, s * (x - i * .12), y - .01, z + .045)); } if (hl === 5) { lamp(s * x, y + .01, .115); lamp(s * (x - .27), y - .05, .09); } }
    if (hl === 2) { H.push(patch(body, zN - .07, zN - .025, .16, .84, 2, 30, .02)); for (const s of sd) H.push(box(.03, .13, .03, s * x, y - .06, z + .05)); }
    if (F.round || F.square) for (const s of sd) P.tail.push(box(.22, .13, .04, s * (wR - .17), sh(zT) - .08, zT - .012)); else P.tail.push(patch(body, zT + .012, zT + .046, .215, .785, 2, 26, .014), ...both(body, zT + .03, zT + .17, .19, .235, 3, 3, .014));
  } else if (F.round || F.square) {
    const y = sh(zN) - .02, x = width(zN - .1) * .74, z = zN - .06;
    for (const s of sd) if (F.round) { P.chrome.push(cyl(.125, .125, .1, 20, s * x, y + .06, z - .02, PI / 2)); P.head.push(new THREE.SphereGeometry(.105, 14, 8).scale(1, 1, .5).translate(s * x, y + .06, z + .03)); P.tail.push(cyl(.07, .07, .05, 14, s * width(zT + .05) * .7, sh(zT) + .02, zT - .005, PI / 2)); }
    else { P.chrome.push(box(.34, .2, .04, s * (wF - .2), y - .08, zN + .005)); P.head.push(box(.3, .16, .04, s * (wF - .2), y - .08, zN + .015)); P.tail.push(box(.24, .17, .04, s * (wR - .16), sh(zT) - .12, zT - .012)); }
  } else if (F.open) { P.tail.push(box(.12, .1, .03, 0, .42, zT - .01)); } else {
    P.head.push(...both(body, zN - .34, zN - .1, .225, .29, 6, 5, .012), ...both(body, zN - .2, zN - .03, .17, .21, 4, 3, .012));
    P.tail.push(patch(body, zT + .012, zT + .046, .215, .785, 2, 26, .014), ...both(body, zT + .03, zT + .17, .19, .235, 3, 3, .014));
  }
  // Egzozun ucluğu: növü qarajdan və ya mühərrik redaktorundan gəlir, karbon və ya xrom olur
  const tipOn = (x, y, z) => { const A = P[nc ? 'dark' : 'chrome'], s = Math.sign(x) || 1, n = fine ? 18 : 9, tube = (r, l, a, b, c, r2 = r) => A.push(cyl(r, r2, l, n, a, b, c, PI / 2, 0, true)), ring = (r, a, b, c, kx = 1, ky = 1) => A.push(new THREE.TorusGeometry(r, .012, 5, n).scale(kx, ky, 1).translate(a, b, c)), hole = (r, a, b, c, kx = 1, ky = 1) => P.dark.push(new THREE.CircleGeometry(r * .94, n).rotateY(PI).scale(kx, ky, 1).translate(a, b, c));
    if (nz === 1) { tube(.108, .22, x, y, z - .05); ring(.108, x, y, z - .16); hole(.1, x, y, z + .02); } if (nz === 2) for (const k of [-.08, .08]) { tube(.068, .2, x + k, y, z - .04); ring(.068, x + k, y, z - .14); hole(.064, x + k, y, z + .02); }
    if (nz === 3) { const g = cyl(.092, .092, .26, n, 0, 0, 0, PI / 2, 0, true), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getZ(i) < 0) p.setZ(i, p.getZ(i) + p.getY(i) * -.9); g.computeVertexNormals(); A.push(g.translate(x, y, z - .04)); hole(.086, x, y, z + .04); } if (nz === 4) { A.push(cyl(.09, .09, .2, n, 0, 0, 0, PI / 2, 0, true).scale(1.55, .78, 1).translate(x, y, z - .04)); ring(.09, x, y, z - .14, 1.55, .78); hole(.086, x, y, z + .03, 1.55, .78); }
    if (nz === 5) { for (const k of [-1, 1]) A.push(box(.016, .12, .2, x + k * .12, y, z - .04), box(.25, .016, .2, x, y + k * .055, z - .04)); P.dark.push(box(.22, .1, .01, x, y, z + .03)); } if (nz === 6) { A.push(rod(V3(x, y, z + .05), V3(x, y + .02, z - .12), .05), rod(V3(x, y + .01, z - .11), V3(x + s * .02, y + .5, z - .2), .055), cyl(.062, .055, .05, n, x + s * .02, y + .5, z - .2)); }
    if (nz === 7) for (const [a, b] of [[-.085, -.03], [.085, -.03], [0, .065]]) { tube(.056, .2, x + a, y + b, z - .04); ring(.056, x + a, y + b, z - .14); hole(.052, x + a, y + b, z + .02); } };
  // Egzoz: alov da buradan çıxır
  const ex = []; { const y = F.open ? .5 : sill(zT) + .04, n = F.ex; for (let i = 0; i < n; i++) { const x = n === 1 ? (F.open ? 0 : -wR * .5) : n === 2 ? (i ? 1 : -1) * wR * .55 : (i < 2 ? -1 : 1) * (.3 + (i % 2) * .2); ex.push([x, y, zT - .05]); if (nz) { if (n < 4 || i % 2 === 0) tipOn(x + (n > 3 ? Math.sign(x) * .1 : 0), y, zT); } else P[nc ? 'dark' : 'chrome'].push(cyl(.07, .08, .16, fine ? 16 : 8, x, y, zT - .02, PI / 2, 0, true)); } }
  // Qanadlar: ayrıca "spoil" hissəsi, rəngi seçilir
  const wd0 = P.dark.length; { const W = wk ? KIT[wk] : F.wing, yb = hatch ? roof(r0 + .05) : dy0, z0 = hatch ? r0 - .16 : zT, px = Math.min(.5, wR * .62), SP = P.spoil, plates = (h, d, x, y, z) => SP.push(...sd.map(s => box(.03, h, d, s * x, y, z)));
    const post = (y1, z, x = px) => P.dark.push(...sd.map(s => box(.045, y1 - yb + .05, .09, s * x, (yb - .05 + y1) / 2, z)));
    if (W === 'gt') { const y = yb + .34; SP.push(box(1.7, .035, .36, 0, y, z0 + .18, .13)); plates(.2, .44, .86, y - .05, z0 + .18); post(y, z0 + .22); }
    if (W === 'lip') { SP.push(box(1.55, .03, .24, 0, yb + .13, z0 + .12, .16)); post(yb + .13, z0 + .16, Math.min(.45, px)); }
    if (W === 'rally') { const y = hatch && wk ? yb + .3 : Math.max(roof(r0) - .02, dy0 + .3); SP.push(box(1.5, .04, .34, 0, y, z0 + .2, .16), box(1.5, .03, .2, 0, y - .2, z0 + .26, .1)); plates(.4, .4, .75, y - .1, z0 + .22); post(y, z0 + .26); }
    if (W === 'lm') { const y = yb + .42; SP.push(box(1.86, .035, .34, 0, y, z0 + .16, .12)); plates(.5, .5, .93, y - .18, z0 + .2); if (wk || F.engine) post(y, z0 + .2); }
    if (W === 'f1') { SP.push(box(1.36, .035, .32, 0, .98, zT + .02, .2), box(1.36, .025, .2, 0, 1.08, zT - .08, .5)); plates(.52, .5, .68, .88, zT + .02); P.dark.push(box(.07, .5, .14, 0, .74, zT + .08)); }
    if (W === 'duck') SP.push(box(wR * 1.72, .05, .3, 0, yb + .08, z0 + .13, .42), box(wR * 1.72, .09, .04, 0, yb + .03, z0 + .02));
    if (W === 'dual') { const y = yb + .3; SP.push(box(1.62, .035, .34, 0, y, z0 + .2, .12), box(1.62, .03, .22, 0, y + .17, z0 + .06, .34)); plates(.36, .46, .82, y + .06, z0 + .15); post(y, z0 + .22); }
    if (W === 'giga') { const y = yb + .62; SP.push(box(1.98, .045, .5, 0, y, z0 + .14, .14), box(1.98, .03, .16, 0, y + .1, z0 - .1, .5)); plates(.42, .7, .99, y - .06, z0 + .12); post(y, z0 + .2, Math.min(.6, px)); }
    if (W === 'triple') { const y = yb + .26; for (let i = 0; i < 3; i++) SP.push(box(1.7 - i * .12, .03, .3 - i * .04, 0, y + i * .17, z0 + .2 - i * .09, .12 + i * .1)); plates(.52, .5, .85, y + .15, z0 + .14); post(y, z0 + .24); }
    if (W === 'shark') { const y = hatch ? roof(r0) : dy0; for (let i = 0; i < 6; i++) SP.push(box(.05, .13, .82 - i * .12, 0, y + .06 + i * .11, z0 + .42 - i * .1)); SP.push(...sd.map(s => box(.05, .26, .36, s * wR * .8, y + .12, z0 + .22, .3))); }
    if (W === 'wings') for (const s of sd) for (let i = 0; i < 4; i++) SP.push(box(.62 - i * .1, .035, .22, s * (.5 + i * .3), yb + .12 + i * .2, z0 + .34 - i * .1, 0, s * .25, s * (.42 + i * .16)));
    if (F.spoil && !wk) SP.push(hatch ? box(wR * 1.45, .035, .28, 0, roof(r0) + .005, r0 - .12, -.05) : box(wR * 1.75, .05, .16, 0, dy0 + .06, zT + .1, .3));
  }
  { // Spoylerin ölçüsü və uzunluğu: qanad dayaqları ilə birlikdə böyüyür
    const a = digit5(wz, 0), b = digit5(wz, 1); if (a || b) { const yb = hatch ? roof(r0 + .05) : dy0, zb = (hatch ? r0 - .16 : zT) + .32, kx = 1 + a * .09, ky = 1 + a * .16, kz = 1 + b * .22; for (const g of [...P.spoil, ...P.dark.slice(wd0)]) g.translate(0, -yb, -zb).scale(kx, ky, kz).translate(0, yb, zb); } }
  // Kapot, buferlər və krılolar
  { const h0 = c1 + .05, h1 = zN - .24, hm = (h0 + h1) / 2, hl2 = h1 - h0, gh = sh(zN) - sill(zN), ys = sill(zN), yt = sill(zT);
    if (hd === 1) P.paint.push(box(.54, .1, Math.min(.72, hl2 * .8), 0, deck(hm) + .035, hm, .03)), P.dark.push(box(.47, .065, .03, 0, deck(hm + hl2 * .36) + .045, hm + Math.min(.36, hl2 * .4)));
    if (hd === 2) for (let i = 0; i < 6; i++) { const z = h0 + hl2 * (.24 + i * .1); P.dark.push(...both(body, z, z + .035, .34, .455, 1, 5, .014)); }
    if (hd === 3) { P.paint.push(patch(body, h0 + .02, h1 - .1, .38, .62, 8, 10, .06)); P.dark.push(box(.42, .045, .03, 0, deck(h0 + .02) + .03, h0 + .015)); }
    if (hd === 4) { const z = hm + hl2 * .08, y = deck(z); P.dark.push(cyl(.17, .19, .1, 20, 0, y + .04, z), cyl(.115, .115, .16, 18, .02, y + .13, z, PI / 2)); P.chrome.push(new THREE.TorusGeometry(.13, .028, 8, 20).translate(.02, y + .13, z + .08), rod(V3(-.02, y + .1, z), V3(-.34, y, z - .1), .05)); P.brake.push(cyl(.04, .04, .06, 8, .02, y + .13, z + .06, PI / 2)); }
    if (hd === 5) P.dark.push(patch(body, h0, h1, .3, .7, 10, 18, .012));
    if (fb === 1 || fb === 2) { P.dark.push(box(wF * 2.02, .03, .42, 0, ys - .025, zN + .02), ...sd.map(s => box(.02, .1, .3, s * wF * .98, ys + .025, zN - .02))); P.accent.push(...sd.map(s => rod(V3(s * wF * .5, ys - .02, zN + .19), V3(s * wF * .5, ys + gh * .5, zN + .02), .012))); }
    if (fb === 2) for (const s of sd) for (const [y, z] of [[ys + gh * .35, zN - .16], [ys + gh * .75, zN - .26]]) P.accent.push(box(.17, .018, .24, s * (width(z) + .05), y, z, .22, 0, s * -.14));
    if (fb === 3) { P.dark.push(box(wF * 1.72, gh * .74, .07, 0, ys + gh * .44, zN + .01)); P.accent.push(box(wF * 1.76, .028, .09, 0, ys + gh * .84, zN + .015), box(wF * 1.76, .028, .09, 0, ys + gh * .05, zN + .015), ...sd.map(s => box(.028, gh * .8, .09, s * wF * .88, ys + gh * .44, zN + .015))); for (let i = -3; i <= 3; i++) P.chrome.push(box(.014, gh * .7, .02, i * wF * .22, ys + gh * .44, zN + .052)); }
    if (fb === 5) P.paint.push(box(wF * 1.96, .05, .34, 0, ys - .005, zN + .03, .07), ...sd.map(s => box(.05, .11, .26, s * wF * .96, ys + .05, zN - .01, 0, s * .12)));
    if (rb === 1 || rb === 2) { const k = rb === 2 ? 1.5 : 1; P.dark.push(box(wR * 1.7, .03, .4 * k, 0, yt + .02, zT + .02, .3)); for (let i = -3; i <= 3; i++) P.dark.push(box(.022, .16 * k, .42 * k, i * wR * .25, yt - .01, zT + .02, .28)); if (rb === 2) P.accent.push(...sd.map(s => box(.03, .28, .5, s * wR * .88, yt + .05, zT - .02, .15)), box(wR * 1.72, .022, .05, 0, yt + .1, zT - .24)); }
    if (rb === 3) { const y = yt + .13; P.chrome.push(rod(V3(-wR * .85, y, zT - .1), V3(wR * .85, y, zT - .1), .035), rod(V3(-wR * .7, y + .17, zT - .08), V3(wR * .7, y + .17, zT - .08), .028)); for (const s of sd) P.chrome.push(rod(V3(s * wR * .85, y, zT - .1), V3(s * wR * .7, y + .17, zT - .08), .028), rod(V3(s * wR * .5, y, zT - .1), V3(s * wR * .5, y + .02, zT + .16), .028)); P.dark.push(box(wR * 1.5, .22, .06, 0, y + .06, zT - .005)); }
    if (rb === 4) for (const s of sd) for (let i = 0; i < 4; i++) P.dark.push(box(.3, .022, .05, s * wR * .66, yt + .1 + i * .055, zT - .012, 0, 0, s * .1)); if (rb === 4) P.accent.push(...sd.map(s => box(.34, .02, .05, s * wR * .66, yt + .33, zT - .012, 0, 0, s * .1)));
    for (const [k, z, r] of [[ffk, F.zf, 0], [rfk, F.zr, 1]]) { if (!k) continue; const w = width(z) + FLARE[k];
      if (k === 2 || k === 4) P.dark.push(...sd.map(s => new THREE.TorusGeometry(arch + .035, k === 2 ? .034 : .042, 6, 22, PI).rotateY(PI / 2).translate(s * (w - .055), R, z))); if (k === 2 && fine) for (const s of sd) for (let i = 1; i < 8; i++) { const a = PI * i / 8; P.chrome.push(new THREE.SphereGeometry(.013, 6, 5).translate(s * (w + .006), R + Math.sin(a) * (arch + .04), z + Math.cos(a) * (arch + .04))); }
      if (k === 3 && !r) for (let i = 0; i < 5; i++) { const zz = z - .2 + i * .1; P.dark.push(...both(body, zz, zz + .035, .27, .35, 1, 4, .014)); } if (k === 3 && r) P.dark.push(...sd.map(s => box(.05, .2, .26, s * (width(z + arch + .1) + .01), sh(z) - .17, z + arch + .13, 0, s * .16)));
      if (k === 4) P.accent.push(...sd.map(s => box(.05, .05, .4, s * (w - .02), R + .02, z - Math.sign(z) * (arch + .18)))); } }
  // Yan yubka, güzgü, barmaqlıq, arxa fənər, dam, jalüz, palçıqlıq, qarmaq, yan zolaq, kapot qıfılı
  if (!F.open) {
    const zm = (F.zf + F.zr) / 2, Ls = F.zf - F.zr - arch * 2, xs = width(zm) * .93, ys = sill(zm), mx = F.cw.at(-1)[1], mz = c1 - .5, my = deck(mz), gh = sh(zN) - sill(zN), gy = sill(zN) + gh * .52, gw = wF * 1.34, gH = gh * .46, gz0 = zN + (fb === 3 ? .06 : .034), capped = !F.cab && !F.cage;
    if (yb === 1) P.paint.push(...sd.map(s => box(.11, .1, Ls * 1.02, s * (xs + .01), ys + .01, zm)), ...sd.map(s => box(.14, .035, .3, s * (xs + .05), ys - .03, F.zr + arch + .17, 0, s * -.12))); if (yb === 2) { P.dark.push(...sd.map(s => box(.26, .02, Ls * 1.04, s * (xs + .05), ys - .045, zm)), ...sd.flatMap(s => [-.46, .46].map(k => box(.015, .1, .22, s * (xs + .17), ys - .005, zm + k * Ls)))); P.accent.push(...sd.map(s => box(.014, .024, Ls * .98, s * (xs + .18), ys - .045, zm))); }
    if (yb === 3) { P.paint.push(...sd.map(s => box(.1, .12, Ls, s * xs, ys + .02, zm))); for (let i = 0; i < 4; i++) P.dark.push(...sd.map(s => box(.02, .07, .09, s * (xs + .048), ys + .025, F.zr + arch + .14 + i * .13, .45))); P.accent.push(...sd.map(s => box(.012, .018, Ls * .96, s * (xs + .052), ys - .03, zm))); } if (yb === 4) for (const s of sd) { P.chrome.push(rod(V3(s * (xs + .11), ys - .03, zm - Ls * .5), V3(s * (xs + .11), ys - .03, zm + Ls * .5), .04)); for (const k of [-.38, 0, .38]) P.dark.push(rod(V3(s * (xs - .05), ys + .01, zm + k * Ls), V3(s * (xs + .11), ys - .03, zm + k * Ls), .022)); P.dark.push(box(.07, .01, Ls * .5, s * (xs + .11), ys + .012, zm)); }
    for (const s of sd) { if (gz === 1) { P.paint.push(box(.22, .085, .09, s * (mx + .27), my + .1, mz, 0, s * .22)); P.accent.push(box(.2, .014, .095, s * (mx + .27), my + .056, mz, 0, s * .22)); } if (gz === 2) P.dark.push(new THREE.SphereGeometry(.1, fine ? 14 : 8, fine ? 10 : 6).scale(1.35, .74, .6).translate(s * (mx + .27), my + .1, mz)); if (gz === 3) { P.dark.push(rod(V3(s * (mx + .02), my + .02, mz), V3(s * (mx + .2), my + .15, mz), .012)); P.accent.push(cyl(.075, .05, .1, fine ? 18 : 9, s * (mx + .24), my + .16, mz, PI / 2)); P.chrome.push(cyl(.064, .064, .012, fine ? 18 : 9, s * (mx + .24), my + .16, mz - .052, PI / 2)); } if (gz === 4) { P.dark.push(box(.24, .018, .05, s * (mx + .15), my + .1, mz, 0, 0, s * .14), box(.1, .05, .12, s * (mx + .29), my + .125, mz)); P.head.push(box(.05, .014, .01, s * (mx + .29), my + .125, mz + .063)); } }
    if (rq) { P.dark.push(box(gw, gH, .03, 0, gy, gz0 - .01)); const g = gz0 + .012; if (rq === 1) { for (let i = -7; i <= 7; i++) for (const k of [-1, 1]) P.chrome.push(box(.008, gH * 1.2, .01, i * gw / 16, gy, g, 0, 0, k * .5)); } if (rq === 2) for (let i = -7; i <= 7; i++) P.chrome.push(box(.022, gH * .96, .03, i * gw / 15.4, gy, g)); if (rq === 3) for (let i = 0; i < 4; i++) P.paint.push(box(gw * .98, gH * .1, .035, 0, gy + (i - 1.5) * gH * .25, g, .3)); if (rq === 4) { const r = gH / 6.2; for (let j = 0; j < 3; j++) for (let i = 0, q = Math.floor(gw / (r * 2)); i < q - (j & 1); i++) P.accent.push(new THREE.TorusGeometry(r * .98, .006, 4, 6).rotateZ(PI / 6).translate((i - (q - 1 - (j & 1)) / 2) * r * 2, gy + (j - 1) * r * 1.8, g)); } if (rq === 5) P.paint.push(box(gw * 1.01, gH * 1.02, .05, 0, gy, g - .01)); if (rq !== 5) P.chrome.push(box(gw * 1.03, .016, .036, 0, gy + gH / 2, g), box(gw * 1.03, .016, .036, 0, gy - gH / 2, g), ...sd.map(s => box(.016, gH, .036, s * gw * .51, gy, g))); }
    if (fn) { P.tail.length = 0; const y = sh(zT) - .1, z = zT - .012, x = wR - .2, D = (w, h, a, b, r = 0) => { P.dark.push(box(w + .05, h + .05, .03, a, b, z + .006, 0, 0, r)); P.tail.push(box(w, h, .035, a, b, z - .008, 0, 0, r)); };
      if (fn === 1) { P.dark.push(box(wR * 1.72, .085, .03, 0, y, z + .006)); P.tail.push(box(wR * 1.66, .03, .035, 0, y, z - .008), ...sd.map(s => box(.05, .11, .035, s * wR * .82, y - .03, z - .008))); } for (const s of sd) { if (fn === 2) for (const a of [0, .21]) { P.dark.push(cyl(.088, .088, .04, fine ? 20 : 10, s * (x - a), y, z + .004, PI / 2)); P.tail.push(new THREE.TorusGeometry(.062, .017, 6, fine ? 20 : 10).translate(s * (x - a), y, z - .016), cyl(.024, .024, .02, 10, s * (x - a), y, z - .014, PI / 2)); } if (fn === 3) for (const b of [-.035, .035]) D(.36, .018, s * (x - .06), y + b); if (fn === 4) for (let i = 0; i < 3; i++) D(.085, .15, s * (x - i * .125), y - .01); if (fn === 5) { D(.34, .05, s * (x - .05), y, s * .3); P.tail.push(box(.13, .022, .035, s * (x - .17), y - .09, z - .008, 0, 0, s * .3)); } } }
    if (dm && capped) { const z = (r0 + r1) / 2, y = roof(z), l = r1 - r0, zA = r1 - Math.min(.34, l * .3), yA = roof(zA); if (dm === 1) P.paint.push(box(.44, .12, .46, 0, yA + .05, zA - .06, .05)), P.dark.push(box(.38, .08, .02, 0, yA + .06, zA + .172)); if (dm === 2) P.dark.push(...[-.28, .28].flatMap(k => [box(1.16, .03, .07, 0, roof(z + k * l) + .075, z + k * l), ...sd.map(s => box(.06, .08, .09, s * .52, roof(z + k * l) + .035, z + k * l))])); if (dm === 3) { const g = box(.05, .17, .3, 0, .07, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > .1) { p.setZ(i, p.getZ(i) * .22 - .1); p.setX(i, p.getX(i) * .4); } g.computeVertexNormals(); P.paint.push(g.translate(0, roof(r0 + .12), r0 + .2)); } if (dm === 4) { const a = r1 - .05, q = roof(a) + .07; P.dark.push(box(1.02, .085, .09, 0, q, a), ...sd.map(s => box(.04, .1, .06, s * .46, q - .05, a))); for (let i = -5; i <= 5; i++) P.head.push(box(.07, .05, .015, i * .088, q, a + .05)); } if (dm === 5) { P.dark.push(new THREE.SphereGeometry(.5, fine ? 18 : 10, fine ? 12 : 7).scale(.86, .3, Math.min(1.5, l * .95)).translate(0, y + .2, z), ...[-.25, .25].map(k => box(1.02, .03, .06, 0, roof(z + k * l) + .05, z + k * l))); P.chrome.push(box(.3, .02, .012, 0, y + .2, z - Math.min(.75, l * .47))); } }
    if (jl && capped && !F.bed && r0 - c0 > .22) { const A = [0, P.dark, P.paint, P.accent][jl], n = Math.max(4, Math.min(8, Math.round((r0 - c0) * 9))), q = (r0 - c0 - .14) / n; for (let i = 0; i < n; i++) { const z = c0 + .08 + i * q; A.push(patch(cabin, z, z + q * .52, .345, .655, 1, 10, .04)); } A.push(...both(cabin, c0 + .06, r0 - .04, .335, .35, 4, 1, .034)); }
    if (pq) for (const [z, w] of [[F.zf, tw], [F.zr, tw]]) P[['', 'dark', 'brake', 'accent', 'chrome'][pq]].push(...sd.map(s => box(Math.max(.2, w * .9), R * .95, .018, s * (width(z) - w * .5), R * .72, z - arch - .035, .08)));
    { const hook = (x, y, z, d) => { P.brake.push(new THREE.TorusGeometry(.05, .014, 6, fine ? 16 : 9).rotateY(PI / 2).translate(x, y, z + d * .09)); P.dark.push(cyl(.016, .016, .08, 8, x, y, z + d * .02, PI / 2)); }; if (qr === 1 || qr === 3) hook(wF * .5, sill(zN) + gh * .22, zN + .02, 1); if (qr === 2 || qr === 3) hook(-wR * .32, sill(zT) + .16, zT, -1); if (qr === 4) { P.accent.push(box(.06, .018, .2, wF * .5, sill(zN) + gh * .2, zN + .1, .5)); P.brake.push(box(.065, .02, .04, wF * .5, sill(zN) + gh * .2 - .045, zN + .19, .5)); } }
    if (ml) P[['', 'dark', 'chrome', 'accent'][ml]].push(...both(body, F.zr + arch + .06, F.zf - arch - .06, .135, .158, 14, 1, .013));
    if (kf) for (const s of sd) { const z = zN - .36, [x, y] = body(z, s > 0 ? .615 : .385); if (kf === 1) { P.chrome.push(cyl(.026, .03, .014, fine ? 16 : 8, x, y + .004, z), cyl(.008, .008, .05, 6, x, y + .024, z), rod(V3(x - .03, y + .036, z), V3(x + .03, y + .036, z), .004)); } else { P.accent.push(patch(body, z - .2, z + .2, s > 0 ? .605 : .375, s > 0 ? .625 : .395, 6, 1, .02)); P.chrome.push(box(.06, .016, .05, x, y + .026, z)); } }
  }
  if (F.fin) P.paint.push(box(.025, .34, 1.1, 0, roof(-1.1) - .02, -1.45));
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
  // Xüsusi hissələr: işıq zolağı, taksi lövhəsi, sayrışan işıqlar, qoruyucu, nərdivan, açıq mühərrik, qaz boruları
  if (F.strip) P.head.push(patch(body, zN - .05, zN - .02, .2, .8, 2, 26, .014));
  if (F.taxi) { const y = roof(-.35); P.lamp.push(box(.46, .13, .15, 0, y + .09, -.35)); P.dark.push(box(.52, .035, .2, 0, y + .015, -.35)); }
  if (F.siren) { const z = Math.min(r1 - .12, 0), y = roof(z) + .02; P.dark.push(box(1.12, .035, .24, 0, y, z)); P.siren1.push(box(.44, .1, .19, .31, y + .06, z)); P.siren2.push(box(.44, .1, .19, -.31, y + .06, z)); P.head.push(box(.14, .08, .16, 0, y + .055, z)); }
  if (F.bull || fb === 4) { const y0 = sill(zN) + .02, y1 = sh(zN) + .1, x = wF * .5, z = zN + .1; for (const s of sd) P.dark.push(box(.06, y1 - y0, .06, s * x, (y0 + y1) / 2, z), rod(V3(s * x, y1 - .05, z), V3(s * wF * .95, y1 - .22, z - .08), .025)); for (const y of [y1, (y0 + y1) / 2]) P.dark.push(rod(V3(-x - .05, y, z), V3(x + .05, y, z), .03)); }
  if (F.ladder) { const y = roof(-.8) + .12, z = (r0 + r1) / 2 - .25, l = r1 - r0 + .1; for (const s of sd) P.chrome.push(box(.05, .07, l, s * .26, y, z), box(.05, .14, .05, s * .26, y - .07, z - l * .4), box(.05, .14, .05, s * .26, y - .07, z + l * .32)); for (let i = 0; i < 9; i++) P.chrome.push(box(.5, .035, .035, 0, y, z + (i / 8 - .5) * l * .94)); }
  if (F.engine) { const z = Math.min(1.15, F.zf - .15), y = deck(z); P.dark.push(box(.42, .22, .62, 0, y + .06, z)); P.chrome.push(box(.26, .1, .5, 0, y + .21, z), box(.34, .13, .3, 0, y + .32, z + .02)); P.brake.push(box(.28, .07, .03, 0, y + .33, z + .175)); for (const s of sd) for (let i = 0; i < 4; i++) P.chrome.push(rod(V3(s * .2, y + .1, z + .24 - i * .16), V3(s * .42, y - .02, z + .16 - i * .16), .028)); }
  if (F.stack) for (const s of sd) { const z = c0 - .16, y0 = deck(z) - .05, y1 = roof(r0) + .22; P.chrome.push(cyl(.055, .055, y1 - y0, 12, s * .66, (y0 + y1) / 2, z)); P.dark.push(cyl(.075, .075, .4, 12, s * .66, y0 + .5, z)); }
  // Sürücü: dəbilqə, şüşəlik, geyim, sükanı tutan əllər, kəmərlər
  { const x = drv.x, y = head, z = drv.z, at = (a, b, c) => V3(x + a, y + b, z + c), ball = (r, a, b, c, n = 10) => new THREE.SphereGeometry(r, n, Math.max(5, n - 3)).translate(x + a, y + b, z + c), hs = fine ? 18 : 8;
    P.helmet.push(new THREE.SphereGeometry(.145, hs, fine ? 14 : 6).scale(.92, 1, 1.08).translate(x, y, z));
    P.visor.push(new THREE.SphereGeometry(.149, fine ? 14 : 6, fine ? 5 : 2, PI / 2 - 1.05, 2.1, PI * .37, PI * .2).scale(.93, 1, 1.09).translate(x, y, z));
    if (fine) { P.helmet.push(box(.13, .055, .05, x, y - .085, z + .125, -.2)); P.visor.push(new THREE.TorusGeometry(.15, .012, 4, 14, PI).rotateY(PI / 2).scale(1, 1, 1.08).translate(x, y + .004, z)); }
    P.suit.push(ball(.09, -.17, -.23, -.03), ball(.09, .17, -.23, -.03), new THREE.CylinderGeometry(.19, .15, F.open || !fine ? .16 : .44, fine ? 14 : 8).scale(1, 1, .62).rotateX(-.12).translate(x, y - (F.open || !fine ? .26 : .4), z - .05), cyl(.06, .07, .12, 8, x, y - .16, z - .01));
    if (fine) {
      const w = F.open ? .3 : .42, hy = F.open ? -.2 : -.32;
      for (const s of sd) P.suit.push(rod(at(s * .19, -.24, -.02), at(s * .25, F.open ? -.28 : -.42, w * .45), .052), ball(.052, s * .25, F.open ? -.28 : -.42, w * .45, 8), rod(at(s * .25, F.open ? -.28 : -.42, w * .45), at(s * .135, hy, w), .042)), P.dark.push(ball(.05, s * .14, hy, w, 8)), P.accent.push(box(.036, .34, .012, x + s * .075, y - (F.open ? .26 : .38), z + (F.open ? .05 : .075), -.12));
      if (!F.open) for (const s of sd) P.suit.push(rod(at(s * .09, -.62, 0), at(s * .12, -.5, .34), .07), rod(at(s * .12, -.5, .34), at(s * .1, -.74, .62), .055));
      P.dark.push(new THREE.TorusGeometry(.15, .018, 6, 18).rotateX(-.45).translate(x, y + hy, z + w + .02), box(.27, .03, .02, x, y + hy, z + w + .02, -.45), rod(at(0, hy, w + .02), at(0, hy - .06, w + .25), .02));
    } }
  if (top) { // dam bəzəyi: açıq maşında sürücünün başının üstündə durur
    const bare = F.open || F.cab || F.cage, x = bare ? drv.x : 0, z = bare ? drv.z : Math.min(r1 - .25, Math.max(r0 + .25, -.35)), y = bare ? head + .15 : roof(z) + .01 + (F.rack ? .08 : 0), k = bare ? .62 : 1, G = (kind, g) => P[kind].push(g.scale(k, k, k).translate(x, y, z)), n = fine ? 16 : 8;
    if (top === 1) { G('gold', cyl(.3, .26, .16, n, 0, .08, 0, 0, 0, true)); G('gold', new THREE.TorusGeometry(.27, .025, 5, n).rotateX(PI / 2).translate(0, .02, 0)); for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2; G('gold', new THREE.ConeGeometry(.085, .2, 5).translate(Math.cos(a) * .29, .24, Math.sin(a) * .29)); G('brake', new THREE.SphereGeometry(.035, 6, 5).translate(Math.cos(a) * .29, .36, Math.sin(a) * .29)); } }
    if (top === 2) { G('chrome', cyl(.018, .018, 1.1, 6, 0, .55, -.3)); G('siren1', box(.012, .16, .72, 0, 1, -.67)); G('brake', box(.012, .16, .72, 0, .84, -.67)); G('topc', box(.012, .16, .72, 0, .68, -.67)); }
    if (top === 3) for (const s of sd) { G('topc', new THREE.TorusGeometry(.26, .06, 7, n, PI * .62).rotateZ(s > 0 ? -PI * .42 : PI * .8).translate(s * .3, .26, 0)); G('topc', new THREE.ConeGeometry(.06, .2, 7).rotateZ(s * .35).translate(s * .5, .56, 0)); G('dark', cyl(.09, .11, .1, 8, s * .17, .04, 0)); }
    if (top === 4) { G('lamp', box(.72, .24, .22, 0, .16, 0)); G('dark', box(.8, .05, .28, 0, .025, 0)); }
    if (top === 5) { G('dark', cyl(.17, .2, .07, n, 0, .035, 0)); G('topc', cyl(.12, .15, .2, n, 0, .16, 0)); G('topc', new THREE.SphereGeometry(.12, n, 6).translate(0, .26, 0)); }
    if (top === 6) for (const s of sd) { G('chrome', cyl(.13, .13, .95, n, s * .24, .2, -.05, PI / 2)); G('brake', new THREE.ConeGeometry(.13, .3, n).rotateX(PI / 2).translate(s * .24, .2, .57)); G('dark', cyl(.15, .1, .16, n, s * .24, .2, -.58, PI / 2, 0, true)); G('dark', box(.06, .14, .5, s * .24, .06, 0)); }
    if (top === 7) for (const s of sd) { G('paint', new THREE.ConeGeometry(.2, .36, 4).rotateY(PI / 4).scale(1, 1, .5).rotateZ(-s * .2).translate(s * .36, .16, 0)); G('topc', new THREE.ConeGeometry(.12, .24, 4).rotateY(PI / 4).scale(1, 1, .5).rotateZ(-s * .2).translate(s * .36, .14, .06)); }
    if (top === 8) { G('topc', cyl(.46, .46, .035, n, 0, .02, 0)); G('topc', cyl(.3, .26, .48, n, 0, .26, 0)); G('brake', cyl(.272, .268, .08, n, 0, .08, 0)); }
    if (top === 9) [['topc', -.24, .9, -.1], ['gold', .2, 1.02, .05], ['paint', 0, 1.24, -.12]].forEach(([c, a, b, d]) => { G(c, new THREE.SphereGeometry(.21, fine ? 14 : 8, fine ? 10 : 6).scale(1, 1.18, 1).translate(a, b, d)); G('dark', rod(V3(0, 0, 0), V3(a, b - .24, d), .008)); });
    if (top === 10) { G('dark', rod(V3(0, 0, -.1), V3(0, 1.15, -.55), .016)); G('topc', new THREE.SphereGeometry(.085, 10, 8).translate(0, 1.15, -.55)); G('dark', cyl(.05, .08, .07, 8, 0, .03, -.1)); }
    if (top === 12) { G('gold', cyl(.3, .27, .12, n, 0, .06, 0, 0, 0, true)); for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; G('topc', new THREE.OctahedronGeometry(i & 1 ? .07 : .11).scale(.8, 1.5, .8).translate(Math.cos(a) * .29, i & 1 ? .2 : .27, Math.sin(a) * .29)); } G('topc', new THREE.OctahedronGeometry(.14).scale(1, 1.4, 1).translate(0, .3, 0)); }
    if (top === 11) { const L = g => g.rotateX(-.5).translate(0, .12, .1); G('chrome', L(box(.03, .95, .11, 0, .3, 0))); G('chrome', L(new THREE.ConeGeometry(.055, .16, 4).scale(.4, 1, 1).translate(0, .855, 0))); G('gold', L(box(.07, .05, .36, 0, -.16, 0))); }
  }
  // Əyləc supportları
  const track = F.track || Math.min(width(F.zf), width(F.zr)) - tw / 2 - .015;
  const tf = track + F.ffl * .85, tr = track + F.rfl * .85, wheels = [[-tf, R, F.zf], [tf, R, F.zf], [-tr, R, F.zr], [tr, R, F.zr]];
  if (fine) for (const [x, y, z] of wheels) P.brake.push(box(.07, R * .34, R * .2, x + Math.sign(x) * .02, y + R * .12, z - R * .38));
  // Kapotun altı: çuxurun ölçüsü və divarları. Qısa burunlu və açıq maşınlarda kapot açılmır
  let bay = null; if (!F.open && zN - .29 - c1 > .5) { const z0 = c1 + .05, z1 = Math.min(zN - .24, z0 + 1.2), hw = Math.min(.56, Math.min(width(F.zf), width(z1)) * .7), fl = sill((z0 + z1) / 2) + .1, top = (z, x) => { const u = Math.max(0, 1 - Math.abs(x) / -body(z, .25)[0]); return body(z, .25 + u * .25)[1]; }, lo = z => Math.min(sh(z), deck(z)) - .07, zz = range(z0, z1, 12), xx = range(-hw, hw, 12), zm = (z0 + z1) / 2;
    const side = x => loft((z, k) => [x, k ? fl : top(z, x) - .003, z], zz, [0, 1]), wall = z => loft((x, k) => [x, k ? fl : top(z, x) - .003, z], xx, [0, 1]); bay = () => ({ z0, z1, hw, fl, zm, at: top, y: [lo(z0), lo(zm), lo(z1)], hy: deck(z0), top: deck(zm), geo: mergeGeometries([side(-hw), side(hw), wall(z0), wall(z1), new THREE.PlaneGeometry(hw * 2, z1 - z0).rotateX(-PI / 2).translate(0, fl, zm)].map(g => g.toNonIndexed())) }); }
  const out = { geo: join(P), glass, ex, wheels, R, tw, bay, roofY: roof(-.3), shoulder: sh(0), head: [drv.x, drv.z] }; cache.set(id, out); return out;
}

// Təkər: radius 1, en 1; maşına görə ölçülənir
// Axındakı maşın üçün: oyundakı eyni kuzov, amma rənglər təpə nöqtələrinə yazılır və hamısı bir çəkilişdə gedir
const TK = { 0: [0xffffff, 1, .55], 2: [0x2a2e35, 0, .3], 3: [0xc9ced6, 0, .9], 4: [0xf4f7ff, 0, .3, 1], 5: [0xb01018, 0, .3, 0, 1], 6: [0x0f151d, 0, 1], 7: [0x1c1f25], 8: [0xffffff, 1, .4], 9: [0x0c0d0f], 10: [0xa8aeb6, 0, .6], 11: [0x50545a, 0, .3], 12: [0x3a3d42], 13: [0x2b1d14], 14: [0xd01820], 15: [0x1f4fd0], 16: [0x39506e], 17: [0xd9a47c], 18: [0xffd23c, 0, .2, .6], 19: [0xd8a830, 0, .6], 20: [0xf2e8d2] };
function bake(g, kind) { const G = new THREE.BufferGeometry(), n = g.attributes.position.count, k = g.attributes.kind, c = new Float32Array(n * 3), f = new Float32Array(n * 4), C = new THREE.Color(); G.setAttribute('position', g.attributes.position.clone()); G.setAttribute('normal', g.attributes.normal.clone()); if (g.index) G.setIndex(g.index.clone()); for (let i = 0; i < n; i++) { const t = TK[k ? Math.round(k.getX(i)) : kind] || [0x14161a]; C.set(t[0]); c.set([C.r, C.g, C.b], i * 3); f.set([t[1] || 0, t[2] || 0, t[3] || 0, t[4] || 0], i * 4); } G.setAttribute('color', new THREE.BufferAttribute(c, 3)); G.setAttribute('aFx', new THREE.BufferAttribute(f, 4)); return G; }
export function trafficGeo(m, q) { const b = build(m, q), a = [bake(b.geo)]; if (b.glass) a.push(bake(b.glass, 6)); for (const g of a) if (!g.index) g.setIndex([...Array(g.attributes.position.count).keys()]); const geo = a.length > 1 ? mergeGeometries(a) : a[0]; let hw = 0, hl = 0, h = 0; geo.computeBoundingBox(); { const B = geo.boundingBox; hw = Math.max(B.max.x, -B.min.x); hl = Math.max(B.max.z, -B.min.z); h = B.max.y; } return { geo, bay: b.bay, wheels: b.wheels, R: b.R, tw: b.tw, hw, hl, h }; }
// Sürücünün seçdiyi hissələr kuzov quranın anladığı sıraya düzülür. Ucluq qarajda seçilməyibsə, mühərrikin öz ucluğudur
export const kitOf = l => [l.fb | 0, l.rb | 0, l.ff | 0, l.rf | 0, l.hd | 0, l.hl | 0, l.z ?? WING0, l.yb | 0, l.gz | 0, l.rq | 0, l.fn | 0, l.dm | 0, l.jl | 0, l.pq | 0, l.qr | 0, l.ml | 0, l.kf | 0, l.nz || l.en?.tip || 0, l.en?.col?.np === 2 ? 1 : 0];
export const trafficWheel = (style, q) => bake(buildWheel(style, q));
function buildWheel(style, q, ty = 0) {
  const id = 'w' + style + q + '_' + ty; if (cache.has(id)) return cache.get(id);
  const seg = [14, 24, 36][q], PI = Math.PI, P = { tire: [], rim: [], disc: [] };
  const prof = [[.67, -.5], [.9, -.5], [.975, -.43], [1, -.3], [1, -.16], [.985, -.15], [.985, -.11], [1, -.1], [1, .1], [.985, .11], [.985, .15], [1, .16], [1, .3], [.975, .43], [.9, .5], [.67, .5]];
  P.tire.push(new THREE.LatheGeometry((q ? prof : prof.filter((_, i) => [0, 1, 3, 12, 14, 15].includes(i))).map(p => new THREE.Vector2(...p)), seg).rotateZ(PI / 2).scale(-1, 1, 1));
  { const g = P.tire[0], ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } g.computeVertexNormals(); }
  // Protektor: hər təkər növünün öz naxışı var, uzaqdan da seçilir
  const tread = (n, xs, w, h, d, y, turn = 0, off = .5) => { for (let i = 0; i < n; i++) xs.forEach((x, j) => P.tire.push(box(w, h, d, 0, 0, 0).rotateY(turn * (x < 0 ? -1 : 1)).translate(x, y, 0).rotateX((i + (j & 1 ? off : 0)) * PI * 2 / n))); };
  if (ty === 1) tread(q ? 26 : 14, [-.36, -.12, .12, .36], .2, .05, .13, 1.005, .25); if (ty === 2) { tread(q ? 15 : 10, [-.3, 0, .3], .25, .13, .2, 1.01); tread(q ? 15 : 10, [-.47, .47], .1, .22, .17, .95); } if (ty === 4) tread(q ? 20 : 12, [-.24, .24], .46, .05, .08, 1.005, .6); if (ty === 5) { tread(q ? 20 : 12, [-.3, 0, .3], .26, .05, .17, 1.005); for (let i = 0, n = q ? 30 : 12; i < n; i++) P.disc.push(box(.05, .09, .05, [-.38, -.13, .13, .38][i % 4], 1.04, 0).rotateX((i + .25) * PI * 2 / n)); }
  if (ty === 6) { tread(q ? 24 : 13, [-.33, .33], .28, .07, .12, 1.005, .55); tread(q ? 24 : 13, [-.1, .1], .14, .07, .15, 1.005, -.3); P.rim.push(new THREE.TorusGeometry(.86, .016, 4, seg).rotateY(PI / 2).scale(.5, 1, 1).translate(.5, 0, 0)); }
  if (ty === 3) for (const r of [.94, .76]) P.rim.push(new THREE.TorusGeometry(r, .018, 4, seg).rotateY(PI / 2).scale(.5, 1, 1).translate(r > .9 ? .455 : .5, 0, 0));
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
  if (style === 10) spoke(7, [0], .12, .14);
  if (style === 11) spoke(6, [-.1, .1], .07, .14);
  if (style === 12) lean(9, .1, .95);
  if (style === 13) P.rim.push(cyl(.64, .64, .05, seg, .4, 0, 0, 0, PI / 2), new THREE.TorusGeometry(.42, .03, 6, seg).rotateY(PI / 2).translate(.43, 0, 0), new THREE.TorusGeometry(.2, .03, 6, seg).rotateY(PI / 2).translate(.43, 0, 0));
  if (style === 14) { lean(16, .032, .45); lean(16, .032, -.45); P.rim.push(new THREE.TorusGeometry(.38, .02, 5, seg).rotateY(PI / 2).translate(.45, 0, 0)); }
  if (style === 15) lean(5, .24, .42);
  if (style === 16) spoke(15, [0], .045, .13);
  if (style === 17) { spoke(4, [0], .1, .15); lean(4, .075, .8); lean(4, .075, -.8); }
  if (style === 18 || style === 19) { const ruby = style === 18; lean(ruby ? 6 : 10, ruby ? .1 : .06, .5); for (let i = 0; i < (ruby ? 6 : 10); i++) P.rim.push(new THREE.OctahedronGeometry(ruby ? .13 : .085).scale(.7, 1.3, 1).translate(.44, .42, 0).rotateX(i * PI * 2 / (ruby ? 6 : 10))); P.rim.push(new THREE.OctahedronGeometry(.17).scale(.6, 1, 1).translate(.46, 0, 0)); }
  if (style === 7) { P.rim.push(cyl(.5, .62, .1, seg, .4, 0, 0, 0, PI / 2), new THREE.SphereGeometry(.3, 14, 8).scale(.35, 1, 1).translate(.44, 0, 0)); }
  if (q) for (let i = 0; i < 5; i++) { const a = i * PI * 2 / 5; P.disc.push(cyl(.02, .02, .05, 6, .48, Math.cos(a) * .085, Math.sin(a) * .085, 0, PI / 2)); }
  P.disc.push(cyl(.52, .52, .08, seg, .08, 0, 0, 0, PI / 2));
  const g = join(P); cache.set(id, g); return g;
}

const DECAL = /* glsl */`
#ifdef HOOD
uniform vec4 uHood,uHy;
#endif
uniform vec3 uC[${KN}],uE[${KN}];uniform float uR[${KN}],uM[${KN}];uniform float uDecal,uFinish,uCoat;uniform vec3 uAcc,uSky;varying float vK,vDm;varying vec3 vP,vNo;varying vec2 vT;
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
  else if(d==9){float q=p.z*1.9+nn(vec2(p.z*2.2,p.y*4.+ax*3.))*.7+mix(p.y,ax*1.3,up)*.9*sign(sin(p.z*2.));float w=.05+.15*nn(vec2(p.y*5.+ax*5.,p.z*1.5));c=mix(c,uAcc,ln(abs(fract(q)-.5),w));}
  else if(d==10){vec2 q=(n.y>.55?p.xz:p.yz)*6.;q.x+=mod(floor(q.y),2.)*.5;c=mix(c,uAcc,ln(length(fract(q)-.5),.3*smoothstep(1.6,-2.2,p.z)));}
  else if(d==11){float y=p.y-.52-.16*abs(fract(p.z*1.15)-.5)*4.*step(.5,sd)+.16;c=mix(c,uAcc,sd*ln(abs(y),.045));c=mix(c,uAcc,up*ln(abs(ax-.12-.2*abs(fract(p.z*1.1)-.5)),.05));}
  else if(d==12){float h=p.z*.23+.5+p.y*.2;c=mix(c,clamp(abs(fract(h+vec3(0.,.667,.333))*6.-3.)-1.,0.,1.),.85);}
  else if(d==13){vec2 q=(n.y>.55?p.xz:p.yz)*4.5;vec2 g=abs(fract(q)-.5);c=mix(c,uAcc,max(ln(.5-g.x,.03),ln(.5-g.y,.03))*smoothstep(-2.2,1.8,p.z));}
  else if(d==14){float q=p.z-.5+p.y*.9*sd+ax*.8*up,w=.05*smoothstep(1.1,.2,sd>.5?p.y:ax*1.6);for(int i=0;i<3;i++)c=mix(c,uAcc,ln(abs(q-float(i)*.21),w));}
  else if(d==15){vec2 q=(n.y>.55?p.xz:p.yz)*vec2(4.,3.);vec2 g=abs(fract(q)-.5);float e=g.x+g.y,m=smoothstep(.5,.2,abs(n.y>.55?ax:p.y-.6)*1.2);c=mix(c,uAcc,m*max(ln(abs(e-.44),.05),max(ln(abs(e-.24),.03),ln(e,.1))));}
  else if(d==16){float q=p.z*1.7+sin((sd>.5?p.y*8.:ax*6.)+p.z*2.)*.2;c=mix(c,uAcc,ln(abs(fract(q)-.5),.13));}
  else if(d==17){vec2 q=floor((n.y>.55?p.xz:p.yz)*9.);c=mix(c,uAcc,step(hh(q),smoothstep(1.4,-1.9,p.z)));}
  else if(d==18){float e=sd>.5?length(vec2(p.z+.12,(p.y-.6)*1.05)):length(vec2(p.x,p.z-1.2));c=mix(c,vec3(.92),ln(e,.27));c=mix(c,uAcc,ln(abs(e-.27),.025));c=mix(c,vec3(.02),ln(abs(e-.13),.035));}
  else if(d==19){vec2 q=(n.y>.55?p.xz:p.yz)*2.4;float e=min(abs(nn(q)-.5),abs(nn(q*1.7+7.)-.5));c=mix(c,uAcc,ln(e,.018));}
  else if(d==20){float e=min(min(abs(p.y-.4),abs(p.y-.74-.06*sin(p.z*2.)))+up*9.,min(abs(ax-.52),abs(ax-.08))+sd*9.);c=mix(c*.55,uAcc*1.6+.15,ln(e,.018));}
  else if(d==21){vec2 q=(n.y>.55?p.xz:p.yz)*3.;q.x+=mod(floor(q.y),2.)*.5;vec2 f=fract(q)-.5;f.x+=f.y*f.y*1.1-.05;float e=length(f*vec2(1.5,1.))-.3*(1.-f.y*.9);c=mix(c,uAcc,max(ln(abs(e),.03),ln(length(f+vec2(0.,.08)),.08)));}
  else if(d==22){float a=sd>.5?atan(p.y-.1,p.z+2.3):atan(p.x,p.z+2.3);c=mix(c,uAcc,smoothstep(-.1,.1,sin(a*(sd>.5?34.:26.))));}
  else if(d==23){vec2 q=(n.y>.55?p.xz:p.yz);float a=nn(q*3.1)+.6*nn(q*8.);vec3 k=.5+.5*cos(6.283*(floor(nn(q*1.4+3.)*6.)/6.+vec3(0.,.33,.67)));c=mix(c,k,smoothstep(.98,1.02,a));}
  return c;}
`;
// Bir proqram bütün maşınlara çatır; fərqlər yalnız uniform-lardadır
function patchShader(s) {
  Object.assign(s.uniforms, this.userData.u);
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float kind;uniform vec3 uHead;uniform vec4 uDm,uBr,uTf,uHt[6];varying float vK,vDm;varying vec3 vP,vNo;varying vec2 vT;float dq(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}float dh(vec3 p){p*=3.4;vec3 i=floor(p),f=p-i;f=clamp((f-.5)*1.9+.5,0.,1.);vec2 e=vec2(0.,1.);return clamp(mix(mix(mix(dq(i),dq(i+e.yxx),f.x),mix(dq(i+e.xyx),dq(i+e.yyx),f.x),f.y),mix(mix(dq(i+e.xxy),dq(i+e.yxy),f.x),mix(dq(i+e.xyy),dq(i+e.yyy),f.x),f.y),f.z)*1.5-.25,0.,1.);}').replace('#include <begin_vertex>', '#include <begin_vertex>\nvK=kind;vP=position;vNo=normal;vT=uv;if(abs(kind-13.)<.5||abs(kind-17.)<.5){float hc=cos(uHead.z),hs=sin(uHead.z);vec2 hd=transformed.xz-uHead.xy;transformed.xz=uHead.xy+vec2(hd.x*hc+hd.y*hs,hd.y*hc-hd.x*hs);}if(kind>12.5&&(kind<13.5||kind>15.5&&kind<17.5))transformed.x-=.27*(uHead.x>.1?uDm.z:0.);vDm=0.;\n#ifdef USE_INSTANCING\nif(abs(kind-11.)<.5)vDm=gl_InstanceID<1?uBr.x:gl_InstanceID<2?uBr.y:gl_InstanceID<3?uBr.z:uBr.w;if(abs(kind-9.)<.5){float tf=gl_InstanceID<1?uTf.x:gl_InstanceID<2?uTf.y:gl_InstanceID<3?uTf.z:uTf.w;float tr=length(transformed.yz);transformed.yz*=mix(1.,min(1.,.69/max(tr,.01)),tf);transformed.x*=mix(1.,.97,tf);}\n#endif\nif(dot(uDm,uDm)>.0001&&(kind<8.5||kind>12.5)&&kind<12.5){vec3 dp=position;vec4 hd4=uDm*(.3+.7*uDm);float n1=dh(dp),n2=dh(dp.zxy+3.7),dF=clamp((dp.z-.8)/1.35,0.,1.)*hd4.x,dR=clamp((-dp.z-.9)/1.25,0.,1.)*hd4.y,sx=clamp((abs(dp.x)-.42)/.5,0.,1.),dS=sx*(dp.x>0.?hd4.z:hd4.w)*clamp((2.1-abs(dp.z))/1.3,0.,1.);transformed.z+=-dF*(.1+.36*n1)+dR*(.08+.3*n1);float ht=0.;for(int i=0;i<6;i++){vec2 hq=dp.xz-uHt[i].xy;float hg=uHt[i].z*clamp(1.45-1.25*length(hq)/sqrt(uHt[i].w),0.,1.)*clamp((1.4-dp.y)/.6,0.,1.);transformed.xz-=normalize(uHt[i].xy+.001)*hg*(.55+.75*n1);ht+=hg;}transformed.y+=min(ht,.5)*(n2-.62)*.38+dF*smoothstep(.45,.7,dp.y)*(abs(fract(dp.z*2.3+n1*.35)-.5)*4.-1.)*.05;transformed.y-=smoothstep(.95,1.3,dp.y)*smoothstep(.5,.95,dot(uDm,vec4(.25)))*(.03+.09*n2);if(dp.y>.45)transformed.y+=smoothstep(.45,1.,uDm.x)*(.1+.12*n2)*max(0.,1.-abs(dp.z-1.2)*2.4)+smoothstep(.45,1.,uDm.y)*(.06+.08*n1)*max(0.,1.-abs(dp.z+1.45)*2.6);transformed.y+=(dF+dR)*(n2-.55)*.3;transformed.x-=sign(dp.x)*(dS*(.05+.2*n1)+(dF+dR)*.09*sx);vDm=clamp(max(max(max(clamp((dp.z-.8)/1.35,0.,1.)*uDm.x,clamp((-dp.z-.9)/1.25,0.,1.)*uDm.y)*.85,dS*.85),ht*2.4),0.,1.);if(kind>.5&&kind<1.5&&dp.y<.55){float h1=step(1.72,dp.z)*step(.5,uDm.x),h2=step(dp.z,-1.72)*step(.5,uDm.y);transformed.y-=(h1+h2)*(dp.x+1.1)*.085;}if((kind>.5&&kind<1.5||kind>6.5&&kind<7.5)&&abs(dp.x)<.68)transformed.x*=1.-.5*(dp.x>0.?hd4.z:hd4.w)*clamp((2.1-abs(dp.z))/1.3,0.,1.);if(kind<8.5){float r1=abs(fract(dp.z*3.7+dp.y*1.3+n1*1.6)-.5)*2.,r2=abs(fract(dp.x*3.1+dp.z*1.1+n2*1.4)-.5)*2.;transformed.x-=sign(dp.x)*dS*(r1-.5)*.075;transformed.y+=(dF+dR)*(r2*r1-.3)*.085;}if(kind>7.5&&kind<8.5&&uDm.y>.5)transformed=vec3(0.,.45,-1.);}');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + DECAL)
    .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif(vDm>.02){vec3 dn=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));normal=normalize(mix(normal,dn,min(1.,vDm*1.5)));if(vK<8.5){vec2 bp=vP.zy*5.+vP.x*vec2(3.1,4.3);float bh=vDm*(abs(nn(bp)-.5)*.13+abs(nn(bp*2.7+9.)-.5)*.05+nn(bp*7.)*.012);vec3 bx=dFdx(-vViewPosition),by=dFdy(-vViewPosition),r1=cross(by,normal),r2=cross(normal,bx);float bd=dot(bx,r1);normal=normalize(max(abs(bd),1e-9)*normal-sign(bd)*(dFdx(bh)*r1+dFdy(bh)*r2)*1.15);}}')
    .replace('#include <color_fragment>', `#include <color_fragment>
      #ifdef HOOD
      if(vK<8.5||vK>11.5){bool q=abs(vP.x)<uHood.z&&vP.z>uHood.x&&vP.z<uHood.y&&vP.y>uHy.w;
        if(uHood.w>1.5){float ht=(vP.z-uHood.x)/(uHood.y-uHood.x)*2.;if(!q||vP.y<(ht<1.?mix(uHy.x,uHy.y,ht):mix(uHy.y,uHy.z,ht-1.)))discard;}else if(q)discard;}
      #endif
      int kk=int(vK+.5);float isP=kk==0?1.:0.;vec3 no=normalize(vNo)*(gl_FrontFacing?1.:-1.),kc=uC[kk];
      if(kk==0){float fr=pow(1.-clamp(abs(dot(normalize(vNormal),normalize(vViewPosition))),0.,1.),2.);
        if(uFinish>5.5&&uFinish<6.5)kc=mix(kc,.5+.5*cos(6.283*(fr*1.1+vP.z*.13+vP.y*.2+vec3(0.,.33,.67))),.4+.45*fr);
        else if(uFinish>7.5&&uFinish<8.5)kc=mix(vec3(1.,.62,.14),kc,.15)*(.72+.5*nn(vP.xz*13.+vP.y*9.));
        else if(uFinish>9.5){vec3 gc=floor(vP*vec3(5.,6.,4.5)+nn(vP.xz*2.)*1.3);float g1=hh(gc.xy+gc.z*1.7),gl=pow(max(0.,sin(fr*9.+g1*6.283)),6.);if(uFinish<10.5)kc=mix(vec3(.3,.0,.03),vec3(.95,.03,.14),g1)*(.55+.8*fr)+vec3(1.,.25,.35)*gl*.7;else kc=mix(vec3(.62,.72,.8),vec3(.97),g1)+(.5+.5*cos(6.283*(g1+fr+vec3(0.,.33,.67))))*.22+gl*.9;}
        else if(uFinish>8.5){float sp=hh(floor(vP.xy*95.)+floor(vP.z*95.)*1.7);kc=kc*.7+step(.982,sp)*vec3(1.5)+step(.95,sp)*.12;}
        else if(uFinish>4.5&&uFinish<5.5){vec2 q=floor((no.y>.55?vP.xz:vP.yz)*42.);kc*=.45+.75*mod(q.x+floor(q.y*.5),2.);}
        else if(uFinish>2.5&&uFinish<3.5)kc=mix(kc,kc.gbr*.8+.12,fr);
        else if(uFinish<.5)kc*=.9+.35*hh(floor(vP.xy*170.)+floor(vP.z*170.));
        kc=decal(kc,vP,no);if(vDm>.02){float pa=nn(vP.zy*3.1+vP.x*2.3),wa=vDm*(.3+.95*pa),sc=nn(vec2(vP.y*47.+vP.x*39.,vP.z*2.6+vP.y*3.))*.72+.28*nn(vec2(vP.y*120.+vP.x*105.,vP.z*7.));kc*=1.-.42*wa*pa;kc=mix(kc,mix(vec3(.42,.43,.45),vec3(.06,.055,.05),smoothstep(.93-wa*.27,.96-wa*.27,sc)),smoothstep(.84-wa*.3,.9-wa*.3,sc)*.8);}}
      diffuseColor.rgb=kc;`)
    .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=kk<9?mix(uR[kk],.58,min(1.,vDm*1.25)):uR[kk];').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=uM[kk];')
    .replace('#include <emissivemap_fragment>', `totalEmissiveRadiance=uE[kk];
      if(kk==11&&vDm>.01)totalEmissiveRadiance+=mix(vec3(1.1,.05,.0),vec3(4.,1.3,.25),vDm)*vDm;
      if((kk==4||kk==5)&&vDm>.32){float br=step(.5,vDm)+step(0.,vP.x);if(br>.5){totalEmissiveRadiance*=.02;diffuseColor.rgb*=.25;}}
      #ifdef GLOSS
      {vec3 gn=normalize(vNormal),gv=normalize(vViewPosition);float gf=1.-abs(dot(gn,gv));gf*=gf;float sheen=smoothstep(.86,.98,no.y)*.1+smoothstep(.5,.9,no.y)*pow(gf,2.)*.5;float met=uM[kk];
      totalEmissiveRadiance+=(kk==9||kk==7?.0:1.)*uSky*(gf*gf*(.25+.5*isP*uCoat)+sheen*(.5+uCoat*.5))+kc*uSky*met*(.35+.5*smoothstep(-.2,.9,no.y));}
      #endif`)
    .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\nmaterial.clearcoat*=isP*uCoat*(1.-.85*min(1.,vDm*1.4));\n#endif');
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
    const q = tier.car, wing0 = this.model.form.wing || '', wk = look.w || (look.s && !wing0 && !this.model.form.spoil ? 3 : 0), B = this.b = build(look.m, q, wk, look.x | 0, kitOf(look)), part = (i, c) => (i ? PAINTS[i][1] : c), paintHex = PAINTS[look.p][1], own = paintHex < 0, fk = this.model.form.gem && own && !look.f ? this.model.form.gem : look.f, fin = FINISHES[fk]; // nadir maşının öz daşı
    this.paint = lin(own ? [0x0a48ff, 0xff6408][team] : paintHex); this.col = lin(TEAM[team]);
    const lum = this.paint.r * .3 + this.paint.g * .59 + this.paint.b * .11, acc = look.a ? lin(PAINTS[look.a][1]) : own ? lin(0xf2f5f8) : this.col.clone().lerp(lin(lum > .5 ? 0x000000 : 0xffffff), .08);
    const C = Array.from({ length: KN }, () => new THREE.Color()), E = Array.from({ length: KN }, () => new THREE.Color(0)), R = new Float32Array(KN), M = new Float32Array(KN);
    const set = (k, c, m, r, e) => { C[K[k]].set(c); M[K[k]] = m; R[K[k]] = r; if (e) E[K[k]].copy(e); };
    set('paint', this.paint, fin[1], fin[2]); set('dark', 0x0b0c0e, .3, .5); set('accent', acc, .2, .35); set('chrome', 0xdde1e6, 1, .12); set('head', 0xffffff, 0, .2, new THREE.Color(1.5, 1.65, 1.9)); set('tail', 0x500000, 0, .3);
    set('glass', 0x05070a, .9, .05); set('inside', 0x1b1e25, .1, .8);
    { const n = wk ? KIT[wk] : wing0, st = !look.s && !look.w && (n === 'lip' ? 0x0b0c0e : n && n !== 'gt' && own ? acc : 0); set('spoil', look.s ? PAINTS[look.s][1] : st || this.paint, look.f === 4 ? 1 : .3, look.f === 2 ? .7 : .3); }
    set('siren1', 0x0a1a60, 0, .3); set('siren2', 0x600808, 0, .3); set('lamp', 0xffc21a, 0, .4, new THREE.Color(1.1, .7, .06)); set('suit', part(look.u, 0xe6eaf0), .02, .75); set('visor', 0x0a0f1c, .85, .08); set('tire', 0x0f1012, 0, .88); set('rim', look.k ? PAINTS[look.k][1] : [0xc4c9d0, 0xaab0b8, 0xd9b45a, 0x5a6068, 0xe8ebee, 0x30343a, 0xc4c9d0, 0xe4e7ea, 0x1c1f24, 0xd8dce2, 0x5a616b, 0xd4d8de, 0xb9863a, 0x7d858f, 0xf0f2f4, 0xc4c9d0, 0x8a1c22, 0x3b4048, 0xd80a3a, 0xe6f7ff][look.r], .85, .24); set('disc', 0x6a6e74, .9, .4); set('brake', part(look.c, this.model.form.hot ? 0xd01010 : TEAM[team]), .2, .4); set('helmet', part(look.j, TEAM[team]), .1, .25);
    set('gold', 0xe8ac22, .95, .22); set('topc', look.x === 2 ? 0x1f8a3a : TOPC[look.x | 0] || 0xffffff, .1, .35, look.x === 5 ? new THREE.Color(3, 1.1, .05) : look.x === 12 ? new THREE.Color(.5, .01, .06) : null);
    if (tier.mat === 'lam') { C[K.chrome].multiplyScalar(.8); C[K.glass].set(0x141b26); }
    this.E = E;
    this.u = { uC: { value: C }, uE: { value: E }, uR: { value: R }, uM: { value: M }, uDecal: { value: look.d }, uFinish: { value: fk }, uCoat: { value: fin[3] }, uAcc: { value: acc }, uHead: { value: new THREE.Vector3(B.head[0], B.head[1], 0) }, uSky: { value: tier.skyC || new THREE.Color(.3, .4, .6) }, uDm: { value: new THREE.Vector4() }, uTf: { value: new THREE.Vector4() }, uBr: { value: new THREE.Vector4() }, uHt: { value: Array.from({ length: 6 }, () => new THREE.Vector4(0, 1, 0, 1)) } }; this.hn = 0; this.zs = 0;
    const Mt = { phys: THREE.MeshPhysicalMaterial, std: THREE.MeshStandardMaterial, lam: THREE.MeshLambertMaterial }[tier.mat];
    const mat = this.mat = new Mt({ side: THREE.DoubleSide, ...(tier.mat === 'phys' ? { clearcoat: 1, clearcoatRoughness: .035 } : {}) }); if (tier.mat !== 'lam') mat.envMapIntensity = 1.2;
    mat.userData.u = this.u; mat.onBeforeCompile = patchShader; mat.customProgramCacheKey = () => 'car' + tier.mat; if (tier.mat === 'lam') mat.defines = { GLOSS: 1 };
    this.root = new THREE.Group(); this.body = new THREE.Group(); this.body.position.y = -CAR.rest; this.root.add(this.body);
    const hull = this.hull = new THREE.Mesh(B.geo, mat); hull.castShadow = tier.shadow; this.body.add(hull);
    this.own = [mat]; this.tierA = tier; if (look.pl || look.lv) { this.addon(); if (look.pl) this.ad.plate(look.pl); if (look.lv) this.ad.livery(look.lv); }
    if (B.glass) {
      const G = tier.mat === 'lam' ? new THREE.MeshLambertMaterial({ color: 0x0c1119, emissive: 0x0a0f18, transparent: !!tier.glass, opacity: tier.glass ? .5 : 1 }) : new THREE.MeshStandardMaterial({ color: 0x05070a, metalness: .9, roughness: .04, envMapIntensity: 1.5, transparent: !!tier.glass, opacity: tier.glass ? .5 : 1 }); if (look.v) { G.color.set(PAINTS[look.v][1]).multiplyScalar(.55); G.emissive.copy(G.color).multiplyScalar(.12); if (tier.glass) G.opacity = .55; }
      G.side = tier.glass ? THREE.FrontSide : THREE.DoubleSide; const g = this.glass = new THREE.Mesh(B.glass, G); g.castShadow = tier.shadow; g.renderOrder = 1; this.body.add(g); this.own.push(G);
    }
    this.wheels = new THREE.InstancedMesh(buildWheel(look.r, q, look.q | 0), mat, 4); this.wx = B.wheels.map(([x, , z]) => { const [r, ty] = wheelOf(look, (z > 0 ? 0 : 2) + (x > 0 ? 0 : 1)); if (r === look.r && ty === look.q) return null; const m = new THREE.InstancedMesh(buildWheel(r, q, ty), mat, 1); m.castShadow = tier.shadow; m.frustumCulled = false; this.body.add(m); return m; }); this.wheels.castShadow = tier.shadow; this.wheels.frustumCulled = false; this.body.add(this.wheels); this._o = new THREE.Object3D(); this._o.scale.set(B.tw, B.R, B.R); this._o.rotation.order = 'YXZ';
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
    this.drive = 0; this.spin = this.roll = this.steer = this.lean = this.pitch = this.pv = this.lv = this.lastVf = this.fl = this.hy = this.hv = this.lastVy = 0; this.wasG = 1; this.shown = true; this._f = new THREE.Vector3();
    this.flat = this.fp = this.fr = this.off = this.shed = 0; this.pops = look.en ? look.en.pops : popsOf(look.n); { const e = look.e ?? SET0; this.ride = digit5(e, 0) * .032; this.kF = 160 * (1 + .22 * digit5(e, 1)); this.kR = 160 * (1 + .22 * digit5(e, 2)); this.kL = 1 + .16 * digit5(e, 4) - .09 * (digit5(e, 1) + digit5(e, 2)); } this.rimT = [0, 0, 0, 0]; this.lost = []; this.setWheels(0, 0, 0, 1);
  }

  // Zərbə yeri: kuzov məhz dəyən nöqtədən içəri batır. Yaxın zərbələr birləşib dərinləşir. x, z: dünyadakı nöqtə, d: zərbənin gücü
  dent(x, z, d, car) {
    const f = this._f.set(0, 0, 1).applyQuaternion(this.root.quaternion), l = Math.hypot(f.x, f.z) || 1, fx = f.x / l, fz = f.z / l, dx = x - car.p[0], dz = z - car.p[2]; let a = dx * fz - dz * fx, b = dx * fx + dz * fz; const s = Math.min(.95 / Math.max(.05, Math.abs(a)), 2.15 / Math.max(.05, Math.abs(b))); a *= s; b *= s; if (Math.abs(b) > 2) a += (Math.random() - .5) * .9; else b += (Math.random() - .5) * 1.1;
    const H = this.u.uHt.value, k = d < 4 ? .018 + d * .004 : Math.min(.36, .035 + d * .0115); let h = H.find(h => h.z > 0 && Math.hypot(h.x - a, h.y - b) < .55); if (h) { h.x += (a - h.x) * .4; h.y += (b - h.y) * .4; h.z = Math.min(.5, h.z + k * .6); h.w = Math.min(1.1, h.w + .1); } else { h = H[this.hn]; this.hn = (this.hn + 1) % 6; h.set(a, b, k, .28 + d * .016); }
  }
  jerk(k) { this.pv += k * .42; } // ötürücü keçəndə burun yellənir
  // Qopan təkər yolla diyirlənib gedir, sonra yıxılır
  lose(w, x, z, car, scene) {
    if (!this.scene) return; const [wx, , wz] = this.b.wheels[w ^ 1], m = this.lost.length < 2 ? new THREE.Mesh((this.wx[w ^ 1] || this.wheels).geometry, this.mat) : this.lost[0].m, f = this._f.set(0, 0, 1).applyQuaternion(this.root.quaternion), yaw = Math.atan2(f.x, f.z); m.scale.set(this.b.tw, this.b.R, this.b.R); m.position.set(x, this.b.R + .25, z); m.rotation.order = 'YXZ'; m.rotation.set(0, yaw + (Math.random() - .5) * .5, 0); m.castShadow = this.wheels.castShadow; scene.add(m);
    const o = { m, t: 9, vx: car.v[0] * 1.05 + f.z * Math.sign(wx) * 3 + (Math.random() - .5) * 2, vy: 4 + Math.random() * 3, vz: car.v[2] * 1.05 - f.x * Math.sign(wx) * 3 + (Math.random() - .5) * 2, tip: 0, tv: (Math.random() < .5 ? -1 : 1) * .15 }; const i = this.lost.findIndex(q => q.m === m); if (i < 0) this.lost.push(o); else this.lost[i] = o;
  }
  roll4(dt) { for (const o of this.lost) { if (o.t <= 0) continue; o.t -= dt; const m = o.m, R = this.b.R; if (o.t <= 0) { this.scene.remove(m); continue; } o.vy -= 20 * dt; m.position.x += o.vx * dt; m.position.y += o.vy * dt; m.position.z += o.vz * dt; const h = Math.max(this.b.tw * .5, R * Math.cos(o.tip)); if (m.position.y < h) { m.position.y = h; o.vy = o.vy < -2 ? -o.vy * .48 : 0; } const s = Math.hypot(o.vx, o.vz), k = Math.exp(-(.35 + Math.abs(o.tip) * 1.6) * dt); o.vx *= k; o.vz *= k; if (s < 7) o.tv += o.tip * 9 * dt + Math.sign(o.tv) * .5 * dt; o.tip = Math.max(-1.5, Math.min(1.5, o.tip + o.tv * dt)); if (Math.abs(o.tip) >= 1.5) o.tv *= .2; if (s > .3) m.rotation.y = Math.atan2(o.vx, o.vz); m.rotation.x += s / R * dt; m.rotation.z = o.tip; } }
  addTo(scene) { this.scene = scene; scene.add(this.root, this.ground); return this; }
  // Qarajda kapotu açır: kuzovun həmin hissəsi kəsilir, eyni tor yalnız kapot kimi ikinci dəfə çəkilir, altında isə maşının öz mühərriki durur
  hood(on, spec, now) {
    if (on && !this.hd && this.b.bay && spec) { const y = this.b.bay(), U = m => ({ uHood: { value: new THREE.Vector4(y.z0, y.z1, y.hw, m) }, uHy: { value: new THREE.Vector4(...y.y, y.fl) } }), key = this.mat.customProgramCacheKey; const cut = (m, k) => { m.defines = { ...m.defines, HOOD: 1 }; m.userData.u = { ...this.u, ...U(k) }; m.onBeforeCompile = patchShader; m.customProgramCacheKey = () => key() + 'h'; m.needsUpdate = true; return m; };
      const lm = this.mat.clone(); lm.envMapIntensity = this.mat.envMapIntensity; const lid = new THREE.Group(), lh = new THREE.Mesh(this.b.geo, cut(lm, 2)); cut(this.mat, 1); lid.position.set(0, y.hy, y.z0); lh.position.set(0, -y.hy, -y.z0); lid.add(lh); const wall = new THREE.Mesh(y.geo, new THREE.MeshStandardMaterial({ color: 0x15181d, roughness: .8, metalness: .2, side: THREE.DoubleSide }));
      const em = new EngineModel(spec, 2); em.setSee(1); em.explode(0); for (const k of ['gb', 'gi', 'mf', 'rd', 'fw', 'ln']) if (em.G[k]) em.G[k].visible = false; const B = new THREE.Box3(), c = new THREE.Vector3(), z = new THREE.Vector3(); em.root.updateMatrixWorld(true); for (const g of em.root.children) if (g.visible) B.expandByObject(g); B.getCenter(c); B.getSize(z); for (const n in em.mats) { const m = em.mats[n]; m.emissive.copy(m.color).multiplyScalar(m.map ? .05 : .16); m.envMapIntensity = 1.6; } const k = Math.min(.16, (y.hw * 2 - .25) / z.x, (y.z1 - y.z0 - .2) / z.z, (y.top - y.fl + .16) / z.y), ex = z.x * k / 2, zc = y.zm - .01, ez = [zc - z.z * k / 2, zc + z.z * k / 2]; em.root.scale.setScalar(k); em.root.position.set(-c.x * k, y.top - .005 - B.max.y * k, zc - c.z * k); const pt = bayParts(y, ex, ez, { brace: [0xb9c0c8, 0xc4121c, 0x1f63d8, 0xd4a017][spec.bot | 0] }), li = lidParts(y, this.look.hd === 5), st = struts(y); li.position.copy(lh.position); lid.add(li); this.body.add(pt, st);
      this.body.add(lid, wall, em.root); this.hd = { lid, lm, wall, em, pt, li, st, a: 0, on: 1 }; }
    if (!this.hd) return; this.hd.on = on ? 1 : 0; if (now) { this.hd.a = on ? 1 : 0; if (!on) this.unhood(); }
  }
  unhood() { const H = this.hd; if (!H) return; this.hd = null; this.body.remove(H.lid, H.wall, H.em.root, H.pt, H.st); for (const m of [H.pt, H.li]) { m.geometry.dispose(); m.material.dispose(); } { const u = H.st.userData; u.m.dispose(); u.n.dispose(); u.u.dispose(); } H.lm.dispose(); H.wall.geometry.dispose(); H.wall.material.dispose(); H.em.dispose(); const m = this.mat; if (m.defines) { delete m.defines.HOOD; } m.userData.u = this.u; delete m.customProgramCacheKey; const t = m.isMeshPhysicalMaterial ? 'phys' : m.isMeshStandardMaterial ? 'std' : 'lam'; m.customProgramCacheKey = () => 'car' + t; m.needsUpdate = true; }
  hoodStep(dt) { const H = this.hd; if (!H) return; H.a += (H.on ? 1 : -1) * dt * 1.7; if (H.a <= 0 && !H.on) { this.unhood(); return; } H.a = Math.max(0, Math.min(1, H.a)); const k = H.a * H.a * (3 - 2 * H.a); H.lid.rotation.x = -1.02 * k; H.st.userData.step(1.02 * k); H.st.visible = k > .08; H.em.turn(dt * 420); }
  relabel(pl, lv) { this.ad?.dispose(); this.ad = null; if (pl) this.addon().plate(pl); if (lv) this.addon().livery(lv); } // qarajda çəkərkən yalnız naxış yenilənir
  addon() { return (this.ad ??= new Addon(this, this.tierA)); }
  doors(on, now) { this.addon().doors(on, now); }
  dispose() { this.unhood(); this.ad?.dispose(); this.ad = null; this.scene?.remove(this.root, this.ground, ...this.lost.map(o => o.m)); this.wheels.dispose(); for (const m of this.wx) m?.dispose(); for (const o of this.own) o.dispose(); }

  setWheels(steer, pitch, lean, g) {
    const o = this._o;
    this.b.wheels.forEach(([x, y, z], i) => { const flat = this.flat >> (i ^ 1) & 1, gone = this.off >> (i ^ 1) & 1, rim = flat && this.rimT[i] > 1, d = this.u.uDm.value, bent = Math.max(0, Math.max((z > 0 ? d.x : d.y) * .8, x > 0 ? d.z : d.w) - .5) * .22 + (flat && !rim ? .06 : 0), k = rim ? .7 : flat ? .87 : 1, left = x < 0, S = this.drive === 2 || (z > 0) === (this.drive === 1) ? this.spin : this.roll; o.scale.set(this.b.tw * (flat && !rim ? 1.16 : 1), this.b.R * (rim ? 1 : k), this.b.R * (rim ? 1 : k)); if (gone) o.scale.setScalar(1e-4); o.position.set(x, y - this.b.R * (1 - k) + (g ? z * pitch - x * lean - this.hy : this.droop) - (this.ride || 0), z - (z > 0 ? Math.max(0, d.x - .55) * .3 : -Math.max(0, d.y - .55) * .26)); /* güclü zərbə oxu içəri itələyir */ /* əyilmiş disk fırlananda yırğalanır */ o.rotation.set(left ? -S : S, (z > 0 ? steer : 0) + (left ? Math.PI : 0), bent); o.updateMatrix(); const X = this.wx[i]; if (X) { X.setMatrixAt(0, o.matrix); X.instanceMatrix.needsUpdate = true; o.scale.setScalar(1e-4); o.updateMatrix(); } this.wheels.setMatrixAt(i, o.matrix); });
    this.wheels.instanceMatrix.needsUpdate = true;
  }

  update(car, pos, quat, dt, t) {
    this.ad?.step(Math.min(dt, .05)); if (this.hd) this.hoodStep(Math.min(dt, .05)); const on = !(car.dead > 0); if (on !== this.shown) { this.shown = on; this.root.visible = this.ground.visible = on; } if (!on) return;
    this.root.position.copy(pos); this.root.quaternion.copy(quat); { const d = this.u.uDm.value, k = Math.min(1, dt * 14), a = car.dl || 0, b = car.dR || 0; d.x += ((car.df || 0) - d.x) * k; d.y += ((car.dr || 0) - d.y) * k; d.z += (a - d.z) * k; d.w += (b - d.w) * k; { const s = (car.df || 0) + (car.dr || 0) + a + b; if (s < this.zs - .001) { const q = s / this.zs; for (const h of this.u.uHt.value) h.z *= q < .02 ? 0 : q; } this.zs = s; if (car.B) { const G = q => Math.max(0, Math.min(1, (q - DISC.glow) / 420)); this.u.uBr.value.set(G(car.B[1]), G(car.B[0]), G(car.B[3]), G(car.B[2])); } } if (this.glass) this.glass.visible = Math.max(a, b) < .85 && !(car.df > .95); if (this.glass) { const G = this.glass.material, q = Math.max(car.df || 0, a, b) > .5 ? 1 : 0; if (q !== this.crk) { this.crk = q; this.gc ??= [G.color.clone(), G.opacity]; if (q) { G.color.set(0x8f9aa4); if (G.transparent) G.opacity = .72; } else { G.color.copy(this.gc[0]); G.opacity = this.gc[1]; } } } } // çatlamış şüşə ağarır
    const f = this._f.set(0, 0, 1).applyQuaternion(quat), v = car.v, vf = v[0] * f.x + v[1] * f.y + v[2] * f.z;
    // Asqı: sürətlənmə və dönüşdə kuzov yayla yırğalanır
    const acc = dt > 0 ? Math.max(-60, Math.min(60, (vf - this.lastVf) / dt)) : 0; this.lastVf = vf;
    const g = car.ground ? 1 : 0, h = Math.min(dt, .033), soft = this.model.stat.mass;
    this.pv += ((-acc * .0014 * soft * g * this.kL - this.pitch) * (acc > 0 ? this.kR : this.kF) - this.pv * 15) * h; this.pitch += this.pv * h;
    this.lv += ((car.w[1] * vf * .0009 * soft * g * this.kL - this.lean) * (this.kF + this.kR) * .5 - this.lv * 15) * h; this.lean += this.lv * h;
    // Şaquli yay: enişdə kuzov çökür və geri qalxır, tullanışda asqı açılır, yolda yüngül titrəyir
    if (g && !this.wasG) { this.hv += Math.max(-2.4, Math.min(0, this.lastVy) * .16); this.pv += Math.min(0, this.lastVy) * -.012; } else if (!g && this.wasG && v[1] > 3) this.hv += .9; this.wasG = g; if (!g) this.lastVy = v[1]; else this.hv += (Math.random() - .5) * Math.min(1, Math.abs(vf) / 30) * .16;
    this.hv += (-this.hy * 210 / soft - this.hv * 13) * h; this.hy = Math.max(-.17, Math.min(.09, this.hy + this.hv * h)); this.droop = (this.droop || 0) + ((g ? 0 : -.1) - (this.droop || 0)) * Math.min(1, 16 * h); this.body.position.y = -CAR.rest + this.hy + this.ride;
    this.pitch = Math.max(-.085, Math.min(.085, this.pitch)); this.lean = Math.max(-.09, Math.min(.09, this.lean));
    if (this.lost.length) this.roll4(h); { const b = this.flat = (car.fl || 0) & 15, O = this.off = car.off || 0, e = Math.min(1, 9 * h), n = k => (b >> k & 1) * (O >> k & 1 ? 2.6 : 1), F = this.u.uTf.value; for (let k = 0; k < 4; k++) { const q = this.rimT[k]; this.rimT[k] = b >> (k ^ 1) & 1 ? q + Math.abs(vf) * h * .022 : 0; if (q <= 1 && this.rimT[k] > 1) this.shed |= 1 << k; const w = this.rimT[k] > 1 ? 1 : 0; if (F.getComponent(k) !== w) F.setComponent(k, w); } this.fp += ((n(0) + n(1) - n(2) - n(3)) * .014 - this.fp) * e; this.fr += ((n(1) + n(3) - n(0) - n(2)) * .02 - this.fr) * e; } const pt = this.pitch + this.fp, ln = this.lean + this.fr; // partlamış təkər tərəfə maşın çökür
    this.body.rotation.set(pt, 0, ln);
    this.drive = car.stat ? car.stat.drive : 0; this.roll = (this.roll + vf / this.b.R * h) % (Math.PI * 200); this.spin = (this.spin + (vf + (car.wsp || 0) * (1 - Math.min(1, Math.abs(vf) / 16)) * 17 + (g
 && Math.abs(vf) < 9 && (car.boosting || car.in.th > .9) && vf > .2 ? (9 - vf) * 1.6 : 0)) / this.b.R * h) % (Math.PI * 200);
    this.steer += (car.in.st * .45 / (1 + Math.abs(vf) * .02) - this.steer) * Math.min(1, 14 * h);
    this.setWheels(this.steer, pt, ln, g);
    const brake = car.in.th < 0 && vf > 1, rev = car.in.th < 0 && vf < -.5; this.E[K.tail].setRGB(brake ? 9 : rev ? 3 : 1.5, rev ? 2.4 : .05, rev ? 2.2 : .03);
    this.u.uHead.value.z += (car.in.st * .5 - this.u.uHead.value.z) * Math.min(1, 7 * h);
    if (this.model.form.siren) { const p = t * 2.6 % 1, a = p < .5 && (p * 12 | 0) % 2 === 0, b = p >= .5 && (p * 12 | 0) % 2 === 0; this.E[K.siren1].setRGB(a ? .3 : .02, a ? .9 : .05, a ? 9 : .3); this.E[K.siren2].setRGB(b ? 9 : .3, b ? .2 : .01, b ? .2 : .01); }
    if (this.look.x === 5) { const p = t * 1.8 % 1 < .5 ? 4 : .3; this.E[K.topc].setRGB(p, p * .36, .02); }
    this.fl += ((car.spool || 0) - this.fl) * Math.min(1, 22 * h); this.flame.visible = this.fl > .03; this.fu.p.value = this.fl; this.fu.t.value = t;
    if (this.trainbow) rainbow(t, this.trail); if (this.rain) rainbow(t + this.team * .5, this.under.material.color);
    const k = Math.max(0, 1 - (pos.y - CAR.rest) / 5);
    this.ground.position.set(pos.x, .035, pos.z); this.ground.rotation.y = Math.atan2(f.x, f.z);
    this.under.material.opacity = this.uo * k; if (this.beam) this.beam.material.opacity = .42 * k * k * this.uo * (car.hp <= 0 ? 0 : car.df > .85 ? .12 : car.df > .5 ? .5 : 1); if (this.blob) this.blob.material.opacity = .85 * k;
    this.ground.visible = k > .01;
  }
}
