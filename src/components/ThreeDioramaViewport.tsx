import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import {
  Camera,
  ChevronDown,
  ChevronUp,
  Film,
  Layers,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Sun,
} from 'lucide-react';
import type { DioramaThemeId, SceneCameraPreset, ScenePropInfo } from '../data/scenes';
import { buildDioramaForTheme, type BuiltDiorama } from '../three/dioramaBuilders';
import { computeFilmGrainUniforms, FilmGrainShader } from '../three/filmGrainShader';
import { createProceduralTexturePack, detectSoftwareWebGL } from '../three/proceduralMaterials';
import { createRisingNeonParticles } from '../three/risingNeonParticles';

export type LightingMood = 'synthwave' | 'studio' | 'cyberpunk';

interface ThreeDioramaViewportProps {
  theme: DioramaThemeId;
  sceneTitle: string;
  cameraPresets: SceneCameraPreset[];
  activePresetId: string;
  onSelectPreset: (presetId: string) => void;
  interactiveProps: ScenePropInfo[];
  selectedPropId: string | null;
  onSelectProp: (propId: string | null) => void;
  compact?: boolean;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
  initialExplode?: number;
  initialMood?: LightingMood;
}

// Module-scope scratch vectors for zero-GC animation loop
const _scratchPos = new THREE.Vector3();
const _scratchTarget = new THREE.Vector3();
const _scratchExplode = new THREE.Vector3();

