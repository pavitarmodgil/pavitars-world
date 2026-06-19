import { create } from 'zustand';
import { HOUSES } from '../data/content.js';

// Game state. The hot path (movement, camera, animation) lives in mutable
// singletons; this store only holds discrete UI/world events that change rarely.
export const useWorld = create((set, get) => ({
  phase: 'loading', // loading -> playing
  nearHouse: null, // id of house within interaction range
  openHouse: null, // id of house whose exhibit is revealed
  discovered: [], // ids visited (drives world evolution)
  islandsRevealed: false,
  beaconFired: false,
  toast: null,

  start: () => set({ phase: 'playing' }),

  setNear: (id) => {
    if (get().nearHouse !== id) set({ nearHouse: id });
  },

  toggleHouse: (id) => {
    const { openHouse, discovered } = get();
    if (openHouse === id) {
      set({ openHouse: null });
      return;
    }
    const house = HOUSES.find((h) => h.id === id);
    const isNew = !discovered.includes(id);
    set({
      openHouse: id,
      discovered: isNew ? [...discovered, id] : discovered,
      toast: isNew && house ? house.name : get().toast,
    });
    if (isNew && house) setTimeout(() => set((s) => (s.toast === house.name ? { toast: null } : s)), 2800);
  },

  closeHouse: () => set({ openHouse: null }),
  revealIslands: () => set({ islandsRevealed: true }),
  fireBeacon: () => set({ beaconFired: true }),

  progress: () => get().discovered.length / HOUSES.length,
}));
