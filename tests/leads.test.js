import { test } from "node:test";
import assert from "node:assert/strict";
import {
  areas,
  companies,
  contacts,
  tier,
  cooldown,
  status,
  simulate,
  draft,
  sendBatch,
} from "../services/leads/pipeline.js";
const c = contacts[0],
  copy = draft(c);
test("real source for each company, five synthetic role inboxes only", () => {
  for (const [i] of areas.entries())
    assert.equal(companies.filter((c) => c.area === i).length, 5);
  for (const firm of companies) {
    assert.ok(firm.source.startsWith("https://"));
    assert.equal(firm.contacts.filter((x) => !x.extra).length, 3);
    assert.equal(new Set(firm.contacts.map((c) => c.role)).size, 5);
  }
  assert.equal(new Set(contacts.map((c) => c.email)).size, 125);
  assert.ok(contacts.every((c) => c.email.endsWith(".example")));
  assert.equal(tier("", 5), "C");
});
test("role-specific introductions include two distinct drafts", () => {
  for (const p of contacts) {
    const ai = draft(p, "ai"),
      template = draft(p);
    assert.notEqual(ai.body, template.body);
    assert.ok(ai.body.includes(p.company) && template.body.includes(p.role));
  }
});
test("reject unknown or suppressed recipients and unreviewed or duplicated batches", () => {
  for (const id of [99, contacts[11].id, contacts[17].id])
    assert.deepEqual(simulate([], id, copy), []);
  const message = { id: c.id, ...copy, reviewed: true };
  for (const item of [
    message,
    { ...message, id: contacts[1].id, reviewed: false },
    { ...message, id: contacts[1].id, body: " " },
  ])
    assert.deepEqual(sendBatch([], [message, item]), []);
});
test("cooldown is per recipient and lasts 90 days", () => {
  const log = simulate([], c.id, copy, 0);
  assert.equal(log.length, 1);
  assert.equal(simulate(log, c.id, copy, cooldown - 1), log);
  assert.equal(status(contacts[1], log, 100), "Eligible");
  assert.equal(status(c, log, cooldown), "Eligible");
});
