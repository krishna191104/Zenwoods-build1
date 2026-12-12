"use client";

import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";
import { readConsent } from "@/lib/consent";

/**
 * Saved pieces = the enquiry list.
 *
 * In the design these are one list: "+" on a product card saves a piece,
 * "Add to enquiry list" on the product page adds it with the chosen options,
 * the bag icon counts it, and the Saved panel sends "all N pieces" through the
 * Enquiry panel. Each piece keeps its chosen size, fabric and finish.
 *
 * Persisted to localStorage under the "Preferences" cookie category
 * ("Remember your saved pieces and your enquiry list"). If the visitor turns
 * Preferences off, the list lives in memory only and storage is cleared.
 */

export type Swatch = { name: string; colour?: string };

export type PieceChoices = {
  size?: string;
  /** Omitted for non-upholstered pieces. */
  fabric?: Swatch;
  finish?: Swatch;
};

export type Piece = PieceChoices & {
  /** Product document id (or slug in seed data). */
  id: string;
  slug: string;
  name: string;
  image?: { src: string; alt: string };
  addedAt: number;
};

type Removed = { piece: Piece; index: number };

type PiecesState = {
  pieces: Piece[];
  lastRemoved: Removed | null;
  /** Add, or update the choices if the piece is already in the list. */
  add: (piece: Omit<Piece, "addedAt">) => void;
  remove: (id: string) => Removed | null;
  /** Put the last removed piece back in the same place. */
  undoRemove: () => void;
  /** "+" on a card: save if not saved, otherwise remove. */
  toggle: (piece: Omit<Piece, "addedAt">) => "added" | "removed";
  updateChoices: (id: string, choices: PieceChoices) => void;
  clear: () => void;
};

const STORAGE_KEY = "zw-pieces";

/** localStorage, only while the Preferences category is allowed. */
const consentAwareStorage: StateStorage = {
  getItem: (name) => (readConsent().preferences ? localStorage.getItem(name) : null),
  setItem: (name, value) => {
    if (readConsent().preferences) localStorage.setItem(name, value);
  },
  removeItem: (name) => localStorage.removeItem(name),
};

export const usePieces = create<PiecesState>()(
  persist(
    (set, get) => ({
      pieces: [],
      lastRemoved: null,
      add: (piece) =>
        set((s) => {
          const i = s.pieces.findIndex((p) => p.id === piece.id);
          if (i === -1) return { pieces: [...s.pieces, { ...piece, addedAt: Date.now() }] };
          const next = [...s.pieces];
          next[i] = { ...next[i]!, ...piece };
          return { pieces: next };
        }),
      remove: (id) => {
        const index = get().pieces.findIndex((p) => p.id === id);
        if (index === -1) return null;
        const removed = { piece: get().pieces[index]!, index };
        set((s) => ({ pieces: s.pieces.filter((p) => p.id !== id), lastRemoved: removed }));
        return removed;
      },
      undoRemove: () =>
        set((s) => {
          if (!s.lastRemoved || s.pieces.some((p) => p.id === s.lastRemoved!.piece.id)) {
            return { lastRemoved: null };
          }
          const next = [...s.pieces];
          next.splice(Math.min(s.lastRemoved.index, next.length), 0, s.lastRemoved.piece);
          return { pieces: next, lastRemoved: null };
        }),
      toggle: (piece) => {
        if (get().pieces.some((p) => p.id === piece.id)) {
          get().remove(piece.id);
          return "removed";
        }
        get().add(piece);
        return "added";
      },
      updateChoices: (id, choices) =>
        set((s) => ({ pieces: s.pieces.map((p) => (p.id === id ? { ...p, ...choices } : p)) })),
      clear: () => set({ pieces: [], lastRemoved: null }),
    }),
    {
      name: STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => consentAwareStorage),
      partialize: (s) => ({ pieces: s.pieces }),
      // Hydrate on the client after mount (see PiecesHydrator) so the server HTML
      // and the first client render match.
      skipHydration: true,
    },
  ),
);

export const rehydratePieces = () => usePieces.persist.rehydrate();
export const forgetStoredPieces = () => localStorage.removeItem(STORAGE_KEY);

export const usePieceCount = () => usePieces((s) => s.pieces.length);
export const useIsSaved = (id: string) => usePieces((s) => s.pieces.some((p) => p.id === id));

/** "3-seater · Oatmeal linen · Walnut" */
export function describeChoices(p: PieceChoices): string {
  return [p.size, p.fabric?.name, p.finish?.name].filter(Boolean).join(" · ");
}
