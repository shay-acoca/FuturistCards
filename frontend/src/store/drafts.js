import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Cards kept on this device when the API cannot be reached, plus the unsaved
// state of the studio, so a reload never loses work.
export const useDrafts = create(
  persist(
    (set) => ({
      local: {},
      studio: null,
      saveLocal: (card) => {
        const id = card.localId || `local-${Date.now().toString(36)}`;
        set((s) => ({ local: { ...s.local, [id]: { ...card, localId: id, savedAt: new Date().toISOString() } } }));
        return id;
      },
      removeLocal: (id) =>
        set((s) => {
          const local = { ...s.local };
          delete local[id];
          return { local };
        }),
      setStudio: (studio) => set({ studio }),
    }),
    { name: 'fc-drafts' }
  )
);
