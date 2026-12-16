// Cena 3D da bancada: câmera isométrica, contorno a tinta, sombra cinza suave.
// Só desenha quando algo muda; a animação da corrente roda a no máximo 30 quadros/s.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';

export const TINTA = 0x23263a;
const reduzido = matchMedia('(prefers-reduced-motion: reduce)').matches;

export class Cena {
  constructor(host) {
    this.host = host;
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    this.renderer.setPixelRatio(this.dpr);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.domElement.setAttribute('aria-hidden', 'true');
    host.appendChild(this.renderer.domElement);
    if (location.search.includes("info")) window.__r = this.renderer;

    this.rotulos = new CSS2DRenderer();
    this.rotulos.domElement.className = 'rotulos';
    host.appendChild(this.rotulos.domElement);

    this.scene = new THREE.Scene();
    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -2000, 2000);
    this.dir = new THREE.Vector3(1, 1.25, 1.45).normalize();

    this.scene.add(new THREE.HemisphereLight(0xffffff, 0xd9cfbb, 2.2));
    const sol = new THREE.DirectionalLight(0xffffff, 1.6);
    sol.position.set(-60, 160, 90);
    sol.castShadow = true;
    sol.shadow.mapSize.set(1024, 1024);
    Object.assign(sol.shadow.camera, { left: -140, right: 140, top: 140, bottom: -140, near: 1, far: 400 });
    sol.shadow.radius = 4;
    this.scene.add(sol);

    const chao = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.ShadowMaterial({ color: 0x3a3428, opacity: 0.16 }));
    chao.rotation.x = -Math.PI / 2;
    chao.receiveShadow = true;
    this.scene.add(chao);

    this.grupo = new THREE.Group();
    this.scene.add(this.grupo);

    this.controles = new OrbitControls(this.camera, this.renderer.domElement);
    Object.assign(this.controles, { enablePan: false, enableDamping: false, minZoom: 0.7, maxZoom: 3, minPolarAngle: 0.35, maxPolarAngle: 1.3 });
    this.controles.addEventListener('change', () => this.pedir());
    this.controles.listenToKeyEvents(host);

    this.fluxos = [];
    this.tweens = [];
    this.pausado = false;
    this.tempo = 0;
    this.visivel = true;
    this.anim = 0;
    this.ultimo = 0;
    this.ajustado = false;

    this.ro = new ResizeObserver(() => this.medir());
    this.ro.observe(host);
    this.io = new IntersectionObserver(es => { this.visivel = es[0].isIntersecting; if (this.visivel) this.pedir(); });
    this.io.observe(host);
  }

  medir(soResolucao) {
    const w = this.host.clientWidth, h = this.host.clientHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    if (soResolucao) return;
    this.rotulos.setSize(w, h);
    this.aspecto = w / h;
    this.enquadrar();
    this.pedir();
  }

  // Enquadra o conteúdo; só recalcula o tamanho na primeira montagem para não "pular" ao mudar valores.
  enquadrar(forcar) {
    if (!this.aspecto || !this.grupo.children.length) return;
    if (!this.ajustado || forcar) {
      const caixa = new THREE.Box3().setFromObject(this.grupo);
      this.alvo = caixa.getCenter(new THREE.Vector3());
      this.raio = caixa.getSize(new THREE.Vector3()).length() / 2;
      this.ajustado = true;
      this.camera.position.copy(this.alvo).addScaledVector(this.dir, 400);
      this.controles.target.copy(this.alvo);
      this.camera.zoom = 1;
    }
    const r = this.raio * 0.84;
    const a = this.aspecto;
    Object.assign(this.camera, a > 1 ? { left: -r * a, right: r * a, top: r, bottom: -r } : { left: -r, right: r, top: r / a, bottom: -r / a });
    this.camera.updateProjectionMatrix();
    this.controles.update();
  }

  resetar() { this.ajustado = false; this.enquadrar(); this.renderer.shadowMap.needsUpdate = true; this.pedir(); }

  pausar(p) { this.pausado = p; this.pedir(); }

  // Troca o conteúdo da cena. `montagem` = { objeto, fluxos: [{ caminho: Vector3[], vel }] }
  definir(montagem) {
    limpar(this.grupo);
    this.grupo.add(montagem.objeto);
    if (montagem.congelar) montagem.objeto.traverse(o => { if (!o.userData.movel && !o.isCSS2DObject) { o.updateMatrix(); o.matrixAutoUpdate = false; } });
    this.fluxos = (montagem.fluxos || []).map(f => criarFluxo(f, this.grupo));
    this.renderer.shadowMap.needsUpdate = true;
    // reenquadra quando o conteúdo muda muito de tamanho (ex.: notebook fechado vira aberto por baixo)
    const tam = new THREE.Box3().setFromObject(montagem.objeto).getSize(new THREE.Vector3()).length();
    if (this.tamanho && (tam / this.tamanho > 1.25 || this.tamanho / tam > 1.25)) this.ajustado = false;
    this.tamanho = tam;
    if (!this.ajustado) this.enquadrar();
    this.pedir();
  }

  pedir() {
    if (this.anim) return;
    this.anim = requestAnimationFrame(t => this.quadro(t));
  }

  // Animação curta de um passo: `aplicar(k)` recebe 0..1 já suavizado. Com movimento reduzido, pula para o fim.
  tween(dur, aplicar) {
    return new Promise(fim => {
      if (reduzido || dur <= 0) { aplicar(1); this.renderer.shadowMap.needsUpdate = true; this.pedir(); fim(); return; }
      if (!this.tweens.length && this.dpr > 1) { this.renderer.setPixelRatio(1); this.medir(true); }
      this.tweens.push({ ini: performance.now(), dur: dur * 1000, aplicar, fim });
      this.pedir();
    });
  }
  pararTweens() { for (const tw of this.tweens) { tw.aplicar(1); tw.fim(); } this.tweens = []; }

  // Move a câmera para olhar um ponto com um zoom
  focar(alvo, zoom = 1, dur = 0.9, dir) {
    const a0 = this.controles.target.clone(), z0 = this.camera.zoom;
    const d0 = this.camera.position.clone().sub(this.controles.target);
    const d1 = dir ? dir.clone().normalize().multiplyScalar(d0.length()) : d0;
    const desloc = new THREE.Vector3();
    return this.tween(dur, k => {
      this.controles.target.lerpVectors(a0, alvo, k);
      desloc.lerpVectors(d0, d1, k).setLength(d0.length());
      this.camera.position.copy(this.controles.target).add(desloc);
      this.camera.zoom = z0 + (zoom - z0) * k;
      this.camera.updateProjectionMatrix();
      this.controles.update();
    });
  }

  quadro(t) {
    this.anim = 0;
    const dt = this.ultimo ? Math.min(0.1, (t - this.ultimo) / 1000) : 0;
    const temTween = this.tweens.length > 0;
    const animando = temTween || (!reduzido && !this.pausado && this.visivel && this.fluxos.some(f => f.vel > 0));
    if (animando && !temTween && t - this.ultimo < 32) { this.anim = requestAnimationFrame(x => this.quadro(x)); return; }
    this.ultimo = t;
    if (animando) this.tempo += dt;
    if (temTween) {
      const agora = performance.now();
      this.tweens = this.tweens.filter(tw => {
        const p = Math.min(1, (agora - tw.ini) / tw.dur);
        tw.aplicar(p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);
        if (p >= 1) { tw.fim(); return false; }
        return true;
      });
      if (!this.tweens.length) { this.renderer.shadowMap.needsUpdate = true; if (this.dpr > 1) { this.renderer.setPixelRatio(this.dpr); this.medir(true); } }
    }
    for (const f of this.fluxos) f.posicionar(this.tempo);
    this.renderer.render(this.scene, this.camera);
    this.rotulos.render(this.scene, this.camera);
    if (animando) this.anim = requestAnimationFrame(x => this.quadro(x));
    else this.ultimo = 0;
  }

  destruir() {
    cancelAnimationFrame(this.anim);
    this.ro.disconnect(); this.io.disconnect();
    this.controles.dispose();
    limpar(this.grupo);
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    this.host.replaceChildren();
  }
}