export const ThreeDioramaViewport: React.FC<ThreeDioramaViewportProps> = ({
  theme,
  sceneTitle,
  cameraPresets,
  activePresetId,
  onSelectPreset,
  interactiveProps,
  selectedPropId,
  onSelectProp,
  compact = false,
  isFullscreen = false,
  onToggleFullscreen,
  initialExplode = 0,
  initialMood = 'synthwave',
}) => {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const [explodeAmount, setExplodeAmount] = useState(initialExplode);
  const [lightingMood, setLightingMood] = useState<LightingMood>(initialMood);
  const [isAnimating, setIsAnimating] = useState(true);
  const [filmGrainEnabled, setFilmGrainEnabled] = useState(true);
  const [dockCollapsed, setDockCollapsed] = useState(() =>
    compact || (typeof window !== 'undefined' && window.innerWidth < 640),
  );
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  // Refs bridging React UI state into the single mounted WebGL lifecycle
  const stateRef = useRef({
    theme,
    explodeAmount,
    lightingMood,
    isAnimating,
    filmGrainEnabled,
    cameraPresets,
    activePresetId,
  });
  stateRef.current = {
    theme,
    explodeAmount,
    lightingMood,
    isAnimating,
    filmGrainEnabled,
    cameraPresets,
    activePresetId,
  };

  const callbacksRef = useRef({
    onSelectProp,
  });
  callbacksRef.current = { onSelectProp };

  // Imperative hooks exposed by the mounted WebGL engine
  const engineRef = useRef<{
    applyTheme: (t: DioramaThemeId) => void;
    glideToPreset: (preset: SceneCameraPreset) => void;
    applyMood: (mood: LightingMood) => void;
    applyFilmGrain: (enabled: boolean) => void;
    wakeLoop: () => void;
  } | null>(null);

  // Mount WebGLRenderer & scene once
  useEffect(() => {
    const mountEl = canvasMountRef.current;
    if (!mountEl) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    const width = Math.max(mountEl.clientWidth, 320);
    const height = Math.max(mountEl.clientHeight, 240);

    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const domEl = renderer.domElement;
    domEl.style.display = 'block';
    domEl.style.width = '100%';
    domEl.style.height = '100%';
    mountEl.innerHTML = '';
    mountEl.appendChild(domEl);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglUnavailable(true);
    };
    const onContextRestored = () => {
      setWebglUnavailable(false);
    };
    domEl.addEventListener('webglcontextlost', onContextLost);
    domEl.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();
    const bgSynth = new THREE.Color(0x060a1d);
    const bgStudio = new THREE.Color(0x0f172a);
    const bgCyber = new THREE.Color(0x0c0618);
    scene.background = bgSynth.clone();
    scene.fog = new THREE.FogExp2(0x060a1d, 0.025);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    pmremGenerator.dispose();

    // 3-point balanced studio rig + warm/cool contrast
    const hemiLight = new THREE.HemisphereLight(0x7dd3fc, 0x1e1b4b, 1.05);
    const keyLight = new THREE.DirectionalLight(0xfff1e0, 2.2);
    keyLight.position.set(7.5, 12, 6.5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -6;
    keyLight.shadow.camera.right = 6;
    keyLight.shadow.camera.top = 6;
    keyLight.shadow.camera.bottom = -6;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 28;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;

    const rimLight = new THREE.DirectionalLight(0xec4899, 1.4);
    rimLight.position.set(-7, 5, -6);

    scene.add(hemiLight, keyLight, rimLight);

    // Instanced subtle cyber starfield / dust motes around the parcel (>20 items)
    const starGeo = new THREE.OctahedronGeometry(0.04, 0);
    const starMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const starCount = 48;
    const stars = new THREE.InstancedMesh(starGeo, starMat, starCount);
    const starDummy = new THREE.Object3D();
    for (let i = 0; i < starCount; i++) {
      const a = (i / starCount) * Math.PI * 2;
      const r = 6.5 + ((i * 19) % 10) * 0.45;
      starDummy.position.set(Math.cos(a) * r, 0.5 + (i % 7) * 0.65, Math.sin(a) * r);
      starDummy.scale.setScalar(0.6 + (i % 3) * 0.35);
      starDummy.updateMatrix();
      stars.setMatrixAt(i, starDummy.matrix);
    }
    stars.instanceMatrix.needsUpdate = true;
    stars.computeBoundingSphere();
    scene.add(stars);

    // Rising glowing neon specks emitted slowly from the ground plane
    const risingSpecks = createRisingNeonParticles(
      160,
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2),
    );
    scene.add(risingSpecks.points);
    let speckOpacityScale = 1.0;
    let elapsed = 0;

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    const initialPreset = stateRef.current.cameraPresets[0] ?? {
      id: 'iso',
      label: 'Iso',
      position: [8.5, 7.2, 8.5],
      target: [0, 1.0, 0],
      caption: '',
    };
    camera.position.set(...initialPreset.position);

    const controls = new OrbitControls(camera, domEl);
    controls.target.set(...initialPreset.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 4.2;
    controls.maxDistance = 17;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.update();

    const textures = createProceduralTexturePack(
      isSoftwareGl ? 1 : Math.min(8, renderer.capabilities.getMaxAnisotropy()),
    );

    let currentDiorama: BuiltDiorama | null = null;
    let currentExplode = stateRef.current.explodeAmount;
    let glideActive = false;
    const desiredCamPos = new THREE.Vector3(...initialPreset.position);
    const desiredTarget = new THREE.Vector3(...initialPreset.target);

    // Cancel camera glide immediately when user interacts
    const handleControlStart = () => {
      glideActive = false;
    };
    controls.addEventListener('start', handleControlStart);

    const pixelRatio = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2);
    const composer = new EffectComposer(renderer);
    composer.setPixelRatio(pixelRatio);
    composer.setSize(width, height);

    const renderPass = new RenderPass(scene, camera);
    const outputPass = new OutputPass();
    const filmGrainPass = new ShaderPass(FilmGrainShader);
    composer.addPass(renderPass);
    composer.addPass(outputPass);
    composer.addPass(filmGrainPass);

    const syncFilmGrainUniforms = (enabled: boolean, mood: LightingMood) => {
      const next = computeFilmGrainUniforms({ enabled, mood });
      filmGrainPass.uniforms.uIntensity.value = next.intensity;
      filmGrainPass.uniforms.uScanlineIntensity.value = next.scanlineIntensity;
    };

    const applyTheme = (nextTheme: DioramaThemeId) => {
      if (currentDiorama) {
        scene.remove(currentDiorama.root);
        currentDiorama.dispose();
      }
      currentDiorama = buildDioramaForTheme(nextTheme, textures);
      scene.add(currentDiorama.root);
    };

    const applyMood = (mood: LightingMood) => {
      if (mood === 'studio') {
        speckOpacityScale = 0.55;
        scene.background = bgStudio.clone();
        if (scene.fog instanceof THREE.FogExp2) scene.fog.color.copy(bgStudio);
        hemiLight.color.setHex(0xe0f2fe);
        hemiLight.groundColor.setHex(0x1e293b);
        hemiLight.intensity = 1.25;
        keyLight.color.setHex(0xffffff);
        keyLight.intensity = 2.4;
        rimLight.color.setHex(0x38bdf8);
        rimLight.intensity = 1.0;
      } else if (mood === 'cyberpunk') {
        speckOpacityScale = 1.2;
        scene.background = bgCyber.clone();
        if (scene.fog instanceof THREE.FogExp2) scene.fog.color.copy(bgCyber);
        hemiLight.color.setHex(0xf472b6);
        hemiLight.groundColor.setHex(0x090d22);
        hemiLight.intensity = 1.15;
        keyLight.color.setHex(0xfde68a);
        keyLight.intensity = 1.85;
        rimLight.color.setHex(0x22d3ee);
        rimLight.intensity = 2.1;
      } else {
        speckOpacityScale = 1.0;
        scene.background = bgSynth.clone();
        if (scene.fog instanceof THREE.FogExp2) scene.fog.color.copy(bgSynth);
        hemiLight.color.setHex(0x7dd3fc);
        hemiLight.groundColor.setHex(0x1e1b4b);
        hemiLight.intensity = 1.05;
        keyLight.color.setHex(0xfff1e0);
        keyLight.intensity = 2.2;
        rimLight.color.setHex(0xec4899);
        rimLight.intensity = 1.4;
      }
      risingSpecks.update(elapsed, speckOpacityScale);
      syncFilmGrainUniforms(stateRef.current.filmGrainEnabled, mood);
    };

    applyTheme(stateRef.current.theme);
    applyMood(stateRef.current.lightingMood);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Raycasting on interactable prop groups only
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 6 || !currentDiorama) return;
      const rect = domEl.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(currentDiorama.interactables, true);
      if (hits.length > 0) {
        let obj: THREE.Object3D | null = hits[0].object;
        while (obj && !obj.userData.propId) {
          obj = obj.parent;
        }
        if (obj?.userData.propId) {
          callbacksRef.current.onSelectProp(obj.userData.propId);
          return;
        }
      }
      callbacksRef.current.onSelectProp(null);
    };

    let lastHoverCheck = 0;
    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverCheck < 65 || !currentDiorama) return;
      lastHoverCheck = now;
      const rect = domEl.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(currentDiorama.interactables, true);
      domEl.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
    };

    domEl.addEventListener('pointerdown', onPointerDown);
    domEl.addEventListener('pointerup', onPointerUp);
    domEl.addEventListener('pointermove', onPointerMove);

    // Software WebGL afterDraw pacing + coalesced on-demand render
    let frameId = 0;
    let timerId = 0;
    let disposed = false;
    let renderBusy = false;
    let renderDirty = false;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            timerId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            timerId = window.setTimeout(cb, 80);
          }
        };
        timerId = window.setTimeout(poll, 5);
      } else {
        timerId = window.setTimeout(cb, 80);
      }
    }

    function stepScene(dt: number) {
      if (stateRef.current.isAnimating) {
        elapsed += dt;
        filmGrainPass.uniforms.uTime.value = elapsed;
        stars.rotation.y = elapsed * 0.04;
        risingSpecks.update(elapsed, speckOpacityScale);
        if (currentDiorama) {
          for (let i = 0; i < currentDiorama.animatedParts.length; i++) {
            const p = currentDiorama.animatedParts[i];
            if (p.kind === 'spin') {
              p.object.rotation.y += dt * p.speed;
            } else if (p.kind === 'bob') {
              p.object.position.y = p.baseY + Math.sin(elapsed * p.speed + p.phase) * 0.08;
            }
          }
        }
      }

      // Smooth exponential damping for explode layers
      const targetExplode = stateRef.current.explodeAmount;
      if (Math.abs(currentExplode - targetExplode) > 0.001) {
        currentExplode = THREE.MathUtils.damp(currentExplode, targetExplode, 8, dt);
        if (Math.abs(currentExplode - targetExplode) <= 0.001) currentExplode = targetExplode;
      }
      if (currentDiorama) {
        for (let i = 0; i < currentDiorama.explodeLayers.length; i++) {
          const layer = currentDiorama.explodeLayers[i];
          _scratchExplode
            .copy(layer.explodeOffset)
            .multiplyScalar(currentExplode)
            .add(layer.basePos);
          layer.object.position.copy(_scratchExplode);
        }
      }

      // Smooth exponential damping for camera preset transitions
      if (glideActive) {
        const lambda = 7.5;
        camera.position.x = THREE.MathUtils.damp(camera.position.x, desiredCamPos.x, lambda, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, desiredCamPos.y, lambda, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, desiredCamPos.z, lambda, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, desiredTarget.x, lambda, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, desiredTarget.y, lambda, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, desiredTarget.z, lambda, dt);

        if (
          _scratchPos.copy(camera.position).distanceTo(desiredCamPos) < 0.03 &&
          _scratchTarget.copy(controls.target).distanceTo(desiredTarget) < 0.03
        ) {
          camera.position.copy(desiredCamPos);
          controls.target.copy(desiredTarget);
          glideActive = false;
        }
      }

      controls.update();
    }

    function requestSingleRender() {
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
        stepScene(dt);
        composer.render();
        const done = () => {
          renderBusy = false;
          if (
            !disposed &&
            (renderDirty ||
              glideActive ||
              Math.abs(currentExplode - stateRef.current.explodeAmount) > 0.002)
          ) {
            requestSingleRender();
          }
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    let loopActive = false;
    function tick() {
      if (disposed) return;
      if (!stateRef.current.isAnimating) {
        loopActive = false;
        requestSingleRender();
        return;
      }
      const now = performance.now();
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      stepScene(dt);
      composer.render();
      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    const wakeLoop = () => {
      if (disposed) return;
      if (stateRef.current.isAnimating && !loopActive) {
        loopActive = true;
        lastTime = performance.now();
        tick();
      } else if (!stateRef.current.isAnimating) {
        requestSingleRender();
      }
    };

    const onControlsChange = () => {
      if (!stateRef.current.isAnimating) {
        requestSingleRender();
      }
    };
    controls.addEventListener('change', onControlsChange);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(entry.contentRect.width, 100);
        const h = Math.max(entry.contentRect.height, 100);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        composer.setSize(w, h);
        if (!stateRef.current.isAnimating) {
          requestSingleRender();
        }
      }
    });
    resizeObserver.observe(mountEl);

    engineRef.current = {
      applyTheme: (t) => {
        applyTheme(t);
        requestSingleRender();
      },
      glideToPreset: (preset) => {
        desiredCamPos.set(...preset.position);
        desiredTarget.set(...preset.target);
        glideActive = true;
        if (!stateRef.current.isAnimating) {
          requestSingleRender();
        }
      },
      applyMood: (mood) => {
        applyMood(mood);
        if (!stateRef.current.isAnimating) {
          requestSingleRender();
        }
      },
      applyFilmGrain: (enabled) => {
        syncFilmGrainUniforms(enabled, stateRef.current.lightingMood);
        if (!stateRef.current.isAnimating) {
          requestSingleRender();
        }
      },
      wakeLoop,
    };

    // Initial render immediately
    loopActive = stateRef.current.isAnimating;
    if (loopActive) {
      tick();
    } else {
      requestSingleRender();
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(timerId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', handleControlStart);
      controls.removeEventListener('change', onControlsChange);
      controls.dispose();
      domEl.removeEventListener('pointerdown', onPointerDown);
      domEl.removeEventListener('pointerup', onPointerUp);
      domEl.removeEventListener('pointermove', onPointerMove);
      domEl.removeEventListener('webglcontextlost', onContextLost);
      domEl.removeEventListener('webglcontextrestored', onContextRestored);
      if (currentDiorama) {
        scene.remove(currentDiorama.root);
        currentDiorama.dispose();
      }
      filmGrainPass.dispose();
      outputPass.dispose();
      composer.dispose();
      risingSpecks.dispose();
      starGeo.dispose();
      starMat.dispose();
      textures.dispose();
      envTexture.dispose();
      renderer.dispose();
      engineRef.current = null;
    };
  }, []);

  // React to theme changes without destroying WebGL context
  useEffect(() => {
    engineRef.current?.applyTheme(theme);
  }, [theme]);

  // React to preset changes
  useEffect(() => {
    const preset = cameraPresets.find((p) => p.id === activePresetId);
    if (preset) {
      engineRef.current?.glideToPreset(preset);
    }
  }, [activePresetId, cameraPresets]);

  // React to lighting mood
  useEffect(() => {
    engineRef.current?.applyMood(lightingMood);
  }, [lightingMood]);

  // React to film grain toggle
  useEffect(() => {
    engineRef.current?.applyFilmGrain(filmGrainEnabled);
  }, [filmGrainEnabled]);

  // React to explode slider or animation toggle
  useEffect(() => {
    engineRef.current?.wakeLoop();
  }, [explodeAmount, isAnimating]);

  // Keyboard shortcut 'H' to toggle controls dock
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (e.key === 'h' || e.key === 'H') {
        setDockCollapsed((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const selectedProp = interactiveProps.find((p) => p.id === selectedPropId) ?? null;

  return (
    <div
      className={`relative w-full overflow-hidden rounded-xl border border-cyan-400/30 bg-[#060a1d] ${
        isFullscreen ? 'h-full' : compact ? 'h-52 sm:h-56' : 'h-[310px] sm:h-[430px] lg:h-[465px]'
      }`}
      data-testid="scene-canvas-container"
      data-theme={theme}
      data-preset={activePresetId}
      data-film-grain={filmGrainEnabled ? 'on' : 'off'}
    >
      {/* Dedicated empty mount node for WebGL canvas */}
      <div ref={canvasMountRef} className="absolute inset-0 h-full w-full" />

      {/* Fallback when WebGL is unavailable */}
      {webglUnavailable && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#070b1e] p-6 text-center">
          <p className="font-display text-sm font-semibold text-cyan-300">{sceneTitle}</p>
          <p className="max-w-xs text-xs text-slate-400">
            WebGL context paused or unavailable. Use camera controls below to resume rendering.
          </p>
        </div>
      )}

      {/* Minimal Top-Left Label (no backdrop-filter over WebGL!) */}
      <div className="pointer-events-none absolute top-3 left-3 z-10 flex items-center gap-2">
        <span className="rounded-md border border-cyan-400/30 bg-[#080e26]/90 px-2.5 py-1 text-[11px] font-medium text-cyan-200">
          3D Interactive Viewport · Drag to Orbit
        </span>
      </div>

      {/* Top-Right Fullscreen Toggle */}
      {onToggleFullscreen && (
        <button
          type="button"
          onClick={onToggleFullscreen}
          aria-label={isFullscreen ? 'Exit fullscreen 3D view' : 'Expand fullscreen 3D view'}
          className="absolute top-3 right-3 z-10 flex h-9 w-9 items-center justify-center rounded-lg border border-cyan-400/35 bg-[#080e26]/90 text-cyan-200 transition-colors hover:border-pink-400/60 hover:text-white"
        >
          {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
        </button>
      )}

      {/* Selected 3D Prop Callout (only shown when user clicks a 3D prop) */}
      {selectedProp && (
        <div className="absolute top-14 left-3 z-10 max-w-xs rounded-lg border border-pink-400/45 bg-[#090e26]/95 p-3 text-left shadow-lg">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[11px] font-medium text-pink-300">{selectedProp.mechanic}</p>
              <p className="font-display text-sm font-semibold text-white">{selectedProp.label}</p>
            </div>
            <button
              type="button"
              onClick={() => onSelectProp(null)}
              aria-label="Close prop inspection"
              className="rounded px-1.5 py-0.5 text-xs text-slate-400 hover:bg-white/10 hover:text-white"
            >
              ×
            </button>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-slate-300">{selectedProp.detail}</p>
        </div>
      )}

      {/* Collapsible Bottom Control Dock (solid/rgba surface, zero backdrop-blur) */}
      <div className="pointer-events-none absolute inset-x-0 bottom-2.5 z-10 flex flex-col items-center px-3">
        <button
          type="button"
          onClick={() => setDockCollapsed((v) => !v)}
          aria-expanded={!dockCollapsed}
          aria-label={dockCollapsed ? 'Show 3D controls' : 'Hide 3D controls'}
          className="pointer-events-auto mb-1.5 inline-flex items-center gap-1.5 rounded-md border border-cyan-400/35 bg-[#090e26]/92 px-2.5 py-1 text-[11px] font-medium text-cyan-200 transition-colors hover:border-pink-400/60 hover:text-white"
        >
          {dockCollapsed ? (
            <>
              <ChevronUp className="h-3.5 w-3.5" />
              <span>Show 3D Controls</span>
            </>
          ) : (
            <>
              <ChevronDown className="h-3.5 w-3.5" />
              <span>Hide Controls</span>
            </>
          )}
        </button>

        {!dockCollapsed && (
          <div className="pointer-events-auto flex w-full max-w-[97%] flex-nowrap items-center justify-between gap-x-3 gap-y-1.5 overflow-x-auto rounded-lg border border-cyan-400/30 bg-[#080d22]/94 px-2.5 py-1.5 text-[11px] sm:flex-wrap">
            {/* Camera Presets */}
            <div className="flex shrink-0 items-center gap-1 sm:flex-wrap" role="group" aria-label="Camera presets">
              <Camera className="mr-0.5 h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
              {cameraPresets.slice(0, 4).map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onSelectPreset(preset.id)}
                  className={`whitespace-nowrap shrink-0 rounded px-1.5 py-0.5 text-[11px] font-medium transition-colors ${
                    activePresetId === preset.id
                      ? 'bg-cyan-500/25 text-cyan-200 ring-1 ring-cyan-400/60'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            {/* Exploded View + Lighting Mood + Motion */}
            <div className="flex shrink-0 items-center gap-2 sm:flex-wrap">
              <label className="flex items-center gap-1 text-[11px] text-slate-300">
                <Layers className="h-3 w-3 text-pink-300" aria-hidden="true" />
                <span>Layers</span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={explodeAmount}
                  onChange={(e) => setExplodeAmount(parseFloat(e.target.value))}
                  aria-label="Explode diorama layers"
                  className="h-1 w-14 accent-pink-400"
                />
              </label>

              <div className="flex items-center gap-0.5" role="group" aria-label="Lighting mood">
                <Sun className="mr-0.5 h-3 w-3 text-amber-300" aria-hidden="true" />
                {(['synthwave', 'studio', 'cyberpunk'] as const).map((mood) => (
                  <button
                    key={mood}
                    type="button"
                    onClick={() => setLightingMood(mood)}
                    className={`whitespace-nowrap shrink-0 rounded px-1.5 py-0.5 text-[11px] capitalize transition-colors ${
                      lightingMood === mood
                        ? 'bg-pink-500/25 text-pink-200 ring-1 ring-pink-400/50'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {mood}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setFilmGrainEnabled((g) => !g)}
                aria-pressed={filmGrainEnabled}
                aria-label={filmGrainEnabled ? 'Disable film grain' : 'Enable film grain'}
                className={`inline-flex items-center gap-1 whitespace-nowrap shrink-0 rounded border px-1.5 py-0.5 text-[11px] transition-colors ${
                  filmGrainEnabled
                    ? 'border-fuchsia-400/50 bg-fuchsia-500/20 text-fuchsia-200'
                    : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-white'
                }`}
              >
                <Film className="h-3 w-3" />
                <span>Grain</span>
              </button>

              <button
                type="button"
                onClick={() => setIsAnimating((a) => !a)}
                aria-label={isAnimating ? 'Pause 3D animation' : 'Play 3D animation'}
                className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 text-[11px] text-slate-200 hover:border-cyan-400/50"
              >
                {isAnimating ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                <span>{isAnimating ? 'Pause' : 'Play'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setExplodeAmount(0);
                  onSelectPreset(cameraPresets[0]?.id ?? 'iso');
                }}
                aria-label="Reset camera and layers"
                className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 text-[11px] text-slate-200 hover:border-cyan-400/50"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Reset</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
