import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RotateCcw } from 'lucide-react';
import type {
  EngravingColor,
  EngravingPosition,
  ImageBlendMode,
} from '../../types';
import {
  createCoconutExteriorTextures,
  createCoconutInteriorTexture,
  createContactShadowTexture,
  createRimTexture,
  drawFrontEngravingCanvas,
  drawInsideLogoCanvas,
} from './textures';

import type { Language } from '../../context/LanguageContext';

export type BowlCameraPreset = 'hero' | 'front' | 'side' | 'top';

export interface Bowl3DViewerHandle {
  captureSnapshot: () => string | null;
  setCameraPreset: (preset: BowlCameraPreset) => void;
  setElevation: (normalized: number) => void;
}

export interface Bowl3DViewerProps {
  lang: Language;
  isDark: boolean;
  visualScale: number;
  diameterCm: number;
  radiusCm: number;
  userImage: HTMLImageElement | null;
  hasCustomImage: boolean;
  brandLogoImage: HTMLImageElement | null;
  showBrandLogo: boolean;
  brandLogoSide: 'right' | 'left';
  imgOffset: { x: number; y: number };
  imgScale: number;
  imgRotation: number;
  imgOpacity: number;
  blendMode: ImageBlendMode;
  engravingText: string;
  engravingFontFamily: string;
  engravingFontWeight: string;
  engravingFontSize: number;
  engravingPosition: EngravingPosition;
  engravingColor: EngravingColor;
  engravingOffsetY?: number;
  fontsLoadedTick: number;
  activePreset?: BowlCameraPreset;
  onElevationChange?: (normalized: number) => void;
}

const SIDE_LOGO_PHI = 1.12; // ~64° right of front (+Z toward +X) so it reads nicely from 3/4 hero & full side

const CAMERA_PRESETS: Record<
  BowlCameraPreset,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  // Elevated 3/4 front view shows BOTH front engraving + brand logo AND printed art inside the bowl!
  hero: { pos: [0.32, 2.38, 4.18], target: [0, 0.56, 0] },
  front: { pos: [0, 0.96, 4.5], target: [0, 0.62, 0] },
  side: {
    pos: [Math.sin(SIDE_LOGO_PHI) * 4.45, 1.08, Math.cos(SIDE_LOGO_PHI) * 4.45],
    target: [0, 0.62, 0],
  },
  top: { pos: [0, 4.65, 0.22], target: [0, 0.3, 0] },
};

/** Evaluates outer shell radius r(y) so engravings & side decals hug the curved wall precisely */
function outerShellRadiusAtY(y: number): number {
  const t = THREE.MathUtils.clamp((y - 0.1) / 1.14, 0, 1);
  // Smooth organic coconut shell curve rising from base collar to wide belly & gentle lip
  return 0.66 + 0.95 * Math.pow(Math.sin(t * Math.PI * 0.52), 0.72);
}

/** Evaluates inner concave bowl cavity height y(r) for interior lacquer medallion */
function innerCavityYAtR(r: number): number {
  const t = THREE.MathUtils.clamp(r / 1.46, 0, 1);
  return 0.22 + 0.99 * Math.pow(t, 2.08);
}

