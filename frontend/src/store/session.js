import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { api } from '../lib/api';

// Signed-in account or demo sandbox. The token is a bearer token kept in localStorage:
// the API never sets cookies, so there is no CSRF surface.
export const useSession = create(
  persist(
    (set, get) => ({
      token: null,
      user: null,
      setSession: ({ token, user }) => set({ token, user }),
      clear: () => set({ token: null, user: null }),
      isExpired: () => {
        const { user } = get();
        return !!(user?.expiresAt && new Date(user.expiresAt) <= new Date());
      },
      // Starts a private demo sandbox. `card` (optional) becomes its first card.
      startDemo: async (card) => {
        const data = await api('/auth/demo', { method: 'POST', body: card ? { card } : {}, timeout: 60000 });
        set({ token: data.token, user: data.user });
        return data;
      },
      signOut: () => set({ token: null, user: null }),
    }),
    { name: 'fc-session', partialize: (s) => ({ token: s.token, user: s.user }) }
  )
);

// Wraps api() with the current token and signs out on 401.
export async function authed(path, options = {}) {
  const { token, clear } = useSession.getState();
  try {
    return await api(path, { ...options, token });
  } catch (error) {
    if (error.status === 401) clear();
    throw error;
  }
}
