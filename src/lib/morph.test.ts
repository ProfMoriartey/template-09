import assert from "node:assert/strict";
import { test } from "node:test";
import { frame, plan, sample } from "./morph.ts";

const square = "M0 0L100 0L100 100L0 100Z";
const ring = "M0 0L200 0L200 200L0 200ZM50 50L50 150L150 150L150 50Z";

void test("sample resamples about one point per 9 units, within limits", () => {
  const [c] = sample(square);
  assert.ok(c);
  assert.equal(c.pts.length / 2, Math.round(400 / 9));
  const [big] = sample("M0 0L5000 0L5000 5000L0 5000Z");
  assert.equal(big!.pts.length / 2, 220);
});

void test("sample sorts contours by area and makes them wind the same way", () => {
  const contours = sample(ring);
  assert.equal(contours.length, 2);
  assert.ok(contours[0]!.area > contours[1]!.area);
});

void test("a missing contour grows out of its partner's centre", () => {
  const pairs = plan(square, ring);
  assert.equal(pairs.length, 2);
  const [from, to] = pairs[1]!;
  assert.equal(from.length, to.length);
  // the square has no hole, so the hole starts as a single point at the hole's centre
  assert.ok(from.every((v) => Math.abs(v - 100) < 1));
});

void test("frame at 0 and 1 lands on the two outlines", () => {
  const pairs = plan(square, ring);
  const start = frame(pairs, 0);
  const end = frame(pairs, 1);
  assert.match(start, /^M0\.0 0\.0L/);
  assert.ok(end.includes("200.0"));
});
