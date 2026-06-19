import { useRef, useMemo, useState, memo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { HOUSES } from '../data/content.js';
import { voxelTop } from './terrain.js';
import { env } from './env.js';
import { player } from '../player/player.js';
import { consumeInteract } from '../player/input.js';
import { useWorld } from '../store/useWorld.js';
import { BLUEPRINTS, ENTRANCE, mergeSolids, solidMaterial } from './blueprints.js';

const ACTIVATE = 12;
const INTERACT = 7;
const WHITE = '#ffffff';

// ---- Non-box decorative extras (few per building) ----
function Extra({ e, color }) {
  const col = e.useColor ? color : e.color || WHITE;
  const emi = e.emissive ? (e.useColor ? color : e.color || col) : '#000000';
  let geo = null;
  switch (e.geo) {
    case 'sphere': geo = <sphereGeometry args={e.args} />; break;
    case 'domeHalf': geo = <sphereGeometry args={[e.args[0], e.args[1], e.args[2], 0, Math.PI * 2, 0, Math.PI / 2]} />; break;
    case 'octa': geo = <octahedronGeometry args={e.args} />; break;
    case 'icosa': geo = <icosahedronGeometry args={e.args} />; break;
    case 'cyl': geo = <cylinderGeometry args={e.args} />; break;
    default: return null;
  }
  return (
    <mesh position={e.pos}>
      {geo}
      <meshStandardMaterial
        color={col}
        emissive={emi}
        emissiveIntensity={e.emissive || 0}
        transparent={e.opacity != null}
        opacity={e.opacity ?? 1}
        roughness={0.5}
        flatShading
        toneMapped={!e.emissive}
      />
    </mesh>
  );
}

// ---- Floating beacon icon (identifiable from afar) ----
const BeaconIcon = memo(function BeaconIcon({ type, color, iconRef }) {
  const m = (i = 1.8) => <meshStandardMaterial color={color} emissive={color} emissiveIntensity={i} roughness={0.3} toneMapped={false} />;
  let shape;
  switch (type) {
    case 'hammer':
      shape = (<group rotation={[0, 0, 0.5]}>
        <mesh position={[0, -0.3, 0]}><boxGeometry args={[0.18, 1, 0.18]} />{m()}</mesh>
        <mesh position={[0, 0.35, 0]}><boxGeometry args={[0.9, 0.35, 0.35]} />{m()}</mesh>
      </group>); break;
    case 'brain': shape = <mesh><icosahedronGeometry args={[0.6, 1]} />{m(2.2)}</mesh>; break;
    case 'trophy': shape = (<group>
      <mesh position={[0, 0.2, 0]}><cylinderGeometry args={[0.5, 0.3, 0.6, 10]} />{m()}</mesh>
      <mesh position={[0, -0.4, 0]}><boxGeometry args={[0.5, 0.16, 0.5]} />{m()}</mesh></group>); break;
    case 'message': shape = (<group>
      <mesh><boxGeometry args={[1, 0.7, 0.2]} />{m()}</mesh>
      <mesh position={[-0.25, -0.45, 0]} rotation={[0, 0, 0.6]}><boxGeometry args={[0.3, 0.3, 0.2]} />{m()}</mesh></group>); break;
    case 'rocket': shape = (<group>
      <mesh position={[0, 0.4, 0]}><coneGeometry args={[0.3, 0.6, 10]} />{m()}</mesh>
      <mesh><cylinderGeometry args={[0.3, 0.3, 0.7, 10]} />{m()}</mesh></group>); break;
    case 'gear': shape = (<group>
      <mesh><torusGeometry args={[0.45, 0.16, 6, 12]} />{m()}</mesh>
      <mesh><boxGeometry args={[1.1, 0.2, 0.2]} />{m()}</mesh>
      <mesh><boxGeometry args={[0.2, 0.2, 1.1]} />{m()}</mesh></group>); break;
    case 'bulb': shape = <mesh><sphereGeometry args={[0.45, 12, 10]} />{m(2.2)}</mesh>; break;
    case 'telescope': shape = <mesh rotation={[0, 0, -0.6]}><cylinderGeometry args={[0.22, 0.32, 1.1, 10]} />{m()}</mesh>; break;
    default: shape = <mesh><octahedronGeometry args={[0.6, 0]} />{m()}</mesh>;
  }
  return (
    <group ref={iconRef}>
      {shape}
      <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[1.1, 0.04, 5, 20]} /><meshBasicMaterial color={color} transparent opacity={0.5} toneMapped={false} /></mesh>
    </group>
  );
});

