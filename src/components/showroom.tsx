"use client";
import Link from "next/link";
import projects from "../data/projects.json";
import Studio from "./studio";
import { useProgress } from "./use-progress";

/** One car on the stand, repainted and reshaped for each project as you walk past. */
export default function Showroom() {
  const [ref, p] = useProgress<HTMLElement>(), at = Math.min(projects.length - 1, Math.max(0, Math.round(p * projects.length) - 1)), now = projects[at];
  return (
    <section className="story" ref={ref} style={{ "--ground": now.wall } as React.CSSProperties}>
      <div className="pin">
        <Studio label={`A car painted ${now.paintName.toLowerCase()}, standing for ${now.name}`} poster="/stills/work.webp" shape={now.shape}
          look={{ stage: 4, paint: now.paint, ground: now.ground, wall: now.wall, turn: now.turn, lift: 0.1, far: 8.5, x: 0.255, y: 0.05 }} tall={{ x: 0, y: 0.18, far: 6 }} />
      </div>
      <div className="beats">
        <div className="beat hero">
          <h1>The showroom.</h1>
          <p>Six products, each with its own body and its own paint. Walk past and stop at any of them.</p>
          <nav aria-label="Projects" className="jump">{projects.map((x) => <a href={`#${x.slug}`} key={x.slug}>{x.name}</a>)}</nav>
        </div>
        {projects.map((x) => (
          <article className="beat" id={x.slug} key={x.slug}>
            <h2>{x.name}</h2>
            <p>{x.line}</p>
            <p className="spec"><i style={{ background: x.paint }} />{x.paintName}</p>
            <div className="acts"><Link className="btn" href={`/work/${x.slug}`}>Look inside<span className="sr-only"> {x.name}</span></Link><a className="text-link" href={x.live} rel="noreferrer" target="_blank">Open the live site<span className="sr-only"> of {x.name}</span></a></div>
          </article>
        ))}
      </div>
    </section>
  );
}
