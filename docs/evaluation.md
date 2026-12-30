# What the numbers mean

The product examples below run in the browser. The lead results are aggregates from the July 2026 internship project report, sections 6.1–6.2. The public repository excludes raw contact records and internal reports. The original lead runs have not been repeated here.

## Internship impact

The figures below come from the internship records. I checked the counts and arithmetic against the reports. The underlying production timers, contact records and operator time sheets are unavailable for independent replay.

| Workflow | Reported result | Interpretation |
|---|---|---|
| Competitor retrieval | About 92 seconds in V1 to 18.4 seconds in V2, averaged over five test products | Roughly 80% less lookup time. The final SIP report gives 92 seconds in the text and 92.4 in the comparison table. This measures software versions, not an entire manual research cycle. |
| Corporate discovery | 124 relevant results among 132 reviewed | 93.9% observed precision. The system accepts PIN codes and business complexes across India. The sample below describes evaluation locations only. |
| Decision-maker lookup | 17 of 25 companies with Apollo, 21 with Hunter fallback | Four additional companies covered, up 16 percentage points. The baseline was Apollo alone. No manual lead count was recorded. |
| Email preparation and delivery | About five hours manually versus under 15 minutes of operator input per 20 personalized emails | An estimate from the outreach report conclusion, equivalent to roughly 4 hours 45 minutes less hands-on work. It excludes background processing. |
| Monthly GST reconciliation | Under two minutes for the reported V4 run | The separate Google Apps Script tool matched Tally purchases with GSTR-2A/2B, normalized invoice identifiers and combined tax lines. The finance team accepted it on 20 June 2026. No timed manual baseline was recorded. |

Sources include the final Summer Internship Project report (chapter 4, including the GST acceptance record), May week 4 testing notes, and the corporate outreach project report (sections 6.1–6.2 and conclusion). The outreach report also describes a different batch of 30 companies. Its time estimates are excluded from the 20-email comparison. The public demo uses snapshots and simulated outreach, and does not execute the finance workflow.

## Price per edible pack

Open the [Diwali hamper](https://yashpandit09.github.io/adlers-den-intelligence-suite/#product/diwali) and expand **Check the math**. The saved catalogue lists eight jars, two pouches, two stir sticks, a gift tag and a tray. This edition counts the twelve edible retail packs. A box of bonbons counts once. Different weights and ingredient costs limit what this comparison can establish.

| Listing | Pack price | Edible packs | ₹ per pack inside |
|---|---:|---:|---:|
| Adler’s Den Grand Hamper | ₹4,852 | 12 | 404.33 |
| Paul & Mike Diwali Chocolate Gift Hamper | ₹2,150 | 5 | 430.00 |
| Paul & Mike Divine Lotus Trunk | ₹3,190 | 6 | 531.67 |
| Entisi Elegance | ₹1,600 | 3 | 533.33 |
| Entisi Gourmet | ₹3,045 | 4 | 761.25 |

The four-peer median is ₹532.50. The difference is (4852 ÷ 12 ÷ 532.50 − 1) × 100 = −24.1%. [Change the price to ₹7,200](https://yashpandit09.github.io/adlers-den-intelligence-suite/#product/diwali?price=7200) and the result moves to 12.7% above the same median. The calculation uses full precision until display.

The Smoor pack count is estimated. The Zoroy list is truncated. The last two results are broader gifting references. None enters the median. The four remaining rows represent only two brands, so this is a small comparison set.

## Two cases where the tool withholds a verdict

- [Cardamom concept](https://yashpandit09.github.io/adlers-den-intelligence-suite/#product/cardamom). A recorded ₹2,975 collector’s box contains five 80 g tablets. Treating the first tablet as the whole pack produced ₹37.19/g. Using the full 400 g gives ₹7.44/g. Even with the corrected denominator, a collector’s set is a poor match for a single bar. It appears for context.
- [Almond Rochers](https://yashpandit09.github.io/adlers-den-intelligence-suite/#product/rochers). The snapshot includes a price range and two pack weights. It does not map the prices to the variants. The display leaves the unit price blank.

[Reviewed evidence](../src/data/products.js) and [pricing tests](../tests/pricing.test.js) show the decisions. The snapshot has no reliable capture date. Product links may now show different offers. No margin or profitability estimate is implied.

## Corporate prospect discovery

The team reviewed the results of four 2 km searches with tiers A and B and no industry filter. A relevant result was a company judged suitable for B2B outreach. These figures describe the initial reviewed sample, before follow-up tuning.

| Area | Returned | Rejected | Relevant |
|---|---:|---:|---:|
| Bandra Kurla Complex | 30 | 4 | 26 |
| Andheri East MIDC | 29 | 2 | 27 |
| Wagle Estate | 39 | 0 | 39 |
| Hinjewadi | 34 | 2 | 32 |
| **Total** | **132** | **8** | **124** |

Observed precision was 124 ÷ 132 = **93.9%**. This sample cannot establish how many relevant companies were missed. The address-matching heuristic in the discovery module measures a different property.

## Contact coverage

In a separate sample of 25 companies across finance, IT and manufacturing, Apollo supplied at least one qualifying contact for 17 (68%). Hunter supplied contacts for four more. The combined workflow covered 21 out of 25 (84%), a gain of **16 percentage points**. Four companies remained unresolved. This measure says nothing about conversion, delivery or reply rates.

The [browser simulation](https://yashpandit09.github.io/adlers-den-intelligence-suite/#leads) uses 25 real company names with simulated contacts to demonstrate recipient selection, template choice, review and exclusions. The demo directory is separate from the historical evaluation samples.

## Verification

GitHub Actions runs Node unit tests, Python checks with stubbed provider responses, and Chromium flows. These check software behavior without paid requests. No timing from fixture replay is used as evidence of production latency.
