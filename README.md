# PAVITAR'S WORLD

A lightweight third-person open-world **exploration game** that happens to be a portfolio. You spawn in a handcrafted voxel village, walk a character around, and discover each chapter of the story by physically entering buildings. The world *is* the navigation — no navbar, no scrolling, no modals.

> "A recruiter opens the website. Five minutes later they're still exploring."

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production bundle in /dist
npm run preview  # serve the production build
```

> The world animates via `requestAnimationFrame`, so view it in a real, focused browser tab.

## Documentation

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — how the engine is structured (two-tier state, single-source terrain, systems).
- [docs/CONTROLS.md](docs/CONTROLS.md) — full control reference (desktop + mobile).
- [docs/CONTENT-GUIDE.md](docs/CONTENT-GUIDE.md) — make it yours: houses, positions, colours, day/night, feel.
- [docs/PERFORMANCE.md](docs/PERFORMANCE.md) — the 60 FPS strategy and tuning knobs.

## Play

| | Desktop | Mobile |
|---|---|---|
| Move | `WASD` / arrows | virtual joystick |
| Sprint | `Shift` | ⏵⏵ button |
| Jump | `Space` | ⤒ button |
| Look | drag mouse / scroll to zoom | drag right side |
| Interact | `E` | `E` button |

Walk up to a glowing house → its sign lights and a prompt appears → press **E** to reveal its exhibit in-world. A few seconds in, a **beacon erupts** from the village and **floating islands** materialise in the sky. The far north-east peak hides the **Observatory**; a buried **AI Lab** rises from the ground as you approach.

## How it works

- **One heightfield, two uses.** `world/terrain.js` is the single source of truth — the voxel renderer *and* the character controller sample it, so you always stand exactly on the blocks you see. Bridges are baked straight into the height function, so they're walkable for free.
- **Hot path avoids React.** Movement, camera and animation read/write mutable singletons (`player/player.js`, `world/env.js`) inside `useFrame`. Only discrete events (which house you're near, what's open, day phase) touch the zustand store.

```
src/
  player/
    player.js          # mutable player state (pos, vel, camera orbit) + tuning
    input.js           # keyboard + joystick + mobile buttons, edge-triggered
    Controller.jsx     # camera-relative movement, sprint, jump, gravity, collision
    FollowCamera.jsx   # BOTW-style follow cam: drag-orbit, auto-trail, no clipping
    PlayerCharacter.jsx# voxel avatar + procedural rig (idle/walk/run/jump/land/turn)
  world/
    terrain.js         # SINGLE SOURCE heightfield + biomes + baked bridges
    VoxelTerrain.jsx   # instanced voxel landscape
    Water.jsx          # custom GLSL water table (ripples + fresnel + sun glint)
    Trees.jsx          # instanced forest, wind shader in the canopy
    Houses.jsx         # 8 buildings, proximity activation, E-to-reveal exhibits
    Landmarks.jsx      # plaza, bridges, windmill, waterfall, portal, floating islands, beacon
    WorldEvents.jsx    # scripts the opening "holy sh*t" beat
    Atmosphere.jsx     # particles/fireflies, drifting clouds, birds
    env.js             # shared day/night atmosphere, advances as you explore
    Experience.jsx     # Canvas, lights, fog, day/night driver, stars
    Effects.jsx        # bloom + vignette + SMAA (bloom rises at night)
  ui/                  # Loader, Intro card, HUD, Joystick (framer-motion)
  store/useWorld.js    # discrete game/world events
  data/content.js      # ← EDIT THIS: houses, positions, skills, projects, links
```

## Make it yours

- **Houses & content:** `src/data/content.js`. Each house has a `pos: [x, z]` (ground height auto-sampled), a `style`, a colour and its items. Add/move houses freely.
- **World shape:** `world/terrain.js` — village plateau, river, lake, mountains, bridges.
- **Feel:** tune `WALK_SPEED` / `RUN_SPEED` / `JUMP_VELOCITY` / `GRAVITY` in `player/player.js`; camera distance & damping in `FollowCamera.jsx`.

## Roadmap (next passes toward Awwwards-grade)

- Spatial audio: footsteps, ambient wind/birds, per-house stingers, soft synth score
- Walkable interiors (step through the door into a room) for hero houses
- Real glTF props — robots, vehicles, lab gear — replacing primitive massing
- NPC builder characters, collectibles, a secret cave + underground tunnel
- Minimap / compass, quest-like "houses discovered" rewards
- Perf tiers + reduced-motion, gamepad support

## Tech

React 18 · React Three Fiber · three.js · @react-three/drei · @react-three/postprocessing · framer-motion · zustand · Vite
