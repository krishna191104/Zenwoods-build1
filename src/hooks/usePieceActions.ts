"use client";

import { useCallback } from "react";
import { usePieces, type Piece } from "@/lib/store/pieces";
import { toast } from "@/lib/store/toast";
import { useUi } from "@/lib/store/ui";

type PieceInput = Omit<Piece, "addedAt">;

/**
 * Save / remove / undo with the toasts from board 01 · 12.
 * Toast copy is verbatim from Figma.
 */
export function usePieceActions() {
  const openOverlay = useUi((s) => s.openOverlay);
  const bump = useUi((s) => s.bump);

  /** "+" on a product card or thumbnail. */
  const toggleSave = useCallback(
    (piece: PieceInput) => {
      const result = usePieces.getState().toggle(piece);
      if (result === "added") {
        bump();
        toast({
          thumb: piece.image,
          message: `${piece.name} saved`,
          actions: [
            { label: "View list", onClick: () => openOverlay("saved") },
            { label: "Undo", onClick: () => usePieces.getState().remove(piece.id) },
          ],
        });
      } else {
        toast({
          thumb: piece.image,
          message: `Removed ${piece.name}`,
          actions: [{ label: "Undo", onClick: () => usePieces.getState().undoRemove() }],
        });
      }
      return result;
    },
    [bump, openOverlay],
  );

  /** Remove from a panel. The item leaves at once; Undo puts it back in place. */
  const remove = useCallback((piece: Pick<Piece, "id" | "name" | "image">) => {
    if (!usePieces.getState().remove(piece.id)) return;
    toast({
      thumb: piece.image,
      message: `Removed ${piece.name}`,
      actions: [{ label: "Undo", onClick: () => usePieces.getState().undoRemove() }],
    });
  }, []);

  /** "Add to enquiry list" on the product page / sticky bar. */
  const addToEnquiry = useCallback(
    (piece: PieceInput) => {
      usePieces.getState().add(piece);
      bump();
      toast({
        icon: "check",
        message: "Added to your enquiry",
        actions: [{ label: "View enquiry", onClick: () => openOverlay("enquiry") }],
      });
    },
    [bump, openOverlay],
  );

  return { toggleSave, remove, addToEnquiry };
}
