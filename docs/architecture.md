# Architecture and provenance

## Personal showcase

```mermaid
flowchart LR
  A[Saved product or concept brief] --> B[Composition and catalogue matching]
  B --> J[Unit prices and median]
  J --> C[Product report]
  C --> D[History, shareable scenarios, PDF, CSV and JSON]
  E[Saved Mumbai searches] --> F[Select companies and eligible roles]
  F --> G[Edit predefined or sample AI draft]
  G --> H[Review and simulation]
  H --> I[Session log and cooldown]
  I --> F
```

Only the React build in `dist/` goes to Pages. The app reads local snapshots and uses fragment routes for refreshable scenarios. It holds outreach activity in React memory. Reloading or resetting clears the session. No service account, delivery transport, webhook or remote database is mounted. External source links open only when a visitor follows them.

The [product engine](../services/product/intelligence.js) combines the three original saved samples with archived catalogue records and examples from the Part A handover. The Chilli Guava and Orange Barks amounts are archived listing values without verified weights. The Christmas item count comes from the handover. The coffee and kunafa concept prices and weights are illustrative. The original model ratings belong only to the Diwali, rochers and cardamom samples.

For new briefs the demo recognises common formats, ingredients, occasions, whole-number rupee prices and weights. It ranks saved titles by shared terms and category. Search coverage reflects listing count, with high coverage at four and medium at two. Pricing requires two comparable unit rates. A peer range scales the lowest and highest qualifying rates to the selected size. A single-bar comparison can span different recipes. Insights are editorial examples and local rules. No provider call takes place during the progress display.

History records up to 20 distinct product scenarios in local storage. URL fragments include concept inputs. Clearing the in-app list leaves browser navigation history intact. JSON import rebuilds a suite report using its inputs and local evidence. The PDF is a paginated visual snapshot. Use CSV or JSON for machine-readable data.

The [directory](../services/leads/directory.js) lists five companies per saved search and links to public location references. The original service searched by Indian PIN or business complex and returned up to three contacts per lookup. The demo shows two to five simulated contacts per company. ICICI Bank, JSW Group and Kotak Mahindra Bank have three, two and five respectively for a repeatable walkthrough. Other counts and roles are sampled on page load. Tiers, provider labels, contact history and role inboxes are simulated.

The [original scoring rules](../services/leads/contacts.py) assigned 85% to Apollo matches and accepted Hunter scores of at least 50%. The demo gives Hunter examples random scores from 50% to 98%, keeping one ICICI Bank example below 70% for review. A score indicates match confidence. A sales rep should confirm the person's current role separately.

The predefined examples illustrate role-based templates. The AI examples are prewritten. Editing either draft or changing versions clears the approval for that recipient.

## Internship systems

```mermaid
flowchart TD
  URL[Product page] --> Product[WooCommerce or page extraction]
  Product --> Extract[Classification and composition]
  Brief[Concept brief] --> Extract
  Extract --> Search[Shopify catalogues and search]
  Search --> Report[Pricing evidence and model report]
  Area[PIN code or business complex] --> Maps[Google Places]
  Maps --> Filter[Domain and company filters]
  Filter --> Contact[Apollo and Hunter]
  Contact --> Pitch[Pitch and human review]
  Pitch --> Delivery[Resend]
  Delivery --> Events[Delivery events]
  Events --> Store[Google Sheets]
```

The internship applications used React, Node serverless handlers for products and a Python FastAPI service for leads. Groq and Gemini supported extraction and draft generation. The company retained the original deployments.

| Implementation | Evidence |
|---|---|
| July product handover | [Product repo at 632f265](https://github.com/AdlersDen/adlers-den-intelligence/tree/632f2656e5684c06246c6c89f07ef80d121d386b) |
| July lead handover | [Lead repo at 59ab35e](https://github.com/AdlersDen/LeadGen/tree/59ab35e0af8cec17b478309cd368204e824a3713) |
| October follow-up | [Product fixes](https://github.com/AdlersDen/adlers-den-intelligence/commit/4358536b5c3c5519c8effb9e95ec86c5dc6e7a1a) and [delivery tracking](https://github.com/AdlersDen/LeadGen/commit/26427af2959db66908e66d28fb124393a69e646c) |
| Personal edition | Reviewable pricing rules, isolated provider modules, sample UI, accessible evidence, export and automated publishing |

The local research modules adapt selected October sources. Company mailbox defaults, Sheets integration, email dispatch and deployment configuration are excluded. The public report presents reviewed data and decisions. Live research produces candidates for review only.

## Optional local research

Use a separate environment with your own accounts. The commands in this section can consume provider quotas. Keep credentials in your local environment or ignored files. Never place them in Vite variables.

**Product research** uses Groq or Gemini. SerpAPI, Browserless and read-only WooCommerce access are optional. Configure the names in [the example](../.env.example) in an ignored `.env.local` file, then run either form.

```bash
node --env-file=.env.local services/product/research.js "Sea-salt cardamom bar, 70% dark, 65 g, INR 320"
node --env-file=.env.local services/product/research.js "https://adlersden.com/product/almond-rochers-in-dark-chocolate/"
```

The command returns a JSON research record. Check variant mappings, ingredients, category, multipack totals and source listings before comparing prices. Generated notes are unverified. If no model key is present the command stops.

**Lead research** uses Python 3.12. Use an isolated virtual environment and supply credentials through the process environment. The script does not load the dashboard’s env files. Install the optional model SDKs only for model-generated drafts.

```bash
python -m pip install -r services/leads/requirements.txt
python services/leads/research.py discover --pincode 400051
python services/leads/research.py discover --complex "Bandra Kurla Complex"
python services/leads/research.py coverage "Company name" "company.example"
python services/leads/research.py draft "Company name" "Procurement lead"
```

Discovery requires Google Maps. Coverage requires Apollo or Hunter and returns a count capped at three, without exposing contact details in the result. The example domain is reserved for illustration. Use an authorized business domain for actual research. For AI drafts install `groq` or `google-genai` and provide its key. Without either key, draft mode uses a static template. No command sends email.
