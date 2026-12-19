import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  afterDraw,
  createRenderer,
  createStudioEnvironment,
  detectSoftwareGl,
  disposeObjectTree,
  isWebGLAvailable,
} from './glUtils';
import { createPalletModel } from './models';
import { createProceduralTextures } from './textures';

interface ManufacturingCanvasProps {
  activeStage: number; // 1..6
}

export const ManufacturingCanvas: React.FC<ManufacturingCanvasProps> = ({ activeStage }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef(activeStage);
  stageRef.current = activeStage;
  const [noWebGL, setNoWebGL] = useState(false);

  useEffect(() => {
    if (!isWebGLAvailable()) {
      setNoWebGL(true);
      return;
    }

    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const renderer = createRenderer(isSoftwareGl);
    renderer.setSize(container.clientWidth || 640, container.clientHeight || 420);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#10201a');
    scene.fog = new THREE.Fog('#10201a', 12, 28);

    const envTex = createStudioEnvironment(renderer);
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(
      36,
      (container.clientWidth || 640) / (container.clientHeight || 420),
      0.1,
      60,
    );
    camera.position.set(0, 3.6, 8.2);
    camera.lookAt(0, 1.0, 0);

    const textures = createProceduralTextures(renderer.capabilities.getMaxAnisotropy());

    // Lighting
    scene.add(new THREE.HemisphereLight('#d2ebe4', '#16241d', 0.72));
    const key = new THREE.DirectionalLight('#fff2dc', 2.2);
    key.position.set(6, 10, 7);
    key.castShadow = !isSoftwareGl;
    key.shadow.mapSize.width = 1024;
    key.shadow.mapSize.height = 1024;
    key.shadow.bias = -0.0005;
    scene.add(key);

    const rim = new THREE.DirectionalLight('#7cb342', 0.9);
    rim.position.set(-7, 5, -6);
    scene.add(rim);

    // Industrial platform floor
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(40, 26),
      new THREE.MeshStandardMaterial({
        map: textures.concreteFloor,
        roughness: 0.78,
        metalness: 0.08,
      }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const steelMat = new THREE.MeshStandardMaterial({
      map: textures.brushedSteel,
      metalness: 0.85,
      roughness: 0.28,
    });
    const darkMat = new THREE.MeshStandardMaterial({
      color: '#18221e',
      metalness: 0.65,
      roughness: 0.45,
    });
    const accentMat = new THREE.MeshStandardMaterial({
      color: '#f29a38',
      roughness: 0.4,
      metalness: 0.2,
    });
    const laserMat = new THREE.MeshBasicMaterial({
      color: '#7cb342',
      transparent: true,
      opacity: 0.52,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    // Build 6 stage visual groups centered at origin (cross-faded/positioned smoothly)
    const stageGroups: THREE.Group[] = [];

    // STAGE 1: Raw Resin Pellets Hopper
    const g1 = new THREE.Group();
    const hopperCone = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 0.36, 2.2, 24), steelMat);
    hopperCone.position.y = 2.0;
    hopperCone.castShadow = true;
    g1.add(hopperCone);
    const hopperRim = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.07, 12, 32), accentMat);
    hopperRim.rotation.x = Math.PI / 2;
    hopperRim.position.y = 3.1;
    g1.add(hopperRim);
    const standRing = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.05, 0.9, 16), darkMat);
    standRing.position.y = 0.45;
    g1.add(standRing);
    // Resin pellets instanced cluster pouring around rim and base tray
    const pelletGeo = new THREE.SphereGeometry(0.065, 8, 8);
    const pelletMat = new THREE.MeshStandardMaterial({ color: '#d9e3dc', roughness: 0.35 });
    const pellets = new THREE.InstancedMesh(pelletGeo, pelletMat, 90);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < 90; i++) {
      const ang = (i / 90) * Math.PI * 10;
      const rad = i < 45 ? Math.random() * 1.15 : Math.random() * 0.65;
      dummy.position.set(
        Math.cos(ang) * rad,
        i < 45 ? 3.1 + Math.random() * 0.3 : 0.14 + Math.random() * 0.5,
        Math.sin(ang) * rad,
      );
      dummy.scale.setScalar(0.8 + Math.random() * 0.6);
      dummy.updateMatrix();
      pellets.setMatrixAt(i, dummy.matrix);
    }
    pellets.instanceMatrix.needsUpdate = true;
    pellets.computeBoundingSphere();
    g1.add(pellets);
    stageGroups.push(g1);

    // STAGE 2: Material Preparation (Twin-screw blending barrel)
    const g2 = new THREE.Group();
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 4.2, 24), steelMat);
    barrel.rotation.z = Math.PI / 2;
    barrel.position.y = 1.65;
    barrel.castShadow = true;
    g2.add(barrel);
    for (let i = -1; i <= 1; i++) {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.74, 0.08, 10, 24), accentMat);
      band.rotation.y = Math.PI / 2;
      band.position.set(i * 1.25, 1.65, 0);
      g2.add(band);
    }
    const feedTower = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.25, 1.2, 18), darkMat);
    feedTower.position.set(-1.3, 2.75, 0);
    g2.add(feedTower);
    const mixerScrew = new THREE.Mesh(new THREE.TorusKnotGeometry(0.32, 0.07, 48, 8, 2, 5), steelMat);
    mixerScrew.position.set(2.2, 1.65, 0);
    g2.add(mixerScrew);
    for (const lx of [-1.5, 1.5]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.2, 1.1), darkMat);
      leg.position.set(lx, 0.6, 0);
      g2.add(leg);
    }
    stageGroups.push(g2);

    // STAGE 3: High-Tonnage Injection Moulding Press
    const g3 = new THREE.Group();
    const basePlinth = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.65, 2.6), darkMat);
    basePlinth.position.y = 0.325;
    g3.add(basePlinth);
    const leftPlaten = new THREE.Mesh(new THREE.BoxGeometry(0.72, 2.5, 2.3), steelMat);
    leftPlaten.position.set(-1.25, 1.85, 0);
    leftPlaten.castShadow = true;
    g3.add(leftPlaten);
    const rightPlaten = new THREE.Mesh(new THREE.BoxGeometry(0.72, 2.5, 2.3), steelMat);
    rightPlaten.position.set(1.25, 1.85, 0);
    rightPlaten.castShadow = true;
    g3.add(rightPlaten);
    // 4 heavy horizontal tie bars
    for (const sy of [1.05, 2.65]) {
      for (const sz of [-0.92, 0.92]) {
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 4.6, 12), steelMat);
        bar.rotation.z = Math.PI / 2;
        bar.position.set(0, sy, sz);
        g3.add(bar);
      }
    }
    const moltenCore = new THREE.Mesh(
      new THREE.BoxGeometry(1.72, 0.36, 1.5),
      new THREE.MeshStandardMaterial({
        color: '#f29a38',
        emissive: '#e86a17',
        emissiveIntensity: 1.8,
        roughness: 0.35,
      }),
    );
    moltenCore.position.set(0, 1.75, 0);
    g3.add(moltenCore);
    stageGroups.push(g3);

    // STAGE 4: Cooling & Automated Finishing
    const g4 = new THREE.Group();
    const coolingBench = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.65, 2.8), darkMat);
    coolingBench.position.y = 0.325;
    coolingBench.receiveShadow = true;
    g4.add(coolingBench);
    const coolingPallet = createPalletModel('heavy-duty', '#245844', textures);
    coolingPallet.group.position.set(0, 0.66, 0);
    coolingPallet.group.scale.setScalar(1.1);
    g4.add(coolingPallet.group);
    // Overhead robotic cooling fan / gantry arch
    const gantry = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.25, 0.42), steelMat);
    gantry.position.set(0, 2.6, 0);
    g4.add(gantry);
    for (const gx of [-1.8, 1.8]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.6, 0.42), steelMat);
      post.position.set(gx, 1.3, 0);
      g4.add(post);
    }
    const fanRing = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.06, 10, 24), accentMat);
    fanRing.rotation.x = Math.PI / 2;
    fanRing.position.set(0, 2.38, 0);
    g4.add(fanRing);
    stageGroups.push(g4);

    // STAGE 5: Optical / Dimensional Quality Inspection
    const g5 = new THREE.Group();
    const qcTable = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.55, 2.8), darkMat);
    qcTable.position.y = 0.275;
    g5.add(qcTable);
    const qcPallet = createPalletModel('hygienic', '#d8d6cb', textures);
    qcPallet.group.position.set(0, 0.56, 0);
    qcPallet.group.scale.setScalar(1.1);
    g5.add(qcPallet.group);
    // Laser scanning arch & translucent green scan plane
    const scanPlane = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 2.0), laserMat);
    scanPlane.rotation.y = Math.PI / 2;
    scanPlane.position.set(0, 1.48, 0);
    g5.add(scanPlane);
    const scanBar = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 3.1), accentMat);
    scanBar.position.set(0, 2.48, 0);
    g5.add(scanBar);
    stageGroups.push(g5);

    // STAGE 6: Final Stacked Pallet Dispatch
    const g6 = new THREE.Group();
    for (let s = 0; s < 5; s++) {
      const p = createPalletModel(s % 2 === 0 ? 'heavy-duty' : 'rackable', '#1d4436', textures);
      p.group.position.set(-1.35, s * 0.34, 0);
      p.group.scale.setScalar(0.95);
      g6.add(p.group);
    }
    for (let s = 0; s < 5; s++) {
      const p = createPalletModel('hygienic', '#1d4f7a', textures);
      p.group.position.set(1.35, s * 0.34, 0);
      p.group.scale.setScalar(0.95);
      g6.add(p.group);
    }
    stageGroups.push(g6);

    stageGroups.forEach((grp, idx) => {
      grp.visible = idx === stageRef.current - 1;
      scene.add(grp);
    });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let frameId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let disposed = false;

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      elapsed += dt;

      const sIdx = Math.max(0, Math.min(5, stageRef.current - 1));
      stageGroups.forEach((grp, i) => {
        grp.visible = i === sIdx;
        if (i === sIdx) {
          grp.rotation.y = Math.sin(elapsed * 0.38) * 0.28 + (i === 5 ? 0.35 : 0);
        }
      });

      // Stage-specific dynamic motion
      if (sIdx === 1) {
        mixerScrew.rotation.x = elapsed * 2.2;
      } else if (sIdx === 2) {
        const pressOsc = Math.sin(elapsed * 1.4) * 0.25;
        leftPlaten.position.x = -1.25 - pressOsc;
        rightPlaten.position.x = 1.25 + pressOsc;
        moltenCore.scale.x = 0.8 + (pressOsc + 0.25) * 0.5;
      } else if (sIdx === 4) {
        const sweep = Math.sin(elapsed * 1.6) * 1.3;
        scanPlane.position.x = sweep;
        scanBar.position.x = sweep;
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(renderer, tick, (id) => {
          frameId = id;
        });
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    renderer.render(scene, camera);
    if (isSoftwareGl) {
      afterDraw(renderer, tick, (id) => {
        frameId = id;
      });
    } else {
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      disposeObjectTree(scene);
      textures.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (noWebGL) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#10201a] text-[#A7ADA8] p-8 text-center">
        <p className="text-sm">Illustrative 3D process visualization requires WebGL support.</p>
      </div>
    );
  }

  return <div ref={mountRef} className="h-full w-full" aria-hidden="true" />;
};
