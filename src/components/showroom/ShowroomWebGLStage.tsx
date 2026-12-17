import React, { useEffect, useRef } from 'react';

interface ShowroomWebGLStageProps {
  activeIndex: number;
  reducedMotion: boolean;
  onWebGLStatus?: (available: boolean) => void;
}

interface Particle3D {
  x: number;
  y: number;
  z: number;
  alpha: number;
  size: number;
}

const PARTICLE_COUNT = 65;
const FOV_RAD = (42 * Math.PI) / 180;
const RING_TILT_X = Math.PI / 2 - 0.12;
const RING_SEGMENTS = 84;
const THROTTLE_AFTER_MS = 2500;
const SLEEP_AFTER_MS = 6000;
const IDLE_FRAME_INTERVAL_MS = 66; // ~15 fps gentle ambient drift before sleep

/**
 * Lightweight 3D-projected Canvas architectural backdrop stage.
 * Replaces the 544 KB Three.js + RoomEnvironment PMREM bundle with a <5 KB
 * perspective-projected metallic orbital ring & ambient dust engine that pauses
 * when off-screen, tab-hidden, or pointer-idle, resumes smoothly on interaction,
 * and emits a single crisp frame under prefers-reduced-motion.
 */
export const ShowroomWebGLStage: React.FC<ShowroomWebGLStageProps> = ({
  activeIndex,
  reducedMotion,
  onWebGLStatus,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const activeRef = useRef(activeIndex);
  const lastActivityRef = useRef<number>(
    typeof performance !== 'undefined' ? performance.now() : 0
  );
  const wakeLoopRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    activeRef.current = activeIndex;
    lastActivityRef.current = performance.now();
    wakeLoopRef.current?.();
  }, [activeIndex]);

  useEffect(() => {
    if (reducedMotion) return;
    const onPointerMove = (e: PointerEvent) => {
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = (e.clientY / window.innerHeight) * 2 - 1;
      lastActivityRef.current = performance.now();
      wakeLoopRef.current?.();
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, [reducedMotion]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) {
      onWebGLStatus?.(false);
      return;
    }

    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    container.appendChild(canvas);
    onWebGLStatus?.(true);

    const particles: Particle3D[] = Array.from({ length: PARTICLE_COUNT }, (_, i) => {
      const s1 = Math.sin(i * 12.9898) * 43758.5453;
      const s2 = Math.sin(i * 78.233) * 43758.5453;
      const s3 = Math.sin(i * 39.425) * 43758.5453;
      const r1 = s1 - Math.floor(s1);
      const r2 = s2 - Math.floor(s2);
      const r3 = s3 - Math.floor(s3);
      return {
        x: (r1 - 0.5) * 10,
        y: (r2 - 0.5) * 5.5,
        z: (r3 - 0.5) * 4 - 1,
        alpha: 0.25 + r2 * 0.3,
        size: 1.1 + r3 * 1.1,
      };
    });

    // Pre-allocate ring projection buffer to avoid per-frame allocations
    const ringPtsX = new Float32Array(RING_SEGMENTS);
    const ringPtsY = new Float32Array(RING_SEGMENTS);

    let width = container.clientWidth || window.innerWidth;
    let height = container.clientHeight || window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = container.clientWidth || window.innerWidth;
      height = container.clientHeight || window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
    };
    resize();

    let camX = 0;
    let camY = 0.4;
    let smoothedRingYaw = activeRef.current * 0.45;
    let elapsed = 0;
    let lastTime = performance.now();
    let lastDrawTime = lastTime;
    let frameId = 0;
    let disposed = false;
    let isVisible = document.visibilityState !== 'hidden';
    let isInViewport = true;

    const project = (wx: number, wy: number, wz: number) => {
      const dx = wx - camX;
      const dy = wy - camY;
      const dz = wz - 8;

      const yaw = Math.atan2(-camX, 8);
      const pitch = Math.atan2(camY - 0.1, 8);

      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const x1 = dx * cosY - dz * sinY;
      const z1 = dx * sinY + dz * cosY;

      const cosP = Math.cos(pitch);
      const sinP = Math.sin(pitch);
      const y2 = dy * cosP - z1 * sinP;
      const z2 = dy * sinP + z1 * cosP;

      const depth = -z2;
      if (depth <= 0.15) return null;

      const focal = (height * 0.5) / Math.tan(FOV_RAD * 0.5);
      const scale = focal / depth;
      return {
        sx: width * 0.5 + x1 * scale,
        sy: height * 0.5 - y2 * scale,
        scale,
      };
    };

    const drawMetallicRing = (
      radius: number,
      centerY: number,
      centerZ: number,
      yaw: number,
      highlightStop: string,
      midStop: string,
      shadowStop: string,
      haloRgba: string,
      baseLineWidthPx: number
    ) => {
      const cosYaw = Math.cos(yaw);
      const sinYaw = Math.sin(yaw);
      const cosTilt = Math.cos(RING_TILT_X);
      const sinTilt = Math.sin(RING_TILT_X);

      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;
      let scaleAccum = 0;
      let count = 0;

      for (let i = 0; i < RING_SEGMENTS; i++) {
        const a = (i / RING_SEGMENTS) * Math.PI * 2;
        const lx = Math.cos(a) * radius;
        const ly = Math.sin(a) * radius;

        const ty = ly * cosTilt;
        const tz = ly * sinTilt;
        const wx = lx * cosYaw + tz * sinYaw;
        const wz = -lx * sinYaw + tz * cosYaw + centerZ;
        const wy = ty + centerY;

        const p = project(wx, wy, wz);
        if (!p) return;
        ringPtsX[i] = p.sx;
        ringPtsY[i] = p.sy;
        if (p.sx < minX) minX = p.sx;
        if (p.sx > maxX) maxX = p.sx;
        if (p.sy < minY) minY = p.sy;
        if (p.sy > maxY) maxY = p.sy;
        scaleAccum += p.scale;
        count++;
      }

      if (count < 3) return;
      const avgScale = scaleAccum / count;
      const strokeW = Math.max(0.9, baseLineWidthPx * (avgScale / 110));

      ctx.beginPath();
      ctx.moveTo(ringPtsX[0], ringPtsY[0]);
      for (let i = 1; i < RING_SEGMENTS; i++) {
        ctx.lineTo(ringPtsX[i], ringPtsY[i]);
      }
      ctx.closePath();
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';

      // Volumetric metallic sheen halo
      ctx.strokeStyle = haloRgba;
      ctx.lineWidth = strokeW * 2.8;
      ctx.stroke();

      // Oriented directional specular metallic gradient (top-left key light -> bottom-right warm shadow)
      const grad = ctx.createLinearGradient(minX, minY, maxX, maxY);
      grad.addColorStop(0, highlightStop);
      grad.addColorStop(0.38, midStop);
      grad.addColorStop(0.72, shadowStop);
      grad.addColorStop(1, midStop);

      ctx.strokeStyle = grad;
      ctx.lineWidth = strokeW;
      ctx.stroke();
    };

    const drawFrame = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // 1. Subtle 3D dust particles
      const pYaw = elapsed * 0.02 + pointerRef.current.x * 0.05;
      const cosPY = Math.cos(pYaw);
      const sinPY = Math.sin(pYaw);
      const bobY = reducedMotion ? 0 : Math.sin(elapsed * 0.4) * 0.08;

      for (let i = 0; i < particles.length; i++) {
        const pt = particles[i];
        const wx = pt.x * cosPY + pt.z * sinPY;
        const wz = -pt.x * sinPY + pt.z * cosPY;
        const wy = pt.y + bobY;
        const projected = project(wx, wy, wz);
        if (!projected) continue;
        const radius = Math.max(0.6, pt.size * (projected.scale / 135));
        ctx.beginPath();
        ctx.arc(projected.sx, projected.sy, radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(232, 215, 188, ${pt.alpha.toFixed(3)})`;
        ctx.fill();
      }

      // 2. Concentric tilted champagne & soft-ivory metallic orbital rings
      drawMetallicRing(
        2.6,
        -1.75,
        -0.4,
        smoothedRingYaw,
        'rgba(255, 251, 240, 0.56)',
        'rgba(209, 178, 134, 0.38)',
        'rgba(118, 93, 75, 0.18)',
        'rgba(197, 167, 125, 0.11)',
        2.0
      );
      drawMetallicRing(
        1.85,
        -1.78,
        -0.4,
        smoothedRingYaw,
        'rgba(255, 255, 255, 0.42)',
        'rgba(245, 241, 234, 0.25)',
        'rgba(197, 167, 125, 0.12)',
        'rgba(250, 249, 246, 0.08)',
        1.35
      );
    };

    const renderTick = (now: number) => {
      frameId = 0;
      if (disposed || !isVisible || !isInViewport) return;

      const idleMs = now - lastActivityRef.current;
      const targetYaw = activeRef.current * 0.45 + pointerRef.current.x * 0.14;
      const targetCamX = pointerRef.current.x * 0.25;
      const targetCamY = 0.4 - pointerRef.current.y * 0.12;

      const settled =
        Math.abs(targetYaw - smoothedRingYaw) < 0.0008 &&
        Math.abs(targetCamX - camX) < 0.0008 &&
        Math.abs(targetCamY - camY) < 0.0008;

      if (settled && idleMs >= SLEEP_AFTER_MS) {
        return; // Sleep rAF completely after sustained pointer inactivity
      }

      if (settled && idleMs >= THROTTLE_AFTER_MS && now - lastDrawTime < IDLE_FRAME_INTERVAL_MS) {
        frameId = requestAnimationFrame(renderTick);
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      lastDrawTime = now;

      if (!reducedMotion) {
        elapsed += dt;
        smoothedRingYaw += (targetYaw - smoothedRingYaw) * 0.08;
        camX += (targetCamX - camX) * 0.06;
        camY += (targetCamY - camY) * 0.06;
      }

      drawFrame();

      if (!reducedMotion) {
        frameId = requestAnimationFrame(renderTick);
      }
    };

    const startLoop = () => {
      if (disposed || frameId || !isVisible || !isInViewport) return;
      lastTime = performance.now();
      if (reducedMotion) {
        drawFrame();
      } else {
        frameId = requestAnimationFrame(renderTick);
      }
    };

    const stopLoop = () => {
      if (frameId) {
        cancelAnimationFrame(frameId);
        frameId = 0;
      }
    };

    wakeLoopRef.current = startLoop;

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            ([entry]) => {
              isInViewport = entry ? entry.isIntersecting : true;
              if (isInViewport && isVisible) {
                lastActivityRef.current = performance.now();
                startLoop();
              } else {
                stopLoop();
              }
            },
            { threshold: 0.02 }
          )
        : null;

    observer?.observe(container);

    const onVisibilityChange = () => {
      isVisible = document.visibilityState !== 'hidden';
      if (isVisible && isInViewport) {
        lastActivityRef.current = performance.now();
        startLoop();
      } else {
        stopLoop();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    const onResize = () => {
      resize();
      lastActivityRef.current = performance.now();
      drawFrame();
      startLoop();
    };
    window.addEventListener('resize', onResize, { passive: true });

    // Initial paint
    lastActivityRef.current = performance.now();
    startLoop();

    return () => {
      disposed = true;
      wakeLoopRef.current = null;
      stopLoop();
      observer?.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('resize', onResize);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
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
