import Image from "next/image";
import Link from "next/link";
import Assembly from "../components/assembly";
import { CopyEmail } from "../components/portfolio-actions";
import { email } from "../components/footer";
import projects from "../data/projects.json";
import { siteUrl } from "../lib/site";

const services = [
  ["Product engineering", "From a blank brief to a shipped product: interface, API, data and deploy, built as one piece."],
  ["Applied AI", "Language models wired into real workflows, with guardrails and a human in the loop."],
  ["Automation", "The repetitive handoffs between your tools, quietly removed."],
  ["Data and reporting", "Raw operational data turned into numbers a team can act on."],
];

export default function Home() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person", name: "Yash Raj Sharma", jobTitle: "Product Engineer", url: siteUrl.toString(), email: `mailto:${email}`,
        sameAs: ["https://github.com/YashRaJShaRMaCODE", "https://www.linkedin.com/in/yash-raj-sharma-4627bb212"],
        knowsAbout: ["Product engineering", "Applied AI", "Workflow automation", "Data reporting"],
      },
      {
        "@type": "ItemList", name: "Selected work",
        itemListElement: projects.map((p, i) => ({ "@type": "ListItem", position: i + 1, item: { "@type": "CreativeWork", name: p.name, description: p.line, url: p.live } })),
      },
    ],
  };
  return (
    <main data-room="home" id="main">
      <script dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} type="application/ld+json" />
      <Assembly />

      <section aria-labelledby="finished" className="finished wrap">
        <div className="finished-head">
          <h2 id="finished">Six that left the workshop.</h2>
          <p>Every one opens in your browser. No slides, no mock-ups.</p>
        </div>
        <ul className="wall">
          {projects.map((p, i) => (
            <li key={p.slug} style={{ "--paint": p.paint } as React.CSSProperties}>
              <Link href={`/work/${p.slug}`}>
                <span className="shot"><Image alt="" height={1350} sizes={i % 3 === 0 ? "(max-width: 760px) 100vw, 60vw" : "(max-width: 760px) 100vw, 40vw"} src={`/projects/${p.image}.webp`} width={2160} /></span>
                <h3>{p.name}</h3>
                <p>{p.line}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-label="What I hold to" className="creed wrap">
        <p>Most software is assembled from parts. Mine is built to order. Every screen considered, every state finished, every system quiet under load. That standard does not change with the size of the brief.</p>
      </section>

      <section aria-labelledby="order" className="order wrap">
        <h2 id="order">What you can order</h2>
        <dl>{services.map(([name, text]) => <div key={name}><dt>{name}</dt><dd>{text}</dd></div>)}</dl>
        <p className="tools">Usual tools: Python, Django, FastAPI, TypeScript, Next.js, React, PostgreSQL, Redis, Docker, WebGL and language models.</p>
      </section>

      <section aria-labelledby="own" className="own">
        <Image alt="A blue hand-built car in a dark studio" fill sizes="100vw" src="/stills/build.webp" />
        <div className="wrap">
          <h2 id="own">Draw one yourself.</h2>
          <p>Pull the nose, drop the roof, choose the paint. Give it a name and send it to a friend.</p>
          <Link className="btn" href="/build">Open the workshop</Link>
        </div>
      </section>

      <section aria-labelledby="ask" className="ask wrap">
        <h2 id="ask">Have something worth building?</h2>
        <p>Send the problem, the outcome you want and your timing. A scoped plan comes back within two days.</p>
        <div className="acts"><Link className="btn" href="/commission">Start a brief</Link><CopyEmail email={email} /></div>
      </section>
    </main>
  );
}
