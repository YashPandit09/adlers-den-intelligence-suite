# Adler’s Den Intelligence Suite

**Yash Pandit · AI Enablement Intern · Mumbai · April–July 2026**

[Open the dashboard](https://yashpandit09.github.io/adlers-den-intelligence-suite/) · [Product Intelligence](https://yashpandit09.github.io/adlers-den-intelligence-suite/#product/new) · [Lead Intelligence](https://yashpandit09.github.io/adlers-den-intelligence-suite/#leads) · [Case study](https://yashpandit09.github.io/adlers-den-intelligence-suite/#story)

At Adler’s Den, I built two applications for a chocolate maker. The product team could compare an existing product against competitors or evaluate a launch idea. The sales team could find companies in a target area, identify decision-makers and review personalised introductions before sending them.

This portfolio dashboard brings the workflows together. Try them without an account or API keys. It uses saved catalogue evidence and simulated outreach. The original company services remain separate.

[![Dashboard with both projects, internship outcomes and a sample report](docs/suite.png)](https://yashpandit09.github.io/adlers-den-intelligence-suite/)

## Internship impact

The second version cut average competitor lookup time by **about 80%** across five test products. Automated drafting and delivery reduced estimated hands-on work for 20 emails from about five hours to under 15 minutes. A separate Google Apps Script reconciled monthly Tally purchases with GSTR-2A/2B in under two minutes in the reported run.

The sales team could search for corporate prospects by PIN code or business complex across India. The figures below describe the evaluation samples.

| Question | July 2026 sample | Observed result |
|---|---|---|
| Which companies were relevant for outreach? | 132 manually reviewed company results | 124 relevant, or 93.9% precision |
| Did a second provider improve contact coverage? | 25 companies, with 17 covered by Apollo | Hunter added four, bringing coverage from 68% to 84% |

These figures come from the internship report. [Review the counts, assumptions and limitations](docs/evaluation.md). The demo does not measure commercial outcomes or live API speed.

## Product Intelligence

The internship application fetched store listings, extracted composition, searched competitor catalogues and generated AI-assisted reports. The public version uses five saved product URLs, three example launch concepts and a local comparison engine. You can enter your own concepts.

1. [Start an analysis](https://yashpandit09.github.io/adlers-den-intelligence-suite/#product/new). Choose the Diwali Grand Hamper and run it. Check the composition, price, improvement priorities and opportunities. The benchmark counts twelve edible packs and excludes the tray and tag.
2. Choose **Test a price** and enter ₹7,200. The result moves from 24.1% below the peer median to 12.7% above it. Open **Check the math** and inspect the included listings.
3. [Plan a concept](https://yashpandit09.github.io/adlers-den-intelligence-suite/#product/concept). Enter a 65 g dark coffee bar at ₹325 or try the text brief “Rakhi hamper, 12 items, almonds and coffee, ₹3,600”. Check the occasion warning and the difference between reference listings and comparable packs.
4. Copy the summary, share a scenario, download a PDF or export the evidence as CSV. Export JSON to reopen the analysis through **Import JSON**. **History** retains up to 20 distinct reports locally.

Use sample data. Concept details are included in the page address, browser history and shared report links. The demo supports its own JSON format. Import rebuilds the report from the saved inputs and the current demo catalogue.

<details>
<summary>Product entry, pricing, evidence and phone layout</summary>

![Product URL lookup and library](docs/research.png)
![Diwali report and scenario controls](docs/benchmark.png)
![Launch concept and evidence limitations](docs/concept.png)
![Corrected price for a five-tablet box](docs/evidence.png)
<img src="docs/mobile.png" width="320" alt="Mobile report">

</details>

**Why evidence matters.** A saved report used 80 g for a five-tablet box. Dividing ₹2,975 by the full 400 g gives ₹7.44/g. The [cardamom concept](https://yashpandit09.github.io/adlers-den-intelligence-suite/#product/cardamom) keeps that collector’s box outside its single-bar comparison. [Almond Rochers](https://yashpandit09.github.io/adlers-den-intelligence-suite/#product/rochers) shows the available pack sizes and withholds the unit price because the variant prices were missing.

## Lead Intelligence

The original application searched across India by PIN code or business complex. The demo offers five saved Mumbai searches and 25 real company names with links to public location references. Roles, inboxes and scores are simulated. The examples imply no customer relationship.

1. [Search Bandra Kurla Complex](https://yashpandit09.github.io/adlers-den-intelligence-suite/#leads/400051). Select ICICI Bank, JSW Group and Kotak Mahindra Bank. **Find contacts** returns three, two and five illustrative roles respectively.
2. Compare the HR and operations contacts at ICICI Bank. Scores below 70% prompt a role check. A match score cannot establish current employment.
3. Select recipients and choose **Review drafts**. Compare a predefined template with a prewritten AI example. Each version keeps its edits. Editing a message clears its approval.
4. Review the batch and simulate sending it. Inspect **Activity** and return to contacts to see the 90-day cooldown. No email leaves the browser. Refreshing clears outreach activity.

<details>
<summary>Company discovery, contact confidence and outreach review</summary>

![Search and company selection](docs/leads.png)
![Decision-makers with simulated confidence scores](docs/contacts.png)
![Two draft options with per-recipient approval](docs/outreach.png)

</details>

## Engineering

- **Product intelligence** combines WooCommerce and page extraction, Groq and Gemini, search and catalogue matching. [Local research pipeline](services/product/research.js) · [Price calculations](services/product/pricing.js)
- **Lead intelligence** uses business location and domain checks, Apollo and Hunter enrichment, and reviewed drafts. [Discovery](services/leads/discovery.py) · [Contact coverage](services/leads/contacts.py) · [Simulation rules](services/leads/pipeline.js)
- **Personal edition** uses React, Vite and GitHub Pages. The [demo analysis engine](services/product/intelligence.js) runs locally. Outreach history resets on reload. Source links may point to listings that have changed.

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
