import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { Github, RotateCcw, ArrowUpRight, ArrowRight } from "lucide-react";
import Studio from "./Studio";
import Leads from "./Leads";
import { areas } from "../services/leads/pipeline";

import "./style.css";
const github = "https://github.com/YashPandit09/adlers-den-intelligence-suite";
const tabs = [
  ["product", "Product intelligence"],
  ["leads", "Lead intelligence"],
  ["story", "Case study"],
];
const highlights = [
  [
    "80% less time",
    "Competitor lookup",
    "92 seconds → 18.4 seconds on average across five products.",
  ],
  [
    "124 of 132",
    "Relevant prospects",
    "The team reviewed companies found by location. Searches support Indian PIN codes and business complexes.",
  ],
  [
    "68% → 84%",
    "Decision-maker coverage",
    "Hunter found contacts at four more companies after Apollo covered 17 of 25.",
  ],
  [
    "5 h → <15 min",
    "Estimated outreach effort",
    "Hands-on time to prepare and send 20 personalized emails.",
  ],
  [
    "Under 2 min",
    "Monthly GST matching",
    "A separate Apps Script tool reconciled Tally purchases with GSTR-2A and GSTR-2B.",
  ],
];
function Impact() {
  return (
    <section className="impact" aria-label="Internship impact">
      <div className="between">
        <h2>Internship impact</h2>
        <a
          className="inline"
          href={github + "/blob/main/docs/evaluation.md#internship-impact"}
        >
          Evidence and limits <ArrowUpRight />
        </a>
      </div>
      <p>Adler’s Den · 2026 project reports · Select a result for details.</p>
      <div className="metrics">
        {highlights.map(([metric, label, note]) => (
          <details key={label}>
            <summary>
              <strong>{metric}</strong>
              <span>{label}</span>
            </summary>
            <p>{note}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
function Story() {
  return (
    <article className="story">
      <div className="titlebar">
        <div className="kicker">
          <i />
          Yash Pandit · AI Enablement Intern · April–July 2026
        </div>
        <h1>From chocolate pricing to corporate gifting</h1>
        <p>
          At Adler’s Den, I built two tools for the team. One extracts product
          details, compares pack prices and helps the team evaluate new
          concepts. The other finds potential corporate buyers and prepares a
          pitch for human review.
        </p>
      </div>
      <Impact />
      <div className="split">
        <section className="panel">
          <h2>What makes a fair comparison?</h2>
          <p>
            I combined WooCommerce data, competitor catalogues and search
            results with Llama and Gemini for extraction and analysis. Comparing
            pack totals alone can reverse the pricing conclusion.
          </p>
          <p>
            During this portfolio review I found a five-tablet box priced at
            ₹2,975. Using one 80 g tablet as the denominator gave ₹37.19/g. All
            five weigh 400 g, bringing the unit price to ₹7.44/g.
          </p>
          <p>
            The new report shows the arithmetic and keeps mixed boxes out of the
            single-bar median. I also removed unsupported margin claims.
          </p>
          <a className="inline" href="#product/cardamom">
            Inspect the example <ArrowRight />
          </a>
        </section>
        <section className="panel">
          <h2>Who should receive a pitch?</h2>
          <p>
            I built a FastAPI workflow for Google Places discovery, domain
            checks, Apollo and Hunter enrichment, and outreach with Resend and
            Google Sheets.
          </p>
          <p>
            The team could search by PIN code or business complex across India,
            then select companies and choose which decision-makers to contact.
            For each recipient, the team could edit a predefined template or an
            AI-generated introduction before sending. Of 132 companies reviewed
            in the discovery test, 124 were relevant.
          </p>
          <p>
            In a separate 25-company sample, Apollo found qualifying contacts
            for 17. Hunter added four, bringing coverage to 21 of 25. Coverage
            does not measure replies or sales.
          </p>
          <a className="inline" href="#leads">
            Try the simulation <ArrowRight />
          </a>
        </section>
      </div>
      <section className="panel">
        <h2>About this edition</h2>
        <p>
          Personal portfolio edition by{" "}
          <a href="https://github.com/YashPandit09">@YashPandit09</a>. Adler’s
          Den provided the business context and the original team retains its
          deployments. This later edition uses edited catalogue snapshots, local
          calculations and simulated contacts at real companies. It never calls
          a live model or sends mail.
        </p>
        <p>
          Historical results come from the internship report. Live timings and
          contact lookups have not been repeated here.
        </p>
        <a className="inline" href={github + "/blob/main/docs/evaluation.md"}>
          Evaluation notes <ArrowUpRight />
        </a>
      </section>
    </article>
  );
}
function App() {
  const [hash, route] = useState(location.hash);
  const [log, setLog] = useState([]);
  const [key, reset] = useState(0);
  const [notice, show] = useState(false);
  const [path, query] = hash.slice(1).split("?");
  const [view = "product", slug] = path.split("/");
  const page = tabs.find((t) => t[0] === view) ?? tabs[0];

  const area = Math.max(
    0,
    areas.findIndex((a) => a[0] === slug),
  );

  useEffect(() => {
    const change = () => {
      route(location.hash);
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  useEffect(() => {
    document.title =
      (document.querySelector(".heroCopy h2")?.textContent || page[1]) +
      " · Adler’s Den";
  }, [hash]);
  useEffect(() => {
    if (notice) {
      const t = setTimeout(() => show(false), 2500);
      return () => clearTimeout(t);
    }
  }, [notice, key]);
  return (
    <>
      <header className="site">
        <div className="wrap top">
          <a href="#" className="brand">
            <img src="./mark.svg" width="36" height="36" alt="" />
            Adler’s Den
          </a>
          <nav>
            {tabs.map(([id, name]) => (
              <a
                href={id === "product" ? "#product/new" : "#" + id}
                key={id}
                aria-current={page[0] === id ? "page" : undefined}
              >
                {name}
              </a>
            ))}
          </nav>
          <div className="tools">
            <span>
              <i /> Demo
            </span>
            <button
              title="Reset demo"
              aria-label="Reset demo"
              onClick={() => {
                setLog([]);
                reset((n) => n + 1);
                location.hash = page[0];
                show(true);
              }}
            >
              <RotateCcw />
            </button>
            <a aria-label="GitHub repository" href={github}>
              <Github />
            </a>
          </div>
        </div>
      </header>
      {notice && (
        <div role="status" className="toast">
          Demo reset
        </div>
      )}
      <main className="wrap" key={hash + ":" + key}>
        {!path && (
          <>
            <section
              className="launch noPrint"
              aria-label="Internship projects"
            >
              <a href="#product/new">
                <span className="kicker">Product intelligence</span>
                <strong>
                  Research a product <ArrowRight />
                </strong>
                <span>Compare a listing or test a launch concept.</span>
              </a>
              <a href="#leads">
                <span className="kicker">Lead intelligence</span>
                <strong>
                  Find corporate buyers <ArrowRight />
                </strong>
                <span>Explore Mumbai companies and review outreach.</span>
              </a>
            </section>
            <Impact />
          </>
        )}
        {page[0] === "leads" ? (
          <Leads
            area={area}
            log={log}
            setLog={setLog}
            complex={new URLSearchParams(query).get("by") === "complex"}
          />
        ) : page[0] === "story" ? (
          <Story />
        ) : (
          <Studio slug={slug} query={query} />
        )}
      </main>
      <footer className="wrap between">
        <span>Adler’s Den Intelligence Suite · Sample data</span>
        <a href="#story">
          Internship project by Yash Pandit <ArrowUpRight />
        </a>
      </footer>
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);

import "./leads.css";
