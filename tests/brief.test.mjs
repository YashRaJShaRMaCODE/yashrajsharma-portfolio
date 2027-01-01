import assert from "node:assert/strict";
import test from "node:test";
import { LIMIT, writeBrief } from "../src/lib/brief.mjs";

test("a brief keeps the answers and marks what is open", () => {
  const text = writeBrief({ kind: "Automation", timing: "Just exploring", answers: { problem: "  Typing twice  " } });
  assert.match(text, /about: Automation\./);
  assert.match(text, /today\?\nTyping twice\n/);
  assert.equal(text.match(/Still to decide/g).length, 3);
});

test("long answers are cut so the mail link still opens", () => {
  const text = writeBrief({ kind: "a", timing: "b", answers: { done: "x".repeat(5000) } });
  assert.equal(text.match(/x+/)[0].length, LIMIT);
});
