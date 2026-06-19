import { useRef, useMemo, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, Float } from '@react-three/drei';
import * as THREE from 'three';
import { HOUSES } from '../data/content.js';
import { voxelTop } from './terrain.js';
import { env } from './env.js';
import { player } from '../player/player.js';
import { consumeInteract } from '../player/input.js';
import { useWorld } from '../store/useWorld.js';

const ACTIVATE = 11; // proximity glow kicks in
const INTERACT = 6.5; // close enough to press E
const CLOSE = 14; // walking this far auto-closes an exhibit

function Box({ args, position, rotation, color, rough = 0.85, ...rest }) {
  return (
    <mesh position={position} rotation={rotation} castShadow receiveShadow {...rest}>
      <boxGeometry args={args} />
      <meshStandardMaterial color={color} roughness={rough} flatShading />
    </mesh>
  );
}

// A window/panel that glows with proximity and at night.
function Glow({ args, position, color = '#ffd27a', track, boost = 1 }) {
  const ref = useRef();
  useFrame(() => {
    if (!ref.current) return;
    const g = Math.max((track.current || 0) * 0.7, env.nightFactor);
    ref.current.emissiveIntensity = (0.18 + g * 2.6) * boost;
  });
  return (
    <mesh position={position}>
      <boxGeometry args={args} />
      <meshStandardMaterial ref={ref} color={color} emissive={color} emissiveIntensity={0.2} roughness={0.4} />
    </mesh>
  );
}

function Lamp({ position, color, track }) {
  const m = useRef();
  const l = useRef();
  useFrame((s) => {
    const g = Math.max((track.current || 0) * 0.8, env.nightFactor);
    const flick = 0.85 + Math.sin(s.clock.elapsedTime * 10 + position[0]) * 0.12;
    if (m.current) m.current.emissiveIntensity = (0.3 + g * 2.2) * flick;
    if (l.current) l.current.intensity = g * 6 * flick;
  });
  return (
    <group position={position}>
      <mesh>
        <boxGeometry args={[0.3, 0.45, 0.3]} />
        <meshStandardMaterial ref={m} color="#ffcf7a" emissive="#ffb14d" emissiveIntensity={0.4} />
      </mesh>
      <pointLight ref={l} color={color} distance={10} decay={2} intensity={0} />
    </group>
  );
}