/** Builds a curved exterior wall patch geometry sampled directly along outerShellRadiusAtY */
function createCurvedWallPatchGeometry(
  phiCenter: number,
  phiHalfSpan: number,
  yBottom: number,
  yTop: number,
  uSegs: number,
  vSegs: number,
  radialOffset: number
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iv = 0; iv <= vSegs; iv++) {
    const v = iv / vSegs;
    const y = THREE.MathUtils.lerp(yBottom, yTop, v);
    const r = outerShellRadiusAtY(y) + radialOffset;

    for (let iu = 0; iu <= uSegs; iu++) {
      const u = iu / uSegs;
      const phi = phiCenter + THREE.MathUtils.lerp(-phiHalfSpan, phiHalfSpan, u);
      positions.push(r * Math.sin(phi), y, r * Math.cos(phi));
      uvs.push(u, v);
    }
  }

  const row = uSegs + 1;
  for (let iv = 0; iv < vSegs; iv++) {
    for (let iu = 0; iu < uSegs; iu++) {
      const a = iv * row + iu;
      const b = a + 1;
      const c = a + row;
      const d = c + 1;
      indices.push(a, b, c, b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/** Builds a concave circular medallion hugging the interior bowl cavity with clean top-down planar UVs */
function createInsideMedallionGeometry(radius: number, radialSegs = 22, thetaSegs = 64) {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  // Center vertex
  positions.push(0, innerCavityYAtR(0) + 0.016, 0);
  uvs.push(0.5, 0.5);

  for (let ir = 1; ir <= radialSegs; ir++) {
    const r = (ir / radialSegs) * radius;
    const y = innerCavityYAtR(r) + 0.016;
    for (let it = 0; it < thetaSegs; it++) {
      const theta = (it / thetaSegs) * Math.PI * 2;
      const x = r * Math.cos(theta);
      const z = r * Math.sin(theta);
      positions.push(x, y, z);
      // Planar top-down UVs so uploaded image stays undistorted looking from above
      uvs.push(0.5 + x / (radius * 2), 0.5 - z / (radius * 2));
    }
  }

  // Center fan (CCW facing +Y upward)
  for (let it = 0; it < thetaSegs; it++) {
    const next = (it + 1) % thetaSegs;
    indices.push(0, 1 + next, 1 + it);
  }

  // Concentric rings
  for (let ir = 1; ir < radialSegs; ir++) {
    const rowStart = 1 + (ir - 1) * thetaSegs;
    const nextStart = 1 + ir * thetaSegs;
    for (let it = 0; it < thetaSegs; it++) {
      const next = (it + 1) % thetaSegs;
      const a = rowStart + it;
      const b = rowStart + next;
      const c = nextStart + it;
      const d = nextStart + next;
      indices.push(a, b, c, b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function detectSoftwareGl(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export const Bowl3DViewer = forwardRef<Bowl3DViewerHandle, Bowl3DViewerProps>(
  function Bowl3DViewer(props, ref) {
    const {
      lang,
      isDark,
      visualScale,
      diameterCm,
      radiusCm,
      userImage,
      hasCustomImage,
      brandLogoImage,
      showBrandLogo,
      brandLogoSide,
      imgOffset,
      imgScale,
      imgRotation,
      imgOpacity,
      blendMode,
      engravingText,
      engravingFontFamily,
      engravingFontWeight,
      engravingFontSize,
      engravingPosition,
      engravingColor,
      engravingOffsetY = 0,
      fontsLoadedTick,
      onElevationChange,
    } = props;

    const mountRef = useRef<HTMLDivElement>(null);
    const [activePreset, setActivePreset] = useState<BowlCameraPreset>('hero');
    const [webglUnavailable, setWebglUnavailable] = useState(false);

    // Refs to communicate cleanly with Three.js lifecycle without tearing down WebGL
    const sceneApiRef = useRef<{
      requestRender: () => void;
      setPreset: (preset: BowlCameraPreset) => void;
      setElevation: (normalized: number) => void;
      captureSnapshot: () => string | null;
      bowlGroup: THREE.Group;
      tableMat: THREE.MeshStandardMaterial;
      scene: THREE.Scene;
      insideCanvas: HTMLCanvasElement;
      insideTex: THREE.CanvasTexture;
      insideMesh: THREE.Mesh;
      insideMat: THREE.MeshPhysicalMaterial;
      sideCanvas: HTMLCanvasElement;
      sideTex: THREE.CanvasTexture;
      sideMesh: THREE.Mesh;
      frontCanvas: HTMLCanvasElement;
      frontTex: THREE.CanvasTexture;
      frontMesh: THREE.Mesh;
      hemiLight: THREE.HemisphereLight;
    } | null>(null);

    const latestVisualRef = useRef({
      visualScale,
      isDark,
      onElevationChange,
    });
    latestVisualRef.current = { visualScale, isDark, onElevationChange };

    useImperativeHandle(ref, () => ({
      captureSnapshot: () => sceneApiRef.current?.captureSnapshot() ?? null,
      setCameraPreset: (preset: BowlCameraPreset) => {
        setActivePreset(preset);
        sceneApiRef.current?.setPreset(preset);
      },
      setElevation: (normalized: number) => {
        sceneApiRef.current?.setElevation(normalized);
      },
    }));

    // Mount WebGL scene once
    useEffect(() => {
      const container = mountRef.current;
      if (!container) return;

      const isSoftwareGl = detectSoftwareGl();

      let renderer: THREE.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({
          antialias: !isSoftwareGl,
          powerPreference: 'high-performance',
        });
      } catch {
        setWebglUnavailable(true);
        return;
      }

      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.1;
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
      renderer.shadowMap.enabled = !isSoftwareGl;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      container.innerHTML = '';
      container.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const initialBg = latestVisualRef.current.isDark ? 0x1c1611 : 0xf2ebe1;
      scene.background = new THREE.Color(initialBg);
      scene.fog = new THREE.Fog(initialBg, 7.5, 16);

      // Studio environment reflections
      const pmremGenerator = new THREE.PMREMGenerator(renderer);
      const roomEnv = new RoomEnvironment();
      const envTex = pmremGenerator.fromScene(roomEnv, 0.04).texture;
      scene.environment = envTex;
      roomEnv.dispose();
      pmremGenerator.dispose();

      const maxAniso = renderer.capabilities.getMaxAnisotropy();

      // Camera & OrbitControls
      const width = Math.max(container.clientWidth, 300);
      const height = Math.max(container.clientHeight, 300);
      const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);
      camera.position.set(...CAMERA_PRESETS.hero.pos);

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.target.set(...CAMERA_PRESETS.hero.target);
      controls.enableDamping = !isSoftwareGl;
      controls.dampingFactor = 0.08;
      controls.enablePan = false;
      controls.minDistance = 2.6;
      controls.maxDistance = 7.2;
      controls.minPolarAngle = 0.08;
      controls.maxPolarAngle = Math.PI * 0.49;
      controls.update();

      // Balanced warm/cool studio 3-point lighting rig
      const hemiLight = new THREE.HemisphereLight(
        0xfdf6ec,
        latestVisualRef.current.isDark ? 0x2a1d14 : 0x8e6b4d,
        0.72
      );
      hemiLight.position.set(0, 8, 0);
      scene.add(hemiLight);

      const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.1);
      keyLight.position.set(4.5, 6.2, 4.8);
      if (!isSoftwareGl) {
        keyLight.castShadow = true;
        keyLight.shadow.mapSize.set(1024, 1024);
        keyLight.shadow.camera.left = -3.2;
        keyLight.shadow.camera.right = 3.2;
        keyLight.shadow.camera.top = 3.2;
        keyLight.shadow.camera.bottom = -3.2;
        keyLight.shadow.camera.near = 1;
        keyLight.shadow.camera.far = 16;
        keyLight.shadow.bias = -0.0005;
        keyLight.shadow.normalBias = 0.02;
      }
      scene.add(keyLight);

      const fillLight = new THREE.DirectionalLight(0xd9e4f0, 0.78);
      fillLight.position.set(-4.8, 3.2, 2.2);
      scene.add(fillLight);

      const rimLight = new THREE.DirectionalLight(0xffdfb8, 0.92);
      rimLight.position.set(-1.5, 4.5, -5.2);
      scene.add(rimLight);

      // Studio tabletop & soft contact shadow grounded at y = 0
      const tableGeo = new THREE.CylinderGeometry(8.5, 8.5, 0.1, 64);
      const tableMat = new THREE.MeshStandardMaterial({
        color: latestVisualRef.current.isDark ? 0x231b15 : 0xece2d4,
        roughness: 0.92,
        metalness: 0.0,
      });
      const tableMesh = new THREE.Mesh(tableGeo, tableMat);
      tableMesh.position.y = -0.05;
      tableMesh.receiveShadow = !isSoftwareGl;
      scene.add(tableMesh);

      const shadowTex = createContactShadowTexture();
      const shadowGeo = new THREE.PlaneGeometry(3.8, 3.8);
      const shadowMat = new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: latestVisualRef.current.isDark ? 0.65 : 0.48,
      });
      const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
      shadowPlane.rotation.x = -Math.PI / 2;
      shadowPlane.position.y = 0.004;
      scene.add(shadowPlane);

      // --- Composite Procedural 3D Coconut Bowl (THREE.Group) ---
      const bowlGroup = new THREE.Group();
      scene.add(bowlGroup);

      const disposables: Array<{ dispose: () => void }> = [
        envTex,
        tableGeo,
        tableMat,
        shadowTex,
        shadowGeo,
        shadowMat,
      ];

      // 1. Foot base collar seated flush at y = 0
      const footPts = [
        new THREE.Vector2(0.52, 0.0),
        new THREE.Vector2(0.71, 0.0),
        new THREE.Vector2(0.75, 0.04),
        new THREE.Vector2(0.78, 0.14),
        new THREE.Vector2(0.62, 0.17),
        new THREE.Vector2(0.52, 0.08),
      ];
      const footGeo = new THREE.LatheGeometry(footPts, 56);
      const extTex = createCoconutExteriorTextures(maxAniso);
      const footMat = new THREE.MeshStandardMaterial({
        color: 0x3b2416,
        roughness: 0.78,
        metalness: 0.04,
      });
      const footMesh = new THREE.Mesh(footGeo, footMat);
      footMesh.castShadow = !isSoftwareGl;
      footMesh.receiveShadow = !isSoftwareGl;
      bowlGroup.add(footMesh);
      disposables.push(footGeo, footMat, extTex.map, extTex.bumpMap, extTex.roughnessMap);

      // 2. Outer coconut shell body
      const outerPts: THREE.Vector2[] = [];
      for (let i = 0; i <= 26; i++) {
        const t = i / 26;
        const y = THREE.MathUtils.lerp(0.09, 1.24, t);
        outerPts.push(new THREE.Vector2(outerShellRadiusAtY(y), y));
      }
      const outerGeo = new THREE.LatheGeometry(outerPts, 72);
      const outerMat = new THREE.MeshStandardMaterial({
        map: extTex.map,
        bumpMap: extTex.bumpMap,
        bumpScale: 0.018,
        roughnessMap: extTex.roughnessMap,
        roughness: 0.74,
        metalness: 0.04,
      });
      const outerMesh = new THREE.Mesh(outerGeo, outerMat);
      outerMesh.castShadow = !isSoftwareGl;
      outerMesh.receiveShadow = !isSoftwareGl;
      bowlGroup.add(outerMesh);
      disposables.push(outerGeo, outerMat);

      // 3. Inner smooth sanded cavity (facing inward toward +Y center)
      const innerPts: THREE.Vector2[] = [];
      for (let i = 24; i >= 0; i--) {
        const t = i / 24;
        const r = Math.max(0.002, t * 1.46);
        innerPts.push(new THREE.Vector2(r, innerCavityYAtR(r)));
      }
      const innerGeo = new THREE.LatheGeometry(innerPts, 72);
      const innerWoodTex = createCoconutInteriorTexture(maxAniso);
      const innerMat = new THREE.MeshPhysicalMaterial({
        map: innerWoodTex,
        roughness: 0.42,
        metalness: 0.02,
        clearcoat: 0.35,
        clearcoatRoughness: 0.28,
      });
      const innerMesh = new THREE.Mesh(innerGeo, innerMat);
      innerMesh.receiveShadow = !isSoftwareGl;
      bowlGroup.add(innerMesh);
      disposables.push(innerGeo, innerWoodTex, innerMat);

      // 4. Beveled natural cut-coconut rim connecting outer & inner walls
      const rimPts = [
        new THREE.Vector2(1.45, 1.20),
        new THREE.Vector2(1.47, 1.255),
        new THREE.Vector2(1.535, 1.278),
        new THREE.Vector2(1.595, 1.258),
        new THREE.Vector2(1.612, 1.215),
        new THREE.Vector2(1.595, 1.19),
      ];
      const rimGeo = new THREE.LatheGeometry(rimPts, 72);
      const rimTex = createRimTexture(maxAniso);
      const rimMat = new THREE.MeshStandardMaterial({
        map: rimTex,
        roughness: 0.56,
        metalness: 0.02,
      });
      const rimMesh = new THREE.Mesh(rimGeo, rimMat);
      rimMesh.castShadow = !isSoftwareGl;
      rimMesh.receiveShadow = !isSoftwareGl;
      bowlGroup.add(rimMesh);
      disposables.push(rimGeo, rimTex, rimMat);

      // 5. Interior glossy lacquer medallion mesh (when logo is placed inside bowl)
      const insideCanvas = document.createElement('canvas');
      insideCanvas.width = 1024;
      insideCanvas.height = 1024;
      const insideTex = new THREE.CanvasTexture(insideCanvas);
      insideTex.colorSpace = THREE.SRGBColorSpace;
      insideTex.anisotropy = maxAniso;

      const insideMedallionGeo = createInsideMedallionGeometry(1.36);
      const insideArtMat = new THREE.MeshPhysicalMaterial({
        map: insideTex,
        transparent: true,
        roughness: 0.12,
        metalness: 0.04,
        clearcoat: 0.92,
        clearcoatRoughness: 0.1,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      });
      const insideArtMesh = new THREE.Mesh(insideMedallionGeo, insideArtMat);
      insideArtMesh.renderOrder = 1;
      insideArtMesh.visible = false;
      bowlGroup.add(insideArtMesh);
      disposables.push(insideTex, insideMedallionGeo, insideArtMat);

      // 6. Front exterior laser engraving curved patch (+Z face)
      const frontCanvas = document.createElement('canvas');
      frontCanvas.width = 1024;
      frontCanvas.height = 512;
      const frontTex = new THREE.CanvasTexture(frontCanvas);
      frontTex.colorSpace = THREE.SRGBColorSpace;
      frontTex.anisotropy = maxAniso;

      const frontGeo = createCurvedWallPatchGeometry(0, 0.58, 0.28, 1.08, 28, 14, 0.015);
      const frontMat = new THREE.MeshStandardMaterial({
        map: frontTex,
        transparent: true,
        depthWrite: false,
        roughness: 0.48,
        metalness: 0.15,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      });
      const frontMesh = new THREE.Mesh(frontGeo, frontMat);
      frontMesh.renderOrder = 2;
      bowlGroup.add(frontMesh);
      disposables.push(frontTex, frontGeo, frontMat);

      // 7. Right-side exterior logo badge curved patch (when logo is placed on side)
      const sideCanvas = document.createElement('canvas');
      sideCanvas.width = 512;
      sideCanvas.height = 512;
      const sideTex = new THREE.CanvasTexture(sideCanvas);
      sideTex.colorSpace = THREE.SRGBColorSpace;
      sideTex.anisotropy = maxAniso;

      const sideGeo = createCurvedWallPatchGeometry(
        SIDE_LOGO_PHI,
        0.22,
        0.4,
        0.99,
        18,
        16,
        0.017
      );
      const sideMat = new THREE.MeshPhysicalMaterial({
        map: sideTex,
        transparent: true,
        depthWrite: false,
        roughness: 0.18,
        metalness: 0.08,
        clearcoat: 0.72,
        clearcoatRoughness: 0.16,
        polygonOffset: true,
        polygonOffsetFactor: -3,
        polygonOffsetUnits: -3,
      });
      const sideMesh = new THREE.Mesh(sideGeo, sideMat);
      sideMesh.renderOrder = 3;
      sideMesh.visible = false;
      bowlGroup.add(sideMesh);
      disposables.push(sideTex, sideGeo, sideMat);

      bowlGroup.scale.setScalar(latestVisualRef.current.visualScale);

      if (!isSoftwareGl) {
        renderer.compile(scene, camera);
      }

      // Render-on-demand loop with smooth exponential camera preset transitions
      let frameId = 0;
      let renderBusy = false;
      let renderDirty = false;
      let transitionActive = false;
      let lastTime = performance.now();
      const targetPos = new THREE.Vector3(...CAMERA_PRESETS.hero.pos);
      const targetLook = new THREE.Vector3(...CAMERA_PRESETS.hero.target);

      function afterDraw(cb: () => void) {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        if (typeof gl.fenceSync !== 'function') {
          frameId = window.setTimeout(cb, 80);
          return;
        }
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      }

      function requestRender() {
        if (renderBusy) {
          renderDirty = true;
          return;
        }
        renderBusy = true;
        frameId = requestAnimationFrame((now) => {
          const dt = Math.min((now - lastTime) / 1000, 0.06);
          lastTime = now;
          renderDirty = false;

          if (transitionActive) {
            if (isSoftwareGl) {
              camera.position.copy(targetPos);
              controls.target.copy(targetLook);
              transitionActive = false;
            } else {
              const lambda = 7.5;
              camera.position.x = THREE.MathUtils.damp(camera.position.x, targetPos.x, lambda, dt);
              camera.position.y = THREE.MathUtils.damp(camera.position.y, targetPos.y, lambda, dt);
              camera.position.z = THREE.MathUtils.damp(camera.position.z, targetPos.z, lambda, dt);
              controls.target.x = THREE.MathUtils.damp(controls.target.x, targetLook.x, lambda, dt);
              controls.target.y = THREE.MathUtils.damp(controls.target.y, targetLook.y, lambda, dt);
              controls.target.z = THREE.MathUtils.damp(controls.target.z, targetLook.z, lambda, dt);
              if (
                camera.position.distanceTo(targetPos) < 0.015 &&
                controls.target.distanceTo(targetLook) < 0.015
              ) {
                camera.position.copy(targetPos);
                controls.target.copy(targetLook);
                transitionActive = false;
              } else {
                renderDirty = true;
              }
            }
          }

          controls.update();
          renderer.render(scene, camera);

          const done = () => {
            renderBusy = false;
            if (renderDirty) requestRender();
          };
          if (isSoftwareGl) afterDraw(done);
          else done();
        });
      }

      const _offset = new THREE.Vector3();
      const _spherical = new THREE.Spherical();
      const minPolar = controls.minPolarAngle;
      const maxPolar = controls.maxPolarAngle;

      const emitElevation = () => {
        const cb = latestVisualRef.current.onElevationChange;
        if (!cb) return;
        _offset.copy(camera.position).sub(controls.target);
        _spherical.setFromVector3(_offset);
        // normalized 0 => low front horizon (maxPolar), 1 => top overhead (minPolar)
        const norm = THREE.MathUtils.clamp(
          1 - (_spherical.phi - minPolar) / Math.max(maxPolar - minPolar, 0.001),
          0,
          1
        );
        cb(norm);
      };

      const handleControlStart = () => {
        transitionActive = false;
      };
      const handleControlChange = () => {
        emitElevation();
        requestRender();
      };
      controls.addEventListener('start', handleControlStart);
      controls.addEventListener('change', handleControlChange);

      const handleResize = () => {
        const w = Math.max(container.clientWidth, 1);
        const h = Math.max(container.clientHeight, 1);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
        requestRender();
      };
      const resizeObserver = new ResizeObserver(handleResize);
      resizeObserver.observe(container);
      renderer.setSize(width, height, false);

      const setPreset = (preset: BowlCameraPreset) => {
        const p = CAMERA_PRESETS[preset];
        targetPos.set(...p.pos);
        targetLook.set(...p.target);
        transitionActive = true;
        requestRender();
      };

      const setElevation = (normalized: number) => {
        transitionActive = false;
        const clamped = THREE.MathUtils.clamp(normalized, 0, 1);
        _offset.copy(camera.position).sub(controls.target);
        _spherical.setFromVector3(_offset);
        _spherical.phi = THREE.MathUtils.lerp(maxPolar, minPolar, clamped);
        _offset.setFromSpherical(_spherical);
        camera.position.copy(controls.target).add(_offset);
        controls.update();
        requestRender();
      };

      const captureSnapshot = (): string | null => {
        try {
          renderer.render(scene, camera);
          return renderer.domElement.toDataURL('image/png');
        } catch {
          return null;
        }
      };

      sceneApiRef.current = {
        requestRender,
        setPreset,
        setElevation,
        captureSnapshot,
        bowlGroup,
        tableMat,
        scene,
        insideCanvas,
        insideTex,
        insideMesh: insideArtMesh,
        insideMat: insideArtMat,
        sideCanvas,
        sideTex,
        sideMesh,
        frontCanvas,
        frontTex,
        frontMesh,
        hemiLight,
      };

      requestRender();

      return () => {
        cancelAnimationFrame(frameId);
        clearTimeout(frameId);
        resizeObserver.disconnect();
        controls.removeEventListener('start', handleControlStart);
        controls.removeEventListener('change', handleControlChange);
        controls.dispose();
        disposables.forEach((d) => d.dispose());
        renderer.dispose();
        sceneApiRef.current = null;
      };
    }, []);

    // Sync bowl scale + Light/Dark scene theme smoothly without remounting WebGL
    useEffect(() => {
      const api = sceneApiRef.current;
      if (!api) return;
      api.bowlGroup.scale.setScalar(visualScale);
      const bgHex = isDark ? 0x1c1611 : 0xf2ebe1;
      api.scene.background = new THREE.Color(bgHex);
      if (api.scene.fog instanceof THREE.Fog) {
        api.scene.fog.color.setHex(bgHex);
      }
      api.tableMat.color.setHex(isDark ? 0x261d16 : 0xebe0d2);
      api.hemiLight.groundColor.setHex(isDark ? 0x2a1d14 : 0x8e6b4d);
      api.requestRender();
    }, [visualScale, isDark]);

    // Sync dynamic engraving + interior/side logo textures
    useEffect(() => {
      const api = sceneApiRef.current;
      if (!api) return;

      // 1. Update front exterior laser engraving + fixed Gáo Xanh brand logo right beside it
      drawFrontEngravingCanvas(api.frontCanvas, engravingText, {
        fontFamily: engravingFontFamily,
        fontWeight: engravingFontWeight,
        fontSize: engravingFontSize,
        position: engravingPosition,
        colorMode: engravingColor,
        offsetY: engravingOffsetY,
        brandLogoImage,
        showBrandLogo,
        brandLogoSide,
      });
      api.frontTex.needsUpdate = true;

      // 2. Customer's printed image ALWAYS goes inside the bowl cavity (lòng tô)
      const showInside = hasCustomImage && !!userImage;
      api.insideMesh.visible = showInside;
      if (showInside) {
        drawInsideLogoCanvas(api.insideCanvas, userImage, {
          offset: imgOffset,
          scale: imgScale,
          rotation: imgRotation,
          opacity: imgOpacity,
          blendMode,
        });
        api.insideTex.needsUpdate = true;
      }

      // Hide unused side decal mesh since brand emblem sits neatly beside the front text
      api.sideMesh.visible = false;

      api.requestRender();
    }, [
      blendMode,
      brandLogoImage,
      brandLogoSide,
      engravingColor,
      engravingFontFamily,
      engravingFontSize,
      engravingFontWeight,
      engravingOffsetY,
      engravingPosition,
      engravingText,
      fontsLoadedTick,
      hasCustomImage,
      imgOffset,
      imgOpacity,
      imgRotation,
      imgScale,
      showBrandLogo,
      userImage,
    ]);

    const handlePresetClick = (preset: BowlCameraPreset) => {
      setActivePreset(preset);
      sceneApiRef.current?.setPreset(preset);
    };

    const presetButtons: Array<{ id: BowlCameraPreset; label: string }> = [
      {
        id: 'hero',
        label:
          lang === 'vi' ? 'Góc 3/4' : lang === 'ru' ? 'Ракурс 3/4' : lang === 'zh' ? '3/4 视角' : '3/4 View',
      },
      {
        id: 'front',
        label:
          lang === 'vi'
            ? 'Mặt trước (chữ & logo)'
            : lang === 'ru'
              ? 'Спереди (текст и лого)'
              : lang === 'zh'
                ? '正面（刻字与标志）'
                : 'Front (Text & Logo)',
      },
      {
        id: 'top',
        label:
          lang === 'vi'
            ? 'Lòng tô (hình in)'
            : lang === 'ru'
              ? 'Внутри (рисунок)'
              : lang === 'zh'
                ? '碗内（印花）'
                : 'Inside (Art)',
      },
    ];

    const resetLabel =
      lang === 'vi'
        ? 'Đặt lại góc nhìn'
        : lang === 'ru'
          ? 'Сбросить ракурс'
          : lang === 'zh'
            ? '重置视角'
            : 'Reset camera';

    return (
      <div className="relative w-full aspect-square bg-[#F2EBE1] dark:bg-[#1C1611] overflow-hidden select-none">
        {webglUnavailable ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-[#6E5544] dark:text-[#D1BFA9]">
            <p className="text-sm font-medium">
              {lang === 'vi'
                ? 'Trình duyệt chưa hỗ trợ WebGL 3D. Vui lòng chuyển sang chế độ 2D Mặt trước hoặc 2D Lòng tô.'
                : lang === 'ru'
                  ? 'WebGL 3D недоступен. Используйте 2D-вид спереди или внутри чаши.'
                  : lang === 'zh'
                    ? '当前浏览器不支持 WebGL 3D，请切换至 2D 正面或 2D 碗内视图。'
                    : '3D WebGL is unavailable on this browser. Please use 2D Front or 2D Inside view.'}
            </p>
          </div>
        ) : (
          <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
        )}

        {/* Solid/rgba top-left dimension badge (no backdrop-blur over WebGL) */}
        <div className="pointer-events-none absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-[#2E1E14]/82 text-[#F9F5F0] text-[11px] font-semibold tabular-nums">
          Ø {diameterCm} cm · r {radiusCm} cm
        </div>

        {/* Bottom camera preset bar inside 3D viewport (solid/rgba surface, no backdrop-blur) */}
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 max-w-[94%] flex items-center gap-1 p-1 rounded-xl bg-[#F9F5F0]/92 dark:bg-[#231B15]/92 border border-[#D9C9B4] dark:border-[#4A3A2E] shadow-md">
          {presetButtons.map((btn) => {
            const active = activePreset === btn.id;
            return (
              <button
                key={btn.id}
                type="button"
                onClick={() => handlePresetClick(btn.id)}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#4A3222] dark:bg-[#E6D7C3] text-[#F9F5F0] dark:text-[#2E1E14]'
                    : 'text-[#4A3222] dark:text-[#EFE4D6] hover:bg-[#E6D7C3] dark:hover:bg-[#3A2D23]'
                }`}
              >
                {btn.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => handlePresetClick('hero')}
            title={resetLabel}
            aria-label={resetLabel}
            className="p-1.5 rounded-lg text-[#6E5544] dark:text-[#D1BFA9] hover:bg-[#E6D7C3] dark:hover:bg-[#3A2D23] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    );
  }
);
