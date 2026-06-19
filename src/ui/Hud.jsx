import { motion, AnimatePresence } from 'framer-motion';
import { useWorld } from '../store/useWorld.js';
import { HOUSES, TIME_PHASES, PROFILE } from '../data/content.js';

function phaseLabel(p) {
  if (p < 0.18) return TIME_PHASES[0];
  if (p < 0.5) return TIME_PHASES[1];
  if (p < 0.8) return TIME_PHASES[2];
  return TIME_PHASES[3];
}

export default function Hud() {
  const phase = useWorld((s) => s.phase);
  const discovered = useWorld((s) => s.discovered);
  const toast = useWorld((s) => s.toast);
  const p = discovered.length / HOUSES.length;

  if (phase !== 'playing') return null;
  const isTouch = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;

  return (
    <>
      {/* brand mark */}
      <div className="brand">{PROFILE.world}</div>

      {/* discovery + time */}
      <motion.div className="hud" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1, duration: 0.8 }}>
        <div className="hud__time">
          <span className="hud__dot" /> {phaseLabel(p)}
        </div>
        <div className="hud__progress">
          <div className="hud__progress-label">
            <span>World Explored</span>
            <span>
              {discovered.length}/{HOUSES.length}
            </span>
          </div>
          <div className="hud__track">
            <motion.div className="hud__bar" animate={{ width: `${p * 100}%` }} transition={{ type: 'spring', stiffness: 60 }} />
          </div>
        </div>
      </motion.div>

      {!isTouch && (
        <motion.div className="controls-hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.5, duration: 1 }}>
          <div><b>WASD</b> move</div>
          <div><b>Shift</b> sprint · <b>Space</b> jump</div>
          <div><b>Drag</b> look · <b>E</b> interact</div>
        </motion.div>
      )}

      <AnimatePresence>
        {toast && (
          <motion.div className="discover-toast" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
            ✦ Discovered <b>{toast}</b>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
