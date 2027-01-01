import assert from "node:assert/strict";
import test from "node:test";
import { buildPath, describe, readBuild, start } from "../src/lib/build-link.mjs";

const read = (path) => readBuild(Object.fromEntries(new URL(path, "http://x").searchParams));

test("a build survives its own link", () => {
  const b = { name: "Kaveri & Sons", shape: { nose: 1, roof: -0.7, tail: 0, hips: 0.4 }, paint: 5, dark: false };
  const back = read(buildPath(b));
  assert.equal(back.name, b.name); assert.equal(back.paint, 5); assert.equal(back.dark, false);
  for (const k of Object.keys(b.shape)) assert.ok(Math.abs(back.shape[k] - b.shape[k]) < 1e-9);
});

test("broken links fall back to the starting car", () => {
  for (const q of [{}, { s: "99-x--3", p: "88" }, { s: ["a", "b"], p: "-1", n: undefined }]) {
    const b = readBuild(q);
    assert.equal(b.paint, start.paint);
    for (const k of Object.keys(b.shape)) assert.ok(Math.abs(b.shape[k]) <= 1);
  }
  assert.equal(readBuild({ n: "x".repeat(90) }).name.length, 24);
});

test("the description names only the strong lines", () => {
  assert.equal(describe({ shape: { nose: 1, roof: 0, tail: 0.1, hips: -1 }, paint: 0 }), "Long nose, slim hips. Painted racing green.");
  assert.equal(describe({ shape: { nose: 0, roof: 0, tail: 0, hips: 0 }, paint: 7 }), "Drawn by the book. Painted soot.");
});
