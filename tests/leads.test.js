import { test } from "node:test";
import assert from "node:assert/strict";
import {
  companies,
  tier,
  cooldown,
  status,
  simulate,
  draft,
} from "../services/leads/pipeline.js";
const copy = draft(companies[0], "Grand Hamper");
test("qualification requires an independent domain", () => {
  assert.equal(tier("demo.wixsite.com", 5), "C");
  assert.equal(tier("", 5), "C");
  assert.equal(tier("demo.example", 4), "A");
  assert.equal(tier("demo.example", 3.9), "B");
  assert.ok(companies.every((c) => !c.email || c.email.endsWith(".example")));
});
test("reject unknown recipients, missing domains, opt-outs and prior contacts", () => {
  for (const id of [99, 2, 3, 4]) assert.deepEqual(simulate([], id, copy), []);
  assert.deepEqual(simulate([], 0, { ...copy, subject: " " }), []);
});
test("simulation is idempotent during the 90-day cooldown", () => {
  const log = simulate([], 0, copy, 0);
  assert.equal(log.length, 1);
  assert.equal(simulate(log, 0, copy, cooldown - 1), log);
  assert.equal(status(companies[0], log, cooldown), "Eligible");
  assert.match(copy.body, /onboarding/);
});
