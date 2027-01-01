"use client";
import { useEffect, useState } from "react";
import { buildPath, describe, lines, paints, start } from "../lib/build-link.mjs";
import type { Shape } from "../scenes/body";
import Drawing from "./drawing";
import Studio from "./studio";

type Build = { name: string; shape: Shape; paint: number; dark: boolean };
const KEY = "yrs-garage", rooms = { dark: ["#12100e", "#453a31"], light: ["#c2c5c2", "#e0e2df"] };

export default function Workshop({ from }: { from: Build }) {
  const given = from.name !== "";
  const [b, setB] = useState(from), [turn, setTurn] = useState(-0.72), [made, setMade] = useState(1), [open, setOpen] = useState(given), [said, say] = useState(""), [garage, setGarage] = useState<Build[]>([]);
  useEffect(() => { try { const v = JSON.parse(localStorage.getItem(KEY) ?? "[]"); if (Array.isArray(v)) setGarage(v); } catch { /* nothing kept */ } }, []); // eslint-disable-line react-hooks/set-state-in-effect
  const keep = (v: Build[]) => { setGarage(v); try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { say("This browser does not allow saving."); } };
  const change = (x: Partial<Build>) => { setB({ ...b, ...x }); say(""); };
  const [ground, wall] = b.dark ? rooms.dark : rooms.light, name = b.name.trim() || "Untitled", path = buildPath({ ...b, name });
  const link = () => location.origin + path;
  const finish = (e: React.FormEvent) => { e.preventDefault(); setOpen(true); setMade(made + 1); setTurn(-0.72); history.replaceState(null, "", path); if (!garage.some((g) => buildPath(g) === path)) keep([{ ...b, name }, ...garage].slice(0, 12)); };
  const copy = () => navigator.clipboard.writeText(link()).then(() => say("Link copied."), () => say("Your browser did not allow copying. The link is in the address bar."));
  const picture = () => requestAnimationFrame(() => {
    const src = document.querySelector<HTMLCanvasElement>(".bench canvas");
    if (!src?.dataset.on) return say("The picture needs 3D, which this browser does not have.");
    const c = Object.assign(document.createElement("canvas"), { width: 1600, height: 1000 }), g = c.getContext("2d")!;
    const k = Math.max(1600 / src.width, 1000 / src.height);
    g.drawImage(src, 800 - (src.width * k) / 2, 500 - (src.height * k) / 2, src.width * k, src.height * k);
    g.fillStyle = b.dark ? "#f1f0ec" : "#17191a"; g.font = `500 64px ${getComputedStyle(document.querySelector("h1")!).fontFamily}`; g.fillText(name, 72, 120);
    g.font = `28px ${getComputedStyle(document.body).fontFamily}`; g.fillText(describe(b), 72, 170);
    c.toBlob((f) => { if (f) { const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(f), download: `${name.replace(/[^\p{L}\p{M}\p{N}]+/gu, "-")}.png` }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); say("Picture saved."); } });
  });
  return (
    <>
      <section className={`bench${b.dark ? "" : " is-light"}`} style={{ "--ground": ground } as React.CSSProperties}>
        <Studio label={`Your car. ${describe(b)}`} make={made} onTurn={(d) => setTurn((t) => t + d)} poster="/stills/build.webp" shape={b.shape}
          look={{ stage: 4, paint: paints[b.paint].hex, ground, wall, turn, lift: 0.1, far: 8.5, x: -0.115, y: 0.05 }} tall={{ x: 0, y: 0.04, far: 6 }} />
        <div className="bench-head">
          {open ? <><h1>{name}</h1><p>{describe(b)}</p></> : <><h1>Draw your own.</h1><p>Drag the car to turn it.</p></>}
        </div>
        <form className="panel" onSubmit={finish}>
          {lines.map((l) => (
            <label className="slide" key={l.id}><span>{l.label}</span><small>{l.low}</small>
              <input aria-label={`${l.label}, ${l.low} to ${l.high}`} max="1" min="-1" onChange={(e) => change({ shape: { ...b.shape, [l.id]: Number(e.target.value) } })} step="0.1" type="range" value={b.shape[l.id as keyof Shape]} /><small>{l.high}</small></label>
          ))}
          <label className="slide"><span>Turn</span><small>left</small><input aria-label="Turn the car" max="3.1" min="-3.1" onChange={(e) => setTurn(Number(e.target.value))} step="0.05" type="range" value={((turn + 3.1416 * 5) % 6.2832) - 3.1416} /><small>right</small></label>
          <fieldset><legend>Paint</legend><div className="pots">{paints.map((p, i) => <label key={p.name} style={{ "--pot": p.hex } as React.CSSProperties}><input aria-label={p.name} checked={b.paint === i} name="paint" onChange={() => change({ paint: i })} type="radio" /><i /></label>)}</div></fieldset>
          <label className="switch"><input checked={!b.dark} onChange={(e) => change({ dark: !e.target.checked })} type="checkbox" />Lights on</label>
          <label className="plate"><span>Name it</span><input autoComplete="off" maxLength={24} onChange={(e) => change({ name: e.target.value })} placeholder="Kaveri" value={b.name} /></label>
          <button className="btn" type="submit">{open ? "Build it again" : "Build it"}</button>
          {open && <div className="send"><a className="btn" href={`https://wa.me/?text=${encodeURIComponent(`I built a car called ${name}. ${describe(b)} Have a look: `)}`} onClick={(e) => { e.currentTarget.href = `https://wa.me/?text=${encodeURIComponent(`I built a car called ${name}. ${describe(b)} Have a look: ${link()}`)}`; }} rel="noreferrer" target="_blank">Send on WhatsApp</a><button className="text-link" onClick={copy} type="button">Copy the link</button><button className="text-link" onClick={picture} type="button">Save a picture</button></div>}
          <p aria-live="polite" className="said">{said}</p>
        </form>
      </section>
      <section aria-labelledby="garage" className="garage wrap">
        <h2 id="garage">Your garage</h2>
        {garage.length === 0 ? <p>Empty for now. Every car you build is parked here, on this device only.</p> : (
          <ul>{garage.map((g) => <li key={buildPath(g)}><Drawing paint={paints[g.paint]?.hex ?? paints[0].hex} shape={{ ...start.shape, ...g.shape }} /><h3>{g.name}</h3><div className="acts"><button className="text-link" onClick={() => { setB(g); setOpen(true); setMade(made + 1); scrollTo({ top: 0 }); history.replaceState(null, "", buildPath(g)); }} type="button">Bring it out<span className="sr-only"> {g.name}</span></button><button className="text-link" onClick={() => keep(garage.filter((x) => x !== g))} type="button">Scrap<span className="sr-only"> {g.name}</span></button></div></li>)}</ul>
        )}
      </section>
    </>
  );
}
