# Adler’s Den Intelligence Suite

[Open the interactive demo](https://yashpandit09.github.io/adlers-den-intelligence-suite/) · [Case study](https://yashpandit09.github.io/adlers-den-intelligence-suite/#story) · [Evaluation](docs/evaluation.md) · [Architecture](docs/architecture.md) · [Outreach preview](docs/outreach.png)

**Yash Pandit · AI Enablement Intern · April–July 2026**

How should a chocolate maker price a festive hamper, and which corporate buyers should the team approach? I built two tools for Adler’s Den to answer those questions. This personal edition lets you review the evidence, change a price and try the outreach workflow in your browser.

The demo needs no sign-in or keys. Prices come from saved listings. The lead demo uses public company names and simulated roles. No email is sent, and no customer relationship is implied.

[![Diwali hamper with price per edible pack, competing listings and median comparison](docs/benchmark.png)](https://yashpandit09.github.io/adlers-den-intelligence-suite/#product/diwali)

## Try it in a minute

1. [Open the Diwali hamper](https://yashpandit09.github.io/adlers-den-intelligence-suite/#product/diwali). Choose **Check the math**. The tag and tray are excluded from the edible pack count.
2. Select **Test a price** and enter ₹7,200. The result moves from 24.1% below the peer median to 12.7% above it. Share the scenario, export the CSV or print the report.
3. [Find companies in Bandra Kurla Complex](https://yashpandit09.github.io/adlers-den-intelligence-suite/#leads/400051). Select ICICI Bank and JSW Group, then choose **Find contacts**. Compare the confidence scores. Select the HR and operations leads at ICICI Bank to see how the lower score flags a role for verification.
4. Choose **Review drafts**. Compare the predefined introduction with the sample AI draft. Edit and approve each message, simulate the batch, then return to contacts to see the 90-day cooldown for those recipients.

[![Five Bandra Kurla Complex companies with location sources and filters](docs/leads.png)](https://yashpandit09.github.io/adlers-den-intelligence-suite/#leads)

<details>
<summary>See decision-maker selection and the two email options</summary>

![Simulated decision-makers for a Mumbai company](docs/contacts.png)
![Predefined and AI draft options with per-recipient review](docs/outreach.png)

</details>

## A pricing mistake worth catching

One saved report used the weight of a single 80 g tablet for a five-tablet box. That turned ₹2,975 into ₹37.19/g. Summing all five weights gives **₹7.44/g**. The box still belongs outside a single-bar benchmark because the formats differ.

[Inspect the cardamom concept](https://yashpandit09.github.io/adlers-den-intelligence-suite/#product/cardamom) or [see why the rochers have no unit price](https://yashpandit09.github.io/adlers-den-intelligence-suite/#product/rochers).

<details>
<summary>View the concept, underlying evidence and phone layout</summary>

![Cardamom concept with limited comparison data](docs/concept.png)
![Expanded comparator row showing the multi-tablet calculation](docs/evidence.png)
<img src="docs/mobile.png" width="320" alt="Product benchmark on a phone">

</details>

## Internship impact

The second version cut average competitor lookup time by **about 80%** across five test products. Automated drafting and delivery reduced estimated hands-on work for 20 emails from about five hours to under 15 minutes. A separate Google Apps Script reconciled monthly Tally purchases with GSTR-2A/2B in under two minutes in the reported run.

The sales team could search for corporate prospects by PIN code or business complex across India. The figures below describe the evaluation samples.

| Question | July 2026 sample | Observed result |
|---|---|---|
| Which companies were relevant for outreach? | 132 manually reviewed company results | 124 relevant, or 93.9% precision |
| Did a second provider improve contact coverage? | 25 companies, with 17 covered by Apollo | Hunter added four, bringing coverage from 68% to 84% |

These figures come from the internship report. [Review the counts, assumptions and limitations](docs/evaluation.md). The demo does not measure commercial outcomes or live API speed.

## Engineering

- **Product intelligence** combines WooCommerce and page extraction, Groq and Gemini, search and catalogue matching. [Local research pipeline](services/product/research.js) · [Price calculations](services/product/pricing.js)
- **Lead intelligence** uses business location and domain checks, Apollo and Hunter enrichment, and reviewed drafts. [Discovery](services/leads/discovery.py) · [Contact coverage](services/leads/contacts.py) · [Simulation rules](services/leads/pipeline.js)
- **Personal edition** uses React, Vite and GitHub Pages. Report links encode the selected product and optional scenario price. Outreach history resets on reload. Source links may point to listings that have changed.

The original FastAPI, Google Sheets and Resend deployments remain with the company. This repository includes selected research modules and a later demonstration interface. [Architecture, provenance and optional local provider setup](docs/architecture.md)

## Run locally

Use Node 22.14 or later. Python 3.12 is needed only for the research module checks.

```bash
npm ci
npm run dev
```

To reproduce the checks, install Chromium and the Python dependencies in an isolated environment.

```bash
npx playwright install chromium --only-shell
npm run check
python -m pip install -r services/leads/requirements.txt
python -m unittest discover -s services/leads -v
```

[GitHub Actions](https://github.com/YashPandit09/adlers-den-intelligence-suite/actions) checks both service layers and the browser flows before publishing the static build. No paid service credentials are required.

Created by [Yash Pandit](https://github.com/YashPandit09) from work carried out during the Adler’s Den internship. The company provided the business context. The public demo is a personal portfolio edition.
