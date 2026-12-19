"use client";

import dynamic from "next/dynamic";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { Lines, Magnetic, ease } from "./motion";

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
        <LiquidChrome amplitude={0.28} color="#c9cfdc" detail={5} exposure={0.95} frequencyX={2.6} frequencyY={2.2} roughness={0.22} speed={0.16} />
      </motion.div>
      <div className="hero-veil" />

      <motion.p
        animate={{ opacity: 1, y: 0 }}
        className="hero-tag"
        initial={reduce ? false : { opacity: 0, y: 12 }}
        transition={{ duration: 1.1, delay: 2.5, ease }}
      >
        Software, built to order.
        <br />
        Engineered with the patience of a coachbuilder.
      </motion.p>

      <div className="hero-foot">
        <Lines as="h1" className="hero-name" delay={2.15} lines={["Yash Raj", "Sharma"]} onLoad />
        <motion.div
          animate={{ opacity: 1, scale: 1 }}
          className="hero-cta"
          initial={reduce ? false : { opacity: 0, scale: 0.6 }}
          transition={{ duration: 1.2, delay: 2.7, ease }}
        >
          <Magnetic strength={0.45}>
            <a className="orb" href="#commission">
              <span>Commission</span>
              <ArrowUpRight aria-hidden="true" size={18} strokeWidth={1.25} />
            </a>
          </Magnetic>
        </motion.div>
      </div>
    </section>
  );
}
