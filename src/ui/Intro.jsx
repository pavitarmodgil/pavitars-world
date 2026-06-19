import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useWorld } from '../store/useWorld.js';
import { PROFILE } from '../data/content.js';

// A light, diegetic title card that fades on its own — you can already move.
export default function Intro() {
  const phase = useWorld((s) => s.phase);
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (phase !== 'playing') return;
    setShow(true);
    const id = setTimeout(() => setShow(false), 6000);
    const dismiss = () => setShow(false);
    window.addEventListener('keydown', dismiss, { once: true });
    return () => {
      clearTimeout(id);
      window.removeEventListener('keydown', dismiss);
    };
  }, [phase]);

  const isTouch = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="intro"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.2 }}
        >
          <motion.div
            className="intro__card"
            initial={{ y: 16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3, duration: 1 }}
          >
            <div className="intro__eyebrow">You have spawned in</div>
            <h1 className="intro__title">{PROFILE.world}</h1>
            <div className="intro__hint">
              {isTouch ? (
                <span>Joystick to move · tap a building to read its sign · <b>E</b> to enter</span>
              ) : (
                <span>
                  <b>WASD</b> move · <b>Shift</b> sprint · <b>Space</b> jump · <b>Mouse</b> look · <b>E</b> interact
                </span>
              )}
            </div>
            <div className="intro__tip">Walk to a glowing house. The whole world is the portfolio.</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
