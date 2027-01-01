// Axındakı maşınların, avtobusun və adamların modelləri. Hamısı təlimli çəkilir: hər model üçün bir çəkiliş.
// Əzik, əyləc işığı, qəza işığı və yeriş hər nüsxənin öz atributundan oxunur, ona görə əlavə çəkiliş yoxdur.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const PI = Math.PI, C = new THREE.Color();

// Hissə: həndəsə + rəng + [boyanan, parıltı, ön işıq, arxa işıq]
export function part(g, hex, fx = [0, 0, 0, 0], lim = [0, 0, 0]) {
  const q = g; if (!q.index) q.setIndex([...Array(q.attributes.position.count).keys()]); const n = q.attributes.position.count, a = new Float32Array(n * 3), f = new Float32Array(n * 4), l = new Float32Array(n * 3); C.set(hex); for (let i = 0; i < n; i++) { a.set([C.r, C.g, C.b], i * 3); f.set(fx, i * 4); l.set(lim, i * 3); }
  q.deleteAttribute('uv'); q.setAttribute('color', new THREE.BufferAttribute(a, 3)); q.setAttribute('aFx', new THREE.BufferAttribute(f, 4)); q.setAttribute('aLg', new THREE.BufferAttribute(l, 3)); return q;
}
export const bx = (w, h, d, x, y, z, a = 1, b = 1, c = 1) => new THREE.BoxGeometry(w, h, d, a, b, c).translate(x, y, z);
const PAINT = [1, .55, 0, 0], GLASS = [0, 1, 0, 0], HEAD = [0, .3, 1, 0], TAIL = [0, .3, 0, 1], MET = [0, .8, 0, 0];

