import { useEffect, useRef, useState } from 'react';
import { useWorld } from '../store/useWorld.js';
import { input, pressJump, pressInteract } from '../player/input.js';

export default function Joystick() {
  const phase = useWorld((s) => s.phase);
  const baseRef = useRef(null);
  const knobRef = useRef(null);
  const [sprint, setSprint] = useState(false);
  const state = useRef({ id: null, cx: 0, cy: 0, r: 56 });

  const isTouch = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;

  useEffect(() => {
    input.touchSprint = sprint;
  }, [sprint]);

  if (!isTouch || phase !== 'playing') return null;

  const start = (e) => {
    const t = e.changedTouches ? e.changedTouches[0] : e;
    const rect = baseRef.current.getBoundingClientRect();
    state.current.cx = rect.left + rect.width / 2;
    state.current.cy = rect.top + rect.height / 2;
    state.current.r = rect.width / 2;
    state.current.id = t.identifier ?? 'mouse';
    input.joy.active = true;
    move(e);
  };
  const move = (e) => {
    if (!input.joy.active) return;
    const list = e.changedTouches || [e];
    let t = list[0];
    if (e.changedTouches) {
      for (const ct of e.changedTouches) if ((ct.identifier ?? 'mouse') === state.current.id) t = ct;
    }
    let dx = t.clientX - state.current.cx;
    let dy = t.clientY - state.current.cy;
    const r = state.current.r;
    const len = Math.hypot(dx, dy);
    if (len > r) {
      dx = (dx / len) * r;
      dy = (dy / len) * r;
    }
    input.joy.x = dx / r;
    input.joy.z = -dy / r; // up = forward
    if (knobRef.current) knobRef.current.style.transform = `translate(${dx}px, ${dy}px)`;
  };
  const end = () => {
    input.joy.active = false;
    input.joy.x = 0;
    input.joy.z = 0;
    if (knobRef.current) knobRef.current.style.transform = 'translate(0px, 0px)';
  };

  return (
    <>
      <div
        className="joy"
        ref={baseRef}
        onTouchStart={start}
        onTouchMove={move}
        onTouchEnd={end}
        onTouchCancel={end}
      >
        <div className="joy__knob" ref={knobRef} />
      </div>

      <div className="touch-btns">
        <button
          className={`tbtn ${sprint ? 'tbtn--on' : ''}`}
          onTouchStart={(e) => {
            e.preventDefault();
            setSprint((s) => !s);
          }}
        >
          ⏵⏵
        </button>
        <button className="tbtn" onTouchStart={(e) => { e.preventDefault(); pressInteract(); }}>
          E
        </button>
        <button className="tbtn tbtn--jump" onTouchStart={(e) => { e.preventDefault(); pressJump(); }}>
          ⤒
        </button>
      </div>
    </>
  );
}
