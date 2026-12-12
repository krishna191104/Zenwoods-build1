"use client";

import { create } from "zustand";

/**
 * UI coordination between the shell pieces: which overlay is open, whether the
 * sticky enquiry bar or cookie bar is on screen. The header stays visible while
 * a panel is open; the WhatsApp FAB hides while any overlay or the sticky bar
 * shows; the cookie bar hides behind any open sheet or menu.
 */
export type Overlay = "menu" | "saved" | "enquiry" | "cookie-preferences" | "sheet";

type UiState = {
  overlay: Overlay | null;
  openOverlay: (o: Overlay) => void;
  closeOverlay: () => void;
  stickyBarVisible: boolean;
  setStickyBarVisible: (v: boolean) => void;
  cookieBarVisible: boolean;
  setCookieBarVisible: (v: boolean) => void;
  /** Increments whenever a piece is added; the bag icon bumps on change. */
  bagBump: number;
  bump: () => void;
};

export const useUi = create<UiState>()((set) => ({
  overlay: null,
  openOverlay: (overlay) => set({ overlay }),
  closeOverlay: () => set({ overlay: null }),
  stickyBarVisible: false,
  setStickyBarVisible: (stickyBarVisible) => set({ stickyBarVisible }),
  cookieBarVisible: false,
  setCookieBarVisible: (cookieBarVisible) => set({ cookieBarVisible }),
  bagBump: 0,
  bump: () => set((s) => ({ bagBump: s.bagBump + 1 })),
}));
