import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { voxelTop, WATER_LEVEL, BRIDGES, BRIDGE_Y } from './terrain.js';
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

// ---- Village plaza: well, signpost, banners, lanterns ----
function Plaza() {
  const y = useMemo(() => voxelTop(0, 0), []);
  const lampRefs = useRef([]);
  useFrame((s) => {
    const g = env.nightFactor;
    lampRefs.current.forEach((l, i) => {
      if (l) l.intensity = g * 5 * (0.85 + Math.sin(s.clock.elapsedTime * 9 + i) * 0.12);
    });
  });
  const lamps = [
    [4, 4],
    [-4, 4],
    [4, -4],
    [-4, -4],
  ];
  return (
    <group position={[0, y, 0]}>
      {/* central well / fountain */}
      <Box args={[2.4, 0.6, 2.4]} position={[0, 0.3, 0]} color="#8a8f9c" />
      <mesh position={[0, 0.62, 0]} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[1, 20]} />
        <meshStandardMaterial color="#3f9fc0" metalness={0.4} roughness={0.1} />
      </mesh>
      <Box args={[0.3, 1.8, 0.3]} position={[-1, 1.5, -1]} color="#6b4a2e" />
      <Box args={[0.3, 1.8, 0.3]} position={[1, 1.5, 1]} color="#6b4a2e" />
      <Box args={[2.6, 0.3, 0.4]} position={[0, 2.5, 0]} color="#6b4a2e" rotation={[0, Math.PI / 4, 0]} />
      {/* signpost */}
      <Box args={[0.2, 2.4, 0.2]} position={[5, 1.2, 5]} color="#5a3b27" />
      <Box args={[1.6, 0.5, 0.15]} position={[5.7, 1.9, 5]} color="#c9a86a" />
      <Box args={[1.6, 0.5, 0.15]} position={[4.3, 1.4, 5]} color="#c9a86a" />
      {/* lanterns */}
      {lamps.map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <Box args={[0.18, 2.2, 0.18]} position={[0, 1.1, 0]} color="#3a3026" />
          <mesh position={[0, 2.3, 0]}>
            <boxGeometry args={[0.4, 0.5, 0.4]} />
            <meshStandardMaterial color="#ffcf7a" emissive="#ffb14d" emissiveIntensity={1.4} />
          </mesh>
          <pointLight ref={(el) => (lampRefs.current[i] = el)} color="#ffb45a" distance={12} decay={2} position={[0, 2.3, 0]} intensity={0} />
        </group>
      ))}
    </group>
  );
}

// ---- Bridge railings matching the baked-in walkways ----
function Bridges() {
  return (
    <group>
      {BRIDGES.map((b, i) => (
        <group key={i} position={[b.x, BRIDGE_Y, b.z]}>
          {[-b.hw, b.hw].map((side, j) => (
            <group key={j}>
              <Box args={[0.18, 0.7, b.hl * 2]} position={[side, 0.5, 0]} color="#6b4a2e" />
              {Array.from({ length: 5 }).map((_, k) => (
                <Box key={k} args={[0.22, 0.9, 0.22]} position={[side, 0.4, -b.hl + (k * b.hl * 2) / 4]} color="#5a3b27" />
              ))}
            </group>
          ))}
          <Box args={[b.hw * 2, 0.16, b.hl * 2]} position={[0, 0.05, 0]} color="#7c5736" />
        </group>
      ))}
    </group>
  );
}

// ---- Windmill on a hill ----
function Windmill() {
  const blades = useRef();
  const p = useMemo(() => [28, voxelTop(28, -22), -22], []);
  useFrame((_, dt) => {
    if (blades.current) blades.current.rotation.z += dt * 0.6;
  });
  return (
    <group position={p}>
      <Box args={[2.4, 6, 2.4]} position={[0, 3, 0]} color="#cdbf9e" />
      <Box args={[2.8, 1, 2.8]} position={[0, 6.2, 0]} color="#8a5a3a" />
      <group ref={blades} position={[0, 4.5, 1.6]}>
        {[0, 1, 2, 3].map((i) => (
          <Box key={i} args={[0.4, 4, 0.15]} position={[0, 0, 0]} rotation={[0, 0, (i * Math.PI) / 2]} color="#e6dcc4" />
        ))}
      </group>
    </group>
  );
}

