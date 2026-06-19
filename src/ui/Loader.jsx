import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useWorld } from '../store/useWorld.js';

// Bulletproof loader: a deterministic timed ramp that ALWAYS completes and
// enters the world. No reliance on Suspense/useProgress (we stream procedurally,
// so there are no async assets to wait on), plus a hard fallback so the user
// can never be trapped on the loading screen.
const RAMP_MS = 1500;
const FALLBACK_MS = 5000;

export default function Loader() {
  const phase = useWorld((s) => s.phase);
  const start = useWorld((s) => s.start);
  const [shown, setShown] = useState(0);
  const started = useRef(false);

  useEffect(() => {
    const begin = () => {
      if (started.current) return;
      started.current = true;
      start();
    };
    const t0 = performance.now();

    // setInterval (not rAF) keeps advancing even in throttled/background tabs.
    const id = setInterval(() => {
      const pct = Math.min(100, ((performance.now() - t0) / RAMP_MS) * 100);
      setShown(pct);
      if (pct >= 100) {
        clearInterval(id);
        begin();
      }
    }, 1000 / 30);

    // Absolute safety net — never trap the user.
    const fallback = setTimeout(begin, FALLBACK_MS);
    return () => {
      clearInterval(id);
      clearTimeout(fallback);
    };
  }, [start]);

  return (
    <AnimatePresence>
      {phase === 'loading' && (
        <motion.div className="loader" initial={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.7 }}>
          <div className="loader__inner">
            <div className="loader__mark">Generating a world</div>
            <div className="loader__bar">
              <div className="loader__fill" style={{ width: `${shown}%` }} />
            </div>
            <div className="loader__pct">{Math.round(shown)}%</div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
