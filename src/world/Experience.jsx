import { Suspense, useRef, useState, useEffect } from 'react';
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

function DayNightDriver() {
  const { scene } = useThree();
  const sun = useRef();
  const hemi = useRef();
  const ambient = useRef();
  const progress = useWorld((s) => s.discovered.length / TOTAL);
  const current = useRef(0);

  if (!scene.fog) scene.fog = new THREE.FogExp2('#bcd3f0', 0.008);

  useFrame((_, dt) => {
    env.time += dt;
    current.current = THREE.MathUtils.damp(current.current, progress, 1.5, dt);
    sampleAtmosphere(THREE.MathUtils.clamp(current.current, 0, 1));

    scene.background = env.skyTop;
    scene.fog.color.copy(env.fogColor);
    scene.fog.density = 0.007 + env.nightFactor * 0.004;

    if (sun.current) {
      sun.current.position.copy(env.sun).add(player.pos); // shadow box follows player
      sun.current.target.position.copy(player.pos);
      sun.current.target.updateMatrixWorld();
      sun.current.color.copy(env.sunColor);
      sun.current.intensity = 2.4 * (1 - env.nightFactor * 0.8);
    }
    if (hemi.current) {
      hemi.current.intensity = env.ambient;
      hemi.current.color.copy(env.skyTop);
    }
    if (ambient.current) ambient.current.intensity = 0.22 + env.nightFactor * 0.18;
  });

  return (
    <>
      <directionalLight
        ref={sun}
        castShadow
        intensity={2.4}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-near={1}
        shadow-camera-far={60}
        shadow-camera-left={-22}
        shadow-camera-right={22}
        shadow-camera-top={22}
        shadow-camera-bottom={-22}
        shadow-bias={-0.0005}
      />
      <hemisphereLight ref={hemi} args={['#cfe3f7', '#3a3326', 0.5]} />
      <ambientLight ref={ambient} intensity={0.22} />
    </>
  );
}

function NightSky() {
  const progress = useWorld((s) => s.discovered.length / TOTAL);
  if (progress < 0.45) return null;
  return <Stars radius={120} depth={50} count={1400} factor={3} saturation={0} fade speed={0.2} />;
}

export default function Experience() {
  const phase = useWorld((s) => s.phase);
  const [streamed, setStreamed] = useState(false);

  // Progressive streaming: get the player walking ASAP, then fill the world in.
  useEffect(() => {
    if (phase !== 'playing') return;
    const id = setTimeout(() => setStreamed(true), 450);
    return () => clearTimeout(id);
  }, [phase]);

  return (
    <Canvas
      shadows
      dpr={[1, 1.6]}
      gl={{ antialias: false, powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping }}
      camera={{ fov: 50, near: 0.1, far: 320, position: [0, 8, 18] }}
    >
      <Suspense fallback={null}>
        {/* Essentials — mounted immediately for a fast, controllable first frame */}
        <DayNightDriver />
        <VoxelTerrain />
        <Water />
        <Houses />
        <PlayerCharacter />
        <Controller />
        <FollowCamera />

        {/* Streamed in just after the player gains control */}
        {streamed && (
          <>
            <Trees />
            <Decorations />
            <Landmarks />
            <Atmosphere />
            <NightSky />
            <WorldEvents />
            <Effects />
          </>
        )}

        <AdaptiveDpr pixelated />
      </Suspense>
    </Canvas>
  );
}
