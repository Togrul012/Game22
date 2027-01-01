// Futbol meydanındakı qəpiklər və nadir brilyant. Hər oyunçu öz qəpiklərini görür və yığır, ona görə şəbəkəyə heç nə göndərilmir.
import * as THREE from 'three';
import { ARENA } from './physics.js';

const N = 9, LIMIT = 90, R = Math.random;
export class FieldCoins {
  constructor(scene, onCoin, onGem) {
    this.scene = scene; this.onCoin = onCoin; this.onGem = onGem; this.got = 0; this.o = new THREE.Object3D(); this.gemAt = R() < .4 ? 35 + R() * 80 : 1e9; this.time = 0;
    this.mesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(.62, .62, .12, 16).rotateX(Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xffb81c, emissive: 0x7a4300 }), N); this.mesh.frustumCulled = false;
    this.gem = new THREE.Mesh(new THREE.OctahedronGeometry(.75, 0).scale(1, 1.25, 1), new THREE.MeshLambertMaterial({ color: 0x9fe8ff, emissive: 0x2288aa, flatShading: true })); this.gem.visible = false;
    this.c = Array.from({ length: N }, (_, i) => this.put({ t: 1 + i * .5 })); scene.add(this.mesh, this.gem);
  }
  put(c) { const a = ARENA; c.x = (R() * 2 - 1) * (a.W - 9); c.z = (R() * 2 - 1) * (a.L - 14); return c; }
  tick(dt, car, live) {
    if (live) this.time += dt; const o = this.o, near = c => !(car.dead > 0) && car.p[1] < 3 && (car.p[0] - c.x) ** 2 + (car.p[2] - c.z) ** 2 < 5.8;
    this.c.forEach((c, i) => {
      if (live) { if (c.t > 0) { c.t -= dt; if (c.t <= 0) this.put(c); } else if (this.got < LIMIT && near(c)) { c.t = 8 + R() * 8; this.got += 2; this.onCoin(2, c.x, c.z); } }
      const on = c.t <= 0 && this.got < LIMIT; o.position.set(c.x, on ? 1.05 + Math.sin(this.time * 3 + i) * .12 : -9, c.z); o.rotation.set(0, this.time * 2.6 + i, 0); o.updateMatrix(); this.mesh.setMatrixAt(i, o.matrix);
    }); this.mesh.instanceMatrix.needsUpdate = true;
    if (live && !this.g && this.time > this.gemAt) { this.g = this.put({}); this.gem.visible = true; }
    if (this.gem.visible) { this.gem.position.set(this.g.x, 1.4 + Math.sin(this.time * 2.4) * .16, this.g.z); this.gem.rotation.y += dt * 1.8; if (live && near(this.g)) { this.gem.visible = false; this.onGem(this.g.x, this.g.z); } }
  }
  dispose() { for (const m of [this.mesh, this.gem]) { this.scene.remove(m); m.geometry.dispose(); m.material.dispose(); } this.mesh.dispose(); }
}