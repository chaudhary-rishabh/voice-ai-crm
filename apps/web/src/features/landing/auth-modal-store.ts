import { create } from 'zustand';

export type AuthMode = 'login' | 'signup';

type AuthModalState = {
  mode: AuthMode | null;
  open: (mode: AuthMode) => void;
  close: () => void;
};

export const useAuthModal = create<AuthModalState>((set) => ({
  mode: null,
  open: (mode) => set({ mode }),
  close: () => set({ mode: null }),
}));
