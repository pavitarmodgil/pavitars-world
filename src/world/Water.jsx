import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { env } from './env.js';
import { WATER_LEVEL } from './terrain.js';

// Custom GLSL water: gerstner-ish ripples in the vertex stage, fresnel + sun
// glint in the fragment stage. Color shifts toward moonlight at night.
const vertex = /* glsl */ `
  uniform float uTime;
  varying vec3 vWorld;
  varying float vWave;
  float wave(vec2 p, vec2 dir, float freq, float speed, float t){
    return sin(dot(p, dir) * freq + t * speed);
  }
  void main(){
    vec3 pos = position;
    float t = uTime;
    float w = 0.0;
    w += wave(pos.xy, vec2(1.0, 0.2), 0.35, 0.9, t) * 0.20;
    w += wave(pos.xy, vec2(-0.4, 1.0), 0.55, 1.3, t) * 0.12;
    w += wave(pos.xy, vec2(0.8, -0.6), 0.9, 1.7, t) * 0.06;
    pos.z += w;
    vWave = w;
    vec4 world = modelMatrix * vec4(pos, 1.0);
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const fragment = /* glsl */ `
  uniform vec3 uShallow;
  uniform vec3 uDeep;
  uniform vec3 uSun;
  uniform vec3 uSunColor;
  uniform float uNight;
  uniform vec3 uCam;
  varying vec3 vWorld;
  varying float vWave;
  void main(){
    vec3 viewDir = normalize(uCam - vWorld);
    float fres = pow(1.0 - max(dot(viewDir, vec3(0.0,1.0,0.0)), 0.0), 3.0);
    vec3 base = mix(uDeep, uShallow, smoothstep(-0.25, 0.25, vWave));
    vec3 sunDir = normalize(uSun - vWorld);
    float glint = pow(max(dot(reflect(-sunDir, vec3(0.0,1.0,0.0)), viewDir), 0.0), 80.0);
    vec3 col = base + uSunColor * glint * (1.2 + uNight * 1.5);
    col = mix(col, col * 0.45 + vec3(0.05,0.08,0.18), uNight * 0.7);
    col += fres * mix(vec3(0.4,0.6,0.9), vec3(0.2,0.3,0.7), uNight) * 0.5;
    gl_FragColor = vec4(col, 0.9);
  }
`;

export default function Water() {
  const mat = useRef();
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uShallow: { value: new THREE.Color('#3fb6c9') },
      uDeep: { value: new THREE.Color('#0e4a6e') },
      uSun: { value: new THREE.Vector3() },
      uSunColor: { value: new THREE.Color() },
      uNight: { value: 0 },
      uCam: { value: new THREE.Vector3() },
    }),
    []
  );

  useFrame((state, dt) => {
    uniforms.uTime.value += dt;
    uniforms.uSun.value.copy(env.sun);
    uniforms.uSunColor.value.copy(env.sunColor);
    uniforms.uNight.value = env.nightFactor;
    uniforms.uCam.value.copy(state.camera.position);
  });

  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, WATER_LEVEL, 0]} receiveShadow>
      <planeGeometry args={[260, 260, 140, 140]} />
      <shaderMaterial
        ref={mat}
        vertexShader={vertex}
        fragmentShader={fragment}
        uniforms={uniforms}
        transparent
      />
    </mesh>
  );
}
