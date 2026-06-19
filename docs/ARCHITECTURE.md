# Architecture

Pavitar's World is a third-person, open-world exploration **game** rendered with
React Three Fiber. The defining idea: **the world is the navigation.** There is
no navbar, no scroll, no router — you walk a character through a village and each
building is a chapter of the portfolio.

## High-level flow

```
index.html → src/main.jsx → src/App.jsx
   ├── <Experience/>   the R3F <Canvas> and the entire 3D world
   └── ui layer        Loader → Intro card → HUD → Joystick → HousePage overlay
```

## The two-tier state model

Real-time data and discrete UI data are deliberately kept apart so the render
loop never triggers React re-renders.

| Tier | Where | Updated | Examples |
|------|-------|---------|----------|
| **Hot path** (per frame) | mutable singletons | inside `useFrame` | player position/velocity, camera orbit, day/night atmosphere |
| **Discrete events** | zustand (`store/useWorld.js`) | on change only | which house you're near, which page is open, day phase, paused |

- `src/player/player.js` — the player singleton (`pos`, `vel`, `vy`, `heading`, camera `camYaw/camPitch/camDist`) plus movement tuning constants.
- `src/world/env.js` — the shared atmosphere singleton (`sun`, `sunColor`, `fogColor`, `nightFactor`…), recomputed once per frame from keyframes.

Because these are plain objects, dozens of components can read them every frame
for free. The zustand store only holds a handful of values that change a few
times per session.

## Single-source terrain

`src/world/terrain.js` is the **one** definition of the landscape:

- `terrainHeight(x, z)` — continuous height, used by the character controller for
  collision and by every prop that needs to sit on the ground.
- `voxelTop(x, z)` — the same value quantised to the voxel grid, used by the
  renderer.
- `biomeColor(...)` — per-block colour (grass, sand, rock, snow, dirt paths).

Because the renderer and the physics sample the same function, **the player
always stands exactly on the blocks they see.** Walkable structures (bridges,
the lakeside ring) are baked directly into `terrainHeight`, so collision for them
is free — no separate colliders.

## Player system (`src/player/`)

| File | Responsibility |
|------|----------------|
| `input.js` | Keyboard + virtual joystick + mobile buttons. Edge-triggered actions (`jump`, `interact`) are consumed once per press. |
| `Controller.jsx` | Camera-relative movement, sprint, jump, gravity, terrain follow. Freezes while a House page is open. |
| `FollowCamera.jsx` | BOTW/Genshin-style follow camera: drag-orbit, scroll-zoom, auto-trail behind movement, terrain + building obstruction handling. |
| `PlayerCharacter.jsx` | Stylized voxel avatar with a procedural rig: idle breathing, walk/run cycle, jump tuck, landing squash, turn lean. |

## World system (`src/world/`)

| File | Responsibility |
|------|----------------|
| `Experience.jsx` | The `<Canvas>`, lighting, fog, day/night driver, stars. |
| `terrain.js` | Single-source heightfield, biomes, baked walkways. |
| `VoxelTerrain.jsx` | One instanced mesh for the whole landscape (1 draw call). |
| `Water.jsx` | Custom GLSL water table — ripples, fresnel, animated sun glint. |
| `Trees.jsx` | Instanced forest; a wind shader is injected into the canopy material. |
| `Decorations.jsx` | Instanced flowers, pebbles, bushes, tall grass, fences, lanterns. |
| `Houses.jsx` | The 8 buildings: unique architecture, proximity activation, floating beacon icons, `E` to open the full-screen page. |
| `Landmarks.jsx` | Plaza, dock, bridges, windmill, waterfall, portal, floating islands, the opening beacon. |
| `WorldEvents.jsx` | Scripts the early "holy sh*t" beat (beacon + floating islands). |
| `Atmosphere.jsx` | Drifting clouds, distant birds, floating motes, night fireflies. |
| `env.js` | Day/night keyframes; advances toward night as you explore. |
| `Effects.jsx` | Post-processing: bloom + vignette + SMAA (bloom rises at night). |

## Interaction model

1. `HouseSystem` (in `Houses.jsx`) finds the nearest house each frame and writes
   `nearHouse` to the store (only on change).
2. Pressing `E` toggles `openHouse`.
3. `openHouse` does two things: pauses the controller and renders
   `ui/HousePage.jsx` — a **full-screen, premium content overlay** that darkens
   and blurs the world. `ESC` or the close button returns you to the exact spot
   you were standing.

See [PERFORMANCE.md](./PERFORMANCE.md) for the optimization strategy and
[CONTENT-GUIDE.md](./CONTENT-GUIDE.md) for editing the world's content.
