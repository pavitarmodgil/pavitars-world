# Performance

Target: **~60 FPS on an average laptop.** Performance is treated as a feature, not
an afterthought. The guiding rule: *prefer one cheap technique that looks 90% as
good over an expensive one that looks 100%.*

## Loading is bulletproof

`ui/Loader.jsx` runs a deterministic timed ramp on `setInterval` (not
`requestAnimationFrame`, so it advances even in throttled/background tabs),
calls `start()` exactly once at 100%, and has a hard 5s fallback. It does **not**
depend on `useProgress`/Suspense — the world streams procedurally, so there are
no async assets to stall on. The user can never be trapped on the loading screen.

## Progressive streaming

`Experience.jsx` mounts only the essentials first — terrain, water, houses, the
player and the camera — so the first frame compiles fast and you can move almost
immediately. Trees, decorations, landmarks, atmosphere, night sky and
post-processing stream in ~450ms later. Startup priority: terrain → player →
village → everything else.

## Procedural, merged buildings

The village is data, not hardcoded meshes. `world/blueprints.js` describes every
building as config objects (`solids`, `glows`, `extras`, `door`), and
`mergeSolids` bakes each building's static parts into **one geometry** with baked
vertex colours, cached per style and drawn with **one shared material**. A house
that was ~15 meshes is now ~1 draw call for its structure (+ a couple of animated
glow/door meshes). Edit `blueprints.js` to change architecture — no mesh code.

## Strategies in use

### Draw-call reduction via instancing
- **Terrain** is a single `InstancedMesh` — the entire voxel landscape is one draw
  call regardless of size.
- **Trees** (trunks + canopy) and **decorations** (flowers, pebbles, bushes, tall
  grass) are instanced — thousands of props, a handful of draw calls.

### Lighting budget
- Exactly **one shadow-casting light** (the sun / directional light). Its shadow
  frustum follows the player so the map can be large with a tight, sharp shadow
  box.
- Point lights are **minimised and gated** — lanterns/windows rely mostly on
  emissive materials + bloom rather than real-time lights, and any point lights
  ramp to zero intensity in daylight.

### One `useFrame` per system, not per object
Proximity glow, door animation, beacon icons and window emissive for a whole
house are driven by that house's **single** `useFrame`, writing to a collected
array of material refs — instead of a separate frame callback per window. This
keeps the per-frame callback count low.

### Atmosphere on a budget
- Day/night atmosphere is computed once per frame into a shared singleton; every
  consumer just reads it.
- Fireflies/particles are instanced points, and night-only effects don't mount
  until the world is dark enough to need them.

### Adaptive resolution
- `dpr={[1, 1.8]}` caps device-pixel-ratio cost on high-density screens.
- `<AdaptiveDpr pixelated />` drops resolution automatically during heavy frames
  and restores it when idle.

### Post-processing
- `EffectComposer` runs **bloom + vignette + SMAA** only. Depth-of-field was
  removed — it blurred the gameplay and cost a full extra pass.

### Culling
- Frustum culling is on by default for props; the single terrain mesh opts out
  (it's one draw call and almost always on screen anyway).

## If you need more headroom

- Lower `shadow-mapSize` in `Experience.jsx` from `2048` to `1024`.
- Reduce `count` in `Trees.jsx` and `Decorations.jsx`.
- Drop the water plane segment count in `Water.jsx`.
- Lower the `dpr` ceiling.
- Disable bloom on low-end devices (gate `Effects.jsx` behind a quality flag).

## Profiling
Use the browser's Performance panel and `r3f`'s `<Perf/>` (from
`r3f-perf`, optional dev dependency) to watch draw calls, triangles and FPS while
you walk around.
