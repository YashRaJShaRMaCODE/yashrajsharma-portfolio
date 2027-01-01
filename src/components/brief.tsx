"use client";
import { useEffect, useState } from "react";
import { LIMIT, kinds, questions, timings, writeBrief } from "../lib/brief.mjs";
import { email } from "./footer";

const KEY = "yrs-brief", blank = { kind: kinds[0], timing: timings[1], answers: {} as Record<string, string> };

/** Six questions on the left, the finished letter on the right. Kept on this device until it is cleared. */
export default function Brief() {
  const [b, setB] = useState(blank), [said, say] = useState("");
  useEffect(() => { try { const v = JSON.parse(localStorage.getItem(KEY) ?? "null"); if (v?.answers) setB({ ...blank, ...v }); } catch { /* nothing kept */ } }, []); // eslint-disable-line react-hooks/set-state-in-effect
  const change = (x: Partial<typeof blank>) => { const v = { ...b, ...x }; setB(v); say(""); try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* not kept */ } };
  const text = writeBrief(b), pick = (name: "kind" | "timing", label: string, list: string[]) => (
    <fieldset><legend>{label}</legend><div className="picks">{list.map((x) => <label key={x}><input checked={b[name] === x} name={name} onChange={() => change({ [name]: x })} type="radio" /><span>{x}</span></label>)}</div></fieldset>
  );
  return (
    <section aria-label="Your brief" className="brief wrap" id="brief">
      <form onSubmit={(e) => e.preventDefault()}>
        {pick("kind", "What is it?", kinds)}
        {questions.map((q) => <label className="field" key={q.id}><span>{q.ask}</span><textarea maxLength={LIMIT} onChange={(e) => change({ answers: { ...b.answers, [q.id]: e.target.value } })} placeholder={q.hint} rows={3} value={b.answers[q.id] ?? ""} /></label>)}
        {pick("timing", "When?", timings)}
      </form>
      <div className="sheet">
        <h2>Your brief</h2>
        <pre>{text}</pre>
        <div className="acts">
          <a className="btn" href={`mailto:${email}?subject=${encodeURIComponent(`Brief: ${b.kind}`)}&body=${encodeURIComponent(text)}`}>Open in your mail app</a>
          <button className="text-link" onClick={() => navigator.clipboard.writeText(text).then(() => say("Copied."), () => say("Your browser did not allow copying."))} type="button">Copy it</button>
          <button className="text-link" onClick={() => change(blank)} type="button">Clear</button>
        </div>
        <p aria-live="polite" className="said">{said || "Nothing is sent until you send the mail yourself."}</p>
      </div>
    </section>
  );
}