// Şəhər avtobusu: 10 metr. Yan divarlar xırda bölünür ki, zərbədə həqiqətən əzilsin
export function busGeo(q) {
  const P = [], add = (g, c, f) => P.push(part(g, c, f)), sz = q ? 24 : 12, L = 10, W = 2.5, soft = g => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), e = Math.max(0, Math.abs(z) - 4.55) / .45, u = Math.max(0, Math.abs(x) - 1) / .25; p.setZ(i, z - Math.sign(z) * u * u * .22 * e - (z > 4.5 ? Math.max(0, y - 1.3) * .13 : 0)); p.setX(i, x * (1 - Math.max(0, y - 2.5) * .12)); } g.computeVertexNormals(); return g; };
  add(soft(bx(W, .96, L, 0, .82, 0, 8, 3, sz)), 0xffffff, PAINT); add(soft(bx(W, .5, L, 0, 2.72, 0, 8, 2, sz)), 0xffffff, PAINT); add(soft(bx(W - .06, 1.2, L - .08, 0, 1.88, 0, 8, 2, sz)), 0x0f151d, GLASS); add(bx(2.2, .12, L - .5, 0, 3, 0, 2, 1, 6), 0xe9edf0, [0, .2, 0, 0]);
  add(soft(bx(W + .02, .16, L + .02, 0, .4, 0, 8, 1, sz)), 0x17191d); for (const x of [-1, 1]) { add(bx(.02, .13, L - .7, x * 1.255, 1.16, 0, 1, 1, sz), 0xf4f6f8, [0, .3, 0, 0]); for (let i = 0; i < 6; i++) add(bx(.05, 1.22, .13, x * 1.232, 1.88, -4.2 + i * 1.55), 0x1a1d22); }
  for (const z of [3.72, -.35]) { add(bx(.05, 2, 1.25, -1.25, 1.42, z), 0x0f151d, GLASS); for (const d of [-.62, 0, .62]) add(bx(.07, 2.04, .07, -1.252, 1.42, z + d), 0x2a2e35); } // sərnişin qapıları
  for (const x of [-1, 1]) for (const z of [2.75, -2.75]) { add(new THREE.CylinderGeometry(.62, .62, .3, q ? 18 : 10).rotateZ(PI / 2).translate(x * 1.115, .55, z), 0x0b0c0e); }
  add(bx(1.9, .3, .05, 0, 2.72, 4.86), 0x0a0b0d); add(bx(1.5, .17, .05, 0, 2.72, 4.885), 0xffa21f, [0, 0, .8, 0]); add(bx(2.36, .22, .14, 0, .5, 4.95), 0x23272d); add(bx(2.36, .22, .14, 0, .5, -4.97), 0x23272d);
  for (const x of [-1, 1]) { add(bx(.46, .2, .08, x * .86, .84, 4.94), 0xf4f7ff, HEAD); add(bx(.2, .14, .08, x * .86, .64, 4.95), 0xffb030, [0, .2, .4, 0]); add(bx(.2, .62, .07, x * 1.03, 1, -4.97), 0xb01018, TAIL); add(bx(.05, .05, .5, x * 1.3, 2.35, 4.86), 0x17191d); add(bx(.1, .48, .26, x * 1.42, 2.1, 5.08), 0x17191d); add(bx(.02, .4, .2, x * 1.42, 2.1, 4.95), 0x9fb4c4, MET); add(bx(.03, .7, .05, x * .42, 1.62, 4.95).rotateZ(0), 0x0a0b0d); }
  add(bx(1.7, .75, .05, 0, 1, -4.99), 0x1c2026); for (let i = 0; i < 4; i++) add(bx(1.6, .04, .07, 0, .76 + i * .16, -5), 0x3a4048); add(bx(.55, .13, .04, 0, .52, 5.03), 0xf2f4f6); add(bx(.55, .13, .04, 0, .52, -5.05), 0xf2f4f6);
  add(bx(1.5, .26, 1.9, 0, 3.15, 1.9), 0xdfe4e8, [0, .2, 0, 0]); add(bx(1.4, .2, 1.3, 0, 3.12, -2.4), 0xcfd5da, [0, .2, 0, 0]); for (let i = 0; i < 5; i++) add(new THREE.CapsuleGeometry(.2, .28, 2, 6).translate(i % 2 ? .62 : -.62, 1.72, 2.4 - i * 1.5), [0x5a6a80, 0x8a4a3a, 0x3e5a48, 0x6a5a86, 0x7a7466][i]); // pəncərədən görünən sərnişinlər
  return mergeGeometries(P);
}

