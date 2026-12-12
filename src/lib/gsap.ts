"use client";

/**
 * Lazy GSAP loader. GSAP and its plugins are only downloaded by pages that
 * actually render a scroll effect (RevealText, stacking, etc.), never on the
 * critical path. The promise is cached so plugins register once.
 */
import { easeCss } from "@/lib/tokens/motion";

type GsapBundle = {
  gsap: typeof import("gsap").gsap;
  ScrollTrigger: typeof import("gsap/ScrollTrigger").ScrollTrigger;
  SplitText: typeof import("gsap/SplitText").SplitText;
};

let bundle: Promise<GsapBundle> | null = null;

export function loadGsap(): Promise<GsapBundle> {
  if (!bundle) {
    bundle = Promise.all([
      import("gsap"),
      import("gsap/ScrollTrigger"),
      import("gsap/SplitText"),
      import("gsap/CustomEase"),
    ]).then(([{ gsap }, { ScrollTrigger }, { SplitText }, { CustomEase }]) => {
      gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase);
      // Zenwoods easing tokens, usable as ease: "zw-out" / "zw-in-out".
      CustomEase.create("zw-out", easeCss.out.replace(/cubic-bezier\(|\)/g, ""));
      CustomEase.create("zw-in-out", easeCss.inOut.replace(/cubic-bezier\(|\)/g, ""));
      // Let a running Lenis instance drive ScrollTrigger updates.
      window.dispatchEvent(new CustomEvent("zw:gsap-ready"));
      return { gsap, ScrollTrigger, SplitText };
    });
  }
  return bundle;
}

/** Returns the bundle only if it has already been loaded by some component. */
export function gsapIfLoaded(): Promise<GsapBundle> | null {
  return bundle;
}