// ---- Waterfall pouring off the mountain into the lake ----
function Waterfall() {
  const strands = useRef([]);
  useFrame((_, dt) => {
    strands.current.forEach((m) => {
      if (!m) return;
      m.position.y -= dt * 6;
      if (m.position.y < 0) m.position.y += 7;
    });
  });
  return (
    <group position={[-18, WATER_LEVEL, -2]}>
      {Array.from({ length: 8 }).map((_, i) => (
        <mesh key={i} ref={(el) => (strands.current[i] = el)} position={[(i % 4) * 0.5 - 0.75, (i % 7), (i < 4 ? 0 : 0.4)]}>
          <boxGeometry args={[0.4, 1.6, 0.3]} />
          <meshStandardMaterial color="#bfe9f5" emissive="#7cc5ff" emissiveIntensity={0.4} transparent opacity={0.75} />
        </mesh>
      ))}
      {/* foam pool */}
      <mesh position={[0, 0.1, 0.2]} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[2, 16]} />
        <meshStandardMaterial color="#eaf6ff" transparent opacity={0.6} />
      </mesh>
    </group>
  );
}

// ---- Floating islands (the reveal) ----
function FloatingIslands() {
  const revealed = useWorld((s) => s.islandsRevealed);
  const group = useRef();
  const islands = useMemo(
    () => [
      { p: [-22, 30, 22], s: 1.2 },
      { p: [18, 36, 28], s: 0.9 },
      { p: [-4, 40, -26], s: 1.1 },
    ],
    []
  );
  useFrame((state, dt) => {
    if (!group.current) return;
    const target = revealed ? 1 : 0;
    const sc = THREE.MathUtils.damp(group.current.scale.x, target, 2, dt);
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
          <Box args={[6, 1.4, 6]} position={[0, 0, 0]} color="#6cae51" />
          <Box args={[4.4, 1.4, 4.4]} position={[0, -1.2, 0]} color="#8a6b46" />
          <Box args={[2.4, 1.2, 2.4]} position={[0, -2.2, 0]} color="#7c5736" />
          {/* a little glowing shrine */}
          <Box args={[1, 1.4, 1]} position={[0, 1.4, 0]} color="#d8dce6" />
          <mesh position={[0, 2.6, 0]}>
            <octahedronGeometry args={[0.6, 0]} />
            <meshStandardMaterial color="#7cc5ff" emissive="#7cc5ff" emissiveIntensity={2} />
          </mesh>
          {/* hanging vines / waterfall wisp */}
          <Box args={[0.6, 3, 0.6]} position={[2, -2.5, 1]} color="#7cc5ff" emissive="#7cc5ff" emissiveIntensity={0.3} />
        </group>
      ))}
    </group>
  );
}

// ---- Distant portal landmark ----
function Portal() {
  const ring = useRef();
  const swirl = useRef();
  const p = useMemo(() => [-34, voxelTop(-34, -30) + 3, -30], []);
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
        <meshStandardMaterial color="#ff7cc5" emissive="#b85cff" emissiveIntensity={1.6} transparent opacity={0.7} side={THREE.DoubleSide} />
      </mesh>
      <pointLight color="#ff7cc5" distance={20} intensity={4} />
    </group>
  );
}

// ---- Central beacon: the opening awe moment ----
function CentralBeacon() {
  const fired = useWorld((s) => s.beaconFired);
  const beam = useRef();
  const ring = useRef();
  const t = useRef(0);
  const y = useMemo(() => voxelTop(0, 0), []);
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
    <group position={[0, y, 0]}>
      <mesh ref={beam} position={[0, 40, 0]} visible={false}>
        <cylinderGeometry args={[1.6, 2.4, 80, 20, 1, true]} />
        <meshBasicMaterial color="#ffe9b0" transparent opacity={0} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <mesh ref={ring} position={[0, 0.4, 0]} rotation-x={-Math.PI / 2} visible={false}>
        <ringGeometry args={[0.9, 1, 40]} />
        <meshBasicMaterial color="#ffe9b0" transparent opacity={0} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
    </group>
  );
}

export default function Landmarks() {
  return (
    <group>
      <Plaza />
      <Bridges />
      <Windmill />
      <Waterfall />
      <FloatingIslands />
      <Portal />
      <CentralBeacon />
    </group>
  );
}
