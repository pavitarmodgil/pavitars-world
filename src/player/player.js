import * as THREE from 'three';
import { terrainHeight } from '../world/terrain.js';

// Shared, mutable player state. The controller writes it; the character model
// and the follow-camera read it. No React state in the hot path.
export const player = {
  pos: new THREE.Vector3(0, terrainHeight(0, 13) + 0.1, 13),
  vel: new THREE.Vector3(), // horizontal velocity
  vy: 0, // vertical velocity
  heading: Math.PI, // facing angle (radians), model faces +Z at 0
  speed: 0, // horizontal speed magnitude — drives animation blend
  grounded: true,
  jumping: false,
  landing: 0, // landing-squash timer
  interacting: 0, // interaction-anim timer
  turnRate: 0, // signed yaw delta for lean

  // camera orbit state
  camYaw: Math.PI,
  camPitch: 0.42,
  camDist: 9.5,
};

export const WALK_SPEED = 5.2;
export const RUN_SPEED = 10.5;
export const JUMP_VELOCITY = 9.5;
export const GRAVITY = 26;
