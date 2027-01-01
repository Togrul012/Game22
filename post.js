// Yüngül HDR zəncir: səhnə → 1/4 ölçüdən başlayan bloom piramidası → tək kompozit keçid.
// three.js-in hazır UnrealBloomPass-ı daxili videokartda kadr başına ~12 ms aparırdı.
import * as THREE from 'three';

const VS = 'varying vec2 uvv;void main(){uvv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const mat = (fs, u, add) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false, transparent: !!add, blending: add ? THREE.AdditiveBlending : THREE.NoBlending });

export class Post {
  static supported(r) { return !!r.getContext().getExtension('EXT_color_buffer_float'); }
  // samples: MSAA; mips: bloom pillələri; full: kinematik effektlər (hərəkət bulanıqlığı, rəng ayrılması, dən)
  constructor(renderer, samples, mips = 5, full = false, extreme = false) { // extreme: künclərdə yumşaq kölgə (AO) və günəş şüaları
    this.r = renderer; this.n = mips;
    // R11F_G11F_B10F: RGBA16F-dən iki dəfə yüngül HDR formatı
    const hdr = { type: THREE.HalfFloatType, format: THREE.RGBFormat, internalFormat: 'R11F_G11F_B10F', minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };
    this.main = new THREE.WebGLRenderTarget(4, 4, { ...hdr, depthBuffer: true, samples });
    this.x = extreme; if (extreme) { this.main.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType); this.ao = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false }); }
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
    this.aoM = extreme ? mat(`uniform sampler2D t;uniform vec2 p,nf,tn;varying vec2 uvv;
      float Z(vec2 u){float d=textureLod(t,u,0.).r;return nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}
      vec3 P(vec2 u){float z=Z(u);return vec3((u*2.-1.)*tn*z,-z);}
      void main(){vec3 c=P(uvv);if(-c.z>160.){gl_FragColor=vec4(1.);return;}vec3 n=normalize(cross(dFdx(c),dFdy(c)));float a=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832,o=0.,R=min(.16,.95/-c.z);
      for(int i=0;i<16;i++){float k=(float(i)+.5)/16.,b=a+k*21.9;vec3 v=P(uvv+vec2(cos(b),sin(b)*tn.x/tn.y)*R*k)-c;float d=dot(v,v);o+=max(0.,dot(v,n)-.02-.0012*-c.z)/(d+.05)*step(d,3.);}
      float f=clamp(1.-o*.14,0.,1.);gl_FragColor=vec4(vec3(mix(f,1.,smoothstep(90.,160.,-c.z))),1.);}`, { ...U(), nf: { value: new THREE.Vector2(.15, 1300) }, tn: { value: new THREE.Vector2(1, 1) } }) : null;
    this.sunDir = null; this.sv = new THREE.Vector3(); this.u = { ao: { value: null }, sun: { value: new THREE.Vector3() }, ...U(), b: { value: null }, sp: { value: 0 }, tm: { value: 0 }, hit: { value: 0 }, sat: { value: extreme ? 1.2 : full ? 1.13 : 1.08 }, dp: { value: null }, nf: { value: new THREE.Vector2() }, tn: { value: new THREE.Vector2() }, up: { value: new THREE.Vector3() }, wet: { value: new THREE.Vector2() }, dof: { value: new THREE.Vector2(0, 10) } }; this.wet = 0; this.dof = 0; this.focus = 10; // dof, focus: menyuda, təkrarda və qol səhnəsində arxa fon yumşalır
    // wet: meydanda əks olunmanın gücü
    this.out = mat(`uniform sampler2D t,b;uniform vec2 p;uniform float sp,tm,hit,sat;uniform sampler2D ao;uniform vec3 sun;varying vec2 uvv;
      ${extreme ? `uniform sampler2D dp;uniform vec2 nf,tn,wet,dof;uniform vec3 up;float Z(vec2 u){float d=textureLod(dp,u,0.).r;return nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}
      // Meydanda əks olunma: şüa ekranda addım-addım gedir, sonra yer dəqiqləşdirilir
      vec3 mirror(vec3 c){float z0=Z(uvv);vec3 o=vec3((uvv*2.-1.)*tn*z0,-z0);float y=dot(o,up)+wet.y;if(y>.12||y<-.3||z0>150.)return c;
      vec3 v=normalize(o),r=reflect(v,up),q=o;float st=.35+.25*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),ok=0.;vec2 u=uvv;
      for(int i=0;i<30;i++){q+=r*st;if(q.z>-.3)break;u=q.xy/(-q.z*tn)*.5+.5;if(u.x<0.||u.x>1.||u.y>1.||u.y<0.)break;float e=-q.z-Z(u);if(e>0.){if(e<st*4.+1.)ok=1.;break;}st*=1.14;}
      if(ok<.5)return c;for(int i=0;i<5;i++){st*=.5;u=q.xy/(-q.z*tn)*.5+.5;q+=r*(-q.z>Z(u)?-st:st);}
      u=q.xy/(-q.z*tn)*.5+.5;vec2 h=p*2.2;vec3 m=(textureLod(t,u+h*vec2(-1.,-.4),0.).rgb+textureLod(t,u+h*vec2(.4,-1.),0.).rgb+textureLod(t,u+h*vec2(1.,.4),0.).rgb+textureLod(t,u+h*vec2(-.4,1.),0.).rgb)*.25;
      float f=1.-max(dot(-v,up),0.);vec2 g=smoothstep(vec2(0.),vec2(.08),u)*smoothstep(vec2(0.),vec2(.08),1.-u);return mix(c,min(max(m,0.),vec3(12.)),wet.x*(.3+.7*f*f*f)*g.x*g.y);}` : ''}
      // Tək keçidli FXAA; HDR rənglər müqayisə üçün 0..1 aralığına sıxılır
      vec3 S(vec2 o){vec3 c=min(max(texture2D(t,uvv+o*p).rgb,0.),vec3(60.));return c/(1.+max(c.r,max(c.g,c.b)));}
      vec3 aa(){vec3 W=vec3(.3,.59,.11);vec3 m=S(vec2(0.));
      float nw=dot(S(vec2(-1.,-1.)),W),ne=dot(S(vec2(1.,-1.)),W),sw=dot(S(vec2(-1.,1.)),W),se=dot(S(vec2(1.,1.)),W),lm=dot(m,W);
      float lo=min(lm,min(min(nw,ne),min(sw,se))),hi=max(lm,max(max(nw,ne),max(sw,se)));
      if(hi-lo>max(.02,hi*.1)){vec2 d=vec2(-((nw+ne)-(sw+se)),(nw+sw)-(ne+se));
      float r=max((nw+ne+sw+se)*.03125,.0078);d=clamp(d/(min(abs(d.x),abs(d.y))+r),-8.,8.);
      vec3 a=.5*(S(d*(1./3.-.5))+S(d*(2./3.-.5))),q=a*.5+.25*(S(d*-.5)+S(d*.5));float l=dot(q,W);m=l<lo||l>hi?a:q;}
      return m/max(1.-max(m.r,max(m.g,m.b)),.01);}
      void main(){vec2 q=uvv-.5;float r2=dot(q,q);vec3 c=${samples ? 'min(max(texture2D(t,uvv).rgb,0.),vec3(60.))' : 'aa()'};
      ${full ? `float k=sp*smoothstep(.06,.4,r2)*.085;if(k>.001){vec3 a=c;for(int i=1;i<6;i++)a+=min(max(textureLod(t,uvv-q*k*float(i)/5.,0.).rgb,0.),vec3(20.));c=a/6.;} // sürətdə kənarlar radial bulanır
      float ca=(.0016+hit*.012)*r2*4.;c.r=mix(c.r,max(texture2D(t,uvv-q*ca).r,0.),.8);c.b=mix(c.b,max(texture2D(t,uvv+q*ca).b,0.),.8);` : ''}
      ${extreme ? `{vec2 h=p*1.5;float a=(texture2D(ao,uvv+h*vec2(-1.,-.4)).r+texture2D(ao,uvv+h*vec2(.4,-1.)).r+texture2D(ao,uvv+h*vec2(1.,.4)).r+texture2D(ao,uvv+h*vec2(-.4,1.)).r)*.25;c*=mix(a,1.,smoothstep(1.2,4.,max(c.r,max(c.g,c.b))));}
      {vec3 m=c/(1.+max(c.r,max(c.g,c.b))),a=S(vec2(1.,0.)),e=S(vec2(-1.,0.)),d=S(vec2(0.,1.)),f=S(vec2(0.,-1.)),lo=min(m,min(min(a,e),min(d,f))),hi=max(m,max(max(a,e),max(d,f)));m=clamp(m*2.-(a+e+d+f)*.25,lo,hi);c=m/max(1.-max(m.r,max(m.g,m.b)),.01);} // itiləşdirmə: xırda detallar aydın görünür, haşiyə yaranmır
      if(wet.x>0.)c=mirror(c);
      if(dof.x>0.){float z=Z(uvv),k=clamp((z-dof.y*1.25)/max(z,1.),0.,1.)*dof.x;if(k>.03){vec2 h=p*k*11.;vec3 a=c;float w=1.;for(int i=0;i<16;i++){float r=sqrt((float(i)+.5)/16.),g=float(i)*2.39996;vec2 u=uvv+vec2(cos(g),sin(g))*r*h;float q=step(dof.y*1.15,Z(u));vec3 s=min(max(textureLod(t,u,0.).rgb,0.),vec3(14.));s*=1.+max(s.r,max(s.g,s.b))*.25;a+=s*q;w+=q*(1.+max(textureLod(t,u,0.).r,0.)*.0);}c=a/w;}}
      {vec3 k=vec3(0.);for(int i=-7;i<=7;i++)k+=textureLod(b,uvv+vec2(float(i)*.021,0.),0.).rgb*(1.-abs(float(i))/8.);c+=k*vec3(.3,.58,1.)*.02;} // projektorların yana uzanan işıltısı
      if(sun.z>0.){vec2 s=(sun.xy-uvv)/22.,q=uvv+s*fract(sin(dot(uvv,vec2(12.9898,78.233)))*43758.5453);vec3 g=vec3(0.);float w=1.;for(int i=0;i<22;i++){g+=min(textureLod(b,q,0.).rgb,vec3(6.))*w;w*=.94;q+=s;}c+=g*.02*sun.z;}` : ''}
      c+=texture2D(b,uvv).rgb*.3;float g=dot(c,vec3(.3,.59,.11));c=max(mix(vec3(g),c,sat),0.);c*=1.-r2*(.42+sp*.25);
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      {vec3 x=clamp(gl_FragColor.rgb,0.,1.);gl_FragColor.rgb=mix(x,x*x*(3.-2.*x),${extreme ? '.34' : full ? '.26' : '.18'});}
      ${full ? 'gl_FragColor.rgb+=(fract(sin(dot(uvv+fract(tm),vec2(12.9898,78.233)))*43758.5453)-.5)*.01;' : ''}
      }`, this.u);
  }
  setSize(w, h) { this.main.setSize(w, h); this.ao?.setSize(Math.ceil(w / 2), Math.ceil(h / 2)); for (let i = 0, d = 4; i < this.n; i++, d *= 2) this.mips[i].setSize(Math.max(2, Math.round(w / d)), Math.max(2, Math.round(h / d))); }
  pass(m, src, dst, spread) {
    m.uniforms.t.value = src.texture; m.uniforms.p.value.set(spread / src.width, spread / src.height);
    this.quad.material = m; this.r.setRenderTarget(dst); this.r.render(this.scene, this.cam);
  }
  render(scene, camera) {
    const r = this.r, m = this.mips;
    r.setRenderTarget(this.main); r.render(scene, camera);
    const shadow = r.shadowMap.autoUpdate, clear = r.autoClear; r.shadowMap.autoUpdate = false; r.autoClear = false;
    this.pass(this.first, this.main, m[0], 1);
    if (this.x) {
      const T = Math.tan(camera.fov * Math.PI / 360) / camera.zoom, a = this.aoM.uniforms; a.tn.value.set(T * camera.aspect, T); a.nf.value.set(camera.near, camera.far); this.pass(this.aoM, { texture: this.main.depthTexture, width: this.main.width, height: this.main.height }, this.ao, 1); this.u.ao.value = this.ao.texture;
      const o = this.u; o.dp.value = this.main.depthTexture; o.tn.value.copy(a.tn.value); o.nf.value.copy(a.nf.value); o.up.value.set(0, 1, 0).transformDirection(camera.matrixWorldInverse); o.wet.value.set(this.wet, camera.position.y); o.dof.value.set(this.dof, this.focus);
      const s = this.u.sun.value; s.z = 0; if (this.sunDir) { const v = this.sv.copy(this.sunDir).multiplyScalar(500).add(camera.position).project(camera); if (v.z < 1) s.set(v.x * .5 + .5, v.y * .5 + .5, Math.max(0, 1 - Math.max(Math.abs(v.x), Math.abs(v.y)) * .55)); }
    }
    for (let i = 1; i < this.n; i++) this.pass(this.down, m[i - 1], m[i], 1);
    for (let i = this.n - 1; i > 0; i--) this.pass(this.up, m[i], m[i - 1], 1);
    this.u.b.value = m[0].texture; this.pass(this.out, this.main, null, 1);
    r.shadowMap.autoUpdate = shadow; r.autoClear = clear;
  }
  dispose() { this.main.depthTexture?.dispose(); this.main.dispose(); this.ao?.dispose(); this.aoM?.dispose(); this.mips.forEach(m => m.dispose()); [this.first, this.down, this.up, this.out].forEach(m => m.dispose()); this.quad.geometry.dispose(); }
}
