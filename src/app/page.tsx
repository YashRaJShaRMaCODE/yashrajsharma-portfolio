import Image from "next/image";
import { ArrowUpRight, Github, Linkedin } from "lucide-react";
import projects from "../data/projects.json";
import Hero from "../components/hero";
import SmoothScroll from "../components/smooth-scroll";
import { Featured, Index } from "../components/work";
import { Lines, Magnetic, Manifesto, Reveal } from "../components/motion";
import { CopyEmail } from "../components/portfolio-actions";
import LeadCapture from "../components/lead-capture";
import { buildEnquiryHref } from "../lib/enquiry-link.mjs";
import { siteUrl } from "../lib/site";

const email = "yashrajsharma786jmd@gmail.com";
const commissionHref = buildEnquiryHref();
const featured = projects.slice(0, 3);

const bespoke = [
  { title: "Product engineering", body: "From a blank brief to a shipped product: interface, API, data and deploy, built as one piece.", tone: "image", image: "/projects/waymark.webp" },
  { title: "Applied AI", body: "Language models wired into real workflows, with guardrails and a human in the loop.", tone: "chrome" },
  { title: "Automation", body: "The repetitive handoffs between your tools, quietly removed.", tone: "plain" },
  { title: "Data and reporting", body: "Raw operational data turned into numbers a team can act on.", tone: "image", image: "/projects/catalog.webp" },
];

const craft = ["Python", "Django", "TypeScript", "Next.js", "React", "PostgreSQL", "LLM agents", "FastAPI", "Redis", "Docker", "WebGL", "Data pipelines"];

export default function Home() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        name: "Yash Raj Sharma",
        jobTitle: "Product Engineer",
        url: siteUrl.toString(),
        email: `mailto:${email}`,
        sameAs: ["https://github.com/YashRaJShaRMaCODE", "https://www.linkedin.com/in/yash-raj-sharma-4627bb212"],
        knowsAbout: ["Product engineering", "Applied AI", "Workflow automation", "Data reporting"],
      },
      {
        "@type": "ItemList",
        name: "Selected work",
        itemListElement: projects.map((p, i) => ({ "@type": "ListItem", position: i + 1, item: { "@type": "CreativeWork", name: p.name, description: p.line, url: p.live } })),
      },
    ],
  };

  return (
    <main id="top">
      <script dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} type="application/ld+json" />
      <SmoothScroll />
      <div aria-hidden="true" className="preloader">
        <span className="preloader-mark">Yash Raj Sharma</span>
        <span className="preloader-count" />
      </div>
      <a className="skip-link" href="#main-content">Skip to content</a>

      <header className="nav">
        <a aria-label="Yash Raj Sharma, home" className="monogram" href="#top">YRS</a>
        <nav aria-label="Main">
          <a href="#work">Work</a>
          <a href="#bespoke">Bespoke</a>
          <a href="#commission">Commission</a>
        </nav>
      </header>

      <Hero />

      <section aria-label="Manifesto" className="manifesto">
        <Manifesto text="Most software is assembled from parts. Mine is built to order. Every screen considered, every state finished, every system quiet under load. That standard does not change with the size of the brief." />
      </section>

      <section aria-labelledby="work-title" id="work">
        <div className="work-head">
          <p className="eyebrow">Selected work</p>
          <Lines className="display" id="work-title" lines={["Built to order,", "and in use."]} />
        </div>
        <Featured projects={featured} />
        <div className="index-wrap">
          <h3 className="eyebrow">All work</h3>
          <Index projects={projects} />
        </div>
      </section>

      <section aria-labelledby="bespoke-title" className="bespoke" id="bespoke">
        <Lines className="display" id="bespoke-title" lines={["Bespoke,", "end to end."]} />
        <div className="bento">
          {bespoke.map((b, i) => (
            <Reveal className={`cell cell-${i + 1} tone-${b.tone}`} delay={i * 0.08} key={b.title}>
              {b.image && <Image alt="" className="cell-image" fill sizes="(max-width: 900px) 100vw, 50vw" src={b.image} />}
              <div className="cell-body">
                <h3>{b.title}</h3>
                <p>{b.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section aria-label="Craft" className="marquee">
        <div className="marquee-track">
          {[...craft, ...craft].map((c, i) => (
            <span aria-hidden={i >= craft.length} key={`${c}-${i}`}>{c}</span>
          ))}
        </div>
      </section>

      <footer className="commission" id="commission">
        <p className="eyebrow">Commission</p>
        <div className="commission-row">
          <Lines className="commission-title" lines={["Have something", "worth building?"]} />
          <Magnetic strength={0.5}>
            <a aria-label="Start a commission by email" className="orb orb-lg" href={commissionHref}>
              <span>Start</span>
              <ArrowUpRight aria-hidden="true" size={22} strokeWidth={1.25} />
            </a>
          </Magnetic>
        </div>
        <Reveal>
          <p className="commission-sub">Send the problem, the outcome you want and your timing. A scoped plan comes back within two days.</p>
          <div className="commission-mail-row">
            <a className="commission-mail" href={commissionHref}>{email}</a>
            <CopyEmail email={email} />
          </div>
        </Reveal>
        <LeadCapture />
        <div className="foot">
          <span>© {new Date().getFullYear()} Yash Raj Sharma</span>
          <div className="foot-links">
            <a href="https://github.com/YashRaJShaRMaCODE" rel="noreferrer" target="_blank"><Github aria-hidden="true" size={16} strokeWidth={1.5} /> GitHub</a>
            <a href="https://www.linkedin.com/in/yash-raj-sharma-4627bb212" rel="noreferrer" target="_blank"><Linkedin aria-hidden="true" size={16} strokeWidth={1.5} /> LinkedIn</a>
            <a download href="/Yash_Raj_Sharma_Resume.pdf">Résumé</a>
          </div>
        </div>
        <p aria-hidden="true" className="wordmark">Yash Raj Sharma</p>
      </footer>
    </main>
  );
}
