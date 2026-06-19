import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// ============================================================================
// PROCEDURAL VILLAGE — buildings described as plain data, not hardcoded meshes.
// Each blueprint is a config object of parts; `mergeSolids` bakes the static
// parts into ONE geometry (one draw call per building) with baked vertex colors.
// Glows (emissive, animated) and a few non-box "extras" stay separate.
// ============================================================================

const DOOR = { size: [2, 2.4, 0.18], pos: [-1, 1.25, 2.9], color: '#3a2e26' };

export const BLUEPRINTS = {
  cabin: {
    beaconY: 6.2,
    solids: [
      { size: [6, 3, 5], pos: [0, 1.5, 0], color: '#caa97a' },
      { size: [6.6, 1.6, 3], pos: [0, 3.6, -1], rot: [0.5, 0, 0], color: '#8a5a3a' },
      { size: [6.6, 1.6, 3], pos: [0, 3.6, 1], rot: [-0.5, 0, 0], color: '#8a5a3a' },
      { size: [0.8, 1.6, 0.8], pos: [2, 4.2, -1.4], color: '#6b4630' },
    ],
    glows: [
      { size: [1.4, 1.4, 0.15], pos: [-1.6, 1.7, 2.55] },
      { size: [1.4, 1.4, 0.15], pos: [1.6, 1.7, 2.55] },
    ],
  },
  lab: {
    beaconY: 6.4,
    solids: [
      { size: [6, 3.4, 6], pos: [0, 1.7, 0], color: '#2a2e3c' },
      { size: [6.4, 0.4, 6.4], pos: [0, 3.5, 0], color: '#1c2029' },
    ],
    glows: [
      { size: [5, 0.5, 0.1], pos: [0, 1.2, 3.05], boost: 1.4 },
      { size: [5, 0.5, 0.1], pos: [0, 2.4, 3.05], boost: 1.4 },
      { size: [0.1, 2.4, 5], pos: [3.05, 1.7, 0] },
    ],
    extras: [{ geo: 'domeHalf', args: [1.8, 12, 6], pos: [0, 3.7, 0], emissive: 0.6, opacity: 0.34 }],
  },
  workshop: {
    beaconY: 6.4,
    solids: [
      { size: [8, 3.2, 6], pos: [0, 1.6, 0], color: '#9aa0ac' },
      { size: [2.4, 1, 6], pos: [-2.4, 3.4, 0], rot: [0, 0, 0.5], color: '#b07a3a' },
      { size: [2.4, 1, 6], pos: [0, 3.4, 0], rot: [0, 0, 0.5], color: '#b07a3a' },
      { size: [2.4, 1, 6], pos: [2.4, 3.4, 0], rot: [0, 0, 0.5], color: '#b07a3a' },
    ],
    glows: [{ size: [4.5, 2, 0.15], pos: [0, 1.6, 3.05], boost: 1.3 }],
  },
  hall: {
    beaconY: 6.4,
    solids: [
      { size: [7, 3.6, 6], pos: [0, 1.8, 0], color: '#e6dcc4' },
      { size: [0.6, 3.6, 0.6], pos: [-3, 1.8, 3.2], color: '#cdbf9e' },
      { size: [0.6, 3.6, 0.6], pos: [-1, 1.8, 3.2], color: '#cdbf9e' },
      { size: [0.6, 3.6, 0.6], pos: [1, 1.8, 3.2], color: '#cdbf9e' },
      { size: [0.6, 3.6, 0.6], pos: [3, 1.8, 3.2], color: '#cdbf9e' },
      { size: [7.6, 1.4, 3.2], pos: [0, 4.4, -1], rot: [0.45, 0, 0], color: '#b8983f' },
      { size: [7.6, 1.4, 3.2], pos: [0, 4.4, 1], rot: [-0.45, 0, 0], color: '#b8983f' },
    ],
    glows: [{ size: [2, 2.4, 0.15], pos: [0, 1.7, 3.0] }],
  },
  garage: {
    beaconY: 6.2,
    solids: [
      { size: [7, 3, 6], pos: [0, 1.5, 0], color: '#46506a' },
      { size: [7.2, 0.5, 6.2], pos: [0, 3.2, 0], color: '#2f3650' },
      { size: [3, 1, 1.6], pos: [0, 0.6, 0], color: '#20263a' },
      { size: [1.8, 0.8, 1.4], pos: [0, 1.4, 0], color: '#20263a' },
    ],
    glows: [{ size: [5, 2.2, 0.15], pos: [0, 1.5, 3.05], boost: 1.4 }],
  },
  tower: {
    beaconY: 12.5,
    door: { size: [1.4, 2.4, 0.18], pos: [-0.7, 1.25, 1.7], color: '#7c5a6c' },
    solids: [
      { size: [3.4, 9, 3.4], pos: [0, 4.5, 0], color: '#d8c0cf' },
      { size: [4, 0.6, 4], pos: [0, 9, 0], color: '#b892a8' },
    ],
    glows: [
      { size: [2.4, 1.4, 0.12], pos: [0, 7.4, 1.75], boost: 1.6 },
      { size: [0.12, 5, 1.4], pos: [1.75, 4.5, 0] },
    ],
    extras: [{ geo: 'octa', args: [0.9, 0], pos: [0, 10, 0], emissive: 2.4, useColor: true }],
  },
  dome: {
    beaconY: 5.2,
    door: { size: [1.6, 2.2, 0.18], pos: [-0.8, 1.15, 4.2], color: '#2f9e92' },
    solids: [],
    glows: [{ size: [1.4, 1.6, 0.12], pos: [0, 1, 4.3], boost: 1.4 }],
    extras: [
      { geo: 'cyl', args: [4.4, 4.7, 1.2, 8], pos: [0, 0.2, 0], color: '#bfe6dc', emissive: 0.25 },
      { geo: 'cyl', args: [3.6, 3.9, 1.2, 8], pos: [0, 1.4, 0], color: '#cfeee6', emissive: 0.25 },
      { geo: 'cyl', args: [2.6, 2.9, 1.2, 8], pos: [0, 2.4, 0], color: '#bfe6dc', emissive: 0.25 },
      { geo: 'cyl', args: [1.4, 1.7, 1.2, 8], pos: [0, 3.1, 0], color: '#cfeee6', emissive: 0.25 },
      { geo: 'icosa', args: [0.8, 0], pos: [0, 3.7, 0], emissive: 2, useColor: true },
    ],
  },
  observatory: {
    beaconY: 8.5,
    door: { size: [1.6, 2.4, 0.18], pos: [-0.8, 1.25, 2.55], color: '#3a4054' },
    solids: [
      { size: [5, 4, 5], pos: [0, 2, 0], color: '#8c93a8' },
      { size: [0.7, 2.6, 2.8], pos: [0, 5, 1.4], rot: [-0.5, 0, 0], color: '#2a2f3e' },
    ],
    glows: [{ size: [3, 1.2, 0.12], pos: [0, 1.8, 2.55], boost: 1.4 }],
    extras: [{ geo: 'sphere', args: [2.6, 16, 10], pos: [0, 4.6, 0], color: '#aab2c8' }],
  },
};

