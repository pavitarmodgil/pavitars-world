import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { env } from './env.js';

// ---- Floating particles / pollen / fireflies ----
function Particles({ count = 320 }) {
  const ref = useRef();
  const mat = useRef();
  const { positions, speeds } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 70;
      positions[i * 3 + 1] = Math.random() * 22 + 1;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 70;
      speeds[i] = 0.2 + Math.random() * 0.6;
    }
    return { positions, speeds };
  }, [count]);

  useFrame((state, dt) => {
    const arr = ref.current.geometry.attributes.position.array;
    const t = state.clock.elapsedTime;
    for (let i = 0; i < count; i++) {
      arr[i * 3 + 1] += speeds[i] * dt * 0.6;
      arr[i * 3] += Math.sin(t * 0.3 + i) * dt * 0.15;
      if (arr[i * 3 + 1] > 24) arr[i * 3 + 1] = 1;
    }
    ref.current.geometry.attributes.position.needsUpdate = true;
    // fireflies glow at night, dust-motes by day
    if (mat.current) {
      mat.current.color.copy(env.sunColor).lerp(new THREE.Color('#aef0c0'), env.nightFactor);
      mat.current.size = 0.12 + env.nightFactor * 0.12;
      mat.current.opacity = 0.35 + env.nightFactor * 0.5;
    }
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial ref={mat} size={0.14} transparent opacity={0.4} depthWrite={false} sizeAttenuation />
    </points>
  );
}

// ---- Drifting voxel clouds ----
function Clouds() {
  const group = useRef();
  const clouds = useMemo(() => {
    const arr = [];
    let seed = 99;
    const rng = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 10; i++) {
      arr.push({
        x: (rng() - 0.5) * 90,
        y: 22 + rng() * 10,
        z: (rng() - 0.5) * 90,
        s: 2 + rng() * 3,
        puffs: 3 + Math.floor(rng() * 4),
        speed: 0.2 + rng() * 0.3,
        offset: rng() * 100,
      });
    }
    return arr;
  }, []);

  useFrame((state) => {
    if (!group.current) return;
    group.current.children.forEach((c, i) => {
      c.position.x = clouds[i].x + ((state.clock.elapsedTime * clouds[i].speed + clouds[i].offset) % 120) - 60;
    });
  });

  return (
    <group ref={group}>
      {clouds.map((c, i) => (
        <group key={i} position={[c.x, c.y, c.z]}>
          {Array.from({ length: c.puffs }).map((_, p) => (
            <mesh key={p} position={[(p - c.puffs / 2) * c.s * 0.8, Math.sin(p) * 0.6, Math.cos(p) * c.s * 0.5]}>
              <boxGeometry args={[c.s * 1.6, c.s, c.s * 1.2]} />
              <meshStandardMaterial color="#f4f8ff" roughness={1} flatShading transparent opacity={0.92} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

// ---- Distant birds ----
function Birds() {
  const group = useRef();
  const birds = useMemo(
    () =>
      Array.from({ length: 7 }).map((_, i) => ({
        r: 30 + i * 3,
        y: 18 + (i % 3) * 4,
        speed: 0.1 + (i % 4) * 0.03,
        offset: i * 1.3,
      })),
    []
  );
  useFrame((state) => {
    if (!group.current) return;
    const t = state.clock.elapsedTime;
    group.current.children.forEach((b, i) => {
      const d = birds[i];
      const a = t * d.speed + d.offset;
      b.position.set(Math.cos(a) * d.r, d.y + Math.sin(a * 3) * 1.5, Math.sin(a) * d.r);
      b.rotation.y = -a;
      const flap = Math.sin(t * 8 + i) * 0.4;
      b.children[0].rotation.z = flap;
      b.children[1].rotation.z = -flap;
    });
  });
  return (
    <group ref={group}>
      {birds.map((_, i) => (
        <group key={i}>
          <mesh position={[0.3, 0, 0]}>
            <boxGeometry args={[0.6, 0.05, 0.18]} />
            <meshStandardMaterial color="#22262f" />
          </mesh>
          <mesh position={[-0.3, 0, 0]}>
            <boxGeometry args={[0.6, 0.05, 0.18]} />
            <meshStandardMaterial color="#22262f" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export default function Atmosphere() {
  return (
    <>
      <Particles />
      <Clouds />
      <Birds />
    </>
  );
}
