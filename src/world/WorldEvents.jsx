import { useEffect } from 'react';
import { useWorld } from '../store/useWorld.js';

// Scripts the early "holy sh*t" beat: a few seconds after you spawn, a beacon
// erupts from the village and the floating islands materialise in the sky.
export default function WorldEvents() {
  const phase = useWorld((s) => s.phase);
  const fireBeacon = useWorld((s) => s.fireBeacon);
  const revealIslands = useWorld((s) => s.revealIslands);

  useEffect(() => {
    if (phase !== 'playing') return;
    const a = setTimeout(fireBeacon, 3500);
    const b = setTimeout(revealIslands, 4200);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, [phase, fireBeacon, revealIslands]);

  return null;
}
