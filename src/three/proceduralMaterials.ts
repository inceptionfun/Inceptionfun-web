import * as THREE from 'three';

/**
 * Detects software WebGL (SwiftShader, llvmpipe, WARP) via GPU renderer string.
 * Releases the probe context immediately after reading.
 */
export function detectSoftwareWebGL(): boolean {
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

export interface ProceduralTexturePack {
  gridFloorCyan: THREE.CanvasTexture;
  gridFloorWarm: THREE.CanvasTexture;
  arcadeScreen: THREE.CanvasTexture;
  arcadeMarquee: THREE.CanvasTexture;
  awningStripe: THREE.CanvasTexture;
  brushedMetalBump: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  holoRing: THREE.CanvasTexture;
  fashionBackdrop: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

export function createProceduralTexturePack(maxAnisotropy: number): ProceduralTexturePack {
  const textures: THREE.CanvasTexture[] = [];

  const registerColor = (canvas: HTMLCanvasElement, repeatX = 1, repeatY = 1) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.anisotropy = maxAnisotropy;
    textures.push(tex);
    return tex;
  };

  const registerData = (canvas: HTMLCanvasElement, repeatX = 1, repeatY = 1) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.NoColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.anisotropy = maxAnisotropy;
    textures.push(tex);
    return tex;
  };

  // 1. Cyber neon dance / parcel floor grid
  const [c1, ctx1] = makeCanvas(512, 512);
  ctx1.fillStyle = '#090e24';
  ctx1.fillRect(0, 0, 512, 512);
  const tileCount = 8;
  const step = 512 / tileCount;
  for (let x = 0; x < tileCount; x++) {
    for (let y = 0; y < tileCount; y++) {
      const check = (x + y) % 2 === 0;
      ctx1.fillStyle = check ? 'rgba(56, 189, 248, 0.14)' : 'rgba(236, 72, 153, 0.12)';
      ctx1.fillRect(x * step + 4, y * step + 4, step - 8, step - 8);
      ctx1.strokeStyle = check ? 'rgba(56, 189, 248, 0.5)' : 'rgba(236, 72, 153, 0.45)';
      ctx1.lineWidth = 2;
      ctx1.strokeRect(x * step + 4, y * step + 4, step - 8, step - 8);
    }
  }
  const gridFloorCyan = registerColor(c1, 1, 1);

  // 2. Warm retro-market pixel floor
  const [c2, ctx2] = makeCanvas(512, 512);
  ctx2.fillStyle = '#181424';
  ctx2.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 8; x++) {
    for (let y = 0; y < 8; y++) {
      const isCenter = x >= 2 && x <= 5 && y >= 2 && y <= 5;
      ctx2.fillStyle = isCenter
        ? (x + y) % 2 === 0
          ? 'rgba(52, 211, 153, 0.55)'
          : 'rgba(16, 185, 129, 0.25)'
        : 'rgba(148, 163, 184, 0.1)';
      ctx2.fillRect(x * 64 + 3, y * 64 + 3, 58, 58);
    }
  }
  const gridFloorWarm = registerColor(c2, 1, 1);

  // 3. Arcade CRT screen (Asteroids / vector synth)
  const [c3, ctx3] = makeCanvas(256, 256);
  ctx3.fillStyle = '#030712';
  ctx3.fillRect(0, 0, 256, 256);
  ctx3.strokeStyle = '#22d3ee';
  ctx3.lineWidth = 3;
  ctx3.strokeRect(10, 10, 236, 236);
  ctx3.fillStyle = '#f43f5e';
  ctx3.beginPath();
  ctx3.arc(128, 120, 42, 0.3, Math.PI * 1.7);
  ctx3.lineTo(128, 120);
  ctx3.fill();
  ctx3.strokeStyle = '#38bdf8';
  ctx3.lineWidth = 2;
  for (let y = 20; y < 240; y += 12) {
    ctx3.fillStyle = 'rgba(56, 189, 248, 0.1)';
    ctx3.fillRect(14, y, 228, 2);
  }
  ctx3.fillStyle = '#facc15';
  ctx3.font = 'bold 20px monospace';
  ctx3.fillText('HI-SCORE 99420', 38, 214);
  const arcadeScreen = registerColor(c3, 1, 1);

  // 4. Arcade neon marquee banner
  const [c4, ctx4] = makeCanvas(512, 128);
  const grad4 = ctx4.createLinearGradient(0, 0, 512, 0);
  grad4.addColorStop(0, '#0ea5e9');
  grad4.addColorStop(0.5, '#ec4899');
  grad4.addColorStop(1, '#8b5cf6');
  ctx4.fillStyle = '#090d22';
  ctx4.fillRect(0, 0, 512, 128);
  ctx4.strokeStyle = grad4;
  ctx4.lineWidth = 8;
  ctx4.strokeRect(8, 8, 496, 112);
  ctx4.fillStyle = '#7dd3fc';
  ctx4.font = 'bold 48px sans-serif';
  ctx4.textAlign = 'center';
  ctx4.fillText('NEO-ARCADE', 256, 80);
  const arcadeMarquee = registerColor(c4, 1, 1);

  // 5. Striped market awning
  const [c5, ctx5] = makeCanvas(256, 256);
  for (let i = 0; i < 8; i++) {
    ctx5.fillStyle = i % 2 === 0 ? '#f97316' : '#fef3c7';
    ctx5.fillRect(i * 32, 0, 32, 256);
  }
  const awningStripe = registerColor(c5, 2, 1);

  // 6. Brushed metal linear bump texture
  const [c6, ctx6] = makeCanvas(256, 256);
  ctx6.fillStyle = '#808080';
  ctx6.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 2) {
    const shade = 110 + Math.floor(Math.sin(y * 0.7) * 24 + (y % 7) * 4);
    ctx6.fillStyle = `rgb(${shade},${shade},${shade})`;
    ctx6.fillRect(0, y, 256, 1);
  }
  const brushedMetalBump = registerData(c6, 2, 2);

  // 7. Radial soft contact shadow disc
  const [c7, ctx7] = makeCanvas(256, 256);
  const rad = ctx7.createRadialGradient(128, 128, 12, 128, 128, 124);
  rad.addColorStop(0, 'rgba(0, 0, 0, 0.75)');
  rad.addColorStop(0.55, 'rgba(0, 0, 0, 0.35)');
  rad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx7.fillStyle = rad;
  ctx7.fillRect(0, 0, 256, 256);
  const contactShadow = registerColor(c7, 1, 1);

  // 8. Holo concentric ring
  const [c8, ctx8] = makeCanvas(256, 256);
  ctx8.clearRect(0, 0, 256, 256);
  ctx8.strokeStyle = '#38bdf8';
  ctx8.lineWidth = 6;
  ctx8.beginPath();
  ctx8.arc(128, 128, 108, 0, Math.PI * 2);
  ctx8.stroke();
  ctx8.strokeStyle = '#ec4899';
  ctx8.lineWidth = 4;
  ctx8.setLineDash([18, 12]);
  ctx8.beginPath();
  ctx8.arc(128, 128, 82, 0, Math.PI * 2);
  ctx8.stroke();
  const holoRing = registerColor(c8, 1, 1);

  // 9. Fashion runway LED screen
  const [c9, ctx9] = makeCanvas(256, 256);
  const fGrad = ctx9.createLinearGradient(0, 0, 256, 256);
  fGrad.addColorStop(0, '#1e1b4b');
  fGrad.addColorStop(0.5, '#be185d');
  fGrad.addColorStop(1, '#0284c7');
  ctx9.fillStyle = fGrad;
  ctx9.fillRect(0, 0, 256, 256);
  ctx9.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx9.lineWidth = 3;
  ctx9.beginPath();
  ctx9.arc(128, 128, 70, 0, Math.PI * 2);
  ctx9.stroke();
  const fashionBackdrop = registerColor(c9, 1, 1);

  return {
    gridFloorCyan,
    gridFloorWarm,
    arcadeScreen,
    arcadeMarquee,
    awningStripe,
    brushedMetalBump,
    contactShadow,
    holoRing,
    fashionBackdrop,
    dispose: () => {
      textures.forEach((t) => t.dispose());
    },
  };
}
