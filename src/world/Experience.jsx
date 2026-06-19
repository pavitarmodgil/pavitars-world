import { Suspense, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Stars, AdaptiveDpr } from '@react-three/drei';
import * as THREE from 'three';

import { useWorld } from '../store/useWorld.js';
import { env, sampleAtmosphere } from './env.js';
import { HOUSES } from '../data/content.js';

import VoxelTerrain from './VoxelTerrain.jsx';
import Water from './Water.jsx';
import Trees from './Trees.jsx';
import Decorations from './Decorations.jsx';
import Atmosphere from './Atmosphere.jsx';
import Houses from './Houses.jsx';
import Landmarks from './Landmarks.jsx';
import WorldEvents from './WorldEvents.jsx';
import Effects from './Effects.jsx';

import Controller from '../player/Controller.jsx';
import FollowCamera from '../player/FollowCamera.jsx';
import PlayerCharacter from '../player/PlayerCharacter.jsx';
import { player } from '../player/player.js';

const TOTAL = HOUSES.length;

// Atmosphere advances toward magical night as you discover more of the world.
function DayNightDriver() {
  const { scene } = useThree();
  const sun = useRef();
  const hemi = useRef();
  const ambient = useRef();
  const progress = useWorld((s) => s.discovered.length / TOTAL);
  const current = useRef(0);

  if (!scene.fog) scene.fog = new THREE.FogExp2('#bcd3f0', 0.01);

  useFrame((_, dt) => {
    env.time += dt;
    current.current = THREE.MathUtils.damp(current.current, progress, 1.5, dt);
    const drift = Math.sin(env.time * 0.02) * 0.02;
    sampleAtmosphere(THREE.MathUtils.clamp(current.current + drift, 0, 1));

    scene.background = env.skyTop;
    scene.fog.color.copy(env.fogColor);
    scene.fog.density = 0.006 + env.nightFactor * 0.004;

    if (sun.current) {
      sun.current.position.copy(env.sun).add(player.pos); // shadow frustum follows player
      sun.current.target.position.copy(player.pos);
      sun.current.target.updateMatrixWorld();
      sun.current.color.copy(env.sunColor);
      sun.current.intensity = 2.4 * (1 - env.nightFactor * 0.8);
    }
    if (hemi.current) {
      hemi.current.intensity = env.ambient;
      hemi.current.color.copy(env.skyTop);
    }
    if (ambient.current) ambient.current.intensity = 0.18 + env.nightFactor * 0.1;
  });

  return (
    <>
      <directionalLight
        ref={sun}
        castShadow
        intensity={2.4}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-near={1}
        shadow-camera-far={90}
        shadow-camera-left={-32}
        shadow-camera-right={32}
        shadow-camera-top={32}
        shadow-camera-bottom={-32}
        shadow-bias={-0.0004}
      />
      <hemisphereLight ref={hemi} args={['#cfe3f7', '#3a3326', 0.5]} />
      <ambientLight ref={ambient} intensity={0.2} />
    </>
  );
}

function NightSky() {
  const progress = useWorld((s) => s.discovered.length / TOTAL);
  if (progress < 0.4) return null;
  return <Stars radius={140} depth={70} count={2600} factor={4} saturation={0} fade speed={0.3} />;
}

export default function Experience() {
  return (
    <Canvas
      shadows
      dpr={[1, 1.8]}
      gl={{ antialias: true, powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping }}
      camera={{ fov: 50, near: 0.1, far: 500, position: [0, 8, 16] }}
    >
      <Suspense fallback={null}>
        <DayNightDriver />
        <NightSky />

        <VoxelTerrain />
        <Water />
        <Trees />
        <Decorations />
        <Houses />
        <Landmarks />
        <Atmosphere />

        <PlayerCharacter />
        <Controller />
        <FollowCamera />
        <WorldEvents />

        <Effects />
        <AdaptiveDpr pixelated />
      </Suspense>
    </Canvas>
  );
}