function Building({ house }) {
  const bp = BLUEPRINTS[house.style];
  const groundY = useMemo(() => voxelTop(house.pos[0], house.pos[1]), [house]);
  const faceCenter = useMemo(() => Math.atan2(-house.pos[0], -house.pos[1]), [house]);

  // shared, cached geometry (one per style; entrance reused across all houses)
  const solidGeo = useMemo(() => mergeSolids(house.style, bp.solids), [house.style, bp.solids]);
  const entranceGeo = useMemo(() => mergeSolids('entrance', ENTRANCE.solids), []);
  const winGeo = useMemo(() => mergeSolids(house.style + '_win', bp.glows.map((g) => ({ ...g, color: WHITE }))), [house.style, bp.glows]);
  const lanternGeo = useMemo(() => mergeSolids('entrance_glow', ENTRANCE.glows.map((g) => ({ ...g, color: WHITE }))), []);

  const winMat = useRef();
  const lanternMat = useRef();
  const doorRef = useRef();
  const beam = useRef();
  const wrapper = useRef();
  const iconRef = useRef();
  const track = useRef(0);
  const open = useWorld((s) => s.openHouse === house.id);
  const near = useWorld((s) => s.nearHouse === house.id);
  const [risen, setRisen] = useState(!house.hidden);

  const door = bp.door || ENTRANCE.door;

  useFrame((state, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05);
    const dist = Math.hypot(player.pos.x - house.pos[0], player.pos.z - house.pos[1]);
    track.current = THREE.MathUtils.damp(track.current, dist < ACTIVATE ? 1 : 0, 4, dt);
    const glow = Math.max(track.current * 0.7, env.nightFactor);
    if (winMat.current) winMat.current.emissiveIntensity = 0.18 + glow * 2.6;
    if (lanternMat.current) lanternMat.current.emissiveIntensity = 0.25 + glow * 2.0;

    if (house.hidden && !risen && dist < ACTIVATE + 2) setRisen(true);
    if (wrapper.current) wrapper.current.position.y = THREE.MathUtils.damp(wrapper.current.position.y, risen ? 0 : -5.5, 2.2, dt);
    if (doorRef.current) doorRef.current.rotation.y = THREE.MathUtils.damp(doorRef.current.rotation.y, open ? -Math.PI / 2.2 : 0, 6, dt);
    if (iconRef.current) {
      iconRef.current.position.y = bp.beaconY + Math.sin(state.clock.elapsedTime * 1.3 + house.pos[0]) * 0.35;
      iconRef.current.rotation.y = state.clock.elapsedTime * 0.7;
    }
    if (beam.current) {
      const want = open || (house.hidden && risen && track.current > 0.5) ? 1 : 0;
      const s = THREE.MathUtils.damp(beam.current.scale.x, want, 3, dt);
      beam.current.scale.set(s, 1, s);
      beam.current.visible = s > 0.02;
      beam.current.material.opacity = s * 0.45;
    }
  });

  return (
    <group position={[house.pos[0], groundY, house.pos[1]]} rotation={[0, faceCenter, 0]}>
      <group ref={wrapper} position={[0, house.hidden ? -5.5 : 0, 0]}>
        {solidGeo && <mesh geometry={solidGeo} material={solidMaterial} dispose={null} castShadow receiveShadow />}
        <mesh geometry={entranceGeo} material={solidMaterial} dispose={null} receiveShadow />
        {bp.extras?.map((e, i) => <Extra key={i} e={e} color={house.color} />)}

        {winGeo && (
          <mesh geometry={winGeo} dispose={null}>
            <meshStandardMaterial ref={winMat} color={house.color} emissive={house.color} emissiveIntensity={0.2} roughness={0.4} toneMapped={false} />
          </mesh>
        )}
        <mesh geometry={lanternGeo} dispose={null}>
          <meshStandardMaterial ref={lanternMat} color="#ffcf7a" emissive="#ffb14d" emissiveIntensity={0.3} roughness={0.5} toneMapped={false} />
        </mesh>

        <group ref={doorRef} position={[door.pos[0], 0.05, door.pos[2]]}>
          <mesh position={[door.size[0] / 2, door.size[1] / 2, 0]} castShadow>
            <boxGeometry args={door.size} />
            <meshStandardMaterial color={door.color} roughness={0.8} flatShading />
          </mesh>
        </group>

        <Html center distanceFactor={9} position={ENTRANCE.signPos}>
          <div className="welcome-sign" style={{ '--c': house.color }}>{house.name}</div>
        </Html>
      </group>

      <BeaconIcon type={house.icon} color={house.color} iconRef={iconRef} />

      <mesh ref={beam} position={[0, 16, 0]} visible={false}>
        <cylinderGeometry args={[1.2, 1.2, 32, 12, 1, true]} />
        <meshBasicMaterial color={house.color} transparent opacity={0} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} />
      </mesh>

      {near && !open && (
        <Html center distanceFactor={15} position={[0, bp.beaconY - 2, 0]}>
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
      if (d < best) { best = d; bestId = h.id; }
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
      {HOUSES.map((h) => <Building key={h.id} house={h} />)}
    </group>
  );
}
