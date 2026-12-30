import { test } from "node:test";
import assert from "node:assert/strict";
import {
  amount,
  totalGrams,
  unitPrice,
  median,
  benchmark,
} from "../services/product/pricing.js";
import { products } from "../src/data/products.js";
test("multipack denominator includes every tablet", () => {
  const box = benchmark(products[2]).rows[3];
  assert.equal(box.rate.toFixed(2), "7.44");
  assert.equal(box.context, true);
  assert.equal(totalGrams([80, null]), null);
});
test("Indian currency parsing rejects ranges, malformed numbers and missing inputs", () => {
  assert.equal(amount("₹1,20,000.50"), 120000.5);
  for (const v of ["₹276 – ₹415", 0, null, -5, "N/A", "1,2", Infinity])
    assert.equal(amount(v), null);
  assert.equal(unitPrice(320, 0), null);
});
test("missing variant mapping and sparse evidence suppress verdicts", () => {
  assert.equal(benchmark(products[1]).own, null);
  assert.equal(benchmark(products[2]).delta, null);
  assert.equal(median([null, 1]), null);
});
test("exclude packaging, estimates and unrelated gift sets from benchmark", () => {
  const b = benchmark(products[0]);
  assert.equal(b.own, 4852 / 12);
  assert.equal(b.center, (3190 / 6 + 1600 / 3) / 2);
  assert.equal(b.peers.length, 4);
  assert.equal(benchmark(products[0], 6000).own, 500);
  assert.equal(median([4, 8, 6]), 6);
});
