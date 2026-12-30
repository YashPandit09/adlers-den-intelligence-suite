import { test } from "node:test";
import assert from "node:assert/strict";
import {
  research,
  stage,
  rateReviewedPack,
} from "../services/product/research.js";
import getProduct from "../services/product/fetch-product.js";
test("provider handlers reject bad requests before any network access", async () => {
  await assert.rejects(stage(getProduct, { url: "no-product-slug" }), /400/);
  await assert.rejects(
    research("https://example.org/product/abc"),
    /product URL/,
  );
});
test("provider orchestration keeps matched variants and estimated counts distinct", async () => {
  const responses = [
    { name: "Example", price: "₹300–450", description: "Two packs" },
    {
      classification: { type: "single_chocolate" },
      composition: {
        pack_options: [
          { price_numeric: 300, weight_grams: 60 },
          { weight_grams: 90 },
        ],
      },
      data_completeness: { filled: 1 },
    },
    {
      competitors: [
        { brand: "Fixture", price_numeric: 2975, _estimated_item_count: 5 },
      ],
    },
  ];
  const result = await research(
    "https://adlersden.com/product/example/",
    async () => responses.shift(),
  );
  assert.equal(result.variants[0].perGram, 5);
  assert.equal(result.variants[1].perGram, null);
  assert.equal(result.candidates[0].countEstimate, 5);
  assert.equal(rateReviewedPack(2975, [80, 80, 80, 80, 80]), 7.4375);
});
test("concept mode skips product lookup and stops on insufficient evidence", async () => {
  await assert.rejects(
    research("Cardamom bar", async (_, body) => {
      assert.equal(body.productText, "Cardamom bar");
      return { data_completeness: { filled: 0 } };
    }),
    /No usable/,
  );
});
