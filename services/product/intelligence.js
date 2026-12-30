import { products } from "../../src/data/products.js";
import references from "../../src/data/references.js";
import { benchmark } from "./pricing.js";

const archive = [
  [
    "guava",
    "Chilli Guava",
    "Snack",
    428,
    null,
    "chilli-guava",
    "Chilli, guava",
    "Spiced dried fruit",
  ],
  [
    "orange",
    "Intense Orange Barks",
    "Dark chocolate",
    285,
    null,
    "intense-orange-barks-in-dark-chocolate",
    "Orange, dark chocolate",
    "Bark",
  ],
  [
    "christmas",
    "Grand Christmas Gift Hamper",
    "Festive gifting",
    3380,
    13,
    "buy-grand-christmas-chocolate-gift-hamper",
    null,
    "Hamper",
  ],
  [
    "kunafa",
    "Pistachio Kunafa Clusters",
    "Product concept",
    395,
    80,
    null,
    "Pistachio, kunafa, chocolate",
    "Cluster",
  ],
  [
    "coffee",
    "Filter Coffee Bar",
    "Product concept",
    325,
    65,
    null,
    "Dark chocolate, filter coffee",
    "Bar",
  ],
];
const fields = {
  diwali: {
    Format: "Hamper",
    Occasion: "Diwali",
    Packaging: "Decorated tray and personalised tag",
    Contents: "12 edible retail packs",
  },
  rochers: {
    Format: "Rocher",
    Chocolate: "Dark",
    Ingredients: "Roasted almonds, dark chocolate",
    Dietary: "Vegan, gluten-free",
    Packs: "Standard box 65 g · Standard jar 65 g · Big jar 100 g",
  },
  cardamom: {
    Format: "Bar",
    Chocolate: "Dark",
    Cocoa: "70%",
    Ingredients: "Dark chocolate, sea salt, green cardamom",
    Weight: "65 g",
  },
};
const advice = {
  diwali: [
    "The mix pairs eight jars with two pouches and two drink sticks.",
    "A jar and a stir stick count equally here, even when the portions differ.",
    "Test a centre-filled bonbon alongside the jars, using Entisi’s assortment as a reference.",
    "Compare perceived variety at the same pack count.",
    "A two-person tasting set could pair the drinks with two different chocolates.",
  ],
  rochers: [
    "Roasted almonds and dark chocolate give this range a clear flavour and dietary identity.",
    "The jar and box share a weight, so a buyer needs the price for each format.",
    "Test a pink salt rocher against the almond and salt combination in Paul & Mike’s range.",
    "Check whether salt enhances the almond flavour in a blind tasting.",
    "Test a vegan, gluten-free gift assortment with the dietary claims visible before checkout.",
  ],
  cardamom: [
    "Sea salt and green cardamom give the proposed 70% bar two distinct flavour cues.",
    "Two strong seasonings could mask the cocoa.",
    "Compare the proposed bar with a lower-salt version before launch.",
    "Choose a seasoning level using blind preference scores.",
    "Try a festive tasting set inspired by Bon Fiction’s assorted bars, priced separately from the single bar.",
  ],
  orange: [
    "Orange and dark chocolate give the bark a recognisable flavour pairing.",
    "A customer cannot compare serving sizes from the archived price alone.",
    "Test two levels of candied peel against Entisi’s orange and almond bark.",
    "Find out whether buyers prefer citrus intensity or added crunch.",
    "Explore a citrus tasting flight alongside a plain dark bark.",
  ],
  guava: [
    "Chilli contrasts with the sweetness of guava.",
    "A single heat level may limit appeal in mixed groups.",
    "Offer a mild and a hot sample with an explicit heat scale.",
    "Test which version customers would reorder.",
    "Compare a single-fruit snack with Nutriefoods’ mixed dried fruit for travel purchases.",
  ],
  christmas: [
    "The handover records thirteen items in one festive gift.",
    "The archive does not establish portion sizes for those items.",
    "Compare a photographed contents guide with the count-led listing from Expelite.",
    "Check whether buyers can identify what each recipient gets.",
    "Test a compact corporate option for teams that need individual gifts.",
  ],
  coffee: [
    "Coffee gives a familiar regional flavour to a dark chocolate bar.",
    "Coffee roast and cocoa bitterness may compete.",
    "Run a tasting with two roast intensities and a plain chocolate control.",
    "Identify which version preserves the coffee aroma.",
    "Test an after-dinner bar against coffee dragees as a pairing for cafés.",
  ],
  kunafa: [
    "Pistachio and kunafa offer a contrast of smooth filling and crisp pastry.",
    "The pastry may lose crunch in storage.",
    "Compare individually sealed clusters with a shared pouch after transit.",
    "Measure breakage and texture retention before choosing a pack.",
    "Test shareable clusters against the bar format in Entisi’s range.",
  ],
};
const allRows = [...references, ...products.flatMap((p) => p.rows)].filter(
  (r, i, a) => a.findIndex((x) => x.name === r.name) === i,
);
function match(profile, title, hamper) {
  const text = (title + " " + Object.values(profile).join(" ")).toLowerCase();
  const snack = /guava|dried fruit|snack|cranberr/.test(text);
  const terms = [...new Set(text.match(/[a-z]{4,}/g) || [])].filter(
    (w) =>
      ![
        "chocolate",
        "with",
        "dark",
        "from",
        "milk",
        "white",
        "this",
        "that",
        "into",
      ].includes(w),
  );
  return (
    allRows
      .map((r) => {
        const n = r.name.toLowerCase();
        const relevant = hamper
          ? /hamper|gift box|gift pack|gifting/.test(n)
          : snack
            ? /dried fruit|dry fruit|guava/.test(n)
            : !/hamper|dried fruit|dry fruit|gifting/.test(n);
        const hits = terms.filter((t) => n.includes(t.replace(/s$/, "")));
        const format = /\bbars?\b/.test(text) && /\bbars?\b/.test(n);
        const single =
          format && /^bars?$/i.test(profile.Format) && r.singleGrams;
        const festival = /diwali|christmas|rakhi|valentine|easter|holi/.exec(
          text,
        )?.[0];
        const mismatch =
          festival &&
          /diwali|christmas|rakhi|valentine|easter|holi/.test(n) &&
          !n.includes(festival);
        return {
          r,
          hits,
          single,
          score:
            relevant && !mismatch
              ? hits.length * 2 +
                Number(hamper || snack || format) +
                (single ? 0.5 : 0)
              : 0,
        };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      // Reserve room for verified single bars even if many flavour matches outrank them.
      .filter(
        (entry, i, ranked) =>
          entry.single ||
          i < 8 - ranked.slice(i + 1).filter((x) => x.single).length,
      )
      .slice(0, 8)
      .map(({ r, hits, single }, id) =>
        single
          ? {
              id,
              brand: r.brand,
              name: r.name,
              url: r.url,
              price: r.price,
              size: single,
              basis:
                "Single bar weight from the archived title. Recipes differ.",
            }
          : {
              id,
              name: r.name,
              brand: r.brand,
              url: r.url,
              price: r.price,
              exclude: !r.price
                ? "Price unavailable"
                : hits.length
                  ? "Reference only"
                  : "Wider market",
              basis:
                (hits.length
                  ? "Shared terms — " + hits.join(", ")
                  : "Broader category reference") +
                ". Pack equivalence has not been verified.",
            },
      )
  );
}
function assemble(input) {
  const { id, title, type, price, size, source, profile } = input;
  const hamper = profile.Format === "Hamper";
  const missing = Object.keys(profile).filter((k) => !profile[k]);
  const total = Object.keys(profile).length;
  const rows = match(profile, title, hamper);
  const bars = rows.some((r) => r.size);
  return {
    ...input,
    listing: price ? "₹" + price : "Unset",
    unit: hamper ? "item" : "g",
    coverage: { total, filled: total - missing.length, missing },
    rows,
    basis: !size
      ? "No verified " +
        (hamper ? "item count" : "pack weight") +
        " is available."
      : hamper
        ? "The item count follows the supplied hamper record."
        : "Unit price uses the proposed pack weight.",
    limit: source
      ? "Reconstructed from archived catalogue and handover records. Reference prices may cover different pack sizes."
      : bars
        ? "The benchmark compares single bars by weight. Milk and dark recipes, inclusions and cocoa content differ. This is a broad format comparison."
        : "Concept inputs are proposals. Confirm pack sizes and cost before choosing a launch price.",
    advice:
      advice[id]?.[2] ||
      "Collect two equivalent pack prices before settling on a launch price.",
  };
}
export const samples = [
  ...products.map((p) => ({
    ...p,
    profile: fields[p.id],
    original: {
      rating: "Good",
      qualityConfidence: p.id === "cardamom" ? "Medium" : "High",
      classificationConfidence: "High",
    },
  })),
  ...archive.map(([id, title, type, price, size, slug, Ingredients, Format]) =>
    assemble({
      id,
      title,
      type,
      price,
      size,
      source: slug ? "https://adlersden.com/product/" + slug + "/" : null,
      profile: {
        Format,
        Ingredients,
        ...(id === "christmas"
          ? { Occasion: "Christmas", Items: 13, Packaging: "Gift box" }
          : { Weight: size ? size + " g" : null }),
        ...(id !== "guava" && id !== "christmas" ? { Cocoa: null } : {}),
        Dietary: null,
      },
    }),
  ),
];
export function lookup(value) {
  let url;
  try {
    url = new URL(value);
  } catch {
    throw Error("Enter a full Adler’s Den product URL.");
  }
  const p = samples.find(
    (p) =>
      p.source &&
      new URL(p.source).pathname.replace(/\/$/, "") ===
        url.pathname.replace(/\/$/, ""),
  );
  if (
    !/^https?:$/.test(url.protocol) ||
    !/^(www\.)?adlersden\.com$/.test(url.hostname) ||
    !p
  )
    throw Error(
      "No saved listing for this URL. Choose one of the five products below.",
    );
  return p;
}
export function concept(raw) {
  const read = (k) =>
    typeof raw?.[k] === "string" ? raw[k].trim().slice(0, 500) : "";
  const brief = read("brief");
  const value = (key, regex, max) => {
    const s = brief ? brief.match(regex)?.[1] : read(key);
    if (!s) return null;
    const n = Number(s.replaceAll(",", ""));
    if (!Number.isInteger(n) || n <= 0 || n > max)
      throw Error(
        "Check " + key + " and enter a whole number up to " + max + ".",
      );
    return n;
  };
  const title = (brief ? brief.split(/[.,;\n]| [–—] /)[0] : read("name")).slice(
    0,
    85,
  );
  if (title.length < 3 || (brief && brief.length < 12))
    throw Error("Describe your product, including its format or ingredients.");
  if (
    brief &&
    /(?:₹|INR|Rs\.?)\s*\d[\d,]*\.\d|\d\.\d+\s*(?:g\b|grams?\b|%)/i.test(brief)
  )
    throw Error("Use whole rupees, grams and cocoa percentages in your brief.");
  const hamper = brief && /hamper|gift basket|gift box/i.test(brief);
  const price = value("price", /(?:₹|INR|Rs\.?)\s*([\d,]+\d|\d)/i, 99999);
  if (!brief && !price) throw Error("Enter a target price.");
  const size = hamper
    ? value("items", /(\d+)\s*(?:edible )?(?:items|packs|pieces)/i, 500)
    : value("weight", /(\d+)\s*(?:g|grams?)\b/i, 10000);
  const extract = (key, re) => (brief ? brief.match(re)?.[0] : read(key));
  const profile = {
    Format: hamper
      ? "Hamper"
      : extract(
          "format",
          /\b(bar|barks?|rochers?|clusters?|truffles?|snack|dragees?|bonbons?)\b/i,
        ),
    Chocolate: extract("chocolate", /\b(dark|milk|white|ruby)\b/i),
    Cocoa: value("cocoa", /(\d+)\s*%/, 100)
      ? (brief ? brief.match(/(\d+)\s*%/)[1] : read("cocoa")) + "%"
      : null,
    Ingredients: brief
      ? brief
          .match(
            /almonds?|pistachios?|coffee|hazelnuts?|salt|orange|cardamom|kunafa|guava|chilli|cocoa|cashews?|berries|mint|raisins?|caramel|vanilla|coconut|mango|ginger/gi,
          )
          ?.join(", ")
      : read("ingredients"),
    Dietary: brief
      ? brief
          .match(/\b(?:vegan|gluten[- ]free|dairy[- ]free|sugar[- ]free)\b/gi)
          ?.join(", ")
      : read("dietary"),
    Certifications: brief
      ? brief
          .match(/(?:fairtrade|certified organic|rainforest alliance)/gi)
          ?.join(", ")
      : read("certifications"),
    Occasion: extract(
      "occasion",
      /Diwali|Easter|Christmas|Rakhi|Valentine|Holi|wedding|birthday|corporate/i,
    ),
    ...(hamper ? { Items: size } : { Weight: size ? size + " g" : null }),
  };
  if (!Object.values(profile).some(Boolean))
    throw Error(
      "Include a format, weight or ingredient, or use the structured form.",
    );
  return assemble({
    id: "custom",
    title,
    profile,
    price,
    size,
    type: "Product concept",
    note: brief || read("positioning"),
    source: null,
  });
}
export function analyse(p, price = p.price) {
  const b = benchmark(p, price);
  const rates = b.peers.map((r) => r.rate);
  const range =
    p.size && rates.length >= 2
      ? [
          Math.round(Math.min(...rates) * p.size),
          Math.round(Math.max(...rates) * p.size),
        ]
      : null;
  const score = b.delta != null && b.peers.length >= 4 ? "Medium" : "Low";
  const quality =
    p.rows.length >= 4 ? "High" : p.rows.length >= 2 ? "Medium" : "Low";
  const occasion = p.profile.Occasion;
  const direct = occasion
    ? p.rows.filter((r) =>
        r.name.toLowerCase().includes(occasion.toLowerCase()),
      ).length
    : null;
  const verdict =
    b.delta == null
      ? "Pricing remains open"
      : Math.abs(b.delta) < 0.05
        ? "At the peer median"
        : Math.abs(b.delta).toFixed(1) +
          "% " +
          (b.delta < 0 ? "below" : "above") +
          " the peer median";
  const next =
    b.delta == null
      ? b.center
        ? "Enter a price and weight to compare against the reference bars."
        : p.advice
      : b.delta > 0
        ? "Test whether the contents justify a premium before moving above the peer midpoint."
        : "Test a second price near ₹" +
          Math.round(b.center * p.size).toLocaleString("en-IN") +
          " at this size. Confirm costs before changing the shelf price.";
  const first = p.rows[0];
  const focus = p.profile.Ingredients || p.profile.Format || p.title;
  const notes = advice[p.id] || [
    "The brief centres on " + focus + ".",
    p.size
      ? "Test the proposed portion with the intended audience."
      : "Confirm the pack size before comparing value.",
    "Compare two versions of " + p.title + " with one change to " + focus + ".",
    "Track preference and willingness to pay in the same tasting.",
    "Test a " +
      (occasion || "trial") +
      " pack" +
      (first
        ? " alongside " + first.brand + "’s " + first.name
        : " with a small group of buyers") +
      " before committing to a launch.",
  ];
  const [strength, risk, action, impact, gap] = notes;
  const assessment =
    p.id === "custom"
      ? "Concept review"
      : p.source
        ? "Product review"
        : "Launch review";
  const summary =
    p.title +
    " · " +
    verdict +
    ". " +
    (b.center
      ? next
      : strength +
        " " +
        (p.source ? "Review" : "Before launch, review") +
        " the closest formats separately from price.");
  return {
    summary,
    assessment,
    verdict,
    next,
    range,
    score,
    quality,
    direct,
    strength,
    risk,
    action,
    impact,
    gap,
    benchmark: b,
  };
}
