export type SceneCategory = 'Games' | 'Events' | 'Art' | 'Wearables';
export type SceneStatus = 'Live' | 'Under Dev';
export type SceneDistinction = 'R&D Prototype' | 'Finalized Scene';
export type DioramaThemeId =
  | 'neo-arcade'
  | 'jazz-lounge'
  | 'aetherial-jardin'
  | 'quantum-maze'
  | 'fashion-showcase'
  | 'cyber-bazaar'
  | 'retro-market';

export interface SceneCameraPreset {
  id: string;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
  caption: string;
}

export interface ScenePropInfo {
  id: string;
  label: string;
  mechanic: string;
  detail: string;
}

export interface MetaverseScene {
  id: string;
  title: string;
  shortDesc: string;
  fullDesc: string;
  coords: { x: number; y: number };
  locationLabel: string;
  category: SceneCategory;
  status: SceneStatus;
  statusDetail: string;
  distinction: SceneDistinction;
  rating: number;
  footfall24h: number;
  owner: string;
  created: string;
  keyMechanics: string[];
  upcomingDrop: string;
  highlightNote: string;
  dioramaTheme: DioramaThemeId;
  accentHex: string;
  secondaryHex: string;
  cameraPresets: SceneCameraPreset[];
  interactiveProps: ScenePropInfo[];
}

export interface CollectiveRole {
  number: string;
  id: 'architect' | 'tester' | 'creator';
  title: string;
  subtitle: string;
  skills: string[];
}

export const COLLECTIVE_META = {
  brand: 'INCEPTION',
  collectiveName: 'InceptionFun',
  tagline: 'Fun birth of creative products',
  foundedYear: 2021,
  missionTitle: 'Mission: Reality Complement',
  missionBody:
    'InceptionFun: Metaverse R&D Collective building in Decentraland since 2021. Crafting experimental user experiences that enrich everyday life through virtual worlds designed to complement reality, not replace it.',
  focusTitle: 'R&D Focus: Prototyping Joy',
  focusPillars: [
    'Interactive Scenes',
    'Custom Mechanics',
    'Spatial Storytelling',
    'Experimental Play',
  ],
  approachTitle: 'Approach: Lean & Tested',
  approachBody:
    'Lean R&D prototyping turned into playable, community-tested experiences.',
  stats: {
    activeUsers: 1234,
    scenesLive: 56,
    nextDrop: '2 Hours',
  },
};

export const COLLECTIVE_ROLES: CollectiveRole[] = [
  {
    number: '1.',
    id: 'architect',
    title: 'Metawise Architect',
    subtitle: 'Spatial Design, Interactive Worlds, World-Building.',
    skills: ['Parcel Layout', 'Three.js / SDK7', 'Spatial Flow', 'Lighting Rigs'],
  },
  {
    number: '2.',
    id: 'tester',
    title: 'Alpha/Beta Tester',
    subtitle: 'Gameplay Loops, Edge Cases, Polish & Validation.',
    skills: ['Co-op Stress Test', 'Frame Pacing QA', 'Mechanic Tuning', 'Bug Triage'],
  },
  {
    number: '3.',
    id: 'creator',
    title: 'Content Creator',
    subtitle: 'Visual Identity, Custom Assets, Wearables, Narratives.',
    skills: ['3D Wearables', 'Procedural Textures', 'Sound Design', 'World Lore'],
  },
];

