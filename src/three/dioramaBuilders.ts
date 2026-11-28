import * as THREE from 'three';
import type { DioramaThemeId } from '../data/scenes';
import type { ProceduralTexturePack } from './proceduralMaterials';

export interface BuiltDiorama {
  root: THREE.Group;
  animatedParts: Array<{
    object: THREE.Object3D;
    kind: 'spin' | 'bob' | 'pulse' | 'orbit';
    speed: number;
    baseY: number;
    phase: number;
  }>;
  explodeLayers: Array<{
    object: THREE.Object3D;
    basePos: THREE.Vector3;
    explodeOffset: THREE.Vector3;
  }>;
  interactables: THREE.Object3D[];
  dispose: () => void;
}

/**
 * Helper to create a composite isometric cutaway room slab + two back walls
 * with bevel-style framing and varied PBR roughness/metalness.
 */
function createIsometricCutawayRoom(
  materialsToDispose: THREE.Material[],
  geometriesToDispose: THREE.BufferGeometry[],
  textures: ProceduralTexturePack,
  options: {
    floorColor: number;
    wallColor: number;
    trimColor: number;
    floorTexture?: THREE.CanvasTexture;
    wallHeight?: number;
    size?: number;
  },
): {
  roomGroup: THREE.Group;
  floorMesh: THREE.Mesh;
  wallBack: THREE.Mesh;
  wallLeft: THREE.Mesh;
} {
  const size = options.size ?? 7.2;
  const wallH = options.wallHeight ?? 3.8;
  const roomGroup = new THREE.Group();

  const baseGeo = new THREE.BoxGeometry(size, 0.36, size);
  const floorTopGeo = new THREE.PlaneGeometry(size - 0.3, size - 0.3);
  const trimGeo = new THREE.BoxGeometry(size + 0.14, 0.08, size + 0.14);
  const wallGeo = new THREE.BoxGeometry(size, wallH, 0.24);
  const wallLeftGeo = new THREE.BoxGeometry(0.24, wallH, size);
  const capStripGeo = new THREE.BoxGeometry(size + 0.08, 0.1, 0.3);
  const capLeftStripGeo = new THREE.BoxGeometry(0.3, 0.1, size + 0.08);
  geometriesToDispose.push(
    baseGeo,
    floorTopGeo,
    trimGeo,
    wallGeo,
    wallLeftGeo,
    capStripGeo,
    capLeftStripGeo,
  );

  const slabMat = new THREE.MeshStandardMaterial({
    color: 0x0b1124,
    roughness: 0.72,
    metalness: 0.28,
    bumpMap: textures.brushedMetalBump,
    bumpScale: 0.015,
  });
  const floorMat = new THREE.MeshStandardMaterial({
    color: options.floorTexture ? 0xffffff : options.floorColor,
    map: options.floorTexture ?? null,
    roughness: 0.35,
    metalness: 0.2,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const wallMat = new THREE.MeshStandardMaterial({
    color: options.wallColor,
    roughness: 0.65,
    metalness: 0.22,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: options.trimColor,
    emissive: options.trimColor,
    emissiveIntensity: 0.85,
    roughness: 0.25,
    metalness: 0.7,
  });
  materialsToDispose.push(slabMat, floorMat, wallMat, trimMat);

  const slab = new THREE.Mesh(baseGeo, slabMat);
  slab.position.y = -0.18;
  slab.receiveShadow = true;
  roomGroup.add(slab);

  const trim = new THREE.Mesh(trimGeo, trimMat);
  trim.position.y = -0.02;
  roomGroup.add(trim);

  const floorMesh = new THREE.Mesh(floorTopGeo, floorMat);
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.position.y = 0.025; // >= 0.02 offset above slab
  floorMesh.receiveShadow = true;
  roomGroup.add(floorMesh);

  const wallBack = new THREE.Mesh(wallGeo, wallMat);
  wallBack.position.set(0, wallH / 2, -size / 2 + 0.12);
  wallBack.receiveShadow = true;
  wallBack.castShadow = true;
  roomGroup.add(wallBack);

  const wallLeft = new THREE.Mesh(wallLeftGeo, wallMat);
  wallLeft.position.set(-size / 2 + 0.12, wallH / 2, 0);
  wallLeft.receiveShadow = true;
  wallLeft.castShadow = true;
  roomGroup.add(wallLeft);

  const capBack = new THREE.Mesh(capStripGeo, trimMat);
  capBack.position.set(0, wallH + 0.05, -size / 2 + 0.12);
  roomGroup.add(capBack);

  const capLeft = new THREE.Mesh(capLeftStripGeo, trimMat);
  capLeft.position.set(-size / 2 + 0.12, wallH + 0.05, 0);
  roomGroup.add(capLeft);

  return { roomGroup, floorMesh, wallBack, wallLeft };
}

/**
 * Composite 6-part arcade cabinet built from extruded/beveled silhouette + CRT + control deck + marquee.
 */
function buildArcadeCabinet(
  geometries: THREE.BufferGeometry[],
  materials: THREE.Material[],
  textures: ProceduralTexturePack,
  accentColor: number,
): THREE.Group {
  const cab = new THREE.Group();

  const sideShape = new THREE.Shape();
  sideShape.moveTo(-0.34, 0);
  sideShape.lineTo(0.34, 0);
  sideShape.lineTo(0.34, 0.92);
  sideShape.lineTo(0.18, 1.02);
  sideShape.lineTo(0.16, 1.48);
  sideShape.lineTo(0.32, 1.66);
  sideShape.lineTo(0.32, 1.82);
  sideShape.lineTo(-0.34, 1.82);
  sideShape.closePath();

  const bodyGeo = new THREE.ExtrudeGeometry(sideShape, {
    depth: 0.68,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
  bodyGeo.center();
  const screenGeo = new THREE.PlaneGeometry(0.56, 0.44);
  const marqueeGeo = new THREE.BoxGeometry(0.62, 0.18, 0.08);
  const stickGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.1, 10);
  const knobGeo = new THREE.SphereGeometry(0.032, 12, 10);
  geometries.push(bodyGeo, screenGeo, marqueeGeo, stickGeo, knobGeo);

  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x161c38,
    roughness: 0.62,
    metalness: 0.35,
  });
  const screenMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.arcadeScreen,
    emissive: accentColor,
    emissiveMap: textures.arcadeScreen,
    emissiveIntensity: 0.9,
    roughness: 0.15,
    metalness: 0.1,
  });
  const marqueeMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    emissive: accentColor,
    emissiveIntensity: 1.1,
    roughness: 0.2,
    metalness: 0.4,
  });
  const knobMat = new THREE.MeshStandardMaterial({
    color: 0xf43f5e,
    roughness: 0.25,
    metalness: 0.6,
  });
  materials.push(bodyMat, screenMat, marqueeMat, knobMat);

  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.rotation.y = Math.PI / 2;
  body.position.y = 0.92;
  body.castShadow = true;
  cab.add(body);

  const screen = new THREE.Mesh(screenGeo, screenMat);
  screen.position.set(0, 1.24, 0.365);
  screen.rotation.x = -0.18;
  cab.add(screen);

  const marquee = new THREE.Mesh(marqueeGeo, marqueeMat);
  marquee.position.set(0, 1.72, 0.36);
  cab.add(marquee);

  const deckGeo = new THREE.BoxGeometry(0.68, 0.08, 0.24);
  geometries.push(deckGeo);
  const deck = new THREE.Mesh(deckGeo, bodyMat);
  deck.position.set(0, 0.93, 0.42);
  cab.add(deck);

  const stick = new THREE.Mesh(stickGeo, bodyMat);
  stick.position.set(-0.15, 1.0, 0.44);
  cab.add(stick);

  const knob = new THREE.Mesh(knobGeo, knobMat);
  knob.position.set(-0.15, 1.06, 0.44);
  cab.add(knob);

  const btn = new THREE.Mesh(knobGeo, marqueeMat);
  btn.scale.set(0.75, 0.45, 0.75);
  btn.position.set(0.14, 0.99, 0.44);
  cab.add(btn);

  return cab;
}