// Adam: ayaqları və qolları ayrıca tərpənir. aLg: [hissə, oynağın hündürlüyü, oynağın x yeri]
// Hissə 0: gövdə, 1–2: ayaqlar, 3–4: qollar, 5: uzun saç, 6: papaq, 7: qısa saç, 8: gödəkçənin ətəyi. 5–8 yalnız uyğun adamda görünür
// aFx.z: dəri, aFx.w: şalvar, aFx.y: saç. Rəngləri hər adamda fərqlidir
export function manGeo(q) {
  const P = [], s = q ? 10 : 7, T = [1, 0, 0, 0], N = [0, 0, 0, 0], SK = [0, 0, 1, 0], PT = [0, 0, 0, 1], HR = [0, 1, 0, 0], add = (g, c, f, l) => P.push(part(g, c, f, l)), v = (x, y) => new THREE.Vector2(x, y);
  // Yuvarlaq hissə: kəsiklərin [hündürlük, radius] siyahısı; kx, kz: en və dərinlik
  const body = (L, kx, kz, x = 0, z = 0, n = s) => new THREE.LatheGeometry(L.map(([y, r]) => v(r, y)), n).scale(kx, 1, kz).translate(x, 0, z), ball = (r, x, y, z, kx = 1, ky = 1, kz = 1) => new THREE.SphereGeometry(r, s, q ? 7 : 5).scale(kx, ky, kz).translate(x, y, z);
  for (const x of [-1, 1]) {
    const k = x < 0 ? 1 : 2, l = [k, .9, x * .095], a = [k + 2, 1.4, x * .2];
    add(body([[.1, .05], [.3, .062], [.38, .068], [.5, .062], [.56, .07], [.76, .088], [.94, .092]], 1, 1.08, x * .095), 0xffffff, PT, l); // ayaq: baldır, diz, bud
    add(ball(.062, x * .098, .062, .05, .86, .86, 2.1), 0x1a1a1d, N, l); add(bx(.105, .03, .27, x * .098, .015, .048), 0xd9dcdf, N, l); // ayaqqabı və altlığı
    add(body([[1.1, .043], [1.2, .048], [1.33, .053], [1.405, .05], [1.44, .03], [1.447, .001]], 1, 1, x * .206), 0xffffff, T, a); // çiyin və qol
    add(body([[.86, .03], [.93, .034], [1.02, .043], [1.11, .047]], 1, 1, x * .222, .012), 0xffffff, T, a); add(ball(.038, x * .225, .82, .026, .72, 1.35, 1), 0xffffff, SK, a); if (q) add(ball(.014, x * .2, .83, .058, 1, 2.2, 1), 0xffffff, SK, a); // qolun aşağısı, əl, baş barmaq
  }
  add(body([[.86, .1], [.93, .142], [1.0, .136]], 1.14, .84), 0xffffff, PT); add(body([[.965, .137], [.995, .14], [1.0, .134]], 1.15, .86), 0x1c1a18, N); // omba, kəmər
  add(body([[.985, .134], [1.08, .128], [1.2, .142], [1.32, .157], [1.4, .152], [1.44, .122], [1.462, .08], [1.475, .055]], 1.24, .8), 0xffffff, T); add(body([[1.44, .058], [1.49, .05], [1.55, .052]], 1, 1, 0, .004), 0xffffff, SK); // gövdə, boyun
  add(body([[.9, .158], [.96, .153], [1.02, .14]], 1.2, .94), 0xffffff, T, [8, 0, 0]); // gödəkçənin ətəyi
  // Baş: çənə, üz, burun, qulaq, qaş, göz, ağız
  add(body([[1.515, .012], [1.535, .055], [1.57, .078], [1.63, .094], [1.69, .098], [1.74, .086], [1.775, .05], [1.785, .001]], .9, 1.06, 0, .008, s + 2), 0xffffff, SK); add(new THREE.ConeGeometry(.016, .05, 4).rotateX(-.35).translate(0, 1.642, .114), 0xffffff, SK);
  for (const x of [-1, 1]) { add(ball(.02, x * .09, 1.645, 0, .5, 1.3, 1), 0xffffff, SK); add(bx(.03, .014, .012, x * .036, 1.668, .102), 0xf4f4f2, N); add(bx(.013, .015, .012, x * .036, 1.668, .105), 0x17130f, N); add(bx(.036, .009, .012, x * .037, 1.69, .104), 0xffffff, HR); }
  add(bx(.042, .009, .01, 0, 1.592, .1), 0x9c5148, N);
  add(new THREE.SphereGeometry(.116, s + 4, q ? 9 : 6, 0, PI * 2, 0, PI * .55).rotateX(-.52).scale(.95, 1, 1.06).translate(0, 1.69, -.008), 0xffffff, HR, [7, 0, 0]); // qısa saç
  add(new THREE.SphereGeometry(.119, s + 4, q ? 9 : 6, 0, PI * 2, 0, PI * .57).rotateX(-.48).scale(.96, 1, 1.05).translate(0, 1.688, -.01), 0xffffff, HR, [5, 0, 0]); add(body([[1.36, .05], [1.46, .084], [1.6, .1], [1.7, .1]], 1.02, .62, 0, -.058), 0xffffff, HR, [5, 0, 0]); // uzun saç
  add(new THREE.SphereGeometry(.12, s + 4, 6, 0, PI * 2, 0, PI * .5).scale(.95, .96, 1.06).translate(0, 1.692, 0), 0xffffff, T, [6, 0, 0]); add(new THREE.CylinderGeometry(.07, .075, .012, s).scale(1, 1, 1.05).translate(0, 1.695, .1), 0xffffff, T, [6, 0, 0]); // papaq
  return mergeGeometries(P);
}
// Nüsxənin rəngindən adamın görünüşü: dəri, saç, şalvar, papaq və uzun saç
const LOOKS = `
#ifdef USE_INSTANCING_COLOR
float h0=fract(dot(instanceColor,vec3(13.13,27.71,41.37))*7.),h1=fract(h0*17.3+.13),h2=fract(h0*41.9+.57);bool fem=h0>.52;
if((aLg.x>4.5&&aLg.x<5.5&&!fem)||(aLg.x>5.5&&aLg.x<6.5&&(fem||h1<.6))||(aLg.x>6.5&&aLg.x<7.5&&(fem||h1>=.6))||(aLg.x>7.5&&h2<.45))transformed=vec3(0.,1.3,0.);
if(fem){transformed.x*=transformed.y>1.05&&transformed.y<1.5?.9:1.;transformed.xz*=aFx.w>.5&&transformed.y>.84?1.05:1.;}
vec3 sk=mix(vec3(.84,.53,.37),vec3(.42,.22,.12),h1*h1*h1),hr=h2<.55?vec3(.025,.017,.012):h2<.8?vec3(.11,.055,.025):vec3(.3,.2,.09),pt=h1<.35?vec3(.03,.045,.09):h1<.6?vec3(.022,.024,.028):h1<.8?vec3(.2,.16,.1):vec3(.12,.13,.15);
vColor.xyz=mix(mix(mix(vColor.xyz,color*sk,aFx.z),color*hr,aFx.y),color*pt,aFx.w);
#endif
`;
// Ortaq şeyder. car: əzik və işıqlar; man: yeriş
export function crowdMat(kind, w, tier) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: kind === 'car' ? THREE.DoubleSide : THREE.FrontSide }), u = m.userData.u = { uSky: { value: new THREE.Color(w.top) }, uHor: { value: new THREE.Color(w.hor) }, uN: { value: w.lamp > .5 ? 1 : 0 }, uT: { value: 0 } }; if (!tier.flat && tier.mat !== 'lam') m.color.multiplyScalar(1.35);
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u); const car = kind !== 'man', dent = kind === 'car';
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec4 aFx;varying vec4 vF;varying vec3 vE;uniform float uN,uT;${dent ? 'attribute vec4 iA,iB,iC,iS;varying float vDm;float dq(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}float dh(vec3 p){p*=2.6;vec3 i=floor(p),f=p-i;vec2 e=vec2(0.,1.);return mix(mix(mix(dq(i),dq(i+e.yxx),f.x),mix(dq(i+e.xyx),dq(i+e.yyx),f.x),f.y),mix(mix(dq(i+e.xxy),dq(i+e.yxy),f.x),mix(dq(i+e.xyy),dq(i+e.yyy),f.x),f.y),f.z);}' : ''}${kind === 'man' ? 'attribute vec3 aLg;attribute vec4 iW;' : ''}`)
      .replace('#include <color_vertex>', `#include <color_vertex>\nvF=aFx;vE=vec3(0.);\n#ifdef USE_INSTANCING_COLOR\nvColor.xyz=color*mix(vec3(1.),instanceColor,aFx.x);\n#endif\n${dent ? 'float hz=iS.y*step(.5,fract(uT*1.6));vE=vec3(1.,.95,.82)*aFx.z*(uN*1.6+iS.z*2.4)+vec3(1.,.04,.03)*aFx.w*(uN*.5+iS.x*1.6)+vec3(1.,.42,0.)*(aFx.z+aFx.w)*hz*1.5;' : ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${kind === 'man' ? LOOKS : ''}${dent ? 'vDm=0.;if(iA.z+iB.z+iC.z>.001){float n1=dh(position),n2=dh(position.zxy+3.7);for(int i=0;i<3;i++){vec4 h=i==0?iA:i==1?iB:iC;float g=h.z*clamp(1.35-length(position.xz-h.xy)/h.w,0.,1.)*clamp((iS.w-position.y)/.7,0.,1.);transformed.xz-=normalize(h.xy+.001)*g*(.45+.9*n1);transformed.y+=g*(n2-.6)*.55;vDm+=g*2.2;}vDm=min(1.,vDm);}' : ''}${kind === 'man' ? 'if(aLg.x>.5&&aLg.x<4.5){float r=aLg.x<1.5||aLg.x>3.5?1.:-1.,a=r*sin(iW.x)*iW.y;vec3 o=vec3(aLg.z,aLg.y,0.),d=transformed-o;if(aLg.x>3.5){a=mix(a,-2.75,iW.z);float b=iW.z*(.25+.4*sin(iW.x*1.4)),cb=cos(b),sb=sin(b);d.xy=vec2(d.x*cb-d.y*sb,d.x*sb+d.y*cb);}if(aLg.x<2.5&&d.y<-.42)a+=max(0.,-r*cos(iW.x))*iW.y*.0;float ca=cos(a),sa=sin(a);d.yz=vec2(d.y*ca-d.z*sa,d.y*sa+d.z*ca);transformed=o+d;}' : ''}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec4 vF;varying vec3 vE;uniform vec3 uSky,uHor;${dent ? 'varying float vDm;' : ''}`);
    if (dent) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif(vDm>.03)normal=normalize(mix(normal,normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition))),min(1.,vDm*2.5)));').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=1.-vF.x*smoothstep(.25,.95,vDm)*.55;');
    if (car) s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'if(vF.y>.01){vec3 V=normalize(vViewPosition),R=reflect(-V,normal);float up=(vec4(R,0.)*viewMatrix).y,fr=.08+.92*pow(1.-abs(dot(V,normal)),4.);outgoingLight+=mix(uHor*(up<0.?.25:1.),uSky,smoothstep(0.,.55,up))*fr*vF.y*' + (dent ? '(1.-.7*vDm)' : '1.') + ';}outgoingLight+=vE;\n#include <opaque_fragment>');
  };
  m.customProgramCacheKey = () => 'axin-' + kind; return m;
}

