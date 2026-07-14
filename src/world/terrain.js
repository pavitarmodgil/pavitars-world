import * as THREE from 'three';
import { HOUSES } from '../data/content.js';

// SINGLE SOURCE OF TRUTH for the landscape.
// V2: a compact Minecraft-style village wrapped around a CENTRAL LAKE.
// The renderer (VoxelTerrain) and the character controller both sample this.

export const WATER_LEVEL = 0.6;
export const WORLD_RADIUS = 58;
export const LAKE_R = 8.5;
export const RING_R = 16.5; // radius the houses sit on
export const PLAZA_H = 2.6; // flat lakeside ring height

function smooth(a, b, x) {
  const t = THREE.MathUtils.clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}

function fbm(x, z) {
  let h = 0;
  h += Math.sin(x * 0.12) * Math.cos(z * 0.11) * 1.6;
  h += Math.sin(x * 0.05 + 1.3) * 1.2;
  h += Math.cos(z * 0.06 - 0.7) * 1.1;
  return h;
}

export function terrainHeight(x, z) {
  const d = Math.sqrt(x * x + z * z);
  const ang = Math.atan2(z, x);

  // rolling base outside the village
  let h = PLAZA_H + fbm(x, z) * 0.5;

  // flat lakeside ring (walkable promenade + house pads) between the lake rim and d~20
  const ringFlat = Math.min(smooth(6, 10, d), smooth(30, 20, d));
  h = THREE.MathUtils.lerp(h, PLAZA_H, ringFlat);

  // central lake basin
  h = THREE.MathUtils.lerp(h, -2.8, smooth(LAKE_R + 2, LAKE_R - 4, d));

  // outer hills rising away from the village
  h += smooth(22, 34, d) * (5 + fbm(x * 0.4, z * 0.4) * 3);

  // distant mountain backdrop with angular gaps
  const gaps = Math.sin(ang * 3) * 0.5 + 0.5;
  h += smooth(40, 54, d) * (11 + gaps * 9);

  // walkable bridge baked across the lake
  for (const b of BRIDGES) {
    const mx = smooth(b.hw + 1.4, b.hw - 0.4, Math.abs(x - b.x));
    const mz = smooth(b.hl + 3, b.hl - 0.5, Math.abs(z - b.z));
    const mask = mx * mz;
    if (mask > 0) h = THREE.MathUtils.lerp(h, Math.max(h, BRIDGE_Y), mask);
  }

  return h;
}

export const BRIDGE_Y = WATER_LEVEL + 0.6;
export const BRIDGES = [{ x: 0, z: 0, hw: 1.7, hl: 9 }];

export function voxelTop(x, z) {
  return Math.round(terrainHeight(x, z) * 1.2) / 1.2;
}

const C = {
  wet: new THREE.Color('#2f6f54'),
  sand: new THREE.Color('#ddc88c'),
  grass1: new THREE.Color('#6cae51'),
  grass2: new THREE.Color('#5c9a45'),
  dirt: new THREE.Color('#8a6b46'),
  moss: new THREE.Color('#5e7d4a'),
  path: new THREE.Color('#b89a63'),
  plaza: new THREE.Color('#9c8a6a'),
  rock: new THREE.Color('#7c7e89'),
  snow: new THREE.Color('#eef3ff'),
};

// cheap deterministic per-voxel speckle for ground-texture variety
function hash2(x, z) {
  const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453;
  return s - Math.floor(s);
}

export function biomeColor(x, z, top, rng) {
  const d = Math.sqrt(x * x + z * z);

  // entrance pads in front of each house
  for (const hsp of HOUSES) {
    if ((x - hsp.pos[0]) ** 2 + (z - hsp.pos[1]) ** 2 < 12) {
      return top > WATER_LEVEL ? C.plaza : C.wet;
    }
  }

  // dirt paths: a ring promenade + spokes radiating to the houses (every 45°)
  if (top > WATER_LEVEL && top < 4) {
    const ring = d > 11.5 && d < 13.8;
    const k = ang45(x, z);
    const spoke = Math.abs(k - Math.round(k)) < 0.07 && d > 9 && d < 19;
    if (ring || spoke) return C.path;
  }

  if (top < WATER_LEVEL - 0.6) return C.wet;
  if (top < WATER_LEVEL + 0.6) return C.sand;
  if (top < 8) {
    const n = hash2(x, z);
    if (n < 0.06) return C.dirt; // occasional bare-earth patch
    return rng() > 0.5 ? C.grass1 : C.grass2;
  }
  if (top < 14) return hash2(x, z) > 0.72 ? C.moss : C.rock; // moss creeps up the low rock
  return C.snow;
}

function ang45(x, z) {
  return Math.atan2(z, x) / (Math.PI / 4);
}