export const SCENES_DATA: MetaverseScene[] = [
  {
    id: 'neo-arcade-revival',
    title: 'Neo-Arcade Revival',
    shortDesc: 'Interactive 80s games & neon world',
    fullDesc:
      'Immerse yourself in the neon-drenched 80s. Play fully functional classic games, dance to synth-wave beats, and customize your look at the Cyber-Bar. Part of our experimental play initiative.',
    coords: { x: -72, y: 14 },
    locationLabel: '-72, 14 in Decentraland',
    category: 'Games',
    status: 'Live',
    statusDetail: 'Active, Weekly Updates',
    distinction: 'R&D Prototype',
    rating: 4.9,
    footfall24h: 1234,
    owner: 'InceptionFun R&D Collective',
    created: 'October 2025',
    keyMechanics: [
      'Multiplayer Co-op',
      'On-Chain High Scores',
      'Wearable Kiosks',
      'Spatial Audio DJ Booth',
    ],
    upcomingDrop: 'Holographic Dance Floor (2 Days)',
    highlightNote: 'New Game: Asteroids (Live)',
    dioramaTheme: 'neo-arcade',
    accentHex: '#38bdf8',
    secondaryHex: '#ec4899',
    cameraPresets: [
      {
        id: 'iso',
        label: 'Isometric View',
        position: [8.5, 7.2, 8.5],
        target: [0, 1.0, 0],
        caption: 'Full parcel diorama cutaway',
      },
      {
        id: 'dance-floor',
        label: 'Dance Floor',
        position: [4.2, 3.6, 5.4],
        target: [0, 1.3, 0],
        caption: 'Holographic DJ & synth stage',
      },
      {
        id: 'cabinets',
        label: 'Arcade Row',
        position: [1.5, 3.4, 5.8],
        target: [-1.8, 1.2, -1.5],
        caption: 'On-chain playable CRT cabinets',
      },
      {
        id: 'cyber-bar',
        label: 'Cyber-Bar',
        position: [-4.5, 3.5, 5.2],
        target: [-2.1, 0.9, 1.3],
        caption: 'Wearable customization kiosk',
      },
      {
        id: 'overhead',
        label: 'Top Blueprint',
        position: [0.01, 11.5, 0.01],
        target: [0, 0, 0],
        caption: 'Parcel spatial footprint',
      },
    ],
    interactiveProps: [
      {
        id: 'holo-stage',
        label: 'Holographic Synth Stage',
        mechanic: 'Spatial Audio DJ Booth',
        detail: 'Synced BPM floor pulses and interactive holographic avatar projections.',
      },
      {
        id: 'arcade-bank',
        label: 'Neo-Arcade Cabinets',
        mechanic: 'On-Chain High Scores',
        detail: 'Playable Asteroids & Polybius terminals writing verified scores.',
      },
      {
        id: 'cyber-bar',
        label: 'Cyber-Bar Kiosk',
        mechanic: 'Wearable Kiosks',
        detail: 'Swap neon visors and synth jackets live inside the parcel.',
      },
    ],
  },
  {
    id: 'jazz-age-cyber-lounge',
    title: 'Jazz Age Cyber-Lounge',
    shortDesc: 'Live music performance space',
    fullDesc:
      'A retro-brass speakeasy suspended in deep cyberspace. Gather around the central holographic trio stage for live spatial jazz sessions, cocktail lounge seating, and acoustic resonance zones.',
    coords: { x: 55, y: -98 },
    locationLabel: '55, -98 in Decentraland',
    category: 'Events',
    status: 'Live',
    statusDetail: 'Active, Weekly Jazz Nights',
    distinction: 'Finalized Scene',
    rating: 4.8,
    footfall24h: 942,
    owner: 'InceptionFun R&D Collective',
    created: 'September 2025',
    keyMechanics: [
      'Live Spatial Acoustics',
      'Holographic Band Trio',
      'VIP Lounge Tables',
      'Synced Crowd Emotes',
    ],
    upcomingDrop: 'Brass Synth Quartet Pack (5 Days)',
    highlightNote: 'Live Set: Midnight Saxophone',
    dioramaTheme: 'jazz-lounge',
    accentHex: '#f59e0b',
    secondaryHex: '#38bdf8',
    cameraPresets: [
      {
        id: 'iso',
        label: 'Isometric View',
        position: [8.5, 7.0, 8.5],
        target: [0, 1.0, 0],
        caption: 'Full speakeasy lounge cutaway',
      },
      {
        id: 'stage',
        label: 'Hologram Stage',
        position: [3.8, 3.0, 4.6],
        target: [0.4, 1.3, -0.3],
        caption: 'Holographic trio performance pad',
      },
      {
        id: 'bar',
        label: 'Velvet Bar',
        position: [5.0, 3.5, 4.0],
        target: [-2.0, 1.0, -1.2],
        caption: 'Speakeasy counter & lighting rig',
      },
      {
        id: 'overhead',
        label: 'Top Blueprint',
        position: [0.01, 11.2, 0.01],
        target: [0, 0, 0],
        caption: 'Acoustic zone layout',
      },
    ],
    interactiveProps: [
      {
        id: 'jazz-trio',
        label: 'Holographic Trio',
        mechanic: 'Live Spatial Acoustics',
        detail: 'Three-piece holo-band with distance-attenuated spatial instruments.',
      },
      {
        id: 'lounge-bar',
        label: 'Speakeasy Bar',
        mechanic: 'Synced Crowd Emotes',
        detail: 'Trigger synchronized toast & clap animations across the lounge.',
      },
    ],
  },
  {
    id: 'aetherial-jardin',
    title: 'Aetherial Jardin',
    shortDesc: 'Spatial storytelling & meditation',
    fullDesc:
      'A bioluminescent floating sanctuary carved out of crystalline bedrock. Wander past glowing spore clusters, reactive waterfall cascades, and ambient spatial chimes designed for restorative play.',
    coords: { x: -110, y: 21 },
    locationLabel: '-110, 21 in Decentraland',
    category: 'Art',
    status: 'Live',
    statusDetail: 'Active, Ambient Evolution',
    distinction: 'Finalized Scene',
    rating: 4.9,
    footfall24h: 860,
    owner: 'InceptionFun R&D Collective',
    created: 'August 2025',
    keyMechanics: [
      'Bioluminescent Flora',
      'Guided Spatial Meditation',
      'Reactive Waterfall Audio',
      'Floating Island Physics',
    ],
    upcomingDrop: 'Solstice Firefly Canopy (4 Days)',
    highlightNote: 'Ambient Soundscape v2 Live',
    dioramaTheme: 'aetherial-jardin',
    accentHex: '#2dd4bf',
    secondaryHex: '#a855f7',
    cameraPresets: [
      {
        id: 'iso',
        label: 'Isometric View',
        position: [8.4, 6.8, 8.4],
        target: [0, 0.5, 0],
        caption: 'Floating sanctuary overview',
      },
      {
        id: 'waterfall',
        label: 'Cascade Edge',
        position: [5.5, 2.2, 5.2],
        target: [1.5, -0.5, 1.5],
        caption: 'Bioluminescent waterfall drop',
      },
      {
        id: 'grove',
        label: 'Spore Grove',
        position: [-4.2, 3.4, 4.4],
        target: [-0.8, 0.8, -0.8],
        caption: 'Reactive glowing mushroom canopy',
      },
      {
        id: 'overhead',
        label: 'Top Blueprint',
        position: [0.01, 11.0, 0.01],
        target: [0, 0, 0],
        caption: 'Island ecology footprint',
      },
    ],
    interactiveProps: [
      {
        id: 'flora-cluster',
        label: 'Luminous Spore Cluster',
        mechanic: 'Bioluminescent Flora',
        detail: 'Mushrooms pulse in harmonic intervals as avatars approach.',
      },
      {
        id: 'ether-falls',
        label: 'Aether Waterfall',
        mechanic: 'Reactive Waterfall Audio',
        detail: 'Continuous crystalline stream feeding the meditation basin.',
      },
    ],
  },
  {
    id: 'quantum-maze-run',
    title: 'Quantum Maze Run',
    shortDesc: 'Custom mechanics & experimental play',
    fullDesc:
      'Navigate a shifting multi-tier suspended labyrinth of phase-locked tiles and laser conduits. Cooperate across elevation levels to unlock quantum gates before the tile matrix reconfigures.',
    coords: { x: 4, y: 76 },
    locationLabel: '4, 76 in Decentraland',
    category: 'Games',
    status: 'Under Dev',
    statusDetail: 'Under Dev, Weekly Playtests',
    distinction: 'R&D Prototype',
    rating: 4.7,
    footfall24h: 612,
    owner: 'InceptionFun R&D Collective',
    created: 'November 2025',
    keyMechanics: [
      'Procedural Phase Tiles',
      'Gravity Shift Pads',
      'Time-Trial Leaderboards',
      'Co-op Pressure Plates',
    ],
    upcomingDrop: 'Phase-2 Vertical Bridges (3 Days)',
    highlightNote: 'Playtest Build: Sector B',
    dioramaTheme: 'quantum-maze',
    accentHex: '#22d3ee',
    secondaryHex: '#f43f5e',
    cameraPresets: [
      {
        id: 'iso',
        label: 'Isometric View',
        position: [8.8, 7.6, 8.8],
        target: [0, 1.0, 0],
        caption: 'Multi-tier suspended maze',
      },
      {
        id: 'core',
        label: 'Quantum Core',
        position: [4.2, 4.2, 4.4],
        target: [0, 1.6, 0],
        caption: 'Central beacon & phase bridge',
      },
      {
        id: 'overhead',
        label: 'Top Matrix',
        position: [0.01, 12.0, 0.01],
        target: [0, 0, 0],
        caption: 'Tile connectivity map',
      },
    ],
    interactiveProps: [
      {
        id: 'phase-tiles',
        label: 'Phase-Locked Tile Matrix',
        mechanic: 'Procedural Phase Tiles',
        detail: 'Alternating cyan/crimson floor nodes shift every cycle.',
      },
      {
        id: 'quantum-core',
        label: 'Central Quantum Core',
        mechanic: 'Co-op Pressure Plates',
        detail: 'Dual-player trigger required to stabilize the upper bridge.',
      },
    ],
  },
  {
    id: 'digital-fashion-showcase',
    title: 'Digital Fashion Showcase',
    shortDesc: 'Wearable assets & brand space',
    fullDesc:
      'An illuminated cross-axis holographic catwalk built for Decentraland wearable premieres. Inspect digital couture on floating holo-pedestals, preview silhouette lighting, and try on drops in real time.',
    coords: { x: -20, y: 50 },
    locationLabel: '-20, 50 in Decentraland',
    category: 'Wearables',
    status: 'Live',
    statusDetail: 'Active, Seasonal Drops',
    distinction: 'Finalized Scene',
    rating: 4.8,
    footfall24h: 1085,
    owner: 'InceptionFun R&D Collective',
    created: 'July 2025',
    keyMechanics: [
      'Cross-Platform Runway',
      'Instant Wearable Try-On',
      'Holographic Lookbook',
      'Brand Pop-Up Booths',
    ],
    upcomingDrop: 'Cyber-Silk Capsule Collection (6 Days)',
    highlightNote: 'Runway Lighting Presets Live',
    dioramaTheme: 'fashion-showcase',
    accentHex: '#e879f9',
    secondaryHex: '#38bdf8',
    cameraPresets: [
      {
        id: 'iso',
        label: 'Isometric View',
        position: [8.4, 7.0, 8.4],
        target: [0, 0.8, 0],
        caption: 'Cross-axis illuminated runway',
      },
      {
        id: 'catwalk',
        label: 'Center Catwalk',
        position: [4.6, 2.5, 4.6],
        target: [0, 1.1, 0],
        caption: 'Hero mannequin stage',
      },
      {
        id: 'overhead',
        label: 'Top Runway',
        position: [0.01, 11.5, 0.01],
        target: [0, 0, 0],
        caption: 'X-Runway geometry',
      },
    ],
    interactiveProps: [
      {
        id: 'x-runway',
        label: 'Illuminated X-Catwalk',
        mechanic: 'Cross-Platform Runway',
        detail: 'Four-way synchronized spotlight sweep for wearable reveals.',
      },
      {
        id: 'holo-models',
        label: 'Holographic Mannequins',
        mechanic: 'Instant Wearable Try-On',
        detail: 'Click any pedestal to inspect silhouette & wearable metadata.',
      },
    ],
  },
  {
    id: 'retro-futurist-bazaar',
    title: 'Retro-Futurist Market',
    shortDesc: 'Wearable assets & brand space',
    fullDesc:
      'A neon-lit tech bazaar pairing retro hardware displays with creator wearable kiosks. Browse modular booth templates engineered for independent brands launching in Decentraland.',
    coords: { x: -20, y: 50 },
    locationLabel: '-20, 50 in Decentraland',
    category: 'Wearables',
    status: 'Under Dev',
    statusDetail: 'Under Dev, Brand Sandbox',
    distinction: 'R&D Prototype',
    rating: 4.6,
    footfall24h: 530,
    owner: 'InceptionFun R&D Collective',
    created: 'November 2025',
    keyMechanics: [
      'Brand Space Templates',
      'Interactive Holo-Counters',
      'Token-Gated Backroom',
      'Creator Analytics',
    ],
    upcomingDrop: 'Modular Kiosk Kit v1.2 (2 Days)',
    highlightNote: 'Brand Space SDK Preview',
    dioramaTheme: 'cyber-bazaar',
    accentHex: '#f472b6',
    secondaryHex: '#22d3ee',
    cameraPresets: [
      {
        id: 'iso',
        label: 'Isometric View',
        position: [8.4, 7.0, 8.4],
        target: [0, 1.0, 0],
        caption: 'Neon cyber-bazaar interior',
      },
      {
        id: 'kiosk',
        label: 'Holo Counter',
        position: [3.6, 3.2, 4.8],
        target: [0, 1.0, 0],
        caption: 'Center display terminal',
      },
      {
        id: 'overhead',
        label: 'Top Blueprint',
        position: [0.01, 11.2, 0.01],
        target: [0, 0, 0],
        caption: 'Booth spacing layout',
      },
    ],
    interactiveProps: [
      {
        id: 'holo-counter',
        label: 'Center Holo-Counter',
        mechanic: 'Interactive Holo-Counters',
        detail: '3D wearable turntable synced to on-chain catalog metadata.',
      },
    ],
  },
  {
    id: 'creator-community-hub',
    title: 'Retro-Futurist Market Hub',
    shortDesc: 'Creator community hub',
    fullDesc:
      'A warm retro-futurist corner market and creator hangout space at 90, -30. Features striped vendor stalls, glowing pixel dance tiles, retro workstation terminals, and community showcase walls.',
    coords: { x: 90, y: -30 },
    locationLabel: '90, -30 in Decentraland',
    category: 'Events',
    status: 'Live',
    statusDetail: 'Active, Creator Meetups',
    distinction: 'Finalized Scene',
    rating: 4.7,
    footfall24h: 784,
    owner: 'InceptionFun R&D Collective',
    created: 'October 2025',
    keyMechanics: [
      'Creator Community Hub',
      'P2P Wearable Stalls',
      'Live Mint Terminals',
      'Arcade Hangout Corner',
    ],
    upcomingDrop: 'Friday Creator Jam (1 Day)',
    highlightNote: 'Open Community Showcase',
    dioramaTheme: 'retro-market',
    accentHex: '#34d399',
    secondaryHex: '#fb923c',
    cameraPresets: [
      {
        id: 'iso',
        label: 'Isometric View',
        position: [8.4, 7.0, 8.4],
        target: [0, 1.0, 0],
        caption: 'Corner market & creator hub',
      },
      {
        id: 'stall',
        label: 'Awning Stalls',
        position: [4.8, 3.2, 4.4],
        target: [-1.4, 1.2, -1.2],
        caption: 'Striped P2P creator booths',
      },
      {
        id: 'overhead',
        label: 'Top Blueprint',
        position: [0.01, 11.2, 0.01],
        target: [0, 0, 0],
        caption: 'Market floor plan',
      },
    ],
    interactiveProps: [
      {
        id: 'market-stall',
        label: 'Creator Vendor Stall',
        mechanic: 'P2P Wearable Stalls',
        detail: 'Independent creator booths with live wearable previews.',
      },
      {
        id: 'pixel-mat',
        label: 'Glowing Grid Floor',
        mechanic: 'Creator Community Hub',
        detail: 'Interactive light-up pixel tiles reacting to avatar footsteps.',
      },
    ],
  },
];
