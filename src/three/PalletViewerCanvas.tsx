import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {
  afterDraw,
  createRenderer,
  createStudioEnvironment,
  detectSoftwareGl,
  disposeObjectTree,
  isWebGLAvailable,
} from './glUtils';
import { createPalletModel, type ExplodablePallet } from './models';
import { createProceduralTextures, type ProceduralTextureSet } from './textures';
import type { PalletVariant } from '../data/catalog';

export type CameraPresetKey = 'iso' | 'top' | 'entry' | 'under';

export interface ProjectedLabel {
  id: string;
  x: number;
  y: number;
  visible: boolean;
}

export interface AnatomyAnchor {
  id: string;
  local: [number, number, number];
}

interface PalletViewerCanvasProps {
  variant: PalletVariant;
  colorHex: string;
  explodeAmount?: number;
  cameraPreset?: CameraPresetKey;
  presetVersion?: number;
  theme?: 'dark' | 'light';
  anchors?: AnatomyAnchor[];
  onProjectedAnchors?: (labels: ProjectedLabel[]) => void;
}

const PRESET_VIEWS: Record<CameraPresetKey, { pos: [number, number, number]; target: [number, number, number] }> = {
  iso: { pos: [3.2, 2.05, 3.15], target: [0, 0.16, 0] },
  top: { pos: [0.01, 4.3, 0.85], target: [0, 0.2, 0] },
  entry: { pos: [0.15, 0.55, 3.9], target: [0, 0.14, 0] },
  under: { pos: [2.85, -1.3, 2.55], target: [0, 0.08, 0] },
};

const _projVec = new THREE.Vector3();
const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();

