import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { voxelTop, WATER_LEVEL, BRIDGES, BRIDGE_Y, LAKE_R } from './terrain.js';
import { env } from './env.js';
import { useWorld } from '../store/useWorld.js';

function Box({ args, position, rotation, color, emissive, emissiveIntensity = 0, ...rest }) {
  return (
    <mesh position={position} rotation={rotation} castShadow receiveShadow {...rest}>
      <boxGeometry args={args} />
      <meshStandardMaterial color={color} emissive={emissive} emissiveIntensity={emissiveIntensity} roughness={0.85} flatShading />
    </mesh>
  );
}

// ---- Lakeside: dock, boat, reeds, lily pads, a signpost ----
function Lakeside() {
  const lamp = useRef();
  const light = useRef();
  useFrame((s) => {
    const g = env.nightFactor;
    const flick = 0.85 + Math.sin(s.clock.elapsedTime * 9) * 0.12;
    if (lamp.current) lamp.current.emissiveIntensity = (0.3 + g * 2) * flick;
    if (light.current) light.current.intensity = g * 5 * flick;
  });

  const reeds = useMemo(() => {
    const arr = [];
    let seed = 91;
    const rng = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2 + rng() * 0.2;
      const r = LAKE_R - 0.3 + rng() * 1.2;
      arr.push([Math.cos(a) * r, Math.sin(a) * r, rng()]);
    }
    return arr;
  }, []);

  return (
    <group>
      {/* dock reaching over the lake from the east promenade */}
      <group position={[LAKE_R + 1.5, WATER_LEVEL, 0]}>
        <Box args={[6, 0.18, 2]} position={[-1.5, 0.3, 0]} color="#7c5736" />
        {[-3.5, -1.5, 0.5].map((x, i) => (
          <Box key={i} args={[0.2, 1.4, 0.2]} position={[x, -0.4, 0.8]} color="#5a3b27" />
        ))}
        {[-3.5, -1.5, 0.5].map((x, i) => (
          <Box key={`b${i}`} args={[0.2, 1.4, 0.2]} position={[x, -0.4, -0.8]} color="#5a3b27" />
        ))}
        {/* end lantern */}
        <group position={[1, 0, 0]}>
          <Box args={[0.16, 1.4, 0.16]} position={[0, 1, 0]} color="#3a3026" />
          <mesh position={[0, 1.9, 0]}>
            <boxGeometry args={[0.4, 0.5, 0.4]} />
            <meshStandardMaterial ref={lamp} color="#ffcf7a" emissive="#ffb14d" emissiveIntensity={0.4} toneMapped={false} />
          </mesh>
          <pointLight ref={light} color="#ffb45a" distance={14} decay={2} position={[0, 1.9, 0]} intensity={0} />
        </group>
        {/* little boat */}
        <group position={[-5, -0.2, 0.2]} rotation={[0, 0.3, 0]}>
          <Box args={[2.2, 0.5, 1]} position={[0, 0, 0]} color="#8a5a3a" />
          <Box args={[1.6, 0.3, 0.6]} position={[0, 0.3, 0]} color="#2a2018" />
        </group>
      </group>

      {/* reeds + lily pads around the shore */}
      {reeds.map(([x, z, r], i) => (
        <group key={i} position={[x, WATER_LEVEL, z]}>
          {r > 0.5 ? (
            <>
              <Box args={[0.08, 1 + r, 0.08]} position={[0, (1 + r) / 2, 0]} color="#5c8a3a" />
              <Box args={[0.08, 0.8, 0.08]} position={[0.18, 0.4, 0.1]} color="#6c9a45" />
            </>
          ) : (
            <mesh rotation-x={-Math.PI / 2} position={[0, 0.02, 0]}>
              <circleGeometry args={[0.4 + r, 7]} />
              <meshStandardMaterial color="#3f7a4a" roughness={0.8} />
            </mesh>
          )}
        </group>
      ))}

      {/* signpost at a path junction */}
      <group position={[7, voxelTop(7, 7), 7]}>
        <Box args={[0.2, 2.4, 0.2]} position={[0, 1.2, 0]} color="#5a3b27" />
        <Box args={[1.6, 0.5, 0.15]} position={[0.7, 1.9, 0]} color="#c9a86a" />
        <Box args={[1.6, 0.5, 0.15]} position={[-0.7, 1.4, 0]} color="#c9a86a" />
      </group>
    </group>
  );
}

// ---- Bridge railings (matches the baked walkway across the lake) ----
function Bridges() {
  return (
    <group>
      {BRIDGES.map((b, i) => (
        <group key={i} position={[b.x, BRIDGE_Y, b.z]}>
          {[-b.hw, b.hw].map((side, j) => (
            <group key={j}>
              <Box args={[0.18, 0.7, b.hl * 2]} position={[side, 0.5, 0]} color="#6b4a2e" />
              {Array.from({ length: 6 }).map((_, k) => (
                <Box key={k} args={[0.22, 0.9, 0.22]} position={[side, 0.4, -b.hl + (k * b.hl * 2) / 5]} color="#5a3b27" />
              ))}
            </group>
          ))}
          <Box args={[b.hw * 2, 0.16, b.hl * 2]} position={[0, 0.05, 0]} color="#7c5736" />
        </group>
      ))}
    </group>
  );
}

function Windmill() {
  const blades = useRef();
  const p = useMemo(() => [26, voxelTop(26, -18), -18], []);
  useFrame((_, dt) => {
    if (blades.current) blades.current.rotation.z += dt * 0.6;
  });
  return (
    <group position={p}>
      <Box args={[2.4, 6, 2.4]} position={[0, 3, 0]} color="#cdbf9e" />
      <Box args={[2.8, 1, 2.8]} position={[0, 6.2, 0]} color="#8a5a3a" />
      <group ref={blades} position={[0, 4.5, 1.6]}>
        {[0, 1, 2, 3].map((i) => (
          <Box key={i} args={[0.4, 4, 0.15]} rotation={[0, 0, (i * Math.PI) / 2]} color="#e6dcc4" />
        ))}
      </group>
    </group>
  );
}

