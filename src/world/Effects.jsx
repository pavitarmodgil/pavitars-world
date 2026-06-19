import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { EffectComposer, Bloom, Vignette, SMAA } from '@react-three/postprocessing';
import { env } from './env.js';

// Bloom blooms harder at night so lanterns, windows and crystals feel magical.
export default function Effects() {
  const bloom = useRef();
  useFrame(() => {
    if (bloom.current) bloom.current.intensity = 0.55 + env.nightFactor * 1.1;
  });
  return (
    <EffectComposer multisampling={0} disableNormalPass>
      <Bloom ref={bloom} intensity={0.6} luminanceThreshold={0.55} luminanceSmoothing={0.25} mipmapBlur />
      <Vignette eskil={false} offset={0.28} darkness={0.72} />
      <SMAA />
    </EffectComposer>
  );
}
