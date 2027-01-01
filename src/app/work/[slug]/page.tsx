import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Studio from "../../../components/studio";
import projects from "../../../data/projects.json";
import { meta } from "../../../lib/meta";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props) {
  const { slug } = await params, p = projects.find((x) => x.slug === slug);
  return p && meta(`${p.name}, ${p.kind.toLowerCase()} | Yash Raj Sharma`, p.line, `/work/${slug}`, slug);
}

/** The project's paint, taken down to a dark room. */
const dim = (hex: string, k: number) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * k + 9).toString(16).padStart(2, "0")).join("");

export default async function Project({ params }: Props) {
  const { slug } = await params, i = projects.findIndex((x) => x.slug === slug), p = projects[i];
  if (!p) notFound();
  const next = projects[(i + 1) % projects.length], ground = dim(p.paint, 0.2);
  return (
    <main className="project" data-room="project" id="main" style={{ "--ground": ground, "--paint": p.paint } as React.CSSProperties}>
      <section className="lead">
        <Studio label={`A car painted ${p.paintName.toLowerCase()}`} poster={`/stills/${slug}.webp`} shape={p.shape}
          look={{ stage: 4, paint: p.paint, ground, wall: dim(p.paint, 0.55), turn: p.turn, lift: 0.08, far: 8.5, x: 0.255, y: 0.06 }} tall={{ x: 0, y: 0.17, far: 6 }} />
        <div className="beat hero">
          <h1>{p.name}</h1>
          <p>{p.line}</p>
          <div className="acts"><a className="btn" href={p.live} rel="noreferrer" target="_blank">Open {p.name}</a></div>
        </div>
      </section>

      <section aria-label="What it is for" className="about wrap">
        <p>{p.about}</p>
        <dl><div><dt>Kind</dt><dd>{p.kind}</dd></div><div><dt>Made with</dt><dd>{p.stack.join(", ")}</dd></div><div><dt>Good to know</dt><dd>{p.note}</dd></div></dl>
      </section>

      <section aria-label="Screens" className="screens wrap">
        <Image alt={`${p.name} home page on a computer`} height={1350} sizes="(max-width: 1360px) 100vw, 1280px" src={`/projects/${p.image}.webp`} width={2160} />
        <Image alt={`${p.name}, further down the page`} height={1350} sizes="(max-width: 760px) 100vw, 900px" src={`/projects/${p.image}-2.webp`} width={2160} />
        <Image alt={`${p.name} on a phone`} height={1688} sizes="(max-width: 760px) 60vw, 320px" src={`/projects/${p.image}-m.webp`} width={780} />
      </section>

      <section aria-labelledby="look" className="look wrap">
        <h2 id="look">Worth a closer look</h2>
        <ol>{p.look.map(([head, text]) => <li key={head}><h3>{head}</h3><p>{text}</p></li>)}</ol>
      </section>

      <Link className="next" href={`/work/${next.slug}`} style={{ "--next": next.paint } as React.CSSProperties}>
        <span className="wrap"><small>Next on the stand</small><strong>{next.name}</strong><em>{next.line}</em></span>
      </Link>
    </main>
  );
}
