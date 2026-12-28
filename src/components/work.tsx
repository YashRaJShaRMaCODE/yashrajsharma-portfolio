"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { ease } from "./motion";

export type Project = { name: string; kind: string; line: string; stack: string; image: string; live?: string };

/** One featured piece. Stays pinned; shrinks and dims while the next one slides over it. */
function Plate({ p, i, total, progress }: { p: Project; i: number; total: number; progress: MotionValue<number> }) {
  const reduce = useReducedMotion();
  const step = 1 / (total - 1);
  const leaves = !reduce && i < total - 1;
  const enters = !reduce && i > 0;
  // Ranges stay inside [0, 1]; plates with nothing to do get flat ranges.
  const leave = leaves ? [i * step, (i + 1) * step] : [0, 1];
  const enter = enters ? [(i - 1) * step, i * step] : [0, 1];
  const scale = useTransform(progress, leave, leaves ? [1, 0.88] : [1, 1]);
  const dim = useTransform(progress, leave, leaves ? [0, 0.7] : [0, 0]);
  const clip = useTransform(
    progress,
    enter,
    enters ? ["inset(22% 10% 0% 10% round 18px)", "inset(0% 0% 0% 0% round 18px)"] : ["inset(0% 0% 0% 0% round 18px)", "inset(0% 0% 0% 0% round 18px)"],
  );

  // Pinned plates overlap, so a link reached by keyboard can sit behind a later plate: bring its own plate forward.
  function showPlate(e: React.FocusEvent<HTMLAnchorElement>) {
    const plate = e.currentTarget.closest<HTMLElement>(".plate");
    const stack = plate?.parentElement;
    if (!stack || !e.currentTarget.matches(":focus-visible") || getComputedStyle(plate).position !== "sticky") return;
    window.scrollTo({ top: stack.getBoundingClientRect().top + window.scrollY + i * plate.offsetHeight, behavior: "instant" });
  }

  return (
    <div className="plate">
      <motion.article className="plate-inner" style={{ scale }}>
        <motion.div className="plate-media" style={{ clipPath: clip }}>
          <Image alt={`${p.name}, ${p.kind.toLowerCase()}`} fill sizes="100vw" src={p.image} />
          <motion.span className="plate-dim" style={{ opacity: dim }} />
        </motion.div>
        <div className="plate-caption">
          <h3>{p.name}</h3>
          <p>{p.line}</p>
          {p.live && (
            <a aria-label={`Visit live: ${p.name}`} className="plate-link" href={p.live} onFocus={showPlate} rel="noreferrer" target="_blank">
              Visit live <ArrowUpRight aria-hidden="true" size={16} strokeWidth={1.25} />
            </a>
          )}
        </div>
      </motion.article>
    </div>
  );
}

export function Featured({ projects }: { projects: Project[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  return (
    <div className="plates" ref={ref}>
      {projects.map((p, i) => <Plate i={i} key={p.name} p={p} progress={scrollYProgress} total={projects.length} />)}
    </div>
  );
}

/** Index of all work. On hover, a print of the project follows the cursor across the list. */
export function Index({ projects }: { projects: Project[] }) {
  const [active, setActive] = useState<number | null>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 180, damping: 24, mass: 0.6 });
  const y = useSpring(my, { stiffness: 180, damping: 24, mass: 0.6 });

  function move(e: React.PointerEvent) {
    const r = listRef.current?.getBoundingClientRect();
    if (!r) return;
    mx.set(e.clientX - r.left);
    my.set(e.clientY - r.top);
  }

  return (
    <ul className="index" onPointerLeave={() => setActive(null)} onPointerMove={move} ref={listRef}>
      {projects.map((p, i) => (
        <li key={p.name} onPointerEnter={() => setActive(i)}>
          <a aria-label={`${p.name}, ${p.kind}. Visit live`} className="index-row" href={p.live} rel="noreferrer" target="_blank">
            <span className="index-name">{p.name}</span>
            <span className="index-kind">{p.kind}</span>
            <span className="index-stack">{p.stack}</span>
            <ArrowUpRight aria-hidden="true" className="index-arrow" size={22} strokeWidth={1.25} />
          </a>
        </li>
      ))}
      <motion.div aria-hidden="true" className="index-float" style={{ x, y }}>
        <AnimatePresence>
          {active !== null && (
            <motion.div
              animate={{ clipPath: "inset(0% 0% 0% 0%)", scale: 1 }}
              className="index-print"
              exit={{ clipPath: "inset(50% 50% 50% 50%)", scale: 0.9 }}
              initial={{ clipPath: "inset(50% 50% 50% 50%)", scale: 0.9 }}
              key={active}
              transition={{ duration: 0.55, ease }}
            >
              <Image alt="" fill sizes="420px" src={projects[active].image} />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </ul>
  );
}
