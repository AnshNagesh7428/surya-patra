import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  CosmosGraphData,
  CosmosNode,
  CosmosNodeCategory,
  ThemeMode,
} from '../types/vedic';

export interface CosmosCanvasProps {
  graph: CosmosGraphData;
  theme: ThemeMode;
  visibleCategories: Record<CosmosNodeCategory, boolean>;
  selectedNodeId: string | null;
  showLabels: boolean;
  showOrbitRings: boolean;
  autoRotate: boolean;
  resetTrigger: number;
  onSelectNode: (node: CosmosNode | null) => void;
}

const NODE_COLORS: Record<ThemeMode, Record<CosmosNodeCategory, string>> = {
  dark: {
    bhava: '#e3a44b',
    graha: '#4ea1ff',
    yoga: '#22b57e',
    dosha: '#e06133',
    domain: '#9b8ff2',
    event: '#f4f1eb',
  },
  light: {
    bhava: '#9a5a0c',
    graha: '#1a5ea8',
    yoga: '#117852',
    dosha: '#a83e18',
    domain: '#5a4cb0',
    event: '#2c2924',
  },
};

const BG_COLORS: Record<ThemeMode, number> = {
  dark: 0x0b0a09,
  light: 0xf3f1ec,
};

const _vec3 = new THREE.Vector3();
const _targetVec = new THREE.Vector3();
const _camGoal = new THREE.Vector3();
const _lookGoal = new THREE.Vector3();
const _mid = new THREE.Vector3();
const _matrix = new THREE.Matrix4();
const _color = new THREE.Color();
const _quat = new THREE.Quaternion();
const _scale = new THREE.Vector3();

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export const CosmosCanvas: React.FC<CosmosCanvasProps> = ({
  graph,
  theme,
  visibleCategories,
  selectedNodeId,
  showLabels,
  showOrbitRings,
  autoRotate,
  resetTrigger,
  onSelectNode,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const labelLayerRef = useRef<HTMLDivElement | null>(null);
  const [fallbackMode, setFallbackMode] = useState(false);

  const propsRef = useRef({
    graph,
    theme,
    visibleCategories,
    selectedNodeId,
    showLabels,
    showOrbitRings,
    autoRotate,
    onSelectNode,
  });
  propsRef.current = {
    graph,
    theme,
    visibleCategories,
    selectedNodeId,
    showLabels,
    showOrbitRings,
    autoRotate,
    onSelectNode,
  };

  const apiRef = useRef<{
    rebuildGraph?: () => void;
    updateTheme?: () => void;
    updateHighlight?: () => void;
    updateRings?: () => void;
    focusNode?: (nodeId: string | null) => void;
    resetView?: () => void;
  }>({});

  // Initial Three.js setup (once)
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    if (isSoftwareGl) {
      document.documentElement.dataset.softwareGl = 'true';
    } else {
      delete document.documentElement.dataset.softwareGl;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setFallbackMode(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    renderer.shadowMap.enabled = false;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setFallbackMode(true);
    };
    const handleContextRestored = () => {
      setFallbackMode(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const scene = new THREE.Scene();
    const initBg = BG_COLORS[propsRef.current.theme];
    scene.fog = new THREE.FogExp2(initBg, 0.022);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 160);
    camera.position.set(13.5, 9.2, 16.5);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 4.5;
    controls.maxDistance = 42;
    controls.autoRotate = !isSoftwareGl && propsRef.current.autoRotate;
    controls.autoRotateSpeed = 0.42;
    controls.target.set(0, 0.3, 0);

    // Three-point warm/cool lighting rig
    const hemiLight = new THREE.HemisphereLight(0xd9e4f5, 0x2b2218, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffe1b5, 1.8);
    keyLight.position.set(14, 18, 12);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x7caee8, 0.9);
    rimLight.position.set(-14, -8, -12);
    scene.add(rimLight);

    const coreLight = new THREE.PointLight(0xe3a44b, 2.2, 26, 1.6);
    coreLight.position.set(0, 0.4, 0);
    scene.add(coreLight);

    // Core central Suryan bindu (layered armillary hub)
    const coreGroup = new THREE.Group();
    const coreSphereMat = new THREE.MeshPhysicalMaterial({
      color: 0xe3a44b,
      emissive: 0x8f5610,
      emissiveIntensity: 0.45,
      metalness: 0.85,
      roughness: 0.2,
    });
    const coreSphere = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 24), coreSphereMat);
    const coreRingMat = new THREE.MeshStandardMaterial({
      color: 0xedeae4,
      metalness: 0.7,
      roughness: 0.35,
      transparent: true,
      opacity: 0.42,
    });
    const coreRingA = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.018, 10, 64), coreRingMat);
    coreRingA.rotation.x = Math.PI / 2;
    const coreRingB = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.014, 10, 64), coreRingMat);
    coreRingB.rotation.set(Math.PI / 3, 0.4, 0);
    coreGroup.add(coreSphere, coreRingA, coreRingB);
    scene.add(coreGroup);

    // Orbital reference rings group
    const ringsGroup = new THREE.Group();
    const ringLines: THREE.LineLoop[] = [];
    const ringRadii = [
      { r: 4.5, y: 0, tilt: 0.08, op: 0.14 },
      { r: 7.4, y: 0, tilt: 0, op: 0.24 },
      { r: 10.6, y: 0, tilt: -0.05, op: 0.12 },
      { r: 3.2, y: 5.2, tilt: 0, op: 0.14 },
    ];
    for (const cfg of ringRadii) {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 96; i++) {
        const a = (i / 96) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * cfg.r, cfg.y, Math.sin(a) * cfg.r));
      }
      const g = new THREE.BufferGeometry().setFromPoints(pts);
      const m = new THREE.LineBasicMaterial({
        color: propsRef.current.theme === 'dark' ? 0xedeae4 : 0x1b1a17,
        transparent: true,
        opacity: cfg.op,
      });
      const loop = new THREE.LineLoop(g, m);
      loop.rotation.x = cfg.tilt;
      ringLines.push(loop);
      ringsGroup.add(loop);
    }
    // 12 zodiacal spokes
    const spokePositions: number[] = [];
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      spokePositions.push(Math.cos(a) * 1.4, 0, Math.sin(a) * 1.4);
      spokePositions.push(Math.cos(a) * 7.4, 0, Math.sin(a) * 7.4);
    }
    const spokeGeo = new THREE.BufferGeometry();
    spokeGeo.setAttribute('position', new THREE.Float32BufferAttribute(spokePositions, 3));
    const spokeMat = new THREE.LineBasicMaterial({
      color: propsRef.current.theme === 'dark' ? 0xe3a44b : 0x9a5a0c,
      transparent: true,
      opacity: 0.13,
    });
    ringsGroup.add(new THREE.LineSegments(spokeGeo, spokeMat));
    scene.add(ringsGroup);

    // Instanced deep starfield (420 cosmic dust motes)
    const starCount = 420;
    const starGeo = new THREE.IcosahedronGeometry(0.055, 0);
    const starMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: propsRef.current.theme === 'dark' ? 0.55 : 0.22,
    });
    const stars = new THREE.InstancedMesh(starGeo, starMat, starCount);
    for (let i = 0; i < starCount; i++) {
      const u = Math.sin(i * 12.9898) * 43758.5453;
      const frac1 = u - Math.floor(u);
      const frac2 = (Math.sin(i * 78.233) * 14375.54) % 1;
      const frac3 = (Math.cos(i * 45.164) * 9123.12) % 1;
      const theta = Math.abs(frac1) * Math.PI * 2;
      const phi = Math.acos(2 * Math.abs(frac2) - 1);
      const rad = 18 + Math.abs(frac3) * 32;
      const s = 0.5 + ((i * 37) % 100) / 80;
      _vec3.set(
        rad * Math.sin(phi) * Math.cos(theta),
        rad * Math.cos(phi) * 0.72,
        rad * Math.sin(phi) * Math.sin(theta),
      );
      _scale.set(s, s, s);
      _matrix.compose(_vec3, _quat, _scale);
      stars.setMatrixAt(i, _matrix);
      _color.setHex(i % 4 === 0 ? 0xe3a44b : i % 3 === 0 ? 0x99b8e6 : 0xedeae4);
      stars.setColorAt(i, _color);
    }
    stars.computeBoundingSphere();
    scene.add(stars);

    // Dynamic graph containers
    const graphGroup = new THREE.Group();
    const edgeGroup = new THREE.Group();
    scene.add(edgeGroup, graphGroup);

    const nodeEntries = new Map<
      string,
      {
        node: CosmosNode;
        group: THREE.Group;
        hitMesh: THREE.Mesh;
        primaryMat: THREE.MeshPhysicalMaterial;
        ringMat?: THREE.MeshStandardMaterial;
        labelEl: HTMLButtonElement | null;
      }
    >();
    const edgeEntries: Array<{
      from: string;
      to: string;
      kind: string;
      baseStrength: number;
      line: THREE.Line;
      mat: THREE.LineBasicMaterial;
    }> = [];

    const hitTargets: THREE.Object3D[] = [];
    const sphereGeo = new THREE.SphereGeometry(1, 20, 20);
    const octaGeo = new THREE.OctahedronGeometry(1.12, 0);
    const dodecaGeo = new THREE.DodecahedronGeometry(1.05, 0);
    const torusThinGeo = new THREE.TorusGeometry(1.45, 0.055, 8, 36);
    const torusHaloGeo = new THREE.TorusGeometry(1.62, 0.032, 8, 36);
    const hitGeo = new THREE.SphereGeometry(1.65, 10, 10);
    const hitMat = new THREE.MeshBasicMaterial({ visible: false });

    const disposeDynamicGraph = () => {
      nodeEntries.forEach((entry) => {
        entry.primaryMat.dispose();
        entry.ringMat?.dispose();
        entry.labelEl?.remove();
      });
      nodeEntries.clear();
      hitTargets.length = 0;

      edgeEntries.forEach((e) => {
        e.line.geometry.dispose();
        e.mat.dispose();
      });
      edgeEntries.length = 0;

      graphGroup.clear();
      edgeGroup.clear();
    };

    // Camera transition state
    let transitionActive = false;
    let hoveredId: string | null = null;
    let lastTime = performance.now();

    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const projectLabels = () => {
      const layer = labelLayerRef.current;
      if (!layer) return;
      const w = renderer.domElement.clientWidth || window.innerWidth;
      const h = renderer.domElement.clientHeight || window.innerHeight;
      const show = propsRef.current.showLabels;
      const activeId = hoveredId || propsRef.current.selectedNodeId;
      const vis = propsRef.current.visibleCategories;

      nodeEntries.forEach((entry, id) => {
        const el = entry.labelEl;
        if (!el) return;
        const catVisible = vis[entry.node.category];
        if (!show || !catVisible) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          return;
        }
        _vec3.copy(entry.group.position);
        _vec3.y += entry.node.size * 1.45 + 0.16;
        _vec3.project(camera);

        if (_vec3.z < -1 || _vec3.z > 1) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          return;
        }
        const sx = (_vec3.x * 0.5 + 0.5) * w;
        const sy = (-_vec3.y * 0.5 + 0.5) * h;
        const isPriority =
          id === activeId ||
          entry.node.category === 'graha' ||
          entry.node.category === 'domain' ||
          entry.node.label.includes('Bhāva 1') ||
          entry.node.label.includes('Bhāva 7') ||
          entry.node.label.includes('Bhāva 10') ||
          entry.node.label.includes('Bhāva 4');
        const dist = camera.position.distanceTo(entry.group.position);
        const alpha =
          id === activeId ? 1 : dist < 24 || isPriority ? Math.max(0.28, Math.min(0.92, 1.35 - dist / 28)) : 0.25;

        el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -100%)`;
        el.style.opacity = alpha.toFixed(2);
        el.style.pointerEvents = alpha > 0.35 ? 'auto' : 'none';
        el.dataset.active = id === propsRef.current.selectedNodeId ? 'true' : 'false';
      });
    };

    const requestRender = () => {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;

        const now = performance.now();
        const dt = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;

        let needsMore = false;
        if (transitionActive) {
          camera.position.x = THREE.MathUtils.damp(camera.position.x, _camGoal.x, 5.2, dt);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, _camGoal.y, 5.2, dt);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, _camGoal.z, 5.2, dt);
          controls.target.x = THREE.MathUtils.damp(controls.target.x, _lookGoal.x, 5.8, dt);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, _lookGoal.y, 5.8, dt);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, _lookGoal.z, 5.8, dt);

          const remaining =
            camera.position.distanceTo(_camGoal) + controls.target.distanceTo(_lookGoal);
          if (remaining < 0.04) {
            transitionActive = false;
          } else {
            needsMore = true;
          }
        }

        const changed = controls.update();
        if (changed && !isSoftwareGl) needsMore = true;
        if (!isSoftwareGl && propsRef.current.autoRotate) needsMore = true;

        renderer.render(scene, camera);
        projectLabels();

        const done = () => {
          renderBusy = false;
          if (renderDirty || needsMore) requestRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };

    const updateHighlight = () => {
      const palette = NODE_COLORS[propsRef.current.theme];
      const vis = propsRef.current.visibleCategories;
      const focusId = hoveredId || propsRef.current.selectedNodeId;

      const connectedIds = new Set<string>();
      if (focusId) {
        connectedIds.add(focusId);
        edgeEntries.forEach((e) => {
          if (e.from === focusId) connectedIds.add(e.to);
          if (e.to === focusId) connectedIds.add(e.from);
        });
      }

      nodeEntries.forEach((entry, id) => {
        const isCatOn = vis[entry.node.category];
        entry.group.visible = isCatOn;
        const hex = palette[entry.node.category];
        entry.primaryMat.color.set(hex);
        entry.primaryMat.emissive.set(hex);

        const isFocused = id === focusId;
        const isConnected = !focusId || connectedIds.has(id);

        if (isFocused) {
          entry.primaryMat.emissiveIntensity = propsRef.current.theme === 'dark' ? 0.95 : 0.35;
          entry.primaryMat.opacity = 1;
          entry.group.scale.setScalar(entry.node.size * 1.24);
        } else if (isConnected) {
          entry.primaryMat.emissiveIntensity = propsRef.current.theme === 'dark' ? 0.36 : 0.14;
          entry.primaryMat.opacity = 1;
          entry.group.scale.setScalar(entry.node.size);
        } else {
          entry.primaryMat.emissiveIntensity = 0.08;
          entry.primaryMat.opacity = propsRef.current.theme === 'dark' ? 0.24 : 0.22;
          entry.group.scale.setScalar(entry.node.size * 0.9);
        }
        if (entry.ringMat) {
          entry.ringMat.color.set(hex);
          entry.ringMat.opacity = isFocused ? 0.95 : isConnected ? 0.55 : 0.12;
        }
        if (entry.labelEl) {
          const dot = entry.labelEl.querySelector('.node-dot') as HTMLElement | null;
          if (dot) dot.style.backgroundColor = hex;
        }
      });

      edgeEntries.forEach((e) => {
        const nFrom = nodeEntries.get(e.from)?.node;
        const nTo = nodeEntries.get(e.to)?.node;
        const bothVisible = Boolean(nFrom && nTo && vis[nFrom.category] && vis[nTo.category]);
        e.line.visible = bothVisible;
        if (!bothVisible) return;

        const isTouch = focusId && (e.from === focusId || e.to === focusId);
        if (focusId) {
          e.mat.opacity = isTouch
            ? Math.min(0.9, e.baseStrength + 0.42)
            : propsRef.current.theme === 'dark'
            ? 0.04
            : 0.05;
        } else {
          e.mat.opacity =
            propsRef.current.theme === 'dark'
              ? e.baseStrength * 0.48
              : e.baseStrength * 0.42;
        }
      });

      requestRender();
    };

    const updateTheme = () => {
      const t = propsRef.current.theme;
      const bg = BG_COLORS[t];
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.setHex(bg);
      }
      starMat.opacity = t === 'dark' ? 0.55 : 0.22;
      const ringHex = t === 'dark' ? 0xedeae4 : 0x1b1a17;
      ringLines.forEach((rl) => {
        (rl.material as THREE.LineBasicMaterial).color.setHex(ringHex);
      });
      spokeMat.color.setHex(t === 'dark' ? 0xe3a44b : 0x9a5a0c);
      coreSphereMat.color.setHex(t === 'dark' ? 0xe3a44b : 0x9a5a0c);
      coreSphereMat.emissive.setHex(t === 'dark' ? 0x8f5610 : 0x5c3605);
      coreRingMat.color.setHex(t === 'dark' ? 0xedeae4 : 0x1b1a17);
      hemiLight.intensity = t === 'dark' ? 0.85 : 1.15;
      keyLight.intensity = t === 'dark' ? 1.8 : 1.4;
      updateHighlight();
    };

    const rebuildGraph = () => {
      disposeDynamicGraph();
      const palette = NODE_COLORS[propsRef.current.theme];
      const layer = labelLayerRef.current;
      if (layer) layer.innerHTML = '';

      const posMap = new Map<string, THREE.Vector3>();

      propsRef.current.graph.nodes.forEach((node) => {
        const group = new THREE.Group();
        group.position.set(node.position[0], node.position[1], node.position[2]);
        posMap.set(node.id, group.position);

        const colorHex = palette[node.category];
        const primaryMat = new THREE.MeshPhysicalMaterial({
          color: colorHex,
          emissive: colorHex,
          emissiveIntensity: propsRef.current.theme === 'dark' ? 0.36 : 0.14,
          metalness: node.category === 'bhava' ? 0.72 : node.category === 'domain' ? 0.55 : 0.28,
          roughness: node.category === 'graha' ? 0.22 : node.category === 'bhava' ? 0.28 : 0.38,
          transparent: true,
          opacity: 1,
        });

        let ringMat: THREE.MeshStandardMaterial | undefined;

        if (node.category === 'bhava') {
          const core = new THREE.Mesh(sphereGeo, primaryMat);
          ringMat = new THREE.MeshStandardMaterial({
            color: colorHex,
            metalness: 0.8,
            roughness: 0.25,
            transparent: true,
            opacity: 0.55,
          });
          const ring = new THREE.Mesh(torusThinGeo, ringMat);
          ring.rotation.x = Math.PI / 2;
          group.add(core, ring);
        } else if (node.category === 'graha') {
          const core = new THREE.Mesh(sphereGeo, primaryMat);
          ringMat = new THREE.MeshStandardMaterial({
            color: colorHex,
            metalness: 0.45,
            roughness: 0.35,
            transparent: true,
            opacity: 0.62,
          });
          const ring = new THREE.Mesh(torusHaloGeo, ringMat);
          ring.rotation.set(Math.PI / 2.4, 0.3, 0.2);
          group.add(core, ring);
        } else if (node.category === 'yoga') {
          const gem = new THREE.Mesh(octaGeo, primaryMat);
          ringMat = new THREE.MeshStandardMaterial({
            color: colorHex,
            metalness: 0.6,
            roughness: 0.3,
            transparent: true,
            opacity: 0.52,
          });
          const halo = new THREE.Mesh(torusThinGeo, ringMat);
          halo.rotation.x = Math.PI / 2;
          group.add(gem, halo);
        } else if (node.category === 'dosha') {
          const shard = new THREE.Mesh(dodecaGeo, primaryMat);
          ringMat = new THREE.MeshStandardMaterial({
            color: colorHex,
            metalness: 0.35,
            roughness: 0.55,
            transparent: true,
            opacity: 0.48,
          });
          const guard = new THREE.Mesh(torusHaloGeo, ringMat);
          guard.rotation.set(0.6, 0.4, 0.5);
          group.add(shard, guard);
        } else if (node.category === 'domain') {
          const core = new THREE.Mesh(octaGeo, primaryMat);
          ringMat = new THREE.MeshStandardMaterial({
            color: colorHex,
            metalness: 0.55,
            roughness: 0.25,
            transparent: true,
            opacity: 0.58,
          });
          const r1 = new THREE.Mesh(torusThinGeo, ringMat);
          const r2 = new THREE.Mesh(torusHaloGeo, ringMat);
          r1.rotation.x = Math.PI / 2;
          r2.rotation.y = Math.PI / 3;
          group.add(core, r1, r2);
        } else {
          // Life Event beacon
          const core = new THREE.Mesh(sphereGeo, primaryMat);
          ringMat = new THREE.MeshStandardMaterial({
            color: colorHex,
            metalness: 0.2,
            roughness: 0.4,
            transparent: true,
            opacity: 0.45,
          });
          const disc = new THREE.Mesh(torusThinGeo, ringMat);
          disc.rotation.x = Math.PI / 2;
          group.add(core, disc);
        }

        const hitMesh = new THREE.Mesh(hitGeo, hitMat);
        hitMesh.userData.nodeId = node.id;
        group.add(hitMesh);
        group.scale.setScalar(node.size);
        hitTargets.push(hitMesh);
        graphGroup.add(group);

        let labelEl: HTMLButtonElement | null = null;
        if (layer) {
          labelEl = document.createElement('button');
          labelEl.type = 'button';
          labelEl.className =
            'cosmic-node-label absolute top-0 left-0 flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium whitespace-nowrap transition-opacity duration-150 cursor-pointer border border-[var(--border-hairline)] bg-[var(--surface-glass)] text-[var(--text-primary)] hover:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--accent)]';
          const dot = document.createElement('span');
          dot.className = 'node-dot inline-block w-1.5 h-1.5 rounded-full shrink-0';
          dot.style.backgroundColor = colorHex;
          const text = document.createElement('span');
          text.textContent = node.label;
          labelEl.append(dot, text);
          labelEl.addEventListener('click', (ev) => {
            ev.stopPropagation();
            propsRef.current.onSelectNode(node);
          });
          layer.appendChild(labelEl);
        }

        nodeEntries.set(node.id, { node, group, hitMesh, primaryMat, ringMat, labelEl });
      });

      // Curved semantic edges
      propsRef.current.graph.edges.forEach((edge) => {
        const pFrom = posMap.get(edge.from);
        const pTo = posMap.get(edge.to);
        if (!pFrom || !pTo) return;

        _mid.copy(pFrom).add(pTo).multiplyScalar(0.5);
        _mid.y += edge.kind === 'aspect' ? 0.55 : edge.kind === 'dasha' ? 0.3 : 0.22;
        const curve = new THREE.QuadraticBezierCurve3(pFrom, _mid.clone(), pTo);
        const pts = curve.getPoints(18);
        const geo = new THREE.BufferGeometry().setFromPoints(pts);

        const edgeColor =
          edge.kind === 'yoga'
            ? palette.yoga
            : edge.kind === 'dosha'
            ? palette.dosha
            : edge.kind === 'domain'
            ? palette.domain
            : edge.kind === 'dasha'
            ? palette.event
            : edge.kind === 'aspect'
            ? palette.graha
            : palette.bhava;

        const mat = new THREE.LineBasicMaterial({
          color: edgeColor,
          transparent: true,
          opacity: edge.strength * 0.48,
        });
        const line = new THREE.Line(geo, mat);
        edgeGroup.add(line);
        edgeEntries.push({
          from: edge.from,
          to: edge.to,
          kind: edge.kind,
          baseStrength: edge.strength,
          line,
          mat,
        });
      });

      updateHighlight();
    };

    const focusNode = (nodeId: string | null) => {
      if (!nodeId) return;
      const entry = nodeEntries.get(nodeId);
      if (!entry) return;
      _lookGoal.copy(entry.group.position);
      _targetVec.copy(entry.group.position).normalize();
      if (_targetVec.lengthSq() < 0.01) _targetVec.set(0.6, 0.4, 0.7).normalize();
      _camGoal.copy(entry.group.position).addScaledVector(_targetVec, 6.2);
      _camGoal.y += 1.9;
      transitionActive = true;
      requestRender();
    };

    const resetView = () => {
      _lookGoal.set(0, 0.3, 0);
      _camGoal.set(13.5, 9.2, 16.5);
      transitionActive = true;
      requestRender();
    };

    const updateRings = () => {
      ringsGroup.visible = propsRef.current.showOrbitRings;
      controls.autoRotate = !isSoftwareGl && propsRef.current.autoRotate;
      requestRender();
    };

    apiRef.current = { rebuildGraph, updateTheme, updateHighlight, updateRings, focusNode, resetView };
    rebuildGraph();
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Raycasting
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };
    let lastMoveCheck = 0;

    const updatePointer = (ev: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerDown = (ev: PointerEvent) => {
      pointerDownPos = { x: ev.clientX, y: ev.clientY };
    };

    const onPointerMove = (ev: PointerEvent) => {
      const now = performance.now();
      if (now - lastMoveCheck < 55) return;
      lastMoveCheck = now;
      updatePointer(ev);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(hitTargets, false);
      const visibleHit = hits.find((h) => {
        const nid = h.object.userData.nodeId as string;
        const entry = nodeEntries.get(nid);
        return entry && entry.group.visible;
      });
      const nextId = visibleHit ? (visibleHit.object.userData.nodeId as string) : null;
      if (nextId !== hoveredId) {
        hoveredId = nextId;
        renderer.domElement.style.cursor = nextId ? 'pointer' : 'grab';
        updateHighlight();
      }
    };

    const onPointerUp = (ev: PointerEvent) => {
      const moved = Math.hypot(ev.clientX - pointerDownPos.x, ev.clientY - pointerDownPos.y);
      if (moved > 6) return;
      updatePointer(ev);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(hitTargets, false);
      const visibleHit = hits.find((h) => {
        const nid = h.object.userData.nodeId as string;
        const entry = nodeEntries.get(nid);
        return entry && entry.group.visible;
      });
      if (visibleHit) {
        const nid = visibleHit.object.userData.nodeId as string;
        const entry = nodeEntries.get(nid);
        if (entry) propsRef.current.onSelectNode(entry.node);
      }
    };

    controls.addEventListener('start', () => {
      transitionActive = false;
    });
    controls.addEventListener('change', requestRender);

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    window.addEventListener('resize', onResize);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      controls.dispose();
      disposeDynamicGraph();
      sphereGeo.dispose();
      octaGeo.dispose();
      dodecaGeo.dispose();
      torusThinGeo.dispose();
      torusHaloGeo.dispose();
      hitGeo.dispose();
      hitMat.dispose();
      starGeo.dispose();
      starMat.dispose();
      spokeGeo.dispose();
      spokeMat.dispose();
      coreSphere.geometry.dispose();
      coreSphereMat.dispose();
      coreRingA.geometry.dispose();
      coreRingB.geometry.dispose();
      coreRingMat.dispose();
      renderer.dispose();
    };
  }, []);

  // React prop sync (no renderer tear-down)
  useEffect(() => {
    apiRef.current.rebuildGraph?.();
  }, [graph]);

  useEffect(() => {
    apiRef.current.updateTheme?.();
  }, [theme]);

  useEffect(() => {
    apiRef.current.updateHighlight?.();
  }, [selectedNodeId, visibleCategories, showLabels]);

  useEffect(() => {
    apiRef.current.updateRings?.();
  }, [showOrbitRings, autoRotate]);

  useEffect(() => {
    if (selectedNodeId) apiRef.current.focusNode?.(selectedNodeId);
  }, [selectedNodeId]);

  useEffect(() => {
    if (resetTrigger > 0) apiRef.current.resetView?.();
  }, [resetTrigger]);

  if (fallbackMode) {
    // Graceful 2D interactive cosmic SVG mandala fallback if WebGL is unavailable
    const palette = NODE_COLORS[theme];
    return (
      <div className="fixed inset-0 w-full h-full flex items-center justify-center cosmic-backdrop select-none">
        <svg viewBox="-260 -260 520 520" className="w-[min(86vw,86vh)] h-[min(86vw,86vh)]">
          <circle cx="0" cy="0" r="190" fill="none" stroke="var(--border-hairline)" strokeWidth="1" />
          <circle cx="0" cy="0" r="120" fill="none" stroke="var(--border-hairline)" strokeDasharray="3 4" />
          {graph.nodes
            .filter((n) => visibleCategories[n.category])
            .map((node) => {
              const x = node.position[0] * 18;
              const y = node.position[2] * 18;
              const active = selectedNodeId === node.id;
              return (
                <g
                  key={node.id}
                  transform={`translate(${x}, ${y})`}
                  className="cursor-pointer"
                  onClick={() => onSelectNode(node)}
                >
                  <circle
                    r={active ? 10 : 6}
                    fill={palette[node.category]}
                    fillOpacity={active ? 1 : 0.85}
                  />
                  {showLabels && (
                    <text
                      y={-12}
                      textAnchor="middle"
                      fontSize="10"
                      fill="var(--text-primary)"
                    >
                      {node.label}
                    </text>
                  )}
                </g>
              );
            })}
        </svg>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 w-full h-full cosmic-backdrop overflow-hidden">
      <div ref={mountRef} className="w-full h-full" />
      <div
        ref={labelLayerRef}
        className="pointer-events-none absolute inset-0 overflow-hidden"
        aria-hidden={!showLabels}
      />
    </div>
  );
};
