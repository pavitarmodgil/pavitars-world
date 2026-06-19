import * as THREE from 'three';

// SINGLE SOURCE OF TRUTH for the landscape.
// The renderer (VoxelTerrain) and the character controller both sample this,
// so the player always walks exactly on the blocks they see.

export const WATER_LEVEL = 0.6;
export const WORLD_RADIUS = 62; // soft playable boundary
export const VOXEL = 1 / 1.2; // height quantisation step

function smooth(a, b, x) {
  const t = THREE.MathUtils.clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}

function fbm(x, z) {
  let h = 0;
  h += Math.sin(x * 0.12) * Math.cos(z * 0.11) * 2.1;
  h += Math.sin(x * 0.05 + 1.3) * 1.6;
  h += Math.cos(z * 0.06 - 0.7) * 1.4;
  h += Math.sin((x + z) * 0.21) * 0.6;
  return h;
}

// Continuous height — smooth for walking.
export function terrainHeight(x, z) {
  const d = Math.sqrt(x * x + z * z);
  let h = 2.2 + fbm(x, z);

  // Central village plaza: flattened so the hub is easy to traverse.
  const village = smooth(19, 9, d);
  h = THREE.MathUtils.lerp(h, 2.7, village);

  // River curving across the north, with a couple of fordable crossings.
  const riverPath = 24 + Math.sin(x * 0.06) * 7;
  const dr = Math.abs(z - riverPath);
  const river = smooth(6.5, 1.5, dr) * (1 - village);
  h = THREE.MathUtils.lerp(h, -1.4, river);

  // Lake basin to the south-west, fed by a mountain waterfall.
  const lake = Math.exp(-(((x + 30) ** 2) / 130 + ((z + 16) ** 2) / 130));
  h = THREE.MathUtils.lerp(h, -2.2, smooth(0.18, 0.8, lake));

  // Mountain rim with angular gaps that invite you through into the valleys.
  const ang = Math.atan2(z, x);
  const gaps = Math.sin(ang * 3) * 0.5 + 0.5;
  h += smooth(42, 58, d) * (9 + gaps * 12 + fbm(x * 0.4, z * 0.4) * 2);

  // A tall peak to the north-east — home of the Observatory ("what's up there?").
  h += Math.exp(-(((x - 40) ** 2) / 150 + ((z - 38) ** 2) / 150)) * 24;

  // Walkable bridges baked straight into the heightfield (so collision is free).
  for (const b of BRIDGES) {
    const mx = smooth(b.hw + 1.5, b.hw - 0.5, Math.abs(x - b.x));
    const mz = smooth(b.hl + 2.5, b.hl - 0.5, Math.abs(z - b.z));
    const mask = mx * mz;
    if (mask > 0) h = THREE.MathUtils.lerp(h, Math.max(h, BRIDGE_Y), mask);
  }

  return h;
}

export const BRIDGE_Y = WATER_LEVEL + 0.6;
export const BRIDGES = [
  { x: -6, z: 22, hw: 1.8, hl: 8 },
  { x: 9, z: 25, hw: 1.8, hl: 9 },
];

// Quantised top used by the voxel renderer.
export function voxelTop(x, z) {
  return Math.round(terrainHeight(x, z) * 1.2) / 1.2;
}

const C = {
  wet: new THREE.Color('#2f6f54'),
  sand: new THREE.Color('#d8c489'),
  grass1: new THREE.Color('#6cae51'),
  grass2: new THREE.Color('#5c9a45'),
  path: new THREE.Color('#b59b6a'),
  rock: new THREE.Color('#7c7e89'),
  snow: new THREE.Color('#eef3ff'),
};

const tmp = new THREE.Color();
export function biomeColor(x, z, top, rng) {
  // dirt paths radiating from the plaza
  const d = Math.sqrt(x * x + z * z);
  const ang = Math.atan2(z, x);
  const spoke = Math.abs(((ang + Math.PI) % (Math.PI / 2)) - Math.PI / 4);
  if (top > 2.2 && top < 3.2 && d > 4 && d < 20 && spoke < 0.08) return C.path;

  if (top < WATER_LEVEL - 0.6) return C.wet;
  if (top < WATER_LEVEL + 0.5) return C.sand;
  if (top < 9) return tmp.copy(rng() > 0.5 ? C.grass1 : C.grass2).clone();
  if (top < 15) return C.rock;
  return C.snow;
}