/**
 * Composite 7-part holographic performer / DJ figure standing on a glowing emitter pad.
 */
function buildHoloFigure(
  geometries: THREE.BufferGeometry[],
  materials: THREE.Material[],
  textures: ProceduralTexturePack,
  colorHex: number,
  withInstrument: 'dj' | 'sax' | 'fashion',
): THREE.Group {
  const group = new THREE.Group();

  const padGeo = new THREE.CylinderGeometry(0.65, 0.74, 0.16, 24);
  const ringGeo = new THREE.PlaneGeometry(1.5, 1.5);
  const torsoPoints = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(0.24, 0.05),
    new THREE.Vector2(0.18, 0.48),
    new THREE.Vector2(0.27, 0.85),
    new THREE.Vector2(0.08, 0.96),
    new THREE.Vector2(0.01, 0.98),
  ];
  const torsoGeo = new THREE.LatheGeometry(torsoPoints, 18);
  const headGeo = new THREE.SphereGeometry(0.16, 16, 14);
  const armCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.22, 0.82, 0),
    new THREE.Vector3(0.38, 0.65, 0.14),
    new THREE.Vector3(0.25, 0.56, 0.28),
  ]);
  const armGeo = new THREE.TubeGeometry(armCurve, 12, 0.045, 8, false);
  const visorGeo = new THREE.TorusGeometry(0.14, 0.025, 8, 20, Math.PI * 1.1);

  geometries.push(padGeo, ringGeo, torsoGeo, headGeo, armGeo, visorGeo);

  const padMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.3,
    metalness: 0.85,
  });
  const holoMat = new THREE.MeshPhysicalMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: 0.85,
    transparent: true,
    opacity: 0.72,
    roughness: 0.15,
    metalness: 0.1,
    clearcoat: 1,
    depthWrite: false,
  });
  const ringMat = new THREE.MeshBasicMaterial({
    map: textures.holoRing,
    color: colorHex,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  materials.push(padMat, holoMat, ringMat);

  const pad = new THREE.Mesh(padGeo, padMat);
  pad.position.y = 0.08;
  pad.castShadow = true;
  group.add(pad);

  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.175;
  group.add(ring);

  const bodyContainer = new THREE.Group();
  bodyContainer.position.y = 0.22;

  const torso = new THREE.Mesh(torsoGeo, holoMat);
  bodyContainer.add(torso);

  const head = new THREE.Mesh(headGeo, holoMat);
  head.position.y = 1.14;
  bodyContainer.add(head);

  const visor = new THREE.Mesh(visorGeo, ringMat);
  visor.position.set(0, 1.15, 0.04);
  visor.rotation.x = Math.PI / 2;
  bodyContainer.add(visor);

  const armR = new THREE.Mesh(armGeo, holoMat);
  bodyContainer.add(armR);

  const armL = new THREE.Mesh(armGeo, holoMat);
  armL.scale.x = -1;
  bodyContainer.add(armL);

  if (withInstrument === 'sax') {
    const saxCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.92, 0.18),
      new THREE.Vector3(0.08, 0.72, 0.34),
      new THREE.Vector3(0.14, 0.56, 0.38),
      new THREE.Vector3(0.24, 0.66, 0.44),
    ]);
    const saxGeo = new THREE.TubeGeometry(saxCurve, 16, 0.035, 8, false);
    const saxMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.55,
      roughness: 0.2,
      metalness: 0.95,
    });
    geometries.push(saxGeo);
    materials.push(saxMat);
    bodyContainer.add(new THREE.Mesh(saxGeo, saxMat));
  } else if (withInstrument === 'dj') {
    const deckGeo = new THREE.BoxGeometry(0.9, 0.08, 0.44);
    geometries.push(deckGeo);
    const deck = new THREE.Mesh(deckGeo, padMat);
    deck.position.set(0, 0.58, 0.38);
    bodyContainer.add(deck);
  } else if (withInstrument === 'fashion') {
    const haloGeo = new THREE.TorusGeometry(0.45, 0.02, 8, 32);
    geometries.push(haloGeo);
    const halo = new THREE.Mesh(haloGeo, ringMat);
    halo.position.set(0, 0.85, 0);
    halo.rotation.x = Math.PI / 2.6;
    bodyContainer.add(halo);
  }

  group.add(bodyContainer);
  return group;
}

