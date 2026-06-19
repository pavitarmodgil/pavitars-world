import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { player, WALK_SPEED, RUN_SPEED, JUMP_VELOCITY, GRAVITY } from './player.js';
import { readMove, isSprinting, consumeJump } from './input.js';
import { terrainHeight, WORLD_RADIUS } from '../world/terrain.js';
import { useWorld } from '../store/useWorld.js';

const f = new THREE.Vector3();
const r = new THREE.Vector3();
const desired = new THREE.Vector3();

function shortestAngle(a, b) {
  let d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
}

export default function Controller() {
  const phase = useWorld((s) => s.phase);
  const openHouse = useWorld((s) => s.openHouse);

  useFrame((_, dtRaw) => {
    if (phase !== 'playing') return;
    const dt = Math.min(dtRaw, 0.05); // clamp to survive tab hitches

    // Freeze movement while reading a house page; let velocity bleed off.
    if (openHouse) {
      player.vel.multiplyScalar(0.8);
      player.speed = player.vel.length();
      if (player.grounded) player.pos.y = terrainHeight(player.pos.x, player.pos.z);
      return;
    }

    const move = readMove();
    const sprint = isSprinting() && move.len > 0.1;

    // Camera-relative basis projected onto the ground.
    // f = forward (W goes into the screen); r = the player's true right (fixes A/D).
    f.set(Math.sin(player.camYaw), 0, Math.cos(player.camYaw));
    r.set(-f.z, 0, f.x);
    desired.set(0, 0, 0).addScaledVector(f, move.z).addScaledVector(r, move.x);
    if (desired.lengthSq() > 1) desired.normalize();

    const targetSpeed = (sprint ? RUN_SPEED : WALK_SPEED) * move.len;
    desired.multiplyScalar(targetSpeed);

    // Smooth acceleration toward desired velocity (snappy but not instant).
    const accel = move.len > 0.1 ? 12 : 9;
    player.vel.x = THREE.MathUtils.damp(player.vel.x, desired.x, accel, dt);
    player.vel.z = THREE.MathUtils.damp(player.vel.z, desired.z, accel, dt);

    player.pos.x += player.vel.x * dt;
    player.pos.z += player.vel.z * dt;

    // Soft world boundary.
    const d = Math.hypot(player.pos.x, player.pos.z);
    if (d > WORLD_RADIUS) {
      player.pos.x *= WORLD_RADIUS / d;
      player.pos.z *= WORLD_RADIUS / d;
    }

    // Face the direction of travel.
    player.speed = Math.hypot(player.vel.x, player.vel.z);
    if (player.speed > 0.4) {
      const target = Math.atan2(player.vel.x, player.vel.z);
      const da = shortestAngle(player.heading, target);
      player.turnRate = da;
      player.heading += da * Math.min(1, dt * 12);
    } else {
      player.turnRate *= 0.9;
    }

    // Gravity / jump / terrain follow.
    const groundY = terrainHeight(player.pos.x, player.pos.z);
    if (player.grounded) {
      player.pos.y = groundY;
      if (consumeJump()) {
        player.vy = JUMP_VELOCITY;
        player.grounded = false;
        player.jumping = true;
      } else if (groundY < player.pos.y - 0.6) {
        // walked off a ledge
        player.grounded = false;
        player.vy = 0;
      }
    } else {
      consumeJump(); // discard mid-air presses
      player.vy -= GRAVITY * dt;
      player.pos.y += player.vy * dt;
      if (player.pos.y <= groundY) {
        if (player.vy < -6) player.landing = 0.2;
        player.pos.y = groundY;
        player.vy = 0;
        player.grounded = true;
        player.jumping = false;
      }
    }

    if (player.landing > 0) player.landing = Math.max(0, player.landing - dt);
    if (player.interacting > 0) player.interacting = Math.max(0, player.interacting - dt);
  });

  return null;
}
