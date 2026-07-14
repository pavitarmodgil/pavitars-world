import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { voxelTop, WATER_LEVEL, BRIDGES, BRIDGE_Y, LAKE_R } from './terrain.js';
import { env } from './env.js';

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

export default function Landmarks() {
  return (
    <group>
      <Lakeside />
      <Bridges />
      <Windmill />
    </group>
  );
}
