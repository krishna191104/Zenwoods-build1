"use client";

import type { ReactNode } from "react";
import { DESKTOP, useMediaQuery } from "@/hooks/useMediaQuery";
import { BottomSheet } from "./BottomSheet";
import { Drawer } from "./Drawer";

type PanelProps = {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  inset?: 24 | 28;
};

/**
 * Responsive panel: the right Drawer from 1024px, a full-height Bottom Sheet
 * below (mobile and tablet; there is no tablet design, and a sheet keeps the
 * thumb-reachable footer on touch devices).
 */
export function Panel(props: PanelProps) {
  const desktop = useMediaQuery(DESKTOP);
  return desktop ? <Drawer {...props} /> : <BottomSheet {...props} height="full" />;
}
