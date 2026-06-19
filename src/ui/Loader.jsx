import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useProgress } from '@react-three/drei';
import { useWorld } from '../store/useWorld.js';

export default function Loader() {
  const { progress, active } = useProgress();
  const phase = useWorld((s) => s.phase);
  const start = useWorld((s) => s.start);
  const [shown, setShown] = useState(0);
  const mountedAt = useRef(Date.now());

  // Smoothly chase real progress, but guarantee a minimum cinematic beat.
  // Uses a timer (not rAF) so the loader keeps advancing even if the user
  // switches tabs mid-load, where requestAnimationFrame is throttled to zero.
  useEffect(() => {
    const id = setInterval(() => {
      setShown((s) => {
        const target = active ? Math.max(progress, s) : 100;
        const next = s + (target - s) * 0.12;
        return next > 99.5 ? 100 : next;
      });
    }, 1000 / 60);
    return () => clearInterval(id);
  }, [progress, active]);

  useEffect(() => {
    if (shown > 99 && Date.now() - mountedAt.current > 1800) {
      const id = setTimeout(start, 400);
      return () => clearTimeout(id);
    }
  }, [shown, start]);

  return (
    <AnimatePresence>
      {phase === 'loading' && (
        <motion.div
          className="loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
        >
          <div className="loader__inner">
            <div className="loader__mark">Generating a world</div>
            <div className="loader__bar">
              <motion.div className="loader__fill" style={{ width: `${shown}%` }} />
            </div>
            <div className="loader__pct">{Math.round(shown)}%</div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
