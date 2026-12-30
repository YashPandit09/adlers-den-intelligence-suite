import catalogue from "./catalogue.js";
import { totalGrams } from "../../services/product/pricing.js";

// Each denominator is reviewed against the saved listing. A box counts as one
// retail unit, regardless of how many pieces are inside. Packaging is excluded.
const excluded = (exclude) => ({ exclude });
const unknown = excluded("Pack weight missing");
const other = excluded("Different gifting category");
const context = (size, basis) => ({ size, basis, context: true });
const details = {
  diwali: {
    title: "Diwali Grand Hamper",
    type: "Festive gifting",
    unit: "item",
    size: 12,
    price: 4852,
    basis:
      "8 jars + 2 pouches + 2 stir sticks. The tray and gift tag are packaging.",
    advice:
      "Lead with the contents. Show a labelled photo of all twelve edible packs so buyers can see what the extra spend buys.",
    limit:
      "Each retail pack counts once. A jar and a stir stick can have very different weights and costs.",
    evidence: [
      {
        size: 6,
        basis:
          "Gift box, barks, popcorn, coffee bites, rochers and Dubai chocolate.",
      },
      {
        size: 4,
        basis: "Macarons, dragées, hot chocolate and one bonbon box.",
      },
      { size: 5, basis: "Rochers, popcorn, barks and two bars." },
      {
        size: 3,
        basis: "Almond rochers, orange peel and one box of chocolates.",
      },
      {
        size: 5,
        basis:
          "Truffles, peanut butter cups, cookies, trail mix and baklava. Lamp excluded.",
        estimate: true,
      },
      excluded("Contents list truncated"),
      other,
      other,
    ],
  },
  rochers: {
    title: "Almond Rochers",
    type: "Dark chocolate",
    unit: "g",
    size: null,
    price: null,
    basis:
      "The listing has 65 g and 100 g packs. No variant-level price survived extraction.",
    advice:
      "Collect the price for each jar and box before setting a price per gram. Compare clusters with clusters.",
    limit:
      "Chocolate bars provide context only. They differ from coated almonds in texture and format.",
    evidence: [
      unknown,
      context(68, "68 g net weight from the product description."),
      unknown,
      unknown,
      unknown,
      context(30, "30 g in the product title."),
      unknown,
      excluded("Ambiguous marketplace snippet"),
    ],
  },
  cardamom: {
    title: "Sea-salt cardamom bar",
    type: "Product concept",
    unit: "g",
    size: 65,
    price: 320,
    basis:
      "Concept brief for a 65 g bar with 70% dark chocolate, sea salt and green cardamom.",
    advice:
      "Test the proposed price with a single-bar comparison. A collector’s box is useful context but carries a different packaging premium.",
    limit:
      "The recorded search lacks enough priced, single-bar matches. Profitability requires cost data.",
    evidence: [
      unknown,
      unknown,
      unknown,
      context(
        totalGrams([80, 80, 80, 80, 80]),
        "Five 80 g tablets in one box. Divide by 400 g, not 80 g.",
      ),
      unknown,
      unknown,
      unknown,
      unknown,
    ],
  },
};
export const products = Object.entries(details).map(
  ([id, { evidence, ...fields }]) => {
    const entry = catalogue[id];
    return {
      id,
      ...entry,
      ...fields,
      listing: entry.price,
      rows: entry.rows.map((r, i) => ({
        ...r,
        ...evidence[i],
        ...(!r.price ? excluded("Price unavailable") : {}),
        id: i,
      })),
    };
  },
);
