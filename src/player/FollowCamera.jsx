import { useEffect, useRef } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { player } from './player.js';
import { terrainHeight, voxelTop } from '../world/terrain.js';
import { HOUSES } from '../data/content.js';

// precompute house footprints for cheap camera obstruction
const HOUSE_COL = HOUSES.map((h) => ({ x: h.pos[0], z: h.pos[1], base: voxelTop(h.pos[0], h.pos[1]) }));

// BOTW / Genshin-style follow camera: orbit by dragging, eases behind you when
// you move and let go, never clips through the ground.
const camPos = new THREE.Vector3();
const lookAt = new THREE.Vector3();
const goal = new THREE.Vector3();

export default function FollowCamera() {
  const { camera, gl } = useThree();
  const drag = useRef({ on: false, x: 0, y: 0, lastMove: -10 });

  useEffect(() => {
    const el = gl.domElement;
    const sens = 0.0045;

    const onDown = (e) => {
      drag.current.on = true;
      drag.current.x = e.clientX ?? e.touches?.[0]?.clientX ?? 0;
      drag.current.y = e.clientY ?? e.touches?.[0]?.clientY ?? 0;
    };
    const onMove = (e) => {
      if (!drag.current.on) return;
      const cx = e.clientX ?? e.touches?.[0]?.clientX ?? 0;
      const cy = e.clientY ?? e.touches?.[0]?.clientY ?? 0;
      const dx = cx - drag.current.x;
      const dy = cy - drag.current.y;
      drag.current.x = cx;
      drag.current.y = cy;
      player.camYaw -= dx * sens;
      player.camPitch = THREE.MathUtils.clamp(player.camPitch - dy * sens, 0.08, 1.25);
      drag.current.lastMove = performance.now();
    };
    const onUp = () => (drag.current.on = false);
    const onWheel = (e) => {
      player.camDist = THREE.MathUtils.clamp(player.camDist + e.deltaY * 0.01, 5, 18);
    };

    el.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    el.addEventListener('wheel', onWheel, { passive: true });
    return () => {
      el.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      el.removeEventListener('wheel', onWheel);
    };
  }, [gl]);

  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05);

    // Auto-trail: ease the camera behind movement shortly after you stop dragging.
    const sinceDrag = (performance.now() - drag.current.lastMove) / 1000;
    if (!drag.current.on && sinceDrag > 1.1 && player.speed > 1.5) {
      const target = Math.atan2(player.vel.x, player.vel.z);
      let da = (target - player.camYaw) % (Math.PI * 2);
      if (da > Math.PI) da -= Math.PI * 2;
      if (da < -Math.PI) da += Math.PI * 2;
      player.camYaw += da * Math.min(1, dt * 1.6);
    }

    const cp = Math.cos(player.camPitch);
    const sp = Math.sin(player.camPitch);
    // pivot near the player's head; unit direction from pivot out to the camera
    const pvx = player.pos.x;
    const pvy = player.pos.y + 2.4;
    const pvz = player.pos.z;
    const dx = -Math.sin(player.camYaw) * cp;
    const dy = sp;
    const dz = -Math.cos(player.camYaw) * cp;

    // March out from the player and stop short if terrain or a building blocks the view.
    let allowed = player.camDist;
    for (let i = 1; i <= 4; i++) {
      const t = (i / 4) * player.camDist;
      const sx = pvx + dx * t;
      const sy = pvy + dy * t;
      const sz = pvz + dz * t;
      let blocked = terrainHeight(sx, sz) + 0.5 > sy;
      if (!blocked) {
        for (const h of HOUSE_COL) {
          if ((sx - h.x) ** 2 + (sz - h.z) ** 2 < 9 && sy < h.base + 9) {
            blocked = true;
            break;
          }
        }
      }
      if (blocked) {
        allowed = Math.max(3.2, t - 0.6);
        break;
      }
    }

    goal.set(pvx + dx * allowed, pvy + dy * allowed, pvz + dz * allowed);

    camPos.copy(camera.position);
    camPos.x = THREE.MathUtils.damp(camPos.x, goal.x, 6, dt);
    camPos.y = THREE.MathUtils.damp(camPos.y, goal.y, 6, dt);
    camPos.z = THREE.MathUtils.damp(camPos.z, goal.z, 6, dt);
    camera.position.copy(camPos);

    lookAt.set(player.pos.x, player.pos.y + 1.5, player.pos.z);
    camera.lookAt(lookAt);
  });

  return null;
}
