// Cabo flexível barato de animar: segmentos de cilindro instanciados, sem recriar geometria a cada quadro.
import * as THREE from 'three';

const eixoY = new THREE.Vector3(0, 1, 0);

export class Cabo {
  constructor(pai, cor, raio = 1.4, segs = 32) {
    this.segs = segs;
    this.geo = new THREE.CylinderGeometry(raio, raio, 1, 7, 1, true);
    this.mat = new THREE.MeshLambertMaterial({ color: cor });
    this.mesh = new THREE.InstancedMesh(this.geo, this.mat, segs);
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = true;
    // juntas arredondadas entre os segmentos
    this.juntas = new THREE.InstancedMesh(new THREE.SphereGeometry(raio, 7, 5), this.mat, segs + 1);
    this.juntas.frustumCulled = false;
    pai.add(this.mesh, this.juntas);
    this._m = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._s = new THREE.Vector3(); this._d = new THREE.Vector3(); this._c = new THREE.Vector3();
  }
  // pontos de controle -> curva suave
  definir(controle) {
    const pts = new THREE.CatmullRomCurve3(controle).getPoints(this.segs);
    for (let i = 0; i < this.segs; i++) {
      const a = pts[i], b = pts[i + 1];
      this._d.subVectors(b, a); const len = this._d.length() || 0.001;
      this._q.setFromUnitVectors(eixoY, this._d.divideScalar(len));
      this._c.addVectors(a, b).multiplyScalar(0.5);
      this._m.compose(this._c, this._q, this._s.set(1, len, 1));
      this.mesh.setMatrixAt(i, this._m);
    }
    for (let i = 0; i <= this.segs; i++) { this._m.makeTranslation(pts[i].x, pts[i].y, pts[i].z); this.juntas.setMatrixAt(i, this._m); }
    this.mesh.instanceMatrix.needsUpdate = true; this.juntas.instanceMatrix.needsUpdate = true;
  }
}