// Bolinhas laranja que andam pelo caminho da corrente
const geoBolinha = new THREE.SphereGeometry(0.75, 8, 6);
const matBolinha = new THREE.MeshBasicMaterial({ color: 0xe8792a });
function criarFluxo({ caminho, vel }, pai) {
  const curva = new THREE.CurvePath();
  for (let i = 1; i < caminho.length; i++) if (caminho[i].distanceTo(caminho[i - 1]) > 0.01) curva.add(new THREE.LineCurve3(caminho[i - 1], caminho[i]));
  const L = curva.getLength() || 1;
  const n = Math.max(2, Math.round(L / 9));
  const mesh = new THREE.InstancedMesh(geoBolinha, matBolinha, n);
  mesh.visible = vel > 0;
  pai.add(mesh);
  const m = new THREE.Matrix4();
  return {
    vel,
    posicionar(t) {
      if (!vel) return;
      for (let i = 0; i < n; i++) {
        const u = ((i / n) + (t * vel) / L) % 1;
        m.setPosition(curva.getPointAt(u));
        mesh.setMatrixAt(i, m);
      }
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}

export function limpar(obj) {
  for (const filho of [...obj.children]) {
    obj.remove(filho);
    filho.traverse(o => {
      if (o.isCSS2DObject) o.element.remove();
      if (o.geometry && o.geometry !== geoBolinha) o.geometry.dispose();
      if (o.material && o.material !== matBolinha) [].concat(o.material).forEach(mt => { mt.map?.dispose(); mt.dispose(); });
    });
  }
}

export function etiqueta(texto, pos, tipo = '') {
  const el = document.createElement('div');
  el.className = 'etq ' + tipo;
  el.textContent = texto;
  const o = new CSS2DObject(el);
  o.position.copy(pos);
  o.center.set(0.5, 1.4);
  return o;
}
