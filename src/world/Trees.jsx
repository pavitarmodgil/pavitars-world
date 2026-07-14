import { useMemo, useRef, useLayoutEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { voxelTop as height, WATER_LEVEL } from './terrain.js';

// Wind shader injected into a standard material — leaves sway by world position
// so the whole canopy ripples like a single breeze passing through.
function makeWindMaterial(color) {
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.85, flatShading: true });
  mat.userData.uTime = { value: 0 };
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = mat.userData.uTime;
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
         uniform float uTime;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
         vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0);
         float sway = sin(uTime * 1.4 + wp.x * 0.4 + wp.z * 0.3);
         float mask = smoothstep(0.6, 2.4, position.y); // only the canopy moves
         transformed.x += sway * 0.22 * mask;
         transformed.z += cos(uTime * 1.1 + wp.z * 0.5) * 0.16 * mask;`
      );
  };
  return mat;
}

const COUNT = 80;

export default function Trees() {
  const trunkRef = useRef();
  const leafRef = useRef();
  const pineRef = useRef();
  const leafMat = useMemo(() => makeWindMaterial('#4f8f3e'), []);
  const pineMat = useMemo(() => makeWindMaterial('#3c6b3a'), []); // darker conifer green
  const trunkMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#6b4a2e', roughness: 1, flatShading: true }),
    []
  );

  const placements = useMemo(() => {
    const arr = [];
    let seed = 1234;
    const rng = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    let tries = 0;
    while (arr.length < COUNT && tries < 9000) {
      tries++;
      const x = (rng() - 0.5) * 110;
      const z = (rng() - 0.5) * 110;
      const d = Math.sqrt(x * x + z * z);
      if (d < 20) continue; // keep the whole village ring clear
      // forest belts: denser just outside the village, sparse further out
      const inBelt = d > 22 && d < 44;
      if (!inBelt && rng() > 0.25) continue;
      const top = height(x, z);
      if (top < WATER_LEVEL + 0.4 || top > 13) continue; // no trees in water or on peaks
      const s = 0.7 + rng() * 0.8;
      // conifers cluster on the higher, further slopes; broadleaf lower & nearer
      const pine = rng() < (top > 6 ? 0.6 : 0.25);
      arr.push({ x, z, top, s, pine });
    }
    return arr;
  }, []);

  const broad = useMemo(() => placements.filter((p) => !p.pine), [placements]);
  const pines = useMemo(() => placements.filter((p) => p.pine), [placements]);

  useLayoutEffect(() => {
    const d = new THREE.Object3D();
    placements.forEach((p, i) => {
      d.position.set(p.x, p.top + 0.9 * p.s, p.z);
      d.scale.set(0.4 * p.s, 1.8 * p.s, 0.4 * p.s);
      d.rotation.set(0, 0, 0);
      d.updateMatrix();
      trunkRef.current.setMatrixAt(i, d.matrix);
    });
    broad.forEach((p, i) => {
      d.position.set(p.x, p.top + 2.2 * p.s, p.z);
      d.scale.setScalar(1.6 * p.s);
      d.rotation.set(0, 0, 0);
      d.updateMatrix();
      leafRef.current.setMatrixAt(i, d.matrix);
    });
    pines.forEach((p, i) => {
      d.position.set(p.x, p.top + 2.6 * p.s, p.z);
      d.scale.set(1.2 * p.s, 1.7 * p.s, 1.2 * p.s);
      d.rotation.set(0, 0, 0);
      d.updateMatrix();
      pineRef.current.setMatrixAt(i, d.matrix);
    });
    trunkRef.current.instanceMatrix.needsUpdate = true;
    leafRef.current.instanceMatrix.needsUpdate = true;
    pineRef.current.instanceMatrix.needsUpdate = true;
  }, [placements, broad, pines]);

  useFrame((_, dt) => {
    leafMat.userData.uTime.value += dt;
    pineMat.userData.uTime.value += dt;
  });

  return (
    <group>
      <instancedMesh ref={trunkRef} args={[undefined, trunkMat, placements.length]}>
        <boxGeometry args={[1, 1, 1]} />
      </instancedMesh>
      <instancedMesh ref={leafRef} args={[undefined, leafMat, Math.max(1, broad.length)]} castShadow>
        <boxGeometry args={[1, 1.1, 1]} />
      </instancedMesh>
      <instancedMesh ref={pineRef} args={[undefined, pineMat, Math.max(1, pines.length)]} castShadow>
        <coneGeometry args={[1, 2.6, 6]} />
      </instancedMesh>
    </group>
  );
}
