import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useWorld } from '../store/useWorld.js';
import { HOUSES } from '../data/content.js';

const isEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);

export default function HousePage() {
  const openId = useWorld((s) => s.openHouse);
  const closeHouse = useWorld((s) => s.closeHouse);
  const house = HOUSES.find((h) => h.id === openId);

  useEffect(() => {
    if (!openId) return;
    const onKey = (e) => {
      if (e.key === 'Escape') closeHouse();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [openId, closeHouse]);

  return (
    <AnimatePresence>
      {house && (
        <motion.div
          className="housepage"
          style={{ '--c': house.color }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          onClick={closeHouse}
        >
          <motion.div
            className="housepage__panel"
            onClick={(e) => e.stopPropagation()}
            initial={{ y: 40, scale: 0.97, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: 30, scale: 0.98, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 220, damping: 26 }}
          >
            <button className="housepage__close" onClick={closeHouse} aria-label="Close">
              ✕
            </button>

            <div className="housepage__head">
              <div className="housepage__kicker">{house.kicker}</div>
              <h1 className="housepage__title">{house.name}</h1>
              <p className="housepage__blurb">{house.blurb}</p>
            </div>

            <div className="housepage__grid">
              {house.items.map((it, i) => {
                const link = isEmail(it.body) ? `mailto:${it.body}` : null;
                const Card = link ? motion.a : motion.div;
                return (
                  <Card
                    key={it.title}
                    {...(link ? { href: link } : {})}
                    className="housecard"
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.12 + i * 0.06, duration: 0.4 }}
                  >
                    <div className="housecard__top">
                      <span className="housecard__dot" />
                      <h3>{it.title}</h3>
                      <span className="housecard__tag">{it.tag}</span>
                    </div>
                    <p>{it.body}</p>
                  </Card>
                );
              })}
            </div>

            <div className="housepage__foot">
              <span>Press <b>Esc</b> or click outside to return to the village</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
