import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { player, RUN_SPEED } from './player.js';

const SKIN = '#e7b58a';
const HOODIE = '#2f9e92';
const HOODIE_DK = '#247c73';
const PANTS = '#373c49';
const HAIR = '#241f1c';
const SHOE = '#1b1f28';
const ACCENT = '#ffcf7a';

function Box({ args, position, color, emissive, emissiveIntensity = 0, ...rest }) {
  return (
    <mesh position={position} castShadow {...rest}>
      <boxGeometry args={args} />
      <meshStandardMaterial color={color} emissive={emissive} emissiveIntensity={emissiveIntensity} roughness={0.85} flatShading />
    </mesh>
  );
}

export default function PlayerCharacter() {
  const root = useRef();
  const body = useRef();
  const torso = useRef();
  const head = useRef();
  const armL = useRef();
  const armR = useRef();
  const legL = useRef();
  const legR = useRef();
  const phase = useRef(0);

  useFrame((state, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05);
    const t = state.clock.elapsedTime;
    const g = root.current;
    if (!g) return;

    // place + orient
    g.position.copy(player.pos);
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, player.heading, 14, dt);

    const blend = THREE.MathUtils.clamp(player.speed / RUN_SPEED, 0, 1);
    const moving = player.speed > 0.4;

    // stride frequency scales with speed
    phase.current += dt * (4 + player.speed * 1.1);
    const swing = Math.sin(phase.current);
    const amp = 0.25 + blend * 0.85;

    if (player.grounded && moving) {
      legL.current.rotation.x = swing * amp;
      legR.current.rotation.x = -swing * amp;
      armL.current.rotation.x = -swing * amp * 0.9;
      armR.current.rotation.x = swing * amp * 0.9;
      // arms tuck in a touch while running
      armL.current.rotation.z = 0.12 + blend * 0.1;
      armR.current.rotation.z = -0.12 - blend * 0.1;
      // vertical bob on each step
      body.current.position.y = Math.abs(Math.sin(phase.current)) * (0.04 + blend * 0.12);
    } else if (!player.grounded) {
      // jump / fall pose
      const k = Math.min(1, dt * 12);
      legL.current.rotation.x = THREE.MathUtils.lerp(legL.current.rotation.x, player.vy > 0 ? -0.5 : 0.3, k);
      legR.current.rotation.x = THREE.MathUtils.lerp(legR.current.rotation.x, player.vy > 0 ? 0.3 : -0.2, k);
      armL.current.rotation.x = THREE.MathUtils.lerp(armL.current.rotation.x, -2.1, k);
      armR.current.rotation.x = THREE.MathUtils.lerp(armR.current.rotation.x, -2.1, k);
      body.current.position.y = THREE.MathUtils.lerp(body.current.position.y, 0.1, k);
    } else {
      // idle — settle limbs + gentle breathing
      const k = Math.min(1, dt * 8);
      legL.current.rotation.x = THREE.MathUtils.lerp(legL.current.rotation.x, 0, k);
      legR.current.rotation.x = THREE.MathUtils.lerp(legR.current.rotation.x, 0, k);
      armL.current.rotation.x = THREE.MathUtils.lerp(armL.current.rotation.x, Math.sin(t * 1.5) * 0.06, k);
      armR.current.rotation.x = THREE.MathUtils.lerp(armR.current.rotation.x, -Math.sin(t * 1.5) * 0.06, k);
      armL.current.rotation.z = THREE.MathUtils.lerp(armL.current.rotation.z, 0.08, k);
      armR.current.rotation.z = THREE.MathUtils.lerp(armR.current.rotation.z, -0.08, k);
      body.current.position.y = THREE.MathUtils.lerp(body.current.position.y, 0, k);
      const breathe = 1 + Math.sin(t * 1.5) * 0.025;
      torso.current.scale.y = breathe;
      head.current.position.y = 1.62 + Math.sin(t * 1.5) * 0.01;
    }

    // interaction: a quick raise of the arm
    if (player.interacting > 0) {
      armR.current.rotation.x = -2.4;
      armR.current.rotation.z = -0.4;
    }

    // lean into turns + landing squash
    const lean = THREE.MathUtils.clamp(-player.turnRate * 0.4, -0.35, 0.35);
    body.current.rotation.z = THREE.MathUtils.damp(body.current.rotation.z, lean, 8, dt);
    const squash = player.landing > 0 ? 1 - player.landing * 1.1 : 1;
    body.current.scale.y = THREE.MathUtils.damp(body.current.scale.y, squash, 14, dt);
  });

  return (
    <group ref={root}>
      <group ref={body}>
        {/* legs */}
        <group ref={legL} position={[-0.18, 0.82, 0]}>
          <Box args={[0.28, 0.82, 0.3]} position={[0, -0.41, 0]} color={PANTS} />
          <Box args={[0.3, 0.18, 0.42]} position={[0, -0.82, 0.06]} color={SHOE} />
        </group>
        <group ref={legR} position={[0.18, 0.82, 0]}>
          <Box args={[0.28, 0.82, 0.3]} position={[0, -0.41, 0]} color={PANTS} />
          <Box args={[0.3, 0.18, 0.42]} position={[0, -0.82, 0.06]} color={SHOE} />
        </group>

        {/* torso (hoodie) */}
        <group ref={torso} position={[0, 0.82, 0]}>
          <Box args={[0.66, 0.72, 0.4]} position={[0, 0.36, 0]} color={HOODIE} />
          <Box args={[0.7, 0.18, 0.44]} position={[0, 0.04, 0]} color={HOODIE_DK} />
          {/* chest emblem — glows softly */}
          <Box args={[0.16, 0.16, 0.02]} position={[0, 0.42, 0.21]} color={ACCENT} emissive={ACCENT} emissiveIntensity={1.4} />
          {/* hood collar */}
          <Box args={[0.5, 0.16, 0.34]} position={[0, 0.74, -0.04]} color={HOODIE_DK} />
        </group>

        {/* arms */}
        <group ref={armL} position={[-0.42, 1.45, 0]}>
          <Box args={[0.2, 0.66, 0.24]} position={[0, -0.32, 0]} color={HOODIE} />
          <Box args={[0.2, 0.16, 0.24]} position={[0, -0.7, 0]} color={SKIN} />
        </group>
        <group ref={armR} position={[0.42, 1.45, 0]}>
          <Box args={[0.2, 0.66, 0.24]} position={[0, -0.32, 0]} color={HOODIE} />
          <Box args={[0.2, 0.16, 0.24]} position={[0, -0.7, 0]} color={SKIN} />
        </group>

        {/* head */}
        <group ref={head} position={[0, 1.62, 0]}>
          <Box args={[0.5, 0.5, 0.46]} position={[0, 0.05, 0]} color={SKIN} />
          {/* hair */}
          <Box args={[0.54, 0.2, 0.5]} position={[0, 0.32, 0]} color={HAIR} />
          <Box args={[0.54, 0.26, 0.12]} position={[0, 0.12, -0.2]} color={HAIR} />
          {/* eyes */}
          <Box args={[0.08, 0.1, 0.04]} position={[-0.12, 0.06, 0.24]} color="#1a1a1f" />
          <Box args={[0.08, 0.1, 0.04]} position={[0.12, 0.06, 0.24]} color="#1a1a1f" />
          {/* scarf */}
          <Box args={[0.52, 0.16, 0.48]} position={[0, -0.22, 0]} color={ACCENT} />
        </group>
      </group>
    </group>
  );
}