// Shared entrance — identical for every house (one geometry reused 8×).
export const ENTRANCE = {
  solids: [
    { size: [3.4, 0.12, 2.6], pos: [0, 0.06, 4.2], color: '#9c8a6a' },
    { size: [0.16, 1.5, 0.16], pos: [-1.5, 0.75, 4.0], color: '#3a3026' },
    { size: [0.16, 1.5, 0.16], pos: [1.5, 0.75, 4.0], color: '#3a3026' },
    { size: [0.14, 1.1, 0.14], pos: [1.9, 0.55, 5.0], color: '#5a3b27' },
    { size: [1.3, 0.5, 0.1], pos: [1.9, 1.0, 5.0], color: '#c9a86a' },
    // flower stems + heads (baked colour)
    { size: [0.08, 0.3, 0.08], pos: [-1.1, 0.15, 5.0], color: '#4f8f3e' },
    { size: [0.2, 0.2, 0.2], pos: [-1.1, 0.34, 5.0], color: '#ff7ca8' },
    { size: [0.08, 0.3, 0.08], pos: [-0.5, 0.15, 5.4], color: '#4f8f3e' },
    { size: [0.2, 0.2, 0.2], pos: [-0.5, 0.34, 5.4], color: '#ffd86b' },
    { size: [0.08, 0.3, 0.08], pos: [0.6, 0.15, 5.0], color: '#4f8f3e' },
    { size: [0.2, 0.2, 0.2], pos: [0.6, 0.34, 5.0], color: '#ff7ca8' },
  ],
  glows: [
    { size: [0.34, 0.42, 0.34], pos: [-1.5, 1.6, 4.0], color: '#ffcf7a', boost: 0.9 },
    { size: [0.34, 0.42, 0.34], pos: [1.5, 1.6, 4.0], color: '#ffcf7a', boost: 0.9 },
  ],
  signPos: [1.9, 1.0, 5.12],
  door: DOOR,
};

// ---- geometry baking ----
function partGeometry(p) {
  const g = new THREE.BoxGeometry(p.size[0], p.size[1], p.size[2]);
  if (p.rot) {
    g.rotateX(p.rot[0]);
    g.rotateY(p.rot[1]);
    g.rotateZ(p.rot[2]);
  }
  g.translate(p.pos[0], p.pos[1], p.pos[2]);
  const c = new THREE.Color(p.color);
  const n = g.attributes.position.count;
  const colors = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  g.deleteAttribute('uv');
  return g;
}

const cache = new Map();
export function mergeSolids(key, parts) {
  if (cache.has(key)) return cache.get(key);
  if (!parts.length) {
    cache.set(key, null);
    return null;
  }
  const geos = parts.map(partGeometry);
  const merged = mergeGeometries(geos, false);
  geos.forEach((g) => g.dispose());
  cache.set(key, merged);
  return merged;
}

// One shared material for ALL baked building geometry.
export const solidMaterial = new THREE.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.9,
  metalness: 0,
  flatShading: true,
});
