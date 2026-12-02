import test from "node:test";
import assert from "node:assert/strict";
import { expectedAmount } from "./plans";

test("calculates every paid plan only on the server", () => {
  assert.equal(expectedAmount("essential", 1), 2500);
  assert.equal(expectedAmount("evolution", 2), 10000);
  assert.equal(expectedAmount("personal_trainer", 12), 180000);
});

test("rejects unknown plans", () => {
  assert.equal(expectedAmount("free", 1), null);
  assert.equal(expectedAmount("unknown", 1), null);
  assert.equal(expectedAmount(undefined, 1), null);
});

test("rejects invalid durations", () => {
  assert.equal(expectedAmount("essential", 0), null);
  assert.equal(expectedAmount("essential", -1), null);
  assert.equal(expectedAmount("essential", 13), null);
  assert.equal(expectedAmount("essential", 1.5), null);
  assert.equal(expectedAmount("essential", "many"), null);
});

test("accepts numeric durations from HTTP payloads", () => {
  assert.equal(expectedAmount("essential", "3"), 7500);
});