export const PalletViewerCanvas: React.FC<PalletViewerCanvasProps> = ({
  variant,
  colorHex,
  explodeAmount = 0,
  cameraPreset = 'iso',
  presetVersion = 0,
  theme = 'dark',
  anchors,
  onProjectedAnchors,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [noWebGL, setNoWebGL] = useState(false);

  const stateRef = useRef({
    variant,
    colorHex,
    explodeAmount,
    cameraPreset,
    presetVersion,
    anchors,
    onProjectedAnchors,
    triggerVariantSwap: null as (() => void) | null,
    triggerUpdate: null as (() => void) | null,
    triggerCameraPreset: null as ((preset: CameraPresetKey) => void) | null,
  });

  stateRef.current.colorHex = colorHex;
  stateRef.current.explodeAmount = explodeAmount;
  stateRef.current.anchors = anchors;
  stateRef.current.onProjectedAnchors = onProjectedAnchors;

  useEffect(() => {
    if (!isWebGLAvailable()) {
      setNoWebGL(true);
      return;
    }

    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const renderer = createRenderer(isSoftwareGl);
    renderer.setSize(container.clientWidth || 640, container.clientHeight || 460);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const bgHex = theme === 'dark' ? '#101513' : '#f0eee5';
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.Fog(bgHex, 10, 22);

    const envTex = createStudioEnvironment(renderer);
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(
      36,
      (container.clientWidth || 640) / (container.clientHeight || 460),
      0.1,
      50,
    );
    const startView = PRESET_VIEWS[cameraPreset];
    camera.position.set(...startView.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.enablePan = false;
    controls.minDistance = 2.1;
    controls.maxDistance = 7.4;
    controls.minPolarAngle = 0.12;
    controls.maxPolarAngle = Math.PI - 0.12;
    controls.target.set(...startView.target);
    controls.update();

    const textures: ProceduralTextureSet = createProceduralTextures(renderer.capabilities.getMaxAnisotropy());

    // 3-point warm/cool studio rig
    const hemi = new THREE.HemisphereLight(
      theme === 'dark' ? '#cbe0db' : '#f8faf8',
      theme === 'dark' ? '#1a241f' : '#c8c5b8',
      theme === 'dark' ? 0.72 : 1.0,
    );
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#fff2dd', theme === 'dark' ? 2.2 : 1.85);
    keyLight.position.set(4.5, 6.2, 4.2);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 18;
    keyLight.shadow.camera.left = -3;
    keyLight.shadow.camera.right = 3;
    keyLight.shadow.camera.top = 3;
    keyLight.shadow.camera.bottom = -3;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#8ac8b8', theme === 'dark' ? 1.15 : 0.7);
    rimLight.position.set(-4, 3.2, -3.5);
    scene.add(rimLight);

    // Subtle ground studio disc & contact shadow
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(4.2, 3.6),
      new THREE.MeshBasicMaterial({
        map: textures.contactShadow,
        transparent: true,
        opacity: theme === 'dark' ? 0.65 : 0.36,
        depthWrite: false,
      }),
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -0.01;
    scene.add(shadowPlane);

    const gridMat = new THREE.LineBasicMaterial({
      color: theme === 'dark' ? '#2c3c36' : '#d2cfc2',
      transparent: true,
      opacity: theme === 'dark' ? 0.45 : 0.65,
    });
    const grid = new THREE.GridHelper(10, 20, theme === 'dark' ? '#3a4f47' : '#bfbcb0', gridMat.color.getHex());
    grid.position.y = -0.02;
    (grid.material as THREE.Material).transparent = true;
    (grid.material as THREE.Material).opacity = theme === 'dark' ? 0.25 : 0.42;
    scene.add(grid);

    let currentPallet: ExplodablePallet = createPalletModel(
      stateRef.current.variant,
      stateRef.current.colorHex,
      textures,
    );
    scene.add(currentPallet.group);

    let currentExplode = stateRef.current.explodeAmount;
    currentPallet.setExplode(currentExplode);

    let activeCamPreset: { active: boolean; pos: THREE.Vector3; look: THREE.Vector3 } = {
      active: false,
      pos: _targetPos.clone(),
      look: _targetLook.clone(),
    };

    let disposed = false;
    let renderBusy = false;
    let renderDirty = false;
    let frameId = 0;
    let lastTime = performance.now();

    const projectAnchors = () => {
      const list = stateRef.current.anchors;
      const cb = stateRef.current.onProjectedAnchors;
      if (!list || !cb) return;
      const w = container.clientWidth || 1;
      const h = container.clientHeight || 1;
      const out: ProjectedLabel[] = list.map((a) => {
        _projVec.set(a.local[0], a.local[1] + currentExplode * 0.22, a.local[2]);
        _projVec.project(camera);
        return {
          id: a.id,
          x: ((_projVec.x + 1) / 2) * w,
          y: ((-_projVec.y + 1) / 2) * h,
          visible: _projVec.z >= -1 && _projVec.z <= 1,
        };
      });
      cb(out);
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

        // Smooth explode interpolation
        const expTarget = stateRef.current.explodeAmount;
        if (Math.abs(currentExplode - expTarget) > 0.002) {
          currentExplode = THREE.MathUtils.damp(currentExplode, expTarget, 9, dt);
          currentPallet.setExplode(currentExplode);
          needsMore = true;
        } else if (currentExplode !== expTarget) {
          currentExplode = expTarget;
          currentPallet.setExplode(currentExplode);
        }

        // Smooth camera preset transition
        if (activeCamPreset.active) {
          camera.position.x = THREE.MathUtils.damp(camera.position.x, activeCamPreset.pos.x, 7, dt);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, activeCamPreset.pos.y, 7, dt);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, activeCamPreset.pos.z, 7, dt);
          controls.target.x = THREE.MathUtils.damp(controls.target.x, activeCamPreset.look.x, 7, dt);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, activeCamPreset.look.y, 7, dt);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, activeCamPreset.look.z, 7, dt);
          if (
            camera.position.distanceTo(activeCamPreset.pos) < 0.015 &&
            controls.target.distanceTo(activeCamPreset.look) < 0.015
          ) {
            camera.position.copy(activeCamPreset.pos);
            controls.target.copy(activeCamPreset.look);
            activeCamPreset.active = false;
          } else {
            needsMore = true;
          }
        }

        controls.update();
        renderer.render(scene, camera);
        projectAnchors();

        const done = () => {
          renderBusy = false;
          if (renderDirty || needsMore) requestRender();
        };
        if (isSoftwareGl) {
          afterDraw(renderer, done, (id) => {
            frameId = id;
          });
        } else {
          done();
        }
      });
    };

    // Cancel camera preset transition immediately when user grabs the orbit controls
    const onControlStart = () => {
      activeCamPreset.active = false;
    };
    const onControlChange = () => {
      requestRender();
    };
    controls.addEventListener('start', onControlStart);
    controls.addEventListener('change', onControlChange);

    stateRef.current.triggerVariantSwap = () => {
      scene.remove(currentPallet.group);
      disposeObjectTree(currentPallet.group);
      currentPallet = createPalletModel(stateRef.current.variant, stateRef.current.colorHex, textures);
      currentPallet.setExplode(currentExplode);
      scene.add(currentPallet.group);
      requestRender();
    };

    stateRef.current.triggerUpdate = () => {
      currentPallet.setColor(stateRef.current.colorHex);
      requestRender();
    };

    stateRef.current.triggerCameraPreset = (preset: CameraPresetKey) => {
      const target = PRESET_VIEWS[preset];
      activeCamPreset = {
        active: true,
        pos: new THREE.Vector3(...target.pos),
        look: new THREE.Vector3(...target.target),
      };
      lastTime = performance.now();
      requestRender();
    };

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 460;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    window.addEventListener('resize', onResize);

    // Initial render
    renderer.render(scene, camera);
    projectAnchors();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('change', onControlChange);
      controls.dispose();
      disposeObjectTree(scene);
      textures.dispose();
      envTex.dispose();
      renderer.dispose();
      gridMat.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [theme]);

  useEffect(() => {
    if (stateRef.current.variant !== variant) {
      stateRef.current.variant = variant;
      stateRef.current.triggerVariantSwap?.();
    }
  }, [variant]);

  useEffect(() => {
    stateRef.current.triggerUpdate?.();
  }, [colorHex, explodeAmount]);

  useEffect(() => {
    if (presetVersion > 0) {
      stateRef.current.triggerCameraPreset?.(cameraPreset);
    }
  }, [cameraPreset, presetVersion]);

  if (noWebGL) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#18221e] text-[#A7ADA8] p-8 text-center">
        <div>
          <p className="font-display text-lg text-[#F5F3EA]">Interactive 3D Preview Unavailable</p>
          <p className="mt-2 text-sm">Enable WebGL in your browser to orbit and inspect this plastic pallet model.</p>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className="h-full w-full cursor-grab active:cursor-grabbing select-none"
      aria-label="Interactive 3D plastic pallet viewer. Drag to rotate, scroll to zoom."
    />
  );
};
