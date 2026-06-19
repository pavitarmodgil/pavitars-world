import { useMemo, useRef, useLayoutEffect } from 'react';
import * as THREE from 'three';
import { voxelTop, biomeColor } from './terrain.js';

// Instanced voxel landscape — a single draw call. Renders the same field the
// player walks on. Does NOT cast shadows (16k casters would crush the shadow
// pass); it only receives the sun's shadow.
const RENDER_R = 56; // skip far corners outside the playable bowl
const FLOOR = -8; // all columns share one floor (no gaps at cliffs)

export default function VoxelTerrain() {
  const ref = useRef();
  const { count, matrices, colors } = useMemo(() => {
    const HALF = 60;
    let seed = 7;
    const rng = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const m = [];
    const c = [];
    const dummy = new THREE.Object3D();
    for (let x = -HALF; x <= HALF; x++) {
      for (let z = -HALF; z <= HALF; z++) {
        if (x * x + z * z > RENDER_R * RENDER_R) continue;
        const top = voxelTop(x, z);
        const depth = top - FLOOR;
        dummy.position.set(x, top - depth / 2, z);
        dummy.scale.set(1, depth, 1);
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
    <instancedMesh ref={ref} args={[undefined, undefined, count]} receiveShadow frustumCulled={false}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial roughness={0.95} metalness={0} flatShading vertexColors />
    </instancedMesh>
  );
}
