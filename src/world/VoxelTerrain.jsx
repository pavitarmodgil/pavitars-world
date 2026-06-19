import { useMemo, useRef, useLayoutEffect } from 'react';
import * as THREE from 'three';
import { voxelTop, biomeColor } from './terrain.js';

// Instanced voxel landscape. Renders the same field the player walks on.
export default function VoxelTerrain() {
  const ref = useRef();
  const { count, matrices, colors } = useMemo(() => {
    const HALF = 64;
    const STEP = 1;
    let seed = 7;
    const rng = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const m = [];
    const c = [];
    const dummy = new THREE.Object3D();
    for (let x = -HALF; x <= HALF; x += STEP) {
      for (let z = -HALF; z <= HALF; z += STEP) {
        const top = voxelTop(x, z);
        const colH = top + 10; // column from y=-10 up to top
        dummy.position.set(x, top - colH / 2, z);
        dummy.scale.set(STEP, colH, STEP);
        dummy.updateMatrix();
        m.push(dummy.matrix.clone());
        c.push(biomeColor(x, z, top, rng));
      }
    }
    return { count: m.length, matrices: m, colors: c };
  }, []);

  useLayoutEffect(() => {
    const mesh = ref.current;
    for (let i = 0; i < matrices.length; i++) {
      mesh.setMatrixAt(i, matrices[i]);
      mesh.setColorAt(i, colors[i]);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [matrices, colors]);

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]} receiveShadow castShadow frustumCulled={false}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial roughness={0.95} metalness={0} flatShading vertexColors />
    </instancedMesh>
  );
}
