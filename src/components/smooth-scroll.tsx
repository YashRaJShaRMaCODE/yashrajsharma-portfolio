"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { type LenisRef, ReactLenis, useLenis } from "lenis/react";
import "lenis/dist/lenis.css";

gsap.registerPlugin(ScrollTrigger);

function ScrollTriggerSync() {
  useLenis(ScrollTrigger.update);
  return null;
}

/** Lenis smooth scroll, driven by the GSAP ticker so scrubbed animations never drift. */
export default function SmoothScroll() {
  const ref = useRef<LenisRef>(null);
  useEffect(() => {
    const update = (time: number) => ref.current?.lenis?.raf(time * 1000);
    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);
    return () => gsap.ticker.remove(update);
  }, []);
  return (
    <ReactLenis options={{ autoRaf: false, anchors: true, lerp: 0.085 }} ref={ref} root>
      <ScrollTriggerSync />
    </ReactLenis>
  );
}
