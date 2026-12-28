"use client";

import { useReducedMotion } from "motion/react";
import { ReactLenis } from "lenis/react";
import "lenis/dist/lenis.css";

/** Lenis smooth scroll. Reduced motion keeps the browser's own scrolling. */
export default function SmoothScroll() {
  if (useReducedMotion()) return null;
  return <ReactLenis options={{ anchors: true, lerp: 0.085 }} root />;
}
