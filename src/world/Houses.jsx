import { createContext, useContext, useEffect, useRef, useMemo, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { HOUSES } from '../data/content.js';
import { voxelTop } from './terrain.js';
import { env } from './env.js';
import { player } from '../player/player.js';
import { consumeInteract } from '../player/input.js';
import { useWorld } from '../store/useWorld.js';

const ACTIVATE = 12;
const INTERACT = 7;

// Each house collects its glowing materials so ONE useFrame updates them all.
const GlowCtx = createContext(null);

function Box({ args, position, rotation, color, rough = 0.85, ...rest }) {
  return (
    <mesh position={position} rotation={rotation} castShadow receiveShadow {...rest}>
      <boxGeometry args={args} />
      <meshStandardMaterial color={color} roughness={rough} flatShading />
    </mesh>
  );
}

// A glowing pane/lamp. Registers its material; the house drives its intensity.
function Glow({ args, position, color = '#ffd27a', boost = 1, geometry = 'box' }) {
  const reg = useContext(GlowCtx);
  const ref = useRef();
  useEffect(() => {
    if (reg) reg(ref, boost);
  }, [reg, boost]);
  return (
    <mesh position={position}>
      {geometry === 'box' ? <boxGeometry args={args} /> : <sphereGeometry args={args} />}
      <meshStandardMaterial ref={ref} color={color} emissive={color} emissiveIntensity={0.2} roughness={0.4} toneMapped={false} />
    </mesh>
  );
}

// ---- Floating beacon icon, identifiable from across the village ----
function BeaconIcon({ type, color, iconRef }) {
  const c = color;
  const mat = (i = 1.8) => <meshStandardMaterial color={c} emissive={c} emissiveIntensity={i} roughness={0.3} toneMapped={false} />;
  let shape = null;
  switch (type) {
    case 'hammer':
      shape = (
        <group rotation={[0, 0, 0.5]}>
          <mesh position={[0, -0.3, 0]}><boxGeometry args={[0.18, 1, 0.18]} />{mat()}</mesh>
          <mesh position={[0, 0.35, 0]}><boxGeometry args={[0.9, 0.35, 0.35]} />{mat()}</mesh>
        </group>
      );
      break;
    case 'brain':
      shape = <mesh><icosahedronGeometry args={[0.6, 1]} />{mat(2.2)}</mesh>;
      break;
    case 'trophy':
      shape = (
        <group>
          <mesh position={[0, 0.2, 0]}><cylinderGeometry args={[0.5, 0.3, 0.6, 12]} />{mat()}</mesh>
          <mesh position={[0, -0.3, 0]}><cylinderGeometry args={[0.18, 0.18, 0.4, 8]} />{mat()}</mesh>
          <mesh position={[0, -0.55, 0]}><boxGeometry args={[0.6, 0.16, 0.6]} />{mat()}</mesh>
        </group>
      );
      break;
    case 'message':
      shape = (
        <group>
          <mesh><boxGeometry args={[1, 0.7, 0.2]} />{mat()}</mesh>
          <mesh position={[-0.25, -0.45, 0]} rotation={[0, 0, 0.6]}><boxGeometry args={[0.3, 0.3, 0.2]} />{mat()}</mesh>
        </group>
      );
      break;
    case 'rocket':
      shape = (
        <group>
          <mesh position={[0, 0.4, 0]}><coneGeometry args={[0.3, 0.6, 12]} />{mat()}</mesh>
          <mesh><cylinderGeometry args={[0.3, 0.3, 0.7, 12]} />{mat()}</mesh>
          <mesh position={[0, -0.6, 0]}><coneGeometry args={[0.4, 0.4, 12]} /><meshStandardMaterial color="#ffb14d" emissive="#ff8a2d" emissiveIntensity={2.2} toneMapped={false} /></mesh>
        </group>
      );
      break;
    case 'gear':
      shape = (
        <group>
          <mesh><torusGeometry args={[0.45, 0.16, 8, 14]} />{mat()}</mesh>
          <mesh><boxGeometry args={[1.1, 0.2, 0.2]} />{mat()}</mesh>
          <mesh><boxGeometry args={[0.2, 0.2, 1.1]} />{mat()}</mesh>
        </group>
      );
      break;
    case 'bulb':
      shape = (
        <group>
          <mesh position={[0, 0.15, 0]}><sphereGeometry args={[0.45, 14, 12]} />{mat(2.2)}</mesh>
          <mesh position={[0, -0.4, 0]}><cylinderGeometry args={[0.2, 0.2, 0.3, 10]} /><meshStandardMaterial color="#cfcfcf" emissive={c} emissiveIntensity={0.4} toneMapped={false} /></mesh>
        </group>
      );
      break;
    case 'telescope':
      shape = (
        <group rotation={[0, 0, -0.6]}>
          <mesh><cylinderGeometry args={[0.22, 0.32, 1.1, 12]} />{mat()}</mesh>
          <mesh position={[0, 0.7, 0]}><cylinderGeometry args={[0.3, 0.22, 0.3, 12]} />{mat()}</mesh>
        </group>
      );
      break;
    default:
      shape = <mesh><octahedronGeometry args={[0.6, 0]} />{mat()}</mesh>;
  }
  return (
    <group ref={iconRef}>
      {shape}
      {/* halo ring so it reads from far away */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.1, 0]}>
        <torusGeometry args={[1.1, 0.04, 6, 28]} />
        <meshBasicMaterial color={c} transparent opacity={0.5} toneMapped={false} />
      </mesh>
    </group>
  );
}

