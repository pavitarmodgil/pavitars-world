// Centralised input: keyboard + virtual joystick + mobile buttons.
// Edge-triggered actions (jump / interact) are consumed once per press.

export const input = {
  keys: new Set(),
  joy: { x: 0, z: 0, active: false }, // analog, mobile
  _jump: false,
  _interact: false,
  touchSprint: false,
};

let initialised = false;

export function initInput() {
  if (initialised) return () => {};
  initialised = true;

  const down = (e) => {
    // ignore when typing in a field
    if (e.target && /input|textarea/i.test(e.target.tagName)) return;
    input.keys.add(e.code);
    if (e.code === 'Space') {
      input._jump = true;
      e.preventDefault();
    }
    if (e.code === 'KeyE') input._interact = true;
  };
  const up = (e) => input.keys.delete(e.code);

  window.addEventListener('keydown', down);
  window.addEventListener('keyup', up);
  const blur = () => input.keys.clear();
  window.addEventListener('blur', blur);

  return () => {
    window.removeEventListener('keydown', down);
    window.removeEventListener('keyup', up);
    window.removeEventListener('blur', blur);
    initialised = false;
  };
}

// Analog move vector in {x: strafe, z: forward}, magnitude clamped to 1.
export function readMove() {
  let x = 0;
  let z = 0;
  if (input.joy.active) {
    x = input.joy.x;
    z = input.joy.z;
  } else {
    const k = input.keys;
    if (k.has('KeyW') || k.has('ArrowUp')) z += 1;
    if (k.has('KeyS') || k.has('ArrowDown')) z -= 1;
    if (k.has('KeyD') || k.has('ArrowRight')) x += 1;
    if (k.has('KeyA') || k.has('ArrowLeft')) x -= 1;
  }
  const len = Math.hypot(x, z);
  if (len > 1) {
    x /= len;
    z /= len;
  }
  return { x, z, len: Math.min(len, 1) };
}

export function isSprinting() {
  return input.touchSprint || input.keys.has('ShiftLeft') || input.keys.has('ShiftRight');
}

export function consumeJump() {
  const j = input._jump;
  input._jump = false;
  return j;
}

export function consumeInteract() {
  const i = input._interact;
  input._interact = false;
  return i;
}

export function pressJump() {
  input._jump = true;
}
export function pressInteract() {
  input._interact = true;
}