function Waterfall() {
  const strands = useRef([]);
  const p = useMemo(() => [-24, voxelTop(-24, -12), -12], []);
  useFrame((_, dt) => {
    strands.current.forEach((m) => {
      if (!m) return;
      m.position.y -= dt * 6;
      if (m.position.y < 0) m.position.y += 7;
    });
  });
  return (
    <group position={p}>
      {Array.from({ length: 6 }).map((_, i) => (
        <mesh key={i} ref={(el) => (strands.current[i] = el)} position={[(i % 3) * 0.5 - 0.5, i % 7, i < 3 ? 0 : 0.4]}>
          <boxGeometry args={[0.4, 1.6, 0.3]} />
          <meshStandardMaterial color="#bfe9f5" emissive="#7cc5ff" emissiveIntensity={0.4} transparent opacity={0.75} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

function FloatingIslands() {
  const revealed = useWorld((s) => s.islandsRevealed);
  const group = useRef();
  const islands = useMemo(
    () => [
      { p: [-22, 30, 22], s: 1.2 },
      { p: [20, 36, 26], s: 0.9 },
      { p: [-6, 40, -26], s: 1.1 },
    ],
    []
  );
  useFrame((state, dt) => {
    if (!group.current) return;
    const sc = THREE.MathUtils.damp(group.current.scale.x, revealed ? 1 : 0, 2, dt);
    group.current.scale.setScalar(Math.max(0.0001, sc));
    group.current.visible = sc > 0.01;
    group.current.children.forEach((c, i) => {
      c.position.y = islands[i].p[1] + Math.sin(state.clock.elapsedTime * 0.5 + i) * 0.8;
      c.rotation.y += dt * 0.05;
    });
  });
  return (
    <group ref={group} scale={0.0001}>
      {islands.map((isl, i) => (
        <group key={i} position={isl.p} scale={isl.s}>
          <Box args={[6, 1.4, 6]} color="#6cae51" />
          <Box args={[4.4, 1.4, 4.4]} position={[0, -1.2, 0]} color="#8a6b46" />
          <Box args={[2.4, 1.2, 2.4]} position={[0, -2.2, 0]} color="#7c5736" />
          <Box args={[1, 1.4, 1]} position={[0, 1.4, 0]} color="#d8dce6" />
          <mesh position={[0, 2.6, 0]}>
            <octahedronGeometry args={[0.6, 0]} />
            <meshStandardMaterial color="#7cc5ff" emissive="#7cc5ff" emissiveIntensity={2} toneMapped={false} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Portal() {
  const ring = useRef();
  const swirl = useRef();
  const p = useMemo(() => [-30, voxelTop(-30, -26) + 3, -26], []);
  useFrame((state, dt) => {
    if (ring.current) ring.current.rotation.z += dt * 0.3;
    if (swirl.current) {
      swirl.current.rotation.z -= dt * 1.2;
      swirl.current.material.emissiveIntensity = 1.5 + Math.sin(state.clock.elapsedTime * 2) * 0.5;
    }
  });
  return (
    <group position={p}>
      <mesh ref={ring}>
        <torusGeometry args={[3, 0.5, 8, 24]} />
        <meshStandardMaterial color="#2a2233" emissive="#ff7cc5" emissiveIntensity={0.6} roughness={0.4} />
      </mesh>
      <mesh ref={swirl}>
        <circleGeometry args={[2.6, 24]} />
        <meshStandardMaterial color="#ff7cc5" emissive="#b85cff" emissiveIntensity={1.6} transparent opacity={0.7} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
      <pointLight color="#ff7cc5" distance={18} intensity={3} />
    </group>
  );
}

// ---- Central beacon erupting from the lake (opening awe moment) ----
function CentralBeacon() {
  const fired = useWorld((s) => s.beaconFired);
  const beam = useRef();
  const ring = useRef();
  const t = useRef(0);
  useFrame((_, dt) => {
    if (!fired) return;
    t.current += dt;
    const k = t.current;
    if (beam.current) {
      const grow = THREE.MathUtils.clamp(k * 2, 0, 1);
      const fade = THREE.MathUtils.clamp(1 - (k - 1.5) * 0.6, 0, 1);
      beam.current.scale.set(grow, 1, grow);
      beam.current.material.opacity = fade * 0.7;
      beam.current.visible = fade > 0.01;
    }
    if (ring.current) {
      const r = k * 18;
      ring.current.scale.set(r, r, r);
      ring.current.material.opacity = THREE.MathUtils.clamp(1 - k * 0.5, 0, 1);
      ring.current.visible = ring.current.material.opacity > 0.01;
    }
  });
  return (
    <group position={[0, WATER_LEVEL, 0]}>
      <mesh ref={beam} position={[0, 40, 0]} visible={false}>
        <cylinderGeometry args={[1.6, 2.4, 80, 20, 1, true]} />
        <meshBasicMaterial color="#ffe9b0" transparent opacity={0} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh ref={ring} position={[0, 0.4, 0]} rotation-x={-Math.PI / 2} visible={false}>
        <ringGeometry args={[0.9, 1, 40]} />
        <meshBasicMaterial color="#ffe9b0" transparent opacity={0} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  );
}

export default function Landmarks() {
  return (
    <group>
      <Lakeside />
      <Bridges />
      <Windmill />
      <Waterfall />
      <FloatingIslands />
      <Portal />
      <CentralBeacon />
    </group>
  );
}
