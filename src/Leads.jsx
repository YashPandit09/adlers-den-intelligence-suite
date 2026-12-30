import React, { useState } from "react";
import {
  ArrowRight,
  MapPin,
  ShieldCheck,
  CheckCircle2,
  Send,
  Search,
  ChevronRight,
} from "lucide-react";
import { products } from "./data/products";
import {
  areas,
  companies,
  status,
  simulate,
  draft,
} from "../services/leads/pipeline";
function Review({ company: c, log, setLog }) {
  const [revealed, reveal] = useState(false);
  const [product, setProduct] = useState(products[0].title);
  const [copy, setCopy] = useState(draft(c, product));
  const state = status(c, log);
  const sent = log.some((e) => e.id === c.id);
  const [reviewed, review] = useState(false);
  return (
    <aside className="panel review" tabIndex={-1}>
      <div className="kicker">
        <i />
        Lead review
      </div>
      <h2>{c.name}</h2>
      <p>
        {c.domain || "Domain unavailable"} · {c.rating} / 5 rating
      </p>
      <div className="note">
        <ShieldCheck />
        <span>
          Tier {c.tier} ·{" "}
          {c.domain
            ? c.rating >= 4
              ? "Independent domain and rating of at least 4.0."
              : "Independent domain with a rating under 4.0."
            : "Contact lookup requires a company domain."}
        </span>
      </div>
      {sent ? (
        <div role="status">
          <h3>
            <CheckCircle2 /> Simulation recorded
          </h3>
          <p>
            No message left this browser. A 90-day cooldown now prevents repeat
            outreach.
          </p>
        </div>
      ) : state !== "Eligible" ? (
        <p>
          {state === "Cooldown"
            ? "A sample outreach already occurred within 90 days."
            : state === "Opted out"
              ? "This buyer opted out. Outreach is blocked."
              : "No contact available for this company."}
        </p>
      ) : !revealed ? (
        <>
          <p>
            Find a sample decision-maker, check the pitch and simulate outreach.
          </p>
          <button className="primary" onClick={() => reveal(true)}>
            Find sample contact <ArrowRight />
          </button>
        </>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (reviewed) setLog((old) => simulate(old, c.id, copy));
          }}
        >
          <h3>{c.person}</h3>
          <p>
            {c.role}
            <br />
            {c.email}
            <br />
            Simulated lookup · {c.provider}
          </p>
          <label>
            Gift selection
            <select
              value={product}
              onChange={(e) => {
                setProduct(e.target.value);
                setCopy(draft(c, e.target.value));
                review(false);
              }}
            >
              {products
                .filter((p) => p.source)
                .map((p) => (
                  <option key={p.id}>{p.title}</option>
                ))}
            </select>
          </label>
          <label>
            Subject
            <input
              value={copy.subject}
              required
              onChange={(e) => {
                review(false);
                setCopy({ ...copy, subject: e.target.value });
              }}
            />
          </label>
          <label>
            Message
            <textarea
              value={copy.body}
              rows="8"
              required
              onChange={(e) => {
                review(false);
                setCopy({ ...copy, body: e.target.value });
              }}
            />
          </label>
          <label className="check">
            <input
              type="checkbox"
              checked={reviewed}
              onChange={(e) => review(e.target.checked)}
            />{" "}
            I’ve reviewed this sample draft
          </label>
          <button
            className="primary"
            disabled={!reviewed || !copy.subject.trim() || !copy.body.trim()}
          >
            <Send />
            Simulate send
          </button>
        </form>
      )}
    </aside>
  );
}
export default function Leads({ area, log, setLog }) {
  const [filter, setFilter] = useState("All tiers");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(area * 5);
  const matches = companies.filter((c) => c.area === area);
  const visible = matches.filter(
    (c) =>
      (filter === "All tiers" || c.tier === filter) &&
      (c.name + " " + c.industry)
        .toLowerCase()
        .includes(search.trim().toLowerCase()),
  );
  const active = visible.find((c) => c.id === selected) ?? visible[0];
  const events = log.filter((e) => companies[e.id].area === area);
  return (
    <>
      <div className="titlebar">
        <h1>Lead intelligence</h1>
        <p>
          Find a gifting prospect in Mumbai. All companies and contacts are
          fictional. No email is sent.
        </p>
      </div>
      <div className="controls toolbar">
        <label>
          <MapPin />
          Area
          <select
            value={area}
            onChange={(e) =>
              (location.hash = "leads/" + areas[Number(e.target.value)][0])
            }
          >
            {areas.map(([pin, name], i) => (
              <option value={i} key={pin}>
                {name} · {pin}
              </option>
            ))}
          </select>
        </label>
        <label>
          <Search />
          <input
            type="search"
            aria-label="Search company or sector"
            placeholder="Company or sector"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
        <select
          aria-label="Filter by tier"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option>All tiers</option>
          {["A", "B", "C"].map((t) => (
            <option key={t} value={t}>
              Tier {t}
            </option>
          ))}
        </select>
      </div>
      <div className="funnel">
        {[
          ["Companies", matches.length],
          ["With domain", matches.filter((c) => c.domain).length],
          [
            "Eligible now",
            matches.filter((c) => status(c, log) === "Eligible").length,
          ],
          ["Simulated sends", events.length],
        ].map(([title, value]) => (
          <div key={title}>
            <small>{title}</small>
            <strong>{value}</strong>
            <span className="meter" aria-hidden="true">
              <span style={{ width: (100 * value) / matches.length + "%" }} />
            </span>
          </div>
        ))}
      </div>
      <div className="split leads">
        <section className="panel list">
          <h2>Prospects</h2>
          <p>
            {visible.length} of {matches.length} in {areas[area][1]}
          </p>
          {visible.map((c) => (
            <button
              className="firm"
              key={c.id}
              aria-pressed={active === c}
              onClick={() => {
                setSelected(c.id);
                if (matchMedia("(max-width:820px)").matches)
                  requestAnimationFrame(() => {
                    const row = document.querySelector(".review");
                    row?.focus({ preventScroll: true });
                    row?.scrollIntoView();
                  });
              }}
            >
              <b className="initial">{c.name[0]}</b>
              <span>
                <strong>{c.name}</strong>
                <small>
                  {c.industry} · Tier {c.tier}
                </small>
              </span>
              <span
                className={
                  "status " + (status(c, log) === "Eligible" ? "yes" : "")
                }
              >
                {status(c, log)}
              </span>
              <ChevronRight />
            </button>
          ))}
          {!visible.length && (
            <button
              onClick={() => {
                setSearch("");
                setFilter("All tiers");
              }}
            >
              Clear search and filters
            </button>
          )}
        </section>
        {active ? (
          <Review key={active.id} company={active} log={log} setLog={setLog} />
        ) : (
          <aside className="panel">
            No results. Try another area or clear the filters.
          </aside>
        )}
      </div>
      <section className="panel">
        <h2>Session activity</h2>
        {log.length ? (
          log.map((e) => (
            <p key={e.time}>
              {companies[e.id].name} · {e.subject} · Simulated
            </p>
          ))
        ) : (
          <p>
            No simulated messages yet. Activity resets when you reload the page.
          </p>
        )}
      </section>
    </>
  );
}
