/** The questions a brief answers, in the order they are asked. */
export const questions = [
  { id: "problem", ask: "What is going wrong today?", hint: "Orders arrive on WhatsApp and someone types them into a sheet every night." },
  { id: "people", ask: "Who will use it?", hint: "Two people in the office, and about forty shops on their phones." },
  { id: "done", ask: "How will you know it worked?", hint: "Nobody types an order twice." },
  { id: "limits", ask: "Anything it has to fit around?", hint: "We keep our accounts in Tally." },
];
export const kinds = ["A new product", "AI in our work", "Automation", "Data and reports"];
export const timings = ["As soon as possible", "In one to three months", "Just exploring"];
export const LIMIT = 400;

/** The brief as plain text. Questions left empty are marked, so both sides can see what is still open. */
export function writeBrief({ kind, timing, answers }) {
  return [
    "Hi Yash,", "", `I would like to talk about: ${kind}.`, `Timing: ${timing}.`,
    ...questions.flatMap((q) => ["", q.ask, (answers[q.id] ?? "").trim().slice(0, LIMIT) || "(Still to decide)"]),
  ].join("\n");
}
