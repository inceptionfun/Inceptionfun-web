import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { DioramaThemeId } from '../data/scenes';
import { buildDioramaForTheme } from './dioramaBuilders';
import { createProceduralTexturePack, detectSoftwareWebGL } from './proceduralMaterials';

const snapshotCache = new Map<DioramaThemeId, string>();
let pendingPromise: Promise<Record<DioramaThemeId, string>> | null = null;

const ALL_THEMES: DioramaThemeId[] = [
  'neo-arcade',
  'jazz-lounge',
  'aetherial-jardin',
  'quantum-maze',
  'fashion-showcase',
  'cyber-bazaar',
  'retro-market',
];

/**
 * Generates crisp Three.js isometric thumbnail snapshots for all scene cards
 * using a single short-lived offscreen WebGLRenderer, then disposes cleanly.
 */
export function renderAllDioramaThumbnails(): Promise<Record<DioramaThemeId, string>> {
  if (pendingPromise) return pendingPromise;

  pendingPromise = new Promise((resolve) => {
    const result = {} as Record<DioramaThemeId, string>;

    if (ALL_THEMES.every((t) => snapshotCache.has(t))) {
      ALL_THEMES.forEach((t) => {
        result[t] = snapshotCache.get(t)!;
      });
      resolve(result);
      return;
    }

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      const isSoftware = detectSoftwareWebGL();
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftware,
        alpha: false,
        preserveDrawingBuffer: true,
        powerPreference: 'high-performance',
      });
      renderer.setSize(420, 260);
      renderer.setPixelRatio(1);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x070b1e);
      scene.fog = new THREE.FogExp2(0x070b1e, 0.032);

      const pmrem = new THREE.PMREMGenerator(renderer);
      const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = envTex;
      pmrem.dispose();

      const hemi = new THREE.HemisphereLight(0x7dd3fc, 0x1e1b4b, 1.1);
      const key = new THREE.DirectionalLight(0xffeedd, 2.2);
      key.position.set(7, 11, 6);
      const rim = new THREE.DirectionalLight(0xec4899, 1.3);
      rim.position.set(-7, 5, -6);
      scene.add(hemi, key, rim);

      const camera = new THREE.PerspectiveCamera(36, 420 / 260, 0.1, 80);
      camera.position.set(8.2, 6.8, 8.2);
      camera.lookAt(0, 0.85, 0);

      const textures = createProceduralTexturePack(
        Math.min(4, renderer.capabilities.getMaxAnisotropy()),
      );

      let index = 0;
      const stepNext = () => {
        if (index >= ALL_THEMES.length || !renderer) {
          textures.dispose();
          envTex.dispose();
          renderer?.dispose();
          resolve(result);
          return;
        }
        const theme = ALL_THEMES[index++];
        const diorama = buildDioramaForTheme(theme, textures);
        scene.add(diorama.root);
        renderer.render(scene, camera);
        const url = renderer.domElement.toDataURL('image/jpeg', 0.88);
        snapshotCache.set(theme, url);
        result[theme] = url;
        scene.remove(diorama.root);
        diorama.dispose();

        requestAnimationFrame(stepNext);
      };

      requestAnimationFrame(stepNext);
    } catch {
      renderer?.dispose();
      resolve(result);
    }
  });

  return pendingPromise;
}
