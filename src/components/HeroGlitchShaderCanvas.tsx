import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import {
  HERO_GLITCH_FRAGMENT_SHADER,
  HERO_GLITCH_VERTEX_SHADER,
  stepGlitchEnergy,
} from '../three/heroGlitchShader';
import { detectSoftwareWebGL } from '../three/proceduralMaterials';

interface HeroGlitchShaderCanvasProps {
  scrollProgress: number;
}

/**
 * Full-bleed custom Three.js GLSL ShaderMaterial backdrop behind the INCEPTION hero.
 * Reacts dynamically to pointer motion, clicks, key presses, and scroll progress
 * with chromatic RGB splits, scanline tears, and pixel-parcel sparks.
 */
export const HeroGlitchShaderCanvas: React.FC<HeroGlitchShaderCanvasProps> = ({
  scrollProgress,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const scrollRef = useRef(scrollProgress);
  scrollRef.current = scrollProgress;

  useEffect(() => {
    const container = containerRef.current;
    const mountEl = mountRef.current;
    if (!container || !mountEl) return;
    const containerEl = container;

    const isSoftwareGl = detectSoftwareWebGL();
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const initW = Math.max(mountEl.clientWidth, 320);
    const initH = Math.max(mountEl.clientHeight, 160);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(initW, initH);
    renderer.setClearColor(0x000000, 0);

    mountEl.innerHTML = '';
    mountEl.appendChild(renderer.domElement);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const uniforms = {
      uTime: { value: 0 },
      uGlitch: { value: 0.08 },
      uScroll: { value: scrollRef.current },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uResolution: { value: new THREE.Vector2(initW, initH) },
    };

    const geometry = new THREE.PlaneGeometry(2, 2);
    const material = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: HERO_GLITCH_VERTEX_SHADER,
      fragmentShader: HERO_GLITCH_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      depthTest: false,
    });

    const quad = new THREE.Mesh(geometry, material);
    scene.add(quad);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Interaction state kept purely in closure refs (zero 60Hz React setState)
    let impulse = 0;
    let currentEnergy = 0.08;
    let lastPointerX = 0;
    let lastPointerY = 0;
    let hasPointerPrev = false;
    let lastHotState = false;

    const triggerGlitch = (boost: number) => {
      if (reducedMotion) return;
      impulse = Math.min(1.2, impulse + boost);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const nx = (e.clientX - rect.left) / rect.width;
        const ny = 1.0 - (e.clientY - rect.top) / rect.height;
        uniforms.uMouse.value.set(
          Math.max(0, Math.min(1, nx)),
          Math.max(0, Math.min(1, ny)),
        );
      }
      if (hasPointerPrev) {
        const dist = Math.hypot(e.clientX - lastPointerX, e.clientY - lastPointerY);
        triggerGlitch(Math.min(0.45, dist * 0.012));
      } else {
        triggerGlitch(0.25);
      }
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      hasPointerPrev = true;
    };

    const onPointerDown = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        uniforms.uMouse.value.set(
          Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)),
          Math.max(0, Math.min(1, 1.0 - (e.clientY - rect.top) / rect.height)),
        );
      }
      triggerGlitch(0.95);
    };

    const onKeyDown = () => {
      triggerGlitch(0.55);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('keydown', onKeyDown, { passive: true });

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(entry.contentRect.width, 160);
        const h = Math.max(entry.contentRect.height, 120);
        renderer.setSize(w, h);
        uniforms.uResolution.value.set(w, h);
      }
    });
    resizeObserver.observe(mountEl);

    let disposed = false;
    let frameId = 0;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const stepped = stepGlitchEnergy({
        current: currentEnergy,
        impulse: reducedMotion ? 0 : impulse,
        dt,
        scrollProgress: scrollRef.current,
      });
      currentEnergy = stepped.energy;
      impulse = stepped.nextImpulse;

      uniforms.uTime.value += dt;
      uniforms.uGlitch.value = currentEnergy;
      uniforms.uScroll.value = scrollRef.current;

      const isHot = currentEnergy > 0.2;
      if (isHot !== lastHotState) {
        lastHotState = isHot;
        containerEl.setAttribute('data-glitch-active', isHot ? 'true' : 'false');
      }

      renderer.render(scene, camera);

      if (reducedMotion) return;
      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
      resizeObserver.disconnect();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      data-testid="hero-glitch-canvas"
      data-glitch-active="false"
      aria-hidden="true"
      className="pointer-events-none absolute -inset-x-6 -top-5 -bottom-4 z-0 overflow-hidden rounded-2xl"
    >
      <div ref={mountRef} className="h-full w-full" />
    </div>
  );
};