// Per-style architecture. `track` is the house's 0..1 proximity ref.
function Architecture({ house, track, doorRef }) {
  const c = house.color;
  switch (house.style) {
    case 'cabin':
      return (
        <group>
          <Box args={[6, 3, 5]} position={[0, 1.5, 0]} color="#caa97a" />
          <Box args={[6.6, 1.6, 3]} position={[0, 3.6, -1]} rotation={[0.5, 0, 0]} color="#8a5a3a" />
          <Box args={[6.6, 1.6, 3]} position={[0, 3.6, 1]} rotation={[-0.5, 0, 0]} color="#8a5a3a" />
          <Box args={[0.8, 1.6, 0.8]} position={[2, 4.2, -1.4]} color="#6b4630" />
          <Glow args={[1.4, 1.4, 0.15]} position={[-1.6, 1.7, 2.55]} color={c} track={track} />
          <Glow args={[1.4, 1.4, 0.15]} position={[1.6, 1.7, 2.55]} color={c} track={track} />
          <group ref={doorRef} position={[-0.6, 0.05, 2.5]}>
            <Box args={[1.2, 2.2, 0.18]} position={[0.6, 1.1, 0]} color="#5a3b27" />
          </group>
        </group>
      );
    case 'lab':
      return (
        <group>
          <Box args={[6, 3.4, 6]} position={[0, 1.7, 0]} color="#2a2e3c" rough={0.5} />
          <Box args={[6.4, 0.4, 6.4]} position={[0, 3.5, 0]} color="#1c2029" />
          <Glow args={[5, 0.5, 0.1]} position={[0, 1.2, 3.05]} color={c} track={track} boost={1.4} />
          <Glow args={[5, 0.5, 0.1]} position={[0, 2.4, 3.05]} color={c} track={track} boost={1.4} />
          <Glow args={[0.1, 2.4, 5]} position={[3.05, 1.7, 0]} color={c} track={track} />
          {/* glass observation dome */}
          <mesh position={[0, 3.9, 0]}>
            <sphereGeometry args={[1.8, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color={c} transparent opacity={0.32} emissive={c} emissiveIntensity={0.6} />
          </mesh>
          <Box args={[0.2, 3, 0.2]} position={[0, 6, 0]} color="#444" />
          <group ref={doorRef} position={[-1, 0.05, 3.0]}>
            <Box args={[2, 2.6, 0.2]} position={[1, 1.3, 0]} color="#11141b" />
          </group>
        </group>
      );
    case 'workshop':
      return (
        <group>
          <Box args={[8, 3.2, 6]} position={[0, 1.6, 0]} color="#9aa0ac" />
          {[-2.4, 0, 2.4].map((x, i) => (
            <Box key={i} args={[2.4, 1, 6]} position={[x, 3.4, 0]} rotation={[0, 0, 0.5]} color="#6b7280" />
          ))}
          <Glow args={[4.5, 2, 0.15]} position={[0, 1.6, 3.05]} color={c} track={track} boost={1.3} />
          <Box args={[8.2, 0.4, 6.2]} position={[0, 0.2, 0]} color="#5a5f6b" />
          <group ref={doorRef} position={[-2.25, 0.05, 3.0]}>
            <Box args={[4.5, 3, 0.2]} position={[2.25, 1.5, 0]} color="#3a3f4a" />
          </group>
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
          <Glow args={[2, 2.4, 0.15]} position={[0, 1.7, 3.0]} color={c} track={track} />
          <group ref={doorRef} position={[-1, 0.05, 3.05]}>
            <Box args={[2, 2.8, 0.2]} position={[1, 1.4, 0]} color="#7c6a45" />
          </group>
        </group>
      );
    case 'garage':
      return (
        <group>
          <Box args={[7, 3, 6]} position={[0, 1.5, 0]} color="#46506a" rough={0.6} />
          <Box args={[7.2, 0.5, 6.2]} position={[0, 3.2, 0]} color="#2f3650" />
          <Glow args={[5, 2.2, 0.15]} position={[0, 1.5, 3.05]} color={c} track={track} boost={1.4} />
          <Glow args={[0.12, 0.3, 5]} position={[3.06, 2.6, 0]} color={c} track={track} />
          {/* a vehicle silhouette parked inside */}
          <Box args={[3, 1, 1.6]} position={[0, 0.6, 0]} color="#20263a" />
          <Box args={[1.8, 0.8, 1.4]} position={[0, 1.4, 0]} color="#20263a" />
          <group ref={doorRef} position={[0, 0.05, 3.0]}>
            <Box args={[5, 2.6, 0.2]} position={[0, 1.3, 0]} color="#2a3048" />
          </group>
        </group>
      );
    case 'tower':
      return (
        <group>
          <Box args={[3.4, 9, 3.4]} position={[0, 4.5, 0]} color="#d8c0cf" />
          <Box args={[4, 0.6, 4]} position={[0, 9, 0]} color="#b892a8" />
          <Glow args={[2.4, 1.4, 0.12]} position={[0, 7.4, 1.75]} color={c} track={track} boost={1.6} />
          <Glow args={[0.12, 5, 1.4]} position={[1.75, 4.5, 0]} color={c} track={track} />
          {/* rooftop beacon */}
          <mesh position={[0, 10, 0]}>
            <octahedronGeometry args={[0.9, 0]} />
            <meshStandardMaterial color={c} emissive={c} emissiveIntensity={2.4} />
          </mesh>
          <group ref={doorRef} position={[-0.7, 0.05, 1.7]}>
            <Box args={[1.4, 2.4, 0.18]} position={[0.7, 1.2, 0]} color="#7c5a6c" />
          </group>
        </group>
      );
    case 'dome':
      return (
        <group>
          {[
            [4.4, 0.2],
            [3.6, 1.4],
            [2.6, 2.4],
            [1.4, 3.1],
          ].map(([r, y], i) => (
            <mesh key={i} position={[0, y, 0]} castShadow>
              <cylinderGeometry args={[r, r + 0.3, 1.2, 8]} />
              <meshStandardMaterial color={i % 2 ? '#cfeee6' : '#bfe6dc'} emissive={c} emissiveIntensity={0.25} roughness={0.5} flatShading />
            </mesh>
          ))}
          <mesh position={[0, 3.7, 0]}>
            <icosahedronGeometry args={[0.8, 0]} />
            <meshStandardMaterial color={c} emissive={c} emissiveIntensity={2} />
          </mesh>
          <Glow args={[1.4, 1.6, 0.12]} position={[0, 1, 4.3]} color={c} track={track} boost={1.4} />
          <group ref={doorRef} position={[-0.8, 0.05, 4.2]}>
            <Box args={[1.6, 2.2, 0.18]} position={[0.8, 1.1, 0]} color="#2f9e92" />
          </group>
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
          {/* telescope slit + barrel */}
          <Box args={[0.7, 2.6, 2.8]} position={[0, 5, 1.4]} rotation={[-0.5, 0, 0]} color="#2a2f3e" />
          <Glow args={[3, 1.2, 0.12]} position={[0, 1.8, 2.55]} color={c} track={track} boost={1.4} />
          <group ref={doorRef} position={[-0.8, 0.05, 2.55]}>
            <Box args={[1.6, 2.4, 0.18]} position={[0.8, 1.2, 0]} color="#3a4054" />
          </group>
        </group>
      );
    default:
      return null;
  }
}

// Holographic exhibit that rises in-world when you enter (no website modal).
function Exhibit({ house }) {
  return (
    <Float speed={2.5} floatIntensity={0.4} rotationIntensity={0}>
      <Html center distanceFactor={11} position={[0, 6.4, 0]} zIndexRange={[40, 0]}>
        <div className="exhibit" style={{ '--c': house.color }}>
          <div className="exhibit__kicker">{house.kicker}</div>
          <div className="exhibit__title">{house.name}</div>
          <div className="exhibit__blurb">{house.blurb}</div>
          <div className="exhibit__items">
            {house.items.map((it) => (
              <div className="exhibit__item" key={it.title}>
                <span className="exhibit__dot" />
                <div>
                  <b>{it.title}</b> <i>{it.tag}</i>
                  <p>{it.body}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="exhibit__hint">press E to close</div>
        </div>
      </Html>
    </Float>
  );
}

function House({ house }) {
  const groundY = useMemo(() => voxelTop(house.pos[0], house.pos[1]), [house]);
  const track = useRef(0);
  const doorRef = useRef();
  const beam = useRef();
  const wrapper = useRef();
  const open = useWorld((s) => s.openHouse === house.id);
  const near = useWorld((s) => s.nearHouse === house.id);
  const [risen, setRisen] = useState(!house.hidden);

  useFrame((state, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05);
    const dx = player.pos.x - house.pos[0];
    const dz = player.pos.z - house.pos[1];
    const dist = Math.hypot(dx, dz);

    track.current = THREE.MathUtils.damp(track.current, dist < ACTIVATE ? 1 : 0, 4, dt);

    // Hidden AI Lab rises from underground the first time you get close.
    if (house.hidden && !risen && dist < ACTIVATE + 2) setRisen(true);
    if (wrapper.current) {
      const target = risen ? 0 : -5.5;
      wrapper.current.position.y = THREE.MathUtils.damp(wrapper.current.position.y, target, 2.2, dt);
    }

    // Door swings open while the exhibit is revealed.
    if (doorRef.current) {
      doorRef.current.rotation.y = THREE.MathUtils.damp(doorRef.current.rotation.y, open ? -Math.PI / 2.2 : 0, 6, dt);
    }

    // Light beam shoots up on reveal (and for the lab, on rise).
    if (beam.current) {
      const want = open || (house.hidden && risen) ? 1 : 0;
      const s = THREE.MathUtils.damp(beam.current.scale.x, want, 3, dt);
      beam.current.scale.set(s, 1, s);
      beam.current.visible = s > 0.02;
      beam.current.material.opacity = s * 0.5;
      beam.current.rotation.y = state.clock.elapsedTime * 0.6;
    }
  });

  return (
    <group position={[house.pos[0], groundY, house.pos[1]]}>
      <group ref={wrapper} position={[0, house.hidden ? -5.5 : 0, 0]}>
        <Architecture house={house} track={track} doorRef={doorRef} />
        <Lamp position={[2.6, 0.4, 3.2]} color={house.color} track={track} />
        <Lamp position={[-2.6, 0.4, 3.2]} color={house.color} track={track} />
      </group>

      {/* reveal beam */}
      <mesh ref={beam} position={[0, 14, 0]} visible={false}>
        <cylinderGeometry args={[1.2, 1.2, 28, 16, 1, true]} />
        <meshBasicMaterial color={house.color} transparent opacity={0} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>

      {/* prompt — only when you're close */}
      {near && !open && (
        <Html center distanceFactor={14} position={[0, 4.6, 0]}>
          <div className="house-prompt" style={{ '--c': house.color }}>
            <b>{house.name}</b>
            <small>press E</small>
          </div>
        </Html>
      )}

      {open && <Exhibit house={house} />}
    </group>
  );
}

// Tracks the nearest house and routes the E key to it.
function HouseSystem() {
  const setNear = useWorld((s) => s.setNear);
  const toggleHouse = useWorld((s) => s.toggleHouse);
  const closeHouse = useWorld((s) => s.closeHouse);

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

    // auto-close the exhibit if you wander off
    const { openHouse } = useWorld.getState();
    if (openHouse) {
      const h = HOUSES.find((x) => x.id === openHouse);
      if (h && Math.hypot(player.pos.x - h.pos[0], player.pos.z - h.pos[1]) > CLOSE) closeHouse();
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
