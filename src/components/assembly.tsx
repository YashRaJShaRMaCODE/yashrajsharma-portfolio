"use client";
import Link from "next/link";
import Studio from "./studio";
import { useProgress } from "./use-progress";

const beats = [
  ["First, the wire.", "A coachbuilder bends the whole car in wire before touching metal. I do the same with your product: every screen and every awkward case, as something you can click through and argue with."],
  ["Then the panels.", "Interface, API, data and deploy go on together and are fitted to each other. You get a real address early, so you can drive it while it is still bare."],
  ["Then the polish.", "Empty lists, slow networks, long names, small phones, keyboards. People rarely name this work, but they feel it when it is missing."],
  ["Paint goes on last.", "Colour and motion come once the shape is right. Then you get the keys: the code, the notes and the live site."],
];
// how far along the car is, and where it is seen from, as each beat arrives
const stages = [[0, 4], [0.15, 4], [0.8, 1], [1.2, 1], [1.8, 2], [2.2, 2], [2.8, 3], [3.2, 3], [3.8, 4], [4, 4]];
const turns = [[0, -0.72], [1, -1.35], [2, -0.9], [3, -0.35], [4, -2.45]];
const read = (k: number[][], q: number) => { const i = Math.max(1, k.findIndex((p) => p[0] >= q)), [a, b] = [k[i - 1], k[i]]; return a[1] + ((b[1] - a[1]) * (q - a[0])) / (b[0] - a[0]); };

/** The opening: a finished car that comes apart to wire as you scroll, and is made again in four steps. */
export default function Assembly() {
  const [ref, p] = useProgress<HTMLElement>(), q = p * 4;
  return (
    <section className="story" ref={ref}>
      <div className="pin">
        <Studio label="A hand-built green car under studio lights" make={1} poster="/stills/home.webp"
          look={{ stage: read(stages, q), turn: read(turns, q), lift: 0.1 + 0.07 * Math.sin(q * 1.4), far: 8.5, x: 0.255, y: 0.06, paint: "#1f4a3f", ground: "#0d0e0f", wall: "#34383a" }}
          tall={{ x: 0, y: 0.17, far: 6 }} />
      </div>
      <div className="beats">
        <div className="beat hero">
          <h1>Software, built to order.</h1>
          <p>I am Yash Raj Sharma, a product engineer who works with the patience of a coachbuilder.</p>
          <div className="acts"><Link className="btn" href="/commission">Start a brief</Link><Link className="text-link" href="/work">See the work</Link></div>
        </div>
        {beats.map(([head, text]) => <div className="beat" key={head}><h2>{head}</h2><p>{text}</p></div>)}
      </div>
    </section>
  );
}
