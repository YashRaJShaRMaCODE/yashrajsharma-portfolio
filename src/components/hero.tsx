"use client";

import dynamic from "next/dynamic";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { Magnetic } from "./motion";

// The chrome is decorative and heavy: load it on the client only, after first paint.
const LiquidChrome = dynamic(() => import("./vendor/LiquidChrome"), { ssr: false });

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  // As the page moves on, the chrome sinks and dims: depth instead of a hard cut.
  const y = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "28%"]);
  const fade = useTransform(scrollYProgress, [0, 0.9], [1, 0.15]);

  return (
    <section aria-label="Introduction" className="hero" id="main-content" ref={ref} tabIndex={-1}>
      <motion.div className="hero-chrome" style={{ y, opacity: fade }}>
        <LiquidChrome amplitude={0.28} color="#c9cfdc" detail={5} exposure={0.95} frequencyX={2.6} frequencyY={2.2} roughness={0.22} speed={reduce ? 0 : 0.16} />
      </motion.div>
      <div className="hero-veil" />

      <div className="hero-foot">
        <h1 aria-label="Yash Raj Sharma" className="hero-name">
          {["Yash Raj", "Sharma"].map((line) => (
            <span aria-hidden="true" className="mask" key={line}><span className="mask-inner">{line}</span></span>
          ))}
        </h1>
        <div className="hero-side">
          <p className="hero-tag"><span className="hero-role">Product engineer</span> Software, built to order. Engineered with the patience of a coachbuilder.</p>
          <Magnetic className="hero-cta" strength={0.45}>
            <a className="orb" href="#commission">
              <span>Commission</span>
              <ArrowUpRight aria-hidden="true" size={18} strokeWidth={1.25} />
            </a>
          </Magnetic>
        </div>
      </div>
    </section>
  );
}
