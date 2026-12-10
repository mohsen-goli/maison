import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

interface ShowroomWebGLStageProps {
  activeIndex: number;
  reducedMotion: boolean;
  onWebGLStatus?: (available: boolean) => void;
}

export const ShowroomWebGLStage: React.FC<ShowroomWebGLStageProps> = ({
  activeIndex,
  reducedMotion,
  onWebGLStatus,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const activeRef = useRef(activeIndex);

  useEffect(() => {
    activeRef.current = activeIndex;
  }, [activeIndex]);

  useEffect(() => {
    if (reducedMotion) return;
    const onPointerMove = (e: PointerEvent) => {
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, [reducedMotion]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Probe software WebGL once per mount
    const isSoftwareGl = (() => {
      try {
        const probeCanvas = document.createElement('canvas');
        const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      onWebGLStatus?.(false);
      return;
    }

    onWebGLStatus?.(true);

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);

    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.4, 8);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    pmremGenerator.dispose();

    const ringGroup = new THREE.Group();
    const ringGeo = new THREE.TorusGeometry(2.6, 0.012, 16, 120);
    const ringMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#C5A77D'),
      metalness: 0.85,
      roughness: 0.22,
      transparent: true,
      opacity: 0.35,
    });
    const outerRing = new THREE.Mesh(ringGeo, ringMat);
    outerRing.rotation.x = Math.PI / 2 - 0.12;
    outerRing.position.set(0, -1.75, -0.4);
    ringGroup.add(outerRing);

    const innerRingGeo = new THREE.TorusGeometry(1.85, 0.008, 12, 96);
    const innerRingMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#FAF9F6'),
      metalness: 0.6,
      roughness: 0.3,
      transparent: true,
      opacity: 0.24,
    });
    const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat);
    innerRing.rotation.x = Math.PI / 2 - 0.12;
    innerRing.position.set(0, -1.78, -0.4);
    ringGroup.add(innerRing);
    scene.add(ringGroup);

    const keyLight = new THREE.DirectionalLight('#FFF3E0', 1.4);
    keyLight.position.set(-4, 6, 5);
    scene.add(keyLight);

    const fillLight = new THREE.HemisphereLight('#E7ECEF', '#211B18', 0.8);
    scene.add(fillLight);

    const particleCount = 65;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 10;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 5.5;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 4 - 1;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: new THREE.Color('#E8D7BC'),
      size: 0.032,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();
    let smoothedRingYaw = 0;

    function afterDraw(cb: () => void) {
      if (!renderer || disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const poll = () => {
        if (disposed) {
          gl.deleteSync(sync);
          return;
        }
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const renderTick = () => {
      if (disposed || !renderer) return;
      const elapsed = clock.getElapsedTime();
      const targetYaw = activeRef.current * 0.45 + pointerRef.current.x * 0.14;
      smoothedRingYaw += (targetYaw - smoothedRingYaw) * 0.08;

      if (!reducedMotion) {
        ringGroup.rotation.y = smoothedRingYaw;
        particles.rotation.y = elapsed * 0.02 + pointerRef.current.x * 0.05;
        particles.position.y = Math.sin(elapsed * 0.4) * 0.08;
        camera.position.x += (pointerRef.current.x * 0.25 - camera.position.x) * 0.06;
        camera.position.y += (0.4 - pointerRef.current.y * 0.12 - camera.position.y) * 0.06;
        camera.lookAt(0, 0.1, 0);
      }

      renderer.render(scene, camera);

      if (reducedMotion) return;
      if (isSoftwareGl) {
        afterDraw(renderTick);
      } else {
        frameId = requestAnimationFrame(renderTick);
      }
    };

    renderTick();

    const handleResize = () => {
      if (!container || !renderer) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      if (reducedMotion) renderer.render(scene, camera);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      disposed = true;
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      ringGeo.dispose();
      ringMat.dispose();
      innerRingGeo.dispose();
      innerRingMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      envTexture.dispose();
      renderer?.dispose();
      if (renderer?.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [reducedMotion, onWebGLStatus]);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="absolute inset-0 z-[2] pointer-events-none"
    />
  );
};

export default ShowroomWebGLStage;
