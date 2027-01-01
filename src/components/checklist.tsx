"use client";
import { useEffect, useRef, useState } from "react";
import Drawing from "./drawing";

const steps = [
  { head: "Set the wheels", text: "Before any shape, agree where it stands: who it is for, what hurts today and what would count as done.", list: ["One person who will use it is named", "The problem is written in their words", "We can say what finished looks like", "We know what it must not break"] },
  { head: "Bend the wire", text: "The whole outline, rough and quick. Cheap to change, so this is the time to disagree.", list: ["Every screen exists as a sketch you can click", "The longest and the emptiest cases are drawn", "Someone outside the project has tried it", "What we are not building is written down"] },
  { head: "Hang the panels", text: "The real parts go on and are fitted to each other, with a live address from the first week.", list: ["It runs at a real address", "Data is backed up and can be restored", "Secrets are kept out of the code", "The riskiest part was built first"] },
  { head: "Polish", text: "Run a hand along every surface. What catches now will catch a thousand times later.", list: ["It works on a small phone with a weak signal", "It can be used with only a keyboard", "Errors say what to do next", "Nothing jumps while the page loads"] },
  { head: "Paint and keys", text: "Colour and motion last. Then it is yours, along with everything needed to run it without me.", list: ["You own the code and the accounts", "There are notes a new person can follow", "Something tells you if it stops working", "We agreed who to call"] },
];
const KEY = "yrs-method";

export default function Checklist() {
  const [done, setDone] = useState<string[]>([]), [at, setAt] = useState(1), [said, say] = useState("");
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    try { const v = JSON.parse(localStorage.getItem(KEY) ?? "[]"); if (Array.isArray(v)) setDone(v); } catch { /* private window: nothing kept */ } // eslint-disable-line react-hooks/set-state-in-effect
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setAt(Number((e.target as HTMLElement).dataset.step))), { rootMargin: "-45% 0px -45% 0px" });
    box.current!.querySelectorAll("[data-step]").forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, []);
  const tick = (x: string) => { const v = done.includes(x) ? done.filter((d) => d !== x) : [...done, x]; setDone(v); try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* not kept */ } };
  const all = steps.flatMap((s) => s.list), count = all.filter((x) => done.includes(x)).length;
  const copy = () => navigator.clipboard.writeText(steps.map((s, i) => `${i + 1}. ${s.head}\n${s.list.map((x) => `[${done.includes(x) ? "x" : " "}] ${x}`).join("\n")}`).join("\n\n")).then(() => say("Copied."), () => say("Your browser did not allow copying."));
  return (
    <div className="steps wrap" ref={box}>
      <div className="steps-view"><Drawing paint="#c58a24" stage={at} views="two" /><p aria-live="polite">{count} of {all.length} ticked. Your ticks stay on this device.</p><button className="btn" onClick={copy} type="button">Copy the checklist</button><span aria-live="polite">{said}</span></div>
      <ol>
        {steps.map((s, i) => (
          <li data-step={i + 1} key={s.head}>
            <h2>{s.head}</h2><p>{s.text}</p>
            <ul>{s.list.map((x) => <li key={x}><label><input checked={done.includes(x)} onChange={() => tick(x)} type="checkbox" />{x}</label></li>)}</ul>
          </li>
        ))}
      </ol>
    </div>
  );
}
