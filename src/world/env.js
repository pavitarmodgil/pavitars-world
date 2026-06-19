import * as THREE from 'three';

// Mutable, per-frame environment shared across the scene without React re-renders.
// Experience.jsx writes to it once per frame; everything else reads from it.
export const env = {
  time: 0,
  // 0 = dawn, 0.33 = midday, 0.66 = dusk, 1 = night
  dayTime: 0,
  nightFactor: 0, // 0 day, 1 deep night
  sun: new THREE.Vector3(0, 5, -30),
  sunColor: new THREE.Color('#ffd9a0'),
  skyTop: new THREE.Color('#3a6db5'),
  fogColor: new THREE.Color('#bcd3f0'),
  ambient: 0.5,
};

// Keyframed atmosphere across the day. We lerp between these by dayTime.
const KEYS = [
  // dawn
  { t: 0.0, sun: [-22, 6, -26], sunColor: '#ff9e6b', sky: '#5b7fb8', fog: '#e7c9a6', ambient: 0.42, night: 0.15 },
  // midday
  { t: 0.34, sun: [10, 34, -18], sunColor: '#fff3d6', sky: '#3f7fd0', fog: '#cfe3f7', ambient: 0.6, night: 0.0 },
  // dusk
  { t: 0.66, sun: [24, 5, -10], sunColor: '#ff7a4d', sky: '#69478f', fog: '#e89a76', ambient: 0.34, night: 0.35 },
  // night
  { t: 1.0, sun: [-18, 16, 24], sunColor: '#8fb4ff', sky: '#0c1430', fog: '#10182f', ambient: 0.18, night: 1.0 },
];

const cA = new THREE.Color();
const cB = new THREE.Color();

export function sampleAtmosphere(dayTime) {
  const t = THREE.MathUtils.clamp(dayTime, 0, 1);
  let i = 0;
  while (i < KEYS.length - 1 && t > KEYS[i + 1].t) i++;
  const a = KEYS[i];
  const b = KEYS[Math.min(i + 1, KEYS.length - 1)];
  const span = b.t - a.t || 1;
  const k = THREE.MathUtils.clamp((t - a.t) / span, 0, 1);

  env.sun.set(
    THREE.MathUtils.lerp(a.sun[0], b.sun[0], k),
    THREE.MathUtils.lerp(a.sun[1], b.sun[1], k),
    THREE.MathUtils.lerp(a.sun[2], b.sun[2], k)
  );
  env.sunColor.copy(cA.set(a.sunColor)).lerp(cB.set(b.sunColor), k);
  env.skyTop.copy(cA.set(a.sky)).lerp(cB.set(b.sky), k);
  env.fogColor.copy(cA.set(a.fog)).lerp(cB.set(b.fog), k);
  env.ambient = THREE.MathUtils.lerp(a.ambient, b.ambient, k);
  env.nightFactor = THREE.MathUtils.lerp(a.night, b.night, k);
}
