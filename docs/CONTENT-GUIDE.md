# Content Guide — make the world yours

Almost everything you'd want to change lives in **`src/data/content.js`**. No 3D
knowledge required.

## Your identity

```js
export const PROFILE = {
  name: 'PAVITAR',
  world: "PAVITAR'S WORLD",
  roles: ['Builder', 'Developer', 'AI Engineer', 'Creator', 'Entrepreneur'],
};
```

## Houses

Each entry in `HOUSES` is one building = one chapter of your portfolio.

```js
{
  id: 'developer',          // unique key
  name: 'Developer House',  // shown on the sign, prompt and page
  kicker: 'Where I build',  // small label above the title
  style: 'cabin',           // architecture preset (see below)
  icon: 'hammer',           // floating beacon icon (see below)
  color: '#7cc5ff',         // palette: sign, glow, lighting, page accent
  pos: [-16, 0],            // [x, z] in the world; ground height auto-sampled
  blurb: 'A warm workshop of code…',
  items: [
    { title: 'React / Next.js', tag: 'Frontend', body: 'Component systems…' },
    // …
  ],
}
```

### `style` presets
`cabin`, `lab`, `workshop`, `hall`, `garage`, `tower`, `dome`, `observatory`.
Each is a **config blueprint** in `src/world/blueprints.js` (`BLUEPRINTS`) — a
plain object of `solids` (baked into one merged mesh), `glows` (animated emissive
panes), optional `extras` (non-box shapes), and an optional `door`. To add or
restyle a building, edit that data — you don't touch any mesh/render code.

### `icon` presets (floating beacon above the roof)
`hammer`, `brain`, `trophy`, `message`, `rocket`, `gear`, `bulb`, `telescope`.
Defined in `src/world/Houses.jsx` → `BeaconIcon`.

### Positioning
`pos` is `[x, z]`. The compact village is arranged around the central lake; keep
houses roughly on the ring (radius ≈ 14–18 from origin) so paths and the lakeside
promenade connect them. The ground height is sampled automatically — you never
set `y`.

## Day / night feel

The world advances toward night as you discover houses
(`discovered.length / HOUSES.length`). Tune the colours and sun positions per
phase in **`src/world/env.js`** (`KEYS` array: dawn → midday → dusk → night).

## Movement feel

Tune in **`src/player/player.js`**:

```js
export const WALK_SPEED = 5.2;
export const RUN_SPEED = 10.5;
export const JUMP_VELOCITY = 9.5;
export const GRAVITY = 26;
```

Camera distance, damping and sensitivity live in
**`src/player/FollowCamera.jsx`**.

## The world shape

The lake, ring promenade, hills, mountains and baked walkways are all in
**`src/world/terrain.js`**. Change the lake radius, ring height or path layout
there; the renderer and physics both follow automatically.
