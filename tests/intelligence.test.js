import test from "node:test";
import assert from "node:assert/strict";
import {
  lookup,
  concept,
  analyse,
  samples,
} from "../services/product/intelligence.js";
test("archived products have verified URLs and separate scenarios", () => {
  assert.equal(samples.length, 8);
  for (const p of samples.filter((x) => x.source))
    assert.equal(lookup(p.source + "?utm=demo").id, p.id);
  assert.throws(() => lookup("https://example.com/product/chilli-guava/"));
  assert.equal(
    analyse(samples.find((p) => p.id === "christmas")).benchmark.own,
    260,
  );
  assert.notEqual(
    analyse(samples[0]).summary,
    analyse(samples[0], 7200).summary,
  );
  assert.equal(analyse(samples[1]).range, null);
});
test("price ranges require a pack size and retain single bars alongside flavour matches", () => {
  const light = concept({ brief: "Sea salt chocolate bar at ₹320" });
  assert.equal(analyse(light).range, null);
  const full = concept({
    brief:
      "Sea salt dark chocolate bar with roasted almonds, cardamom and orange, 65g at ₹320",
  });
  assert.deepEqual(analyse(full).range, [260, 268]);
  assert.ok(full.rows.length <= 8);
  assert.throws(() => concept({ brief: "Sea salt bar with 70.5g at ₹320" }));
});
test("concept routes, validated inputs and cautious matches", () => {
  const p = concept({
    brief: "Christmas hamper with 10 items, ₹3,500 and almonds",
  });
  assert.equal(p.unit, "item");
  assert.equal(p.size, 10);
  assert.equal(p.price, 3500);
  assert.ok(p.rows.every((x) => !/diwali/i.test(x.name)));
  const q = concept({
    name: "Coffee test",
    weight: "60",
    price: "300",
    format: "Bar",
    ingredients: "coffee",
  });
  assert.equal(analyse(q).benchmark.own, 5);
  assert.match(q.rows[0].name, /coffee/i);
  assert.throws(() => concept({ brief: "bad" }));
  assert.throws(() => concept({ name: "Bar", price: "-1" }));
});
