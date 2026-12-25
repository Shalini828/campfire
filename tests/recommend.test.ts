import test from "node:test";
import assert from "node:assert/strict";

import {
  recommend,
  recordFeedback,
} from "../src/lib/recommend";

test("Selects an appropriate default for each day mode", () => {
  assert.equal(recommend("busy", {}), "pause");
  assert.equal(recommend("rest", {}), "pause");
  assert.equal(recommend("social", {}), "connect");
});

test("Learns preferred suggestions", () => {
  const history = recordFeedback(
    {},
    "busy",
    "journal",
    true
  );

  assert.equal(recommend("busy", history), "journal");
});

test("Adapts when a suggestion is skipped", () => {
  const history = recordFeedback(
    {},
    "busy",
    "pause",
    false
  );

  assert.notEqual(recommend("busy", history), "pause");
});

test("Keeps preferences separate between day modes", () => {
  const history = recordFeedback(
    {},
    "busy",
    "journal",
    true
  );

  assert.equal(recommend("rest", history), "pause");
});

test("Respects the selected rest mode", () => {
  assert.notEqual(recommend("rest", {}), "movement");
});

test("Can recommend an alternative", () => {
  assert.notEqual(
    recommend("open", {}, "movement"),
    "movement"
  );
});