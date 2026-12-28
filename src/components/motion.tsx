"use client";

import { useRef } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";

export const ease = [0.76, 0, 0.24, 1] as const;
const soft = [0.22, 1, 0.36, 1] as const;

/** Text that rises line by line out of a mask. Used for every section headline. */
export function Lines({ lines, className, id }: {
  lines: string[];
  className?: string;
  id?: string;
}) {
  const reduce = useReducedMotion();
  const shown = { y: "0%" };
  return (
    <motion.h2
      aria-label={lines.join(" ")}
      className={className}
      id={id}
      initial="hidden"
      viewport={{ once: true, amount: 0.4 }}
      whileInView="shown"
    >
      {lines.map((line, i) => (
        <span aria-hidden="true" className="mask" key={line}>
          <motion.span
            className="mask-inner"
            transition={{ duration: 1.25, delay: i * 0.09, ease }}
            variants={{ hidden: reduce ? shown : { y: "110%" }, shown }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </motion.h2>
  );
}

/** Fade-and-rise on entering the viewport. */
export function Reveal({ children, delay = 0, className }: { children: React.ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={`reveal ${className ?? ""}`}
      initial={reduce ? false : { opacity: 0, y: 30 }}
      transition={{ duration: 1.1, delay, ease: soft }}
      viewport={{ once: true, amount: 0.2 }}
      whileInView={{ opacity: 1, y: 0 }}
    >
      {children}
    </motion.div>
  );
}

/** Pulls toward the cursor like a magnet, springs back on leave. Feedback that the control is live. */
export function Magnetic({ children, strength = 0.35, className }: { children: React.ReactNode; strength?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const x = useSpring(useMotionValue(0), { stiffness: 160, damping: 14, mass: 0.2 });
  const y = useSpring(useMotionValue(0), { stiffness: 160, damping: 14, mass: 0.2 });
  function move(e: React.PointerEvent) {
    if (reduce || e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - r.left - r.width / 2) * strength);
    y.set((e.clientY - r.top - r.height / 2) * strength);
  }
  return (
    <motion.div className={className} onPointerLeave={() => { x.set(0); y.set(0); }} onPointerMove={move} ref={ref} style={{ x, y, display: "inline-block" }}>
      {children}
    </motion.div>
  );
}

function Word({ word, range, progress }: { word: string; range: [number, number]; progress: MotionValue<number> }) {
  const opacity = useTransform(progress, range, [0.12, 1]);
  return <motion.span style={{ opacity }}>{word} </motion.span>;
}

/** Manifesto: each word comes into full light as the reader reaches it. */
export function Manifesto({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.5"] });
  const words = text.split(" ");
  return (
    <p className="manifesto-text" ref={ref}>
      {words.map((w, k) => (
        <Word key={`${w}-${k}`} progress={scrollYProgress} range={[k / words.length, (k + 1) / words.length]} word={w} />
      ))}
    </p>
  );
}
