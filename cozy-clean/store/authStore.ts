import { create } from 'zustand';
import type { Session } from '@supabase/supabase-js';
import type { User } from '../types';
import { supabase, signOut as supabaseSignOut } from '../lib/supabase';

interface AuthStore {
  user: User | null;
  session: Session | null;
  isLoading: boolean;
  isOnboarded: boolean;
  isGuest: boolean;

  setUser: (user: User | null) => void;
  setSession: (session: Session | null) => void;
  setIsOnboarded: (value: boolean) => void;
  setIsLoading: (value: boolean) => void;
  setGuest: (value: boolean) => void;
  logout: () => Promise<void>;
  initialize: () => Promise<void>;
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  session: null,
  isLoading: true,
  isOnboarded: false,
  isGuest: false,

  setUser: (user) => set({ user }),
  setSession: (session) => set({ session }),
  setIsOnboarded: (value) => set({ isOnboarded: value }),
  setIsLoading: (value) => set({ isLoading: value }),
  setGuest: (value) => set({ isGuest: value }),

  logout: async () => {
    await supabaseSignOut();
    set({ user: null, session: null, isOnboarded: false, isGuest: false });
  },

  initialize: async () => {
    set({ isLoading: true });
    try {
      const { data } = await supabase.auth.getSession();
      if (data.session) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', data.session.user.id)
          .single();

        set({
          session: data.session,
          user: profile as User | null,
          isOnboarded: profile?.role != null,
        });
      }
    } catch (e) {
      console.error('Auth init error:', e);
    } finally {
      set({ isLoading: false });
    }
  },
}));