// ---- Entrance: stone pad, lanterns, flowers, welcome sign (faces the lake) ----
function Entrance({ color, name }) {
  return (
    <group position={[0, 0, 3.6]}>
      <Box args={[3.4, 0.12, 2.6]} position={[0, 0.06, 0.6]} color="#9c8a6a" />
      {[-1.5, 1.5].map((x, i) => (
        <group key={i} position={[x, 0, 0.4]}>
          <Box args={[0.16, 1.5, 0.16]} position={[0, 0.75, 0]} color="#3a3026" />
          <Glow args={[0.34, 0.42, 0.34]} position={[0, 1.6, 0]} color="#ffcf7a" boost={0.9} />
        </group>
      ))}
      {/* flower tufts */}
      {[-1.1, -0.5, 0.6, 1.2].map((x, i) => (
        <group key={i} position={[x, 0, 1.5 + (i % 2) * 0.4]}>
          <Box args={[0.08, 0.3, 0.08]} position={[0, 0.15, 0]} color="#4f8f3e" />
          <Box args={[0.18, 0.18, 0.18]} position={[0, 0.34, 0]} color={i % 2 ? '#ff7ca8' : '#ffd86b'} />
        </group>
      ))}
      {/* welcome sign */}
      <group position={[1.9, 0, 1.4]}>
        <Box args={[0.14, 1.1, 0.14]} position={[0, 0.55, 0]} color="#5a3b27" />
        <Box args={[1.3, 0.5, 0.1]} position={[0, 1.0, 0]} color="#c9a86a" />
        <Html center distanceFactor={9} position={[0, 1.0, 0.12]}>
          <div className="welcome-sign" style={{ '--c': color }}>{name}</div>
        </Html>
      </group>
    </group>
  );
}

