// Yüngül HDR zəncir: səhnə → 1/4 ölçüdən başlayan bloom piramidası → tək kompozit keçid.
// three.js-in hazır UnrealBloomPass-ı daxili videokartda kadr başına ~12 ms aparırdı.
import * as THREE from 'three';

const VS = 'varying vec2 uvv;void main(){uvv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const mat = (fs, u, add) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false, transparent: !!add, blending: add ? THREE.AdditiveBlending : THREE.NoBlending });

export class Post {
  static supported(r) { return !!r.getContext().getExtension('EXT_color_buffer_float'); }
  // samples: MSAA; mips: bloom pillələri; full: kinematik effektlər (hərəkət bulanıqlığı, rəng ayrılması, dən)
  constructor(renderer, samples, mips = 5, full = false) {
    this.r = renderer; this.n = mips;
    // R11F_G11F_B10F: RGBA16F-dən iki dəfə yüngül HDR formatı
    const hdr = { type: THREE.HalfFloatType, format: THREE.RGBFormat, internalFormat: 'R11F_G11F_B10F', minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };
    this.main = new THREE.WebGLRenderTarget(4, 4, { ...hdr, depthBuffer: true, samples });
    this.mips = Array.from({ length: mips }, () => new THREE.WebGLRenderTarget(4, 4, hdr));
    this.quad = new THREE.Mesh(new THREE.BufferGeometry()); // bütün ekranı örtən tək üçbucaq
    this.quad.geometry.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); this.quad.geometry.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2)); this.quad.frustumCulled = false;
    this.cam = new THREE.Camera(); this.scene = new THREE.Scene(); this.scene.add(this.quad);
    const tap = 'texture2D(t,uvv+p*vec2', U = () => ({ t: { value: null }, p: { value: new THREE.Vector2() } });
    this.first = mat(`uniform sampler2D t;uniform vec2 p;varying vec2 uvv;
      vec3 k(vec3 c){c=min(max(c,0.),vec3(24.));float l=max(c.r,max(c.g,c.b));return c*smoothstep(.95,2.,l)/(1.+l*.12);}
      void main(){gl_FragColor=vec4((k(${tap}(-1.)).rgb)+k(${tap}(1.)).rgb)+k(${tap}(-1.,1.)).rgb)+k(${tap}(1.,-1.)).rgb))*.25,1.);}`, U());
    this.down = mat(`uniform sampler2D t;uniform vec2 p;varying vec2 uvv;
      void main(){gl_FragColor=vec4((texture2D(t,uvv)*4.+${tap}(-1.))+${tap}(1.))+${tap}(-1.,1.))+${tap}(1.,-1.))).rgb*.125,1.);}`, U());
    this.up = mat(`uniform sampler2D t;uniform vec2 p;varying vec2 uvv;
      void main(){gl_FragColor=vec4((texture2D(t,uvv)*4.+(${tap}(-1.,0.))+${tap}(1.,0.))+${tap}(0.,1.))+${tap}(0.,-1.)))*2.+${tap}(-1.))+${tap}(1.))+${tap}(-1.,1.))+${tap}(1.,-1.))).rgb/16.*.82,1.);}`, U(), true);
    this.u = { ...U(), b: { value: null }, sp: { value: 0 }, tm: { value: 0 }, hit: { value: 0 }, sat: { value: 1.08 } };
    this.out = mat(`uniform sampler2D t,b;uniform vec2 p;uniform float sp,tm,hit,sat;varying vec2 uvv;
      // Tək keçidli FXAA; HDR rənglər müqayisə üçün 0..1 aralığına sıxılır
      vec3 S(vec2 o){vec3 c=texture2D(t,uvv+o*p).rgb;return c/(1.+max(c.r,max(c.g,c.b)));}
      vec3 aa(){vec3 W=vec3(.3,.59,.11);vec3 m=S(vec2(0.));
      float nw=dot(S(vec2(-1.,-1.)),W),ne=dot(S(vec2(1.,-1.)),W),sw=dot(S(vec2(-1.,1.)),W),se=dot(S(vec2(1.,1.)),W),lm=dot(m,W);
      float lo=min(lm,min(min(nw,ne),min(sw,se))),hi=max(lm,max(max(nw,ne),max(sw,se)));
      if(hi-lo>max(.02,hi*.1)){vec2 d=vec2(-((nw+ne)-(sw+se)),(nw+sw)-(ne+se));
      float r=max((nw+ne+sw+se)*.03125,.0078);d=clamp(d/(min(abs(d.x),abs(d.y))+r),-8.,8.);
      vec3 a=.5*(S(d*(1./3.-.5))+S(d*(2./3.-.5))),q=a*.5+.25*(S(d*-.5)+S(d*.5));float l=dot(q,W);m=l<lo||l>hi?a:q;}
      return m/max(1.-max(m.r,max(m.g,m.b)),.01);}
      void main(){vec2 q=uvv-.5;float r2=dot(q,q);vec3 c=${samples ? 'max(texture2D(t,uvv).rgb,0.)' : 'aa()'};
      ${full ? `float k=sp*smoothstep(.06,.4,r2)*.085;if(k>.001){vec3 a=c;for(int i=1;i<6;i++)a+=min(max(texture2D(t,uvv-q*k*float(i)/5.).rgb,0.),vec3(20.));c=a/6.;} // sürətdə kənarlar radial bulanır
      float ca=(.0016+hit*.012)*r2*4.;c.r=mix(c.r,max(texture2D(t,uvv-q*ca).r,0.),.8);c.b=mix(c.b,max(texture2D(t,uvv+q*ca).b,0.),.8);` : ''}
      c+=texture2D(b,uvv).rgb*.3;float g=dot(c,vec3(.3,.59,.11));c=max(mix(vec3(g),c,sat),0.);c*=1.-r2*(.42+sp*.25);
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      ${full ? 'gl_FragColor.rgb+=(fract(sin(dot(uvv+fract(tm),vec2(12.9898,78.233)))*43758.5453)-.5)*.018;' : ''}
      }`, this.u);
  }
  setSize(w, h) { this.main.setSize(w, h); for (let i = 0, d = 4; i < this.n; i++, d *= 2) this.mips[i].setSize(Math.max(2, Math.round(w / d)), Math.max(2, Math.round(h / d))); }
  pass(m, src, dst, spread) {
    m.uniforms.t.value = src.texture; m.uniforms.p.value.set(spread / src.width, spread / src.height);
    this.quad.material = m; this.r.setRenderTarget(dst); this.r.render(this.scene, this.cam);
  }
  render(scene, camera) {
    const r = this.r, m = this.mips;
    r.setRenderTarget(this.main); r.render(scene, camera);
    const shadow = r.shadowMap.autoUpdate, clear = r.autoClear; r.shadowMap.autoUpdate = false; r.autoClear = false;
    this.pass(this.first, this.main, m[0], 1);
    for (let i = 1; i < this.n; i++) this.pass(this.down, m[i - 1], m[i], 1);
    for (let i = this.n - 1; i > 0; i--) this.pass(this.up, m[i], m[i - 1], 1);
    this.u.b.value = m[0].texture; this.pass(this.out, this.main, null, 1);
    r.shadowMap.autoUpdate = shadow; r.autoClear = clear;
  }
  dispose() { this.main.dispose(); this.mips.forEach(m => m.dispose()); [this.first, this.down, this.up, this.out].forEach(m => m.dispose()); this.quad.geometry.dispose(); }
}
