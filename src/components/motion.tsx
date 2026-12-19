"use client";

import { useEffect, useRef, useState } from "react";
import {
  animate,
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

/** Opening sequence: a counter runs to 100, then the curtain lifts. Plays once per visit. */
export function Preloader() {
  const reduce = useReducedMotion();
  const [done, setDone] = useState(false);
  const [count, setCount] = useState(0);

  useEffect(() => {
    let seen = false;
    try { seen = sessionStorage.getItem("yrs-intro") === "1"; } catch {}
    const skip = Boolean(reduce) || seen;
    if (!skip) document.documentElement.classList.add("is-loading");
    const controls = animate(0, 100, {
      duration: skip ? 0 : 1.9,
      ease: [0.65, 0, 0.35, 1],
      onUpdate: (v) => setCount(Math.round(v)),
      onComplete: () => {
        try { sessionStorage.setItem("yrs-intro", "1"); } catch {}
        setDone(true);
        document.documentElement.classList.remove("is-loading");
      },
    });
    return () => { controls.stop(); document.documentElement.classList.remove("is-loading"); };
  }, [reduce]);

  return (
    <motion.div
      animate={done ? { clipPath: "inset(0 0 100% 0)" } : { clipPath: "inset(0 0 0% 0)" }}
      aria-hidden="true"
      className="preloader"
      initial={false}
      style={{ pointerEvents: done ? "none" : "auto" }}
      transition={{ duration: 1.1, ease }}
    >
      <span className="preloader-mark">Yash Raj Sharma</span>
      <span className="preloader-count">{String(count).padStart(3, "0")}</span>
    </motion.div>
  );
}

/** Text that rises line by line out of a mask. Used for every display headline. */
export function Lines({ lines, as: Tag = "h2", className, delay = 0, onLoad = false }: {
  lines: string[];
  as?: "h1" | "h2" | "p";
  className?: string;
  delay?: number;
  onLoad?: boolean;
}) {
  const reduce = useReducedMotion();
  const MotionTag = motion[Tag];
  const shown = { y: "0%" };
  return (
    <MotionTag
      aria-label={lines.join(" ")}
      className={className}
      initial="hidden"
      viewport={{ once: true, amount: 0.4 }}
      {...(onLoad ? { animate: "shown" } : { whileInView: "shown" })}
    >
      {lines.map((line, i) => (
        <span aria-hidden="true" className="mask" key={line}>
          <motion.span
            className="mask-inner"
            transition={{ duration: 1.25, delay: delay + i * 0.09, ease }}
            variants={{ hidden: reduce ? shown : { y: "110%" }, shown }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </MotionTag>
  );
}

/** Fade-and-rise on entering the viewport. */
export function Reveal({ children, delay = 0, className }: { children: React.ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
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
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.5"] });
  const words = text.split(" ");
  if (reduce) return <p className="manifesto-text" ref={ref}>{text}</p>;
  return (
    <p className="manifesto-text" ref={ref}>
      {words.map((w, k) => (
        <Word key={`${w}-${k}`} progress={scrollYProgress} range={[k / words.length, (k + 1) / words.length]} word={w} />
      ))}
    </p>
  );
}