function Architecture({ house }) {
  const c = house.color;
  switch (house.style) {
    case 'cabin':
      return (
        <group>
          <Box args={[6, 3, 5]} position={[0, 1.5, 0]} color="#caa97a" />
          <Box args={[6.6, 1.6, 3]} position={[0, 3.6, -1]} rotation={[0.5, 0, 0]} color="#8a5a3a" />
          <Box args={[6.6, 1.6, 3]} position={[0, 3.6, 1]} rotation={[-0.5, 0, 0]} color="#8a5a3a" />
          <Box args={[0.8, 1.6, 0.8]} position={[2, 4.2, -1.4]} color="#6b4630" />
          <Glow args={[1.4, 1.4, 0.15]} position={[-1.6, 1.7, 2.55]} color={c} />
          <Glow args={[1.4, 1.4, 0.15]} position={[1.6, 1.7, 2.55]} color={c} />
        </group>
      );
    case 'lab':
      return (
        <group>
          <Box args={[6, 3.4, 6]} position={[0, 1.7, 0]} color="#2a2e3c" rough={0.5} />
          <Box args={[6.4, 0.4, 6.4]} position={[0, 3.5, 0]} color="#1c2029" />
          <Glow args={[5, 0.5, 0.1]} position={[0, 1.2, 3.05]} color={c} boost={1.4} />
          <Glow args={[5, 0.5, 0.1]} position={[0, 2.4, 3.05]} color={c} boost={1.4} />
          <Glow args={[0.1, 2.4, 5]} position={[3.05, 1.7, 0]} color={c} />
          <mesh position={[0, 3.9, 0]}>
            <sphereGeometry args={[1.8, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color={c} transparent opacity={0.32} emissive={c} emissiveIntensity={0.6} />
          </mesh>
        </group>
      );
    case 'workshop':
      return (
        <group>
          <Box args={[8, 3.2, 6]} position={[0, 1.6, 0]} color="#9aa0ac" />
          {[-2.4, 0, 2.4].map((x, i) => (
            <Box key={i} args={[2.4, 1, 6]} position={[x, 3.4, 0]} rotation={[0, 0, 0.5]} color="#b07a3a" />
          ))}
          <Glow args={[4.5, 2, 0.15]} position={[0, 1.6, 3.05]} color={c} boost={1.3} />
        </group>
      );
    case 'hall':
      return (
        <group>
          <Box args={[7, 3.6, 6]} position={[0, 1.8, 0]} color="#e6dcc4" />
          {[-3, -1, 1, 3].map((x, i) => (
            <Box key={i} args={[0.6, 3.6, 0.6]} position={[x, 1.8, 3.2]} color="#cdbf9e" />
          ))}
          <Box args={[7.6, 1.4, 3.2]} position={[0, 4.4, -1]} rotation={[0.45, 0, 0]} color="#b8983f" />
          <Box args={[7.6, 1.4, 3.2]} position={[0, 4.4, 1]} rotation={[-0.45, 0, 0]} color="#b8983f" />
          <Glow args={[2, 2.4, 0.15]} position={[0, 1.7, 3.0]} color={c} />
        </group>
      );
    case 'garage':
      return (
        <group>
          <Box args={[7, 3, 6]} position={[0, 1.5, 0]} color="#46506a" rough={0.6} />
          <Box args={[7.2, 0.5, 6.2]} position={[0, 3.2, 0]} color="#2f3650" />
          <Glow args={[5, 2.2, 0.15]} position={[0, 1.5, 3.05]} color={c} boost={1.4} />
          <Box args={[3, 1, 1.6]} position={[0, 0.6, 0]} color="#20263a" />
          <Box args={[1.8, 0.8, 1.4]} position={[0, 1.4, 0]} color="#20263a" />
        </group>
      );
    case 'tower':
      return (
        <group>
          <Box args={[3.4, 9, 3.4]} position={[0, 4.5, 0]} color="#d8c0cf" />
          <Box args={[4, 0.6, 4]} position={[0, 9, 0]} color="#b892a8" />
          <Glow args={[2.4, 1.4, 0.12]} position={[0, 7.4, 1.75]} color={c} boost={1.6} />
          <Glow args={[0.12, 5, 1.4]} position={[1.75, 4.5, 0]} color={c} />
          <mesh position={[0, 10, 0]}>
            <octahedronGeometry args={[0.9, 0]} />
            <meshStandardMaterial color={c} emissive={c} emissiveIntensity={2.4} toneMapped={false} />
          </mesh>
        </group>
      );
    case 'dome':
      return (
        <group>
          {[[4.4, 0.2], [3.6, 1.4], [2.6, 2.4], [1.4, 3.1]].map(([r, y], i) => (
            <mesh key={i} position={[0, y, 0]} castShadow>
              <cylinderGeometry args={[r, r + 0.3, 1.2, 8]} />
              <meshStandardMaterial color={i % 2 ? '#cfeee6' : '#bfe6dc'} emissive={c} emissiveIntensity={0.25} roughness={0.5} flatShading />
            </mesh>
          ))}
          <mesh position={[0, 3.7, 0]}>
            <icosahedronGeometry args={[0.8, 0]} />
            <meshStandardMaterial color={c} emissive={c} emissiveIntensity={2} toneMapped={false} />
          </mesh>
          <Glow args={[1.4, 1.6, 0.12]} position={[0, 1, 4.3]} color={c} boost={1.4} />
        </group>
      );
    case 'observatory':
      return (
        <group>
          <Box args={[5, 4, 5]} position={[0, 2, 0]} color="#8c93a8" />
          <mesh position={[0, 4.6, 0]} castShadow>
            <sphereGeometry args={[2.6, 18, 12]} />
            <meshStandardMaterial color="#aab2c8" roughness={0.6} flatShading />
          </mesh>
          <Box args={[0.7, 2.6, 2.8]} position={[0, 5, 1.4]} rotation={[-0.5, 0, 0]} color="#2a2f3e" />
          <Glow args={[3, 1.2, 0.12]} position={[0, 1.8, 2.55]} color={c} boost={1.4} />
        </group>
      );
    default:
      return null;
  }
}

function House({ house }) {
  const groundY = useMemo(() => voxelTop(house.pos[0], house.pos[1]), [house]);
  const faceCenter = useMemo(() => Math.atan2(-house.pos[0], -house.pos[1]), [house]);
  const glows = useRef([]);
  const register = useMemo(() => (ref, boost) => glows.current.push({ ref, boost }), []);

  const track = useRef(0);
  const doorRef = useRef();
  const beam = useRef();
  const wrapper = useRef();
  const iconRef = useRef();
  const open = useWorld((s) => s.openHouse === house.id);
  const near = useWorld((s) => s.nearHouse === house.id);
  const [risen, setRisen] = useState(!house.hidden);

  useFrame((state, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05);
    const dist = Math.hypot(player.pos.x - house.pos[0], player.pos.z - house.pos[1]);
    track.current = THREE.MathUtils.damp(track.current, dist < ACTIVATE ? 1 : 0, 4, dt);

    const glow = Math.max(track.current * 0.7, env.nightFactor);
    for (const g of glows.current) {
      if (g.ref.current) g.ref.current.emissiveIntensity = 0.18 + glow * 2.6 * g.boost;
    }

    if (house.hidden && !risen && dist < ACTIVATE + 2) setRisen(true);
    if (wrapper.current) {
      wrapper.current.position.y = THREE.MathUtils.damp(wrapper.current.position.y, risen ? 0 : -5.5, 2.2, dt);
    }
    if (doorRef.current) {
      doorRef.current.rotation.y = THREE.MathUtils.damp(doorRef.current.rotation.y, open ? -Math.PI / 2.2 : 0, 6, dt);
    }
    if (iconRef.current) {
      const t = state.clock.elapsedTime;
      iconRef.current.position.y = Math.sin(t * 1.3 + house.pos[0]) * 0.35;
      iconRef.current.rotation.y = t * 0.7;
    }
    if (beam.current) {
      const want = open || (house.hidden && risen && track.current > 0.5) ? 1 : 0;
      const s = THREE.MathUtils.damp(beam.current.scale.x, want, 3, dt);
      beam.current.scale.set(s, 1, s);
      beam.current.visible = s > 0.02;
      beam.current.material.opacity = s * 0.45;
      beam.current.rotation.y = state.clock.elapsedTime * 0.6;
    }
  });

  // roof height for icon placement (rough per style)
  const iconY = house.style === 'tower' ? 12.5 : house.style === 'observatory' ? 8.5 : 6.2;

  return (
    <group position={[house.pos[0], groundY, house.pos[1]]} rotation={[0, faceCenter, 0]}>
      <GlowCtx.Provider value={register}>
        <group ref={wrapper} position={[0, house.hidden ? -5.5 : 0, 0]}>
          <Architecture house={house} />
          <group ref={doorRef} position={[-1, 0.05, 2.9]}>
            <Box args={[2, 2.4, 0.18]} position={[1, 1.2, 0]} color="#3a2e26" />
          </group>
          <Entrance color={house.color} name={house.name} />
        </group>
      </GlowCtx.Provider>

      {/* floating beacon icon — visible from across the village */}
      <group position={[0, iconY, 0]}>
        <BeaconIcon type={house.icon} color={house.color} iconRef={iconRef} />
      </group>

      {/* reveal beam */}
      <mesh ref={beam} position={[0, 16, 0]} visible={false}>
        <cylinderGeometry args={[1.2, 1.2, 32, 16, 1, true]} />
        <meshBasicMaterial color={house.color} transparent opacity={0} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} />
      </mesh>

      {near && !open && (
        <Html center distanceFactor={15} position={[0, iconY - 2, 0]}>
          <div className="house-prompt" style={{ '--c': house.color }}>
            <b>{house.name}</b>
            <small>press E</small>
          </div>
        </Html>
      )}
    </group>
  );
}

function HouseSystem() {
  const setNear = useWorld((s) => s.setNear);
  const toggleHouse = useWorld((s) => s.toggleHouse);

  useFrame(() => {
    let bestId = null;
    let best = INTERACT;
    for (const h of HOUSES) {
      const d = Math.hypot(player.pos.x - h.pos[0], player.pos.z - h.pos[1]);
      if (d < best) {
        best = d;
        bestId = h.id;
      }
    }
    setNear(bestId);
    if (consumeInteract() && bestId) {
      player.interacting = 0.6;
      toggleHouse(bestId);
    }
  });
  return null;
}

export default function Houses() {
  return (
    <group>
      <HouseSystem />
      {HOUSES.map((h) => (
        <House key={h.id} house={h} />
      ))}
    </group>
  );
}