// Bir neçə adam: taksi gözləyən sərnişin, maşına minən, düşüb gedən
export class People {
  constructor(parent, n, w, tier) {
    const g = this.geo = manGeo(tier.flat ? 0 : 1); this.n = n; this.W = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); this.W.setUsage(THREE.DynamicDrawUsage); g.setAttribute('iW', this.W); this.mat = crowdMat('man', w, tier); this.m = new THREE.InstancedMesh(g, this.mat, n); this.m.frustumCulled = false; this.m.castShadow = !!tier.shadow; this.m.count = 0; for (let i = 0; i < n; i++) this.m.setColorAt(i, C.set(0xffffff)); parent.add(this.m); this.o = new THREE.Object3D();
  }
  begin() { this.k = 0; }
  // x, z, y: yer və istiqamət; ph: addımın fazası; amp: addımın böyüklüyü; wave: qol yellətmək
  put(x, z, y, ph, amp, wave = 0, h = 1, col = 0xffffff, lean = 0) { if (this.k >= this.n) return; const o = this.o, i = this.k++; o.position.set(x, Math.abs(Math.cos(ph)) * amp * .05, z); o.rotation.set(lean, y, 0, 'YXZ'); o.scale.setScalar(h); o.updateMatrix(); this.m.setMatrixAt(i, o.matrix); this.W.setXYZW(i, ph, amp, wave, 0); this.m.setColorAt(i, C.set(col)); }
  end() { const m = this.m; m.count = this.k; m.visible = this.k > 0; m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = this.W.needsUpdate = true; }
  dispose() { this.m.removeFromParent(); this.m.dispose(); this.geo.dispose(); this.mat.dispose(); }
}