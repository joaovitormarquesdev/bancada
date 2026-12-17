// Cena 3D da bancada: câmera isométrica, contorno a tinta, sombra cinza suave.
// Só desenha quando algo muda; a animação da corrente roda a no máximo 30 quadros/s.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';

export const TINTA = 0x23263a;
const reduzido = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Qualidade adaptativa: começa no máximo e desce um nível quando os quadros das animações ficam lentos.
// 0: resolução da tela até 1,5x e sombras; 1: resolução 1x; 2: sem sombras; 3: resolução 0,75x.
// O nível escolhido vale para todas as cenas e fica salvo no navegador.
const lerNivel = () => { try { return Math.min(3, +localStorage.getItem('bancada-qualidade') || 0); } catch { return 0; } };
let nivelQualidade = lerNivel();
const dprDoNivel = n => n >= 3 ? 0.75 : n >= 1 ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);

export class Cena {
  constructor(host) {
    this.host = host;
    // em telas de alta densidade o antisserrilhado custa caro e quase não aparece
    this.renderer = new THREE.WebGLRenderer({ antialias: (window.devicePixelRatio || 1) < 1.5, alpha: true, powerPreference: 'high-performance' });
    this.nivel = nivelQualidade;
    this.renderer.setPixelRatio(dprDoNivel(this.nivel));
    this.renderer.shadowMap.enabled = this.nivel < 2;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.domElement.setAttribute('aria-hidden', 'true');
    host.appendChild(this.renderer.domElement);
    if (location.search.includes("info")) (window.__cenas ||= []).push(this);

    this.rotulos = new CSS2DRenderer();
    this.rotulos.domElement.className = 'rotulos';
    host.appendChild(this.rotulos.domElement);

    this.scene = new THREE.Scene();
    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -2000, 2000);
    this.dir = new THREE.Vector3(1, 1.25, 1.45).normalize();

    this.scene.add(new THREE.HemisphereLight(0xffffff, 0xd9cfbb, 2.2));
    const sol = new THREE.DirectionalLight(0xffffff, 1.6);
    sol.position.set(-60, 160, 90);
    sol.castShadow = this.nivel < 2;
    this.sol = sol;
    sol.shadow.mapSize.set(1024, 1024);
    Object.assign(sol.shadow.camera, { left: -140, right: 140, top: 140, bottom: -140, near: 1, far: 400 });
    this.scene.add(sol);

    const chao = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.ShadowMaterial({ color: 0x3a3428, opacity: 0.16 }));
    chao.rotation.x = -Math.PI / 2;
    chao.receiveShadow = true;
    this.scene.add(chao);

    this.grupo = new THREE.Group();
    this.scene.add(this.grupo);

    this.controles = new OrbitControls(this.camera, this.renderer.domElement);
    Object.assign(this.controles, { enablePan: false, enableDamping: false, minZoom: 0.7, maxZoom: 10, minPolarAngle: 0.35, maxPolarAngle: 1.3 });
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
    // cenas grandes (uma sala em centímetros) pedem a sombra cobrindo uma área maior
    const r = montagem.sombra || 140, cam = this.sol.shadow.camera;
    if (cam.right !== r) { Object.assign(cam, { left: -r, right: r, top: r, bottom: -r, far: r * 3 }); cam.updateProjectionMatrix(); this.sol.position.set(-60, 160, 90).multiplyScalar(r / 140); }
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

// Animação curta de um passo: `aplicar(k)` recebe 0..1 já suavizado.
  // No visualizador 3D educativo, a animação do passo sempre roda (mesmo com animações leves no sistema),
  // porque ver o movimento faz parte da explicação.
  tween(dur, aplicar) {
    return new Promise(fim => {
      if (dur <= 0) { aplicar(1); this.renderer.shadowMap.needsUpdate = true; this.pedir(); fim(); return; }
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
    const animando = temTween || (!this.pausado && this.visivel && this.fluxos.some(f => f.vel > 0));
    // até 60 quadros/s nas transições e 30 na animação da corrente, mesmo em monitores de 144 Hz
    if (animando && this.ultimo && t - this.ultimo < (temTween ? 15 : 32)) { this.anim = requestAnimationFrame(x => this.quadro(x)); return; }
    if (temTween && this.ultimo) this.medirDesempenho(t - this.ultimo);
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
      if (!this.tweens.length) this.renderer.shadowMap.needsUpdate = true;
    }
    for (const f of this.fluxos) f.posicionar(this.tempo);
    this.renderer.render(this.scene, this.camera);
    this.rotulos.render(this.scene, this.camera);
    if (animando) this.anim = requestAnimationFrame(x => this.quadro(x));
    else this.ultimo = 0;
  }

  // média móvel do intervalo entre quadros durante as transições; acima de ~33 ms (menos de 30 quadros/s) desce um nível
  medirDesempenho(dt) {
    if (document.hidden || dt > 250) return;
    this.media = this.media ? this.media * 0.85 + dt * 0.15 : dt;
    this.amostras = (this.amostras || 0) + 1;
    if (this.amostras > 20 && this.media > 33 && nivelQualidade < 3) {
      nivelQualidade++;
      try { localStorage.setItem('bancada-qualidade', nivelQualidade); } catch { /* navegador sem armazenamento: vale só nesta visita */ }
      this.amostras = 0; this.media = 0;
    }
    if (this.nivel !== nivelQualidade) this.aplicarNivel(nivelQualidade);
  }
  aplicarNivel(n) {
    this.nivel = n;
    this.renderer.setPixelRatio(dprDoNivel(n));
    this.medir(true);
    if (n >= 2 && this.renderer.shadowMap.enabled) {
      this.renderer.shadowMap.enabled = false; this.sol.castShadow = false;
      this.scene.traverse(o => { if (o.material) [].concat(o.material).forEach(m => { m.needsUpdate = true; }); });
    }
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
function criarFluxo({ caminho, vel, escala = 1, passo = 9 }, pai) {
  const curva = new THREE.CurvePath();
  for (let i = 1; i < caminho.length; i++) if (caminho[i].distanceTo(caminho[i - 1]) > 0.01) curva.add(new THREE.LineCurve3(caminho[i - 1], caminho[i]));
  const L = curva.getLength() || 1;
  const n = Math.max(2, Math.round(L / passo));
  const mesh = new THREE.InstancedMesh(geoBolinha, matBolinha, n);
  mesh.visible = vel > 0;
  pai.add(mesh);
  const m = new THREE.Matrix4();
  return {
    vel, mesh,
    posicionar(t) {
      if (!this.vel) return;
      for (let i = 0; i < n; i++) {
        const u = ((i / n) + (t * this.vel) / L) % 1;
        m.makeScale(escala, escala, escala).setPosition(curva.getPointAt(u));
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