/**
 * Adds a grounded soft radial contact shadow disc beneath a 3D prop.
 */
function addContactShadow(
  parent: THREE.Object3D,
  geometries: THREE.BufferGeometry[],
  materials: THREE.Material[],
  textures: ProceduralTexturePack,
  radius: number,
  x: number,
  z: number,
  y = 0.035,
) {
  const geo = new THREE.CircleGeometry(radius, 24);
  const mat = new THREE.MeshBasicMaterial({
    map: textures.contactShadow,
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
  });
  geometries.push(geo);
  materials.push(mat);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, y, z);
  parent.add(mesh);
}

/**
 * Main factory building rich procedural Three.js isometric dioramas matching each scene.
 */
export function buildDioramaForTheme(
  theme: DioramaThemeId,
  textures: ProceduralTexturePack,
): BuiltDiorama {
  const root = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const animatedParts: BuiltDiorama['animatedParts'] = [];
  const explodeLayers: BuiltDiorama['explodeLayers'] = [];
  const interactables: THREE.Object3D[] = [];

  const registerExplode = (obj: THREE.Object3D, dx: number, dy: number, dz: number) => {
    explodeLayers.push({
      object: obj,
      basePos: obj.position.clone(),
      explodeOffset: new THREE.Vector3(dx, dy, dz),
    });
  };

  if (theme === 'neo-arcade') {
    const { roomGroup } = createIsometricCutawayRoom(materials, geometries, textures, {
      floorColor: 0x0f172a,
      wallColor: 0x101736,
      trimColor: 0x38bdf8,
      floorTexture: textures.gridFloorCyan,
    });
    root.add(roomGroup);

    // Back wall marquee sign
    const signGeo = new THREE.BoxGeometry(2.6, 0.72, 0.14);
    const signMat = new THREE.MeshStandardMaterial({
      map: textures.arcadeMarquee,
      emissive: 0xffffff,
      emissiveMap: textures.arcadeMarquee,
      emissiveIntensity: 0.75,
      roughness: 0.25,
      metalness: 0.5,
    });
    geometries.push(signGeo);
    materials.push(signMat);
    const sign = new THREE.Mesh(signGeo, signMat);
    sign.position.set(-0.9, 2.7, -3.26);
    roomGroup.add(sign);

    // Arcade Cabinet Row (interactable group)
    const arcadeRow = new THREE.Group();
    arcadeRow.userData.propId = 'arcade-bank';
    [-2.4, -1.35, -0.3].forEach((x, idx) => {
      const cab = buildArcadeCabinet(
        geometries,
        materials,
        textures,
        idx % 2 === 0 ? 0x38bdf8 : 0xec4899,
      );
      cab.position.set(x, 0.03, -2.55);
      addContactShadow(arcadeRow, geometries, materials, textures, 0.62, x, -2.55);
      arcadeRow.add(cab);
    });
    root.add(arcadeRow);
    interactables.push(arcadeRow);
    registerExplode(arcadeRow, 0, 0.8, -0.8);

    // Central Holographic DJ / Dancer Stage (interactable)
    const stageGroup = new THREE.Group();
    stageGroup.userData.propId = 'holo-stage';
    const dj = buildHoloFigure(geometries, materials, textures, 0x38bdf8, 'dj');
    dj.position.set(0.3, 0.03, 0.1);
    stageGroup.add(dj);

    const dancerL = buildHoloFigure(geometries, materials, textures, 0xec4899, 'fashion');
    dancerL.scale.setScalar(0.78);
    dancerL.position.set(1.75, 0.03, -1.2);
    stageGroup.add(dancerL);

    const dancerR = buildHoloFigure(geometries, materials, textures, 0xf59e0b, 'fashion');
    dancerR.scale.setScalar(0.78);
    dancerR.position.set(1.9, 0.03, 1.35);
    stageGroup.add(dancerR);

    addContactShadow(stageGroup, geometries, materials, textures, 0.9, 0.3, 0.1);
    root.add(stageGroup);
    interactables.push(stageGroup);
    registerExplode(stageGroup, 0, 1.25, 0);

    animatedParts.push(
      { object: dj, kind: 'spin', speed: 0.45, baseY: 0.03, phase: 0 },
      { object: dancerL, kind: 'bob', speed: 2.2, baseY: 0.03, phase: 0.5 },
      { object: dancerR, kind: 'bob', speed: 2.2, baseY: 0.03, phase: 2.1 },
    );

    // Cyber-Bar Kiosk on left wall (interactable)
    const barGroup = new THREE.Group();
    barGroup.userData.propId = 'cyber-bar';
    const counterGeo = new THREE.BoxGeometry(0.9, 0.95, 2.5);
    const stoolTopGeo = new THREE.CylinderGeometry(0.24, 0.2, 0.1, 16);
    const stoolLegGeo = new THREE.CylinderGeometry(0.05, 0.08, 0.56, 12);
    geometries.push(counterGeo, stoolTopGeo, stoolLegGeo);

    const counterMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.35,
      metalness: 0.7,
    });
    const stoolMat = new THREE.MeshStandardMaterial({
      color: 0xec4899,
      roughness: 0.4,
      metalness: 0.3,
    });
    materials.push(counterMat, stoolMat);

    const counter = new THREE.Mesh(counterGeo, counterMat);
    counter.position.set(-2.35, 0.5, 0.95);
    counter.castShadow = true;
    barGroup.add(counter);

    // Glowing neon cyber-bar bottles & console
    const bottleGeo = new THREE.CylinderGeometry(0.05, 0.06, 0.24, 10);
    geometries.push(bottleGeo);
    const bottleMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.9,
      roughness: 0.15,
    });
    materials.push(bottleMat);
    [0.45, 0.8, 1.15, 1.45].forEach((bz, idx) => {
      const b = new THREE.Mesh(bottleGeo, idx % 2 === 0 ? bottleMat : stoolMat);
      b.position.set(-2.35, 1.1, bz);
      barGroup.add(b);
    });

    // Neon wall ring emblem
    const wallRingGeo = new THREE.TorusGeometry(0.48, 0.035, 10, 28);
    geometries.push(wallRingGeo);
    const wallRing = new THREE.Mesh(wallRingGeo, bottleMat);
    wallRing.position.set(1.6, 2.55, -3.26);
    roomGroup.add(wallRing);

    [-0.1, 0.9, 1.9].forEach((z) => {
      const top = new THREE.Mesh(stoolTopGeo, stoolMat);
      top.position.set(-1.35, 0.62, z);
      const leg = new THREE.Mesh(stoolLegGeo, counterMat);
      leg.position.set(-1.35, 0.3, z);
      barGroup.add(top, leg);
    });

    root.add(barGroup);
    interactables.push(barGroup);
    registerExplode(barGroup, -0.9, 0.7, 0.4);
  } else if (theme === 'jazz-lounge') {
    const { roomGroup } = createIsometricCutawayRoom(materials, geometries, textures, {
      floorColor: 0x181326,
      wallColor: 0x1b1529,
      trimColor: 0xf59e0b,
    });
    root.add(roomGroup);

    // Warm stage platform + Trio
    const trioGroup = new THREE.Group();
    trioGroup.userData.propId = 'jazz-trio';
    const stageGeo = new THREE.CylinderGeometry(2.0, 2.2, 0.24, 32);
    const stageMat = new THREE.MeshStandardMaterial({
      color: 0x292038,
      roughness: 0.3,
      metalness: 0.65,
    });
    geometries.push(stageGeo);
    materials.push(stageMat);
    const stage = new THREE.Mesh(stageGeo, stageMat);
    stage.position.set(0.5, 0.14, -0.4);
    stage.receiveShadow = true;
    trioGroup.add(stage);

    const saxPlayer = buildHoloFigure(geometries, materials, textures, 0x38bdf8, 'sax');
    saxPlayer.position.set(0.5, 0.26, -0.4);
    const bassPlayer = buildHoloFigure(geometries, materials, textures, 0xf59e0b, 'fashion');
    bassPlayer.scale.setScalar(0.84);
    bassPlayer.position.set(-0.6, 0.26, -1.0);
    const synthPlayer = buildHoloFigure(geometries, materials, textures, 0xec4899, 'dj');
    synthPlayer.scale.setScalar(0.84);
    synthPlayer.position.set(1.5, 0.26, -0.8);
    trioGroup.add(saxPlayer, bassPlayer, synthPlayer);
    root.add(trioGroup);
    interactables.push(trioGroup);
    registerExplode(trioGroup, 0, 1.1, 0);

    animatedParts.push(
      { object: saxPlayer, kind: 'bob', speed: 1.8, baseY: 0.26, phase: 0 },
      { object: bassPlayer, kind: 'spin', speed: 0.3, baseY: 0.26, phase: 1 },
    );

    // Speakeasy Bar + Round Tables (interactable)
    const barGroup = new THREE.Group();
    barGroup.userData.propId = 'lounge-bar';
    const barGeo = new THREE.BoxGeometry(2.6, 0.95, 0.78);
    const brassGeo = new THREE.TorusGeometry(0.55, 0.04, 10, 24);
    const tableTopGeo = new THREE.CylinderGeometry(0.45, 0.45, 0.06, 20);
    const tableLegGeo = new THREE.CylinderGeometry(0.05, 0.14, 0.62, 12);
    geometries.push(barGeo, brassGeo, tableTopGeo, tableLegGeo);

    const woodMat = new THREE.MeshStandardMaterial({
      color: 0x3f2419,
      roughness: 0.55,
      metalness: 0.15,
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xd97706,
      emissiveIntensity: 0.4,
      roughness: 0.2,
      metalness: 0.9,
    });
    materials.push(woodMat, brassMat);

    const bar = new THREE.Mesh(barGeo, woodMat);
    bar.position.set(-1.6, 0.49, 1.6);
    barGroup.add(bar);

    const wallArt = new THREE.Mesh(brassGeo, brassMat);
    wallArt.position.set(-0.2, 2.3, -3.28);
    barGroup.add(wallArt);

    [
      [1.9, 1.8],
      [-0.4, 2.2],
    ].forEach(([tx, tz]) => {
      const top = new THREE.Mesh(tableTopGeo, brassMat);
      top.position.set(tx, 0.65, tz);
      const leg = new THREE.Mesh(tableLegGeo, woodMat);
      leg.position.set(tx, 0.33, tz);
      addContactShadow(barGroup, geometries, materials, textures, 0.52, tx, tz);
      barGroup.add(top, leg);
    });
    root.add(barGroup);
    interactables.push(barGroup);
    registerExplode(barGroup, -0.7, 0.6, 0.8);
  } else if (theme === 'aetherial-jardin') {
    // Floating sculpted sky island (no rectangular box walls!)
    const islandGroup = new THREE.Group();
    const rockPoints = [
      new THREE.Vector2(0.01, -2.5),
      new THREE.Vector2(1.2, -1.6),
      new THREE.Vector2(2.6, -0.75),
      new THREE.Vector2(3.45, -0.15),
      new THREE.Vector2(3.5, 0.05),
      new THREE.Vector2(0.01, 0.05),
    ];
    const rockGeo = new THREE.LatheGeometry(rockPoints, 9);
    const mossGeo = new THREE.CylinderGeometry(3.35, 3.45, 0.2, 9);
    const pondGeo = new THREE.CircleGeometry(1.35, 24);
    geometries.push(rockGeo, mossGeo, pondGeo);

    const rockMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.88,
      metalness: 0.1,
      flatShading: true,
    });
    const mossMat = new THREE.MeshStandardMaterial({
      color: 0x134e4a,
      roughness: 0.78,
      metalness: 0.05,
    });
    const waterMat = new THREE.MeshPhysicalMaterial({
      color: 0x2dd4bf,
      emissive: 0x0d9488,
      emissiveIntensity: 0.65,
      roughness: 0.1,
      metalness: 0.1,
      clearcoat: 1,
    });
    materials.push(rockMat, mossMat, waterMat);

    const rockBase = new THREE.Mesh(rockGeo, rockMat);
    rockBase.castShadow = true;
    islandGroup.add(rockBase);

    const mossTop = new THREE.Mesh(mossGeo, mossMat);
    mossTop.position.y = 0.08;
    mossTop.receiveShadow = true;
    islandGroup.add(mossTop);

    const pond = new THREE.Mesh(pondGeo, waterMat);
    pond.rotation.x = -Math.PI / 2;
    pond.position.set(0.6, 0.2, 0.5);
    islandGroup.add(pond);
    root.add(islandGroup);

    // Bioluminescent Mushroom Grove (interactable)
    const floraGroup = new THREE.Group();
    floraGroup.userData.propId = 'flora-cluster';
    const stemGeo = new THREE.CylinderGeometry(0.08, 0.13, 0.9, 10);
    const capGeo = new THREE.SphereGeometry(0.45, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55);
    geometries.push(stemGeo, capGeo);

    const stemMat = new THREE.MeshStandardMaterial({
      color: 0x99f6e4,
      roughness: 0.5,
      metalness: 0.05,
    });
    const capMatCyan = new THREE.MeshStandardMaterial({
      color: 0x2dd4bf,
      emissive: 0x14b8a6,
      emissiveIntensity: 0.9,
      roughness: 0.25,
    });
    const capMatViolet = new THREE.MeshStandardMaterial({
      color: 0xc084fc,
      emissive: 0xa855f7,
      emissiveIntensity: 0.9,
      roughness: 0.25,
    });
    materials.push(stemMat, capMatCyan, capMatViolet);

    const mushrooms: Array<[number, number, number, boolean]> = [
      [-1.4, -0.9, 1.35, true],
      [-0.8, -1.6, 1.0, false],
      [-1.9, 0.2, 0.95, false],
      [0.3, -1.5, 1.15, true],
      [1.6, -0.8, 0.85, true],
    ];
    mushrooms.forEach(([mx, mz, scale, isCyan]) => {
      const m = new THREE.Group();
      const s = new THREE.Mesh(stemGeo, stemMat);
      s.position.y = 0.45;
      const c = new THREE.Mesh(capGeo, isCyan ? capMatCyan : capMatViolet);
      c.position.y = 0.85;
      m.add(s, c);
      m.position.set(mx, 0.16, mz);
      m.scale.setScalar(scale);
      addContactShadow(floraGroup, geometries, materials, textures, 0.4 * scale, mx, mz, 0.19);
      floraGroup.add(m);
    });
    root.add(floraGroup);
    interactables.push(floraGroup);
    registerExplode(floraGroup, -0.4, 1.1, -0.4);

    // Waterfall cascade (interactable)
    const fallGroup = new THREE.Group();
    fallGroup.userData.propId = 'ether-falls';
    const fallCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.2, 0.2, 1.1),
      new THREE.Vector3(2.2, 0.12, 2.0),
      new THREE.Vector3(2.6, -0.8, 2.35),
      new THREE.Vector3(2.75, -2.1, 2.45),
    ]);
    const fallGeo = new THREE.TubeGeometry(fallCurve, 20, 0.26, 10, false);
    geometries.push(fallGeo);
    const fallMesh = new THREE.Mesh(fallGeo, waterMat);
    fallGroup.add(fallMesh);
    root.add(fallGroup);
    interactables.push(fallGroup);
    registerExplode(fallGroup, 0.8, -0.4, 0.8);

    // Instanced floating firefly spores (>20 repeated items)
    const sporeGeo = new THREE.OctahedronGeometry(0.06, 0);
    const sporeMat = new THREE.MeshBasicMaterial({ color: 0x5eead4 });
    geometries.push(sporeGeo);
    materials.push(sporeMat);
    const sporeCount = 36;
    const spores = new THREE.InstancedMesh(sporeGeo, sporeMat, sporeCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < sporeCount; i++) {
      const angle = (i / sporeCount) * Math.PI * 2;
      const rad = 0.8 + ((i * 37) % 24) * 0.12;
      dummy.position.set(Math.cos(angle) * rad, 0.6 + (i % 5) * 0.42, Math.sin(angle) * rad);
      dummy.scale.setScalar(0.7 + (i % 4) * 0.22);
      dummy.updateMatrix();
      spores.setMatrixAt(i, dummy.matrix);
    }
    spores.instanceMatrix.needsUpdate = true;
    spores.computeBoundingSphere();
    root.add(spores);
    animatedParts.push({ object: spores, kind: 'spin', speed: 0.22, baseY: 0, phase: 0 });
  } else if (theme === 'quantum-maze') {
    const basePlateGeo = new THREE.BoxGeometry(7.2, 0.24, 7.2);
    const basePlateMat = new THREE.MeshStandardMaterial({
      color: 0x090f24,
      roughness: 0.75,
      metalness: 0.3,
    });
    geometries.push(basePlateGeo);
    materials.push(basePlateMat);
    const base = new THREE.Mesh(basePlateGeo, basePlateMat);
    base.position.y = -0.12;
    root.add(base);

    // Instanced phase-locked tile matrix (>20 tiles)
    const tileGroup = new THREE.Group();
    tileGroup.userData.propId = 'phase-tiles';
    const tileGeo = new THREE.BoxGeometry(0.92, 0.14, 0.92);
    const tileMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.25,
      metalness: 0.7,
    });
    geometries.push(tileGeo);
    materials.push(tileMat);

    const tileCoords: Array<[number, number, number, boolean]> = [];
    for (let gx = -2; gx <= 2; gx++) {
      for (let gz = -2; gz <= 2; gz++) {
        if (Math.abs(gx) + Math.abs(gz) === 4) continue;
        const level = (Math.abs(gx) + Math.abs(gz)) % 3;
        const isCyan = (gx + gz) % 2 === 0;
        tileCoords.push([gx * 1.15, 0.35 + level * 0.72, gz * 1.15, isCyan]);
      }
    }
    const tilesMesh = new THREE.InstancedMesh(tileGeo, tileMat, tileCoords.length);
    const dummy = new THREE.Object3D();
    const colorCyan = new THREE.Color(0x22d3ee);
    const colorRose = new THREE.Color(0xf43f5e);
    tileCoords.forEach(([x, y, z, isCyan], i) => {
      dummy.position.set(x, y, z);
      dummy.updateMatrix();
      tilesMesh.setMatrixAt(i, dummy.matrix);
      tilesMesh.setColorAt(i, isCyan ? colorCyan : colorRose);
    });
    tilesMesh.instanceMatrix.needsUpdate = true;
    if (tilesMesh.instanceColor) tilesMesh.instanceColor.needsUpdate = true;
    tilesMesh.computeBoundingSphere();
    tileGroup.add(tilesMesh);
    root.add(tileGroup);
    interactables.push(tileGroup);
    registerExplode(tileGroup, 0, 0.9, 0);

    // Central Quantum Core Orb (interactable)
    const coreGroup = new THREE.Group();
    coreGroup.userData.propId = 'quantum-core';
    const coreGeo = new THREE.IcosahedronGeometry(0.62, 0);
    const ringGeo = new THREE.TorusGeometry(0.95, 0.045, 10, 32);
    geometries.push(coreGeo, ringGeo);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 1.0,
      roughness: 0.15,
      metalness: 0.85,
    });
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0xf43f5e,
      emissive: 0xe11d48,
      emissiveIntensity: 0.85,
      roughness: 0.2,
      metalness: 0.7,
    });
    materials.push(coreMat, ringMat);

    const core = new THREE.Mesh(coreGeo, coreMat);
    core.position.set(0, 2.35, 0);
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.set(0, 2.35, 0);
    ring.rotation.x = Math.PI / 3;
    coreGroup.add(core, ring);
    root.add(coreGroup);
    interactables.push(coreGroup);
    registerExplode(coreGroup, 0, 1.6, 0);

    animatedParts.push(
      { object: core, kind: 'spin', speed: 0.9, baseY: 2.35, phase: 0 },
      { object: ring, kind: 'spin', speed: -0.6, baseY: 2.35, phase: 0 },
    );
  } else if (theme === 'fashion-showcase') {
    const { roomGroup } = createIsometricCutawayRoom(materials, geometries, textures, {
      floorColor: 0x0b1026,
      wallColor: 0x131738,
      trimColor: 0xe879f9,
    });
    root.add(roomGroup);

    // X-Shaped Illuminated Catwalk Runway (interactable)
    const runwayGroup = new THREE.Group();
    runwayGroup.userData.propId = 'x-runway';
    const armGeo = new THREE.BoxGeometry(5.6, 0.16, 1.05);
    geometries.push(armGeo);
    const runwayMat = new THREE.MeshPhysicalMaterial({
      color: 0xf5d0fe,
      emissive: 0xc026d3,
      emissiveIntensity: 0.45,
      roughness: 0.12,
      metalness: 0.25,
      clearcoat: 1.0,
    });
    materials.push(runwayMat);

    const armA = new THREE.Mesh(armGeo, runwayMat);
    armA.position.y = 0.1;
    armA.rotation.y = Math.PI / 4;
    const armB = new THREE.Mesh(armGeo, runwayMat);
    armB.position.y = 0.12; // 0.02 offset
    armB.rotation.y = -Math.PI / 4;
    runwayGroup.add(armA, armB);
    root.add(runwayGroup);
    interactables.push(runwayGroup);
    registerExplode(runwayGroup, 0, 0.65, 0);

    // Holographic Fashion Models
    const modelsGroup = new THREE.Group();
    modelsGroup.userData.propId = 'holo-models';
    const positions: Array<[number, number, number]> = [
      [0, 0, 0x38bdf8],
      [-1.55, -1.55, 0xe879f9],
      [1.55, 1.55, 0xe879f9],
      [-1.55, 1.55, 0x22d3ee],
      [1.55, -1.55, 0x22d3ee],
    ];
    positions.forEach(([px, pz, col], idx) => {
      const m = buildHoloFigure(geometries, materials, textures, col, 'fashion');
      m.position.set(px, 0.2, pz);
      m.scale.setScalar(idx === 0 ? 1.0 : 0.78);
      modelsGroup.add(m);
      if (idx === 0) {
        animatedParts.push({ object: m, kind: 'spin', speed: 0.5, baseY: 0.2, phase: 0 });
      }
    });
    root.add(modelsGroup);
    interactables.push(modelsGroup);
    registerExplode(modelsGroup, 0, 1.35, 0);

    // Wall Fashion LED Screen
    const screenGeo = new THREE.PlaneGeometry(2.8, 2.2);
    const screenMat = new THREE.MeshStandardMaterial({
      map: textures.fashionBackdrop,
      emissive: 0xffffff,
      emissiveMap: textures.fashionBackdrop,
      emissiveIntensity: 0.65,
      roughness: 0.2,
    });
    geometries.push(screenGeo);
    materials.push(screenMat);
    const screen = new THREE.Mesh(screenGeo, screenMat);
    screen.position.set(0.3, 1.9, -3.28);
    roomGroup.add(screen);
  } else if (theme === 'cyber-bazaar') {
    const { roomGroup } = createIsometricCutawayRoom(materials, geometries, textures, {
      floorColor: 0x10142c,
      wallColor: 0x161b3d,
      trimColor: 0xf472b6,
      floorTexture: textures.gridFloorCyan,
    });
    root.add(roomGroup);

    const counterGroup = new THREE.Group();
    counterGroup.userData.propId = 'holo-counter';
    const baseGeo = new THREE.CylinderGeometry(1.15, 1.3, 0.75, 6);
    const holoGemGeo = new THREE.OctahedronGeometry(0.45, 0);
    geometries.push(baseGeo, holoGemGeo);
    const baseMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.35,
      metalness: 0.75,
    });
    const gemMat = new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x06b6d4,
      emissiveIntensity: 0.9,
      roughness: 0.15,
      metalness: 0.5,
    });
    materials.push(baseMat, gemMat);

    const counter = new THREE.Mesh(baseGeo, baseMat);
    counter.position.set(0, 0.4, 0);
    const gem = new THREE.Mesh(holoGemGeo, gemMat);
    gem.position.set(0, 1.45, 0);
    counterGroup.add(counter, gem);
    addContactShadow(counterGroup, geometries, materials, textures, 1.3, 0, 0);
    root.add(counterGroup);
    interactables.push(counterGroup);
    registerExplode(counterGroup, 0, 1.1, 0);
    animatedParts.push({ object: gem, kind: 'spin', speed: 0.85, baseY: 1.45, phase: 0 });

    // Flanking vendor kiosks
    [-2.0, 2.0].forEach((x, idx) => {
      const cab = buildArcadeCabinet(
        geometries,
        materials,
        textures,
        idx === 0 ? 0xf472b6 : 0x22d3ee,
      );
      cab.position.set(x, 0.03, -2.3);
      root.add(cab);
    });
  } else {
    // retro-market (warm wooden stalls + striped awning + glowing green pixel floor)
    const { roomGroup } = createIsometricCutawayRoom(materials, geometries, textures, {
      floorColor: 0x1c1917,
      wallColor: 0x292023,
      trimColor: 0x34d399,
      floorTexture: textures.gridFloorWarm,
    });
    root.add(roomGroup);

    const stallGroup = new THREE.Group();
    stallGroup.userData.propId = 'market-stall';
    const counterGeo = new THREE.BoxGeometry(2.4, 0.85, 0.95);
    const pillarGeo = new THREE.CylinderGeometry(0.06, 0.06, 1.75, 10);
    const awningGeo = new THREE.BoxGeometry(2.6, 0.14, 1.3);
    geometries.push(counterGeo, pillarGeo, awningGeo);

    const woodMat = new THREE.MeshStandardMaterial({
      color: 0x78350f,
      roughness: 0.7,
      metalness: 0.1,
    });
    const awningMat = new THREE.MeshStandardMaterial({
      map: textures.awningStripe,
      roughness: 0.6,
      metalness: 0.05,
    });
    materials.push(woodMat, awningMat);

    const counter = new THREE.Mesh(counterGeo, woodMat);
    counter.position.set(-1.5, 0.45, -2.1);
    stallGroup.add(counter);

    [-2.6, -0.4].forEach((px) => {
      const pillar = new THREE.Mesh(pillarGeo, woodMat);
      pillar.position.set(px, 1.3, -1.7);
      stallGroup.add(pillar);
    });

    const awning = new THREE.Mesh(awningGeo, awningMat);
    awning.position.set(-1.5, 2.2, -1.95);
    awning.rotation.x = 0.25;
    stallGroup.add(awning);

    addContactShadow(stallGroup, geometries, materials, textures, 1.3, -1.5, -2.1);
    root.add(stallGroup);
    interactables.push(stallGroup);
    registerExplode(stallGroup, -0.6, 1.0, -0.6);

    // Creator Workstation Terminal + Glowing Pixel Dance Pad
    const padGroup = new THREE.Group();
    padGroup.userData.propId = 'pixel-mat';
    const holoOrbGeo = new THREE.TorusKnotGeometry(0.35, 0.1, 48, 10);
    geometries.push(holoOrbGeo);
    const orbMat = new THREE.MeshStandardMaterial({
      color: 0x34d399,
      emissive: 0x10b981,
      emissiveIntensity: 0.75,
      roughness: 0.2,
      metalness: 0.8,
    });
    materials.push(orbMat);
    const orb = new THREE.Mesh(holoOrbGeo, orbMat);
    orb.position.set(1.2, 1.15, 0.8);
    padGroup.add(orb);
    root.add(padGroup);
    interactables.push(padGroup);
    registerExplode(padGroup, 0.7, 1.1, 0.7);
    animatedParts.push({ object: orb, kind: 'spin', speed: 0.7, baseY: 1.15, phase: 0 });
  }

  return {
    root,
    animatedParts,
    explodeLayers,
    interactables,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}
