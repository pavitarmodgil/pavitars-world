import { useMemo, useRef, useLayoutEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { voxelTop, WATER_LEVEL, LAKE_R } from './terrain.js';
import { HOUSES } from '../data/content.js';
import { env } from './env.js';

// Cheap global wind injected into a standard material (one material, instanced).
function windMaterial(color, amp = 0.12) {
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.9, flatShading: true });
  mat.userData.uTime = { value: 0 };
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = mat.userData.uTime;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uTime;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
         vec4 wp = modelMatrix * instanceMatrix * vec4(position,1.0);
         float m = smoothstep(0.0, 1.0, position.y);
         transformed.x += sin(uTime*1.6 + wp.x*0.5 + wp.z*0.4) * ${amp.toFixed(3)} * m;`
      );
  };
  return mat;
}

// Deterministic scatter over valid grass (avoids lake, houses, snow/rock).
function scatter(count, seed0, { rMin = LAKE_R + 1.5, rMax = 30, topMin = WATER_LEVEL + 0.6, topMax = 9 } = {}) {
  let seed = seed0;
  const rng = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const arr = [];
  let tries = 0;
  while (arr.length < count && tries < count * 30) {
    tries++;
    const x = (rng() - 0.5) * rMax * 2;
    const z = (rng() - 0.5) * rMax * 2;
    const d = Math.hypot(x, z);
    if (d < rMin || d > rMax) continue;
    let nearHouse = false;
    for (const h of HOUSES) if ((x - h.pos[0]) ** 2 + (z - h.pos[1]) ** 2 < 22) { nearHouse = true; break; }
    if (nearHouse) continue;
    const top = voxelTop(x, z);
    if (top < topMin || top > topMax) continue;
    arr.push({ x, z, top, s: 0.6 + rng() * 0.8, r: rng() * Math.PI });
  }
  return arr;
}

function useInstances(ref, items, build) {
  useLayoutEffect(() => {
    const d = new THREE.Object3D();
    items.forEach((p, i) => {
      build(d, p);
      d.updateMatrix();
      ref.current.setMatrixAt(i, d.matrix);
    });
    ref.current.instanceMatrix.needsUpdate = true;
  }, [items, build]);
}

export default function Decorations() {
  const grassRef = useRef();
  const bushRef = useRef();
  const pebbleRef = useRef();
  const flowerARef = useRef();
  const flowerBRef = useRef();
  const rockRef = useRef();

  const grassMat = useMemo(() => windMaterial('#5c9a45', 0.16), []);
  const bushMat = useMemo(() => windMaterial('#4f8f3e', 0.06), []);

  const grass = useMemo(() => scatter(210, 11), []);
  const bushes = useMemo(() => scatter(52, 23), []);
  const pebbles = useMemo(() => scatter(50, 37), []);
  const flowersA = useMemo(() => scatter(36, 53), []);
  const flowersB = useMemo(() => scatter(36, 71), []);
  // boulders sit further out on the hill slopes as natural landmarks
  const rocks = useMemo(() => scatter(26, 87, { rMin: 22, rMax: 46, topMax: 12 }), []);

  useInstances(grassRef, grass, (d, p) => {
    d.position.set(p.x, p.top + 0.35 * p.s, p.z);
    d.scale.set(0.14, 0.7 * p.s, 0.14);
    d.rotation.set(0, p.r, 0);
  });
  useInstances(bushRef, bushes, (d, p) => {
    d.position.set(p.x, p.top + 0.4 * p.s, p.z);
    d.scale.setScalar(0.8 * p.s);
    d.rotation.set(0, p.r, 0);
  });
  useInstances(pebbleRef, pebbles, (d, p) => {
    d.position.set(p.x, p.top + 0.12, p.z);
    d.scale.set(0.4 * p.s, 0.22 * p.s, 0.4 * p.s);
    d.rotation.set(0, p.r, 0);
  });
  useInstances(flowerARef, flowersA, (d, p) => {
    d.position.set(p.x, p.top + 0.28, p.z);
    d.scale.setScalar(0.5 + p.s * 0.3);
    d.rotation.set(0, p.r, 0);
  });
  useInstances(flowerBRef, flowersB, (d, p) => {
    d.position.set(p.x, p.top + 0.28, p.z);
    d.scale.setScalar(0.5 + p.s * 0.3);
    d.rotation.set(0, p.r, 0);
  });
  useInstances(rockRef, rocks, (d, p) => {
    d.position.set(p.x, p.top + 0.25 * p.s, p.z);
    d.scale.set(0.9 * p.s, 0.7 * p.s, 1.1 * p.s); // squashed, uneven boulders
    d.rotation.set(p.r * 0.3, p.r, p.r * 0.2);
  });

  useFrame((_, dt) => {
    grassMat.userData.uTime.value += dt;
    bushMat.userData.uTime.value += dt;
  });

  return (
    <group>
      <instancedMesh ref={grassRef} args={[undefined, grassMat, grass.length]}>
        <boxGeometry args={[1, 1, 1]} />
      </instancedMesh>
      <instancedMesh ref={bushRef} args={[undefined, bushMat, bushes.length]}>
        <boxGeometry args={[1, 1, 1]} />
      </instancedMesh>
      <instancedMesh ref={pebbleRef} args={[undefined, undefined, pebbles.length]} receiveShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#9a9aa2" roughness={1} flatShading />
      </instancedMesh>
      <instancedMesh ref={flowerARef} args={[undefined, undefined, flowersA.length]}>
        <boxGeometry args={[0.3, 0.3, 0.3]} />
        <meshStandardMaterial color="#ff7ca8" emissive="#ff7ca8" emissiveIntensity={0.25} roughness={0.7} flatShading />
      </instancedMesh>
      <instancedMesh ref={flowerBRef} args={[undefined, undefined, flowersB.length]}>
        <boxGeometry args={[0.3, 0.3, 0.3]} />
        <meshStandardMaterial color="#ffd86b" emissive="#ffd86b" emissiveIntensity={0.25} roughness={0.7} flatShading />
      </instancedMesh>
      <instancedMesh ref={rockRef} args={[undefined, undefined, rocks.length]} castShadow receiveShadow>
        <icosahedronGeometry args={[0.7, 0]} />
        <meshStandardMaterial color="#7c7e89" roughness={1} flatShading />
      </instancedMesh>

      <FenceRing />
      <PathLanterns />
    </group>
  );
}

// Fence ring around the lakeside promenade.
function FenceRing() {
  const postRef = useRef();
  const railRef = useRef();
  const N = 44;
  const R = 13.4;
  const posts = useMemo(() => {
    const a = [];
    for (let i = 0; i < N; i++) a.push((i / N) * Math.PI * 2);
    return a;
  }, []);
  useInstances(postRef, posts, (d, ang) => {
    const x = Math.cos(ang) * R;
    const z = Math.sin(ang) * R;
    d.position.set(x, voxelTop(x, z) + 0.5, z);
    d.scale.set(0.18, 1, 0.18);
    d.rotation.set(0, 0, 0);
  });
  useInstances(railRef, posts, (d, ang) => {
    const next = ang + (Math.PI * 2) / N / 2;
    const x = Math.cos(next) * R;
    const z = Math.sin(next) * R;
    d.position.set(x, voxelTop(x, z) + 0.7, z);
    d.scale.set(0.1, 0.1, ((2 * Math.PI * R) / N) * 1.05);
    d.rotation.set(0, -next + Math.PI / 2, 0);
  });
  return (
    <group>
      <instancedMesh ref={postRef} args={[undefined, undefined, N]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#6b4a2e" roughness={1} flatShading />
      </instancedMesh>
      <instancedMesh ref={railRef} args={[undefined, undefined, N]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#5a3b27" roughness={1} flatShading />
      </instancedMesh>
    </group>
  );
}

// A few warm lanterns along the paths that glow at night (gated point lights).
function PathLanterns() {
  const lamps = useRef([]);
  const lights = useRef([]);
  const spots = useMemo(() => {
    const a = [];
    const R = 13.2;
    for (let i = 0; i < 2; i++) {
      const ang = Math.PI / 4 + (i / 2) * Math.PI * 2;
      const x = Math.cos(ang) * R;
      const z = Math.sin(ang) * R;
      a.push([x, voxelTop(x, z), z]);
    }
    return a;
  }, []);
  useFrame((s) => {
    const g = env.nightFactor;
    for (let i = 0; i < spots.length; i++) {
      const flick = 0.85 + Math.sin(s.clock.elapsedTime * 8 + i * 1.7) * 0.12;
      if (lamps.current[i]) lamps.current[i].emissiveIntensity = (0.3 + g * 2.2) * flick;
      if (lights.current[i]) lights.current[i].intensity = g * 4 * flick;
    }
  });
  return (
    <group>
      {spots.map(([x, y, z], i) => (
        <group key={i} position={[x, y, z]}>
          <mesh position={[0, 1.1, 0]} castShadow>
            <boxGeometry args={[0.18, 2.2, 0.18]} />
            <meshStandardMaterial color="#3a3026" roughness={1} />
          </mesh>
          <mesh position={[0, 2.3, 0]}>
            <boxGeometry args={[0.4, 0.5, 0.4]} />
            <meshStandardMaterial ref={(el) => (lamps.current[i] = el)} color="#ffcf7a" emissive="#ffb14d" emissiveIntensity={0.4} toneMapped={false} />
          </mesh>
          <pointLight ref={(el) => (lights.current[i] = el)} color="#ffb45a" distance={12} decay={2} position={[0, 2.3, 0]} intensity={0} />
        </group>
      ))}
    </group>
  );
}
