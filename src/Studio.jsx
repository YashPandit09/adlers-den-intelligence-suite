import React, { useState, useEffect } from "react";
import {
  History,
  ArrowRight,
  Upload,
  Trash2,
  Check,
  Package,
  Sparkles,
} from "lucide-react";
import {
  samples,
  concept,
  lookup,
  analyse,
} from "../services/product/intelligence";
import Products from "./Products";
import "./studio.css";

const key = "adlers.demo.reports.v1";
function recent() {
  try {
    const rows = JSON.parse(localStorage.getItem(key));
    return Array.isArray(rows)
      ? rows
          .filter(
            (x) =>
              typeof x?.title === "string" &&
              typeof x.hash === "string" &&
              x.hash.startsWith("#product/"),
          )
          .slice(0, 20)
      : [];
  } catch {
    return [];
  }
}
function store(rows) {
  try {
    localStorage.setItem(key, JSON.stringify(rows));
    return true;
  } catch {
    return false;
  }
}
function report(slug, query) {
  const args = new URLSearchParams(query);
  const input = slug === "custom" ? JSON.parse(args.get("input")) : null;
  const p =
    slug === "custom" ? concept(input) : samples.find((x) => x.id === slug);
  if (!p) throw Error("This saved product is unavailable.");
  const value = Number(args.get("price"));
  const price =
    (p.price || p.id === "custom") &&
    Number.isInteger(value) &&
    value >= 1 &&
    value <= 99999
      ? value
      : p.price;
  return { p, price, input };
}
export function reportLink(id, input, price) {
  const params = new URLSearchParams();
  if (price) params.set("price", price);
  if (id === "custom") params.set("input", JSON.stringify(input));
  return "#product/" + id + (params.size ? "?" + params : "");
}
function Viewer({ data }) {
  const { p, price, input } = data;
  const [warning, set] = useState(false);
  useEffect(() => {
    const hash = reportLink(p.id, input, price === p.price ? null : price);
    const row = { hash, title: p.title, price, time: Date.now() };
    set(!store([row, ...recent().filter((x) => x.hash !== hash)].slice(0, 20)));
  }, []);
  return (
    <>
      {warning && (
        <p role="alert">
          Storage unavailable. Export JSON to keep this report.
        </p>
      )}
      <Products
        p={p}
        price={price}
        input={input}
        link={(v) => reportLink(p.id, input, v)}
      />
    </>
  );
}
function Desk({ initial }) {
  const mode = initial;
  const [free, toggle] = useState(false);
  const [url, setURL] = useState(samples[0].source);
  const [rows, update] = useState(recent);
  const [error, fail] = useState("");
  const [run, start] = useState(null);
  const [step, advance] = useState(0);
  useEffect(() => {
    if (!run) return;
    const timer = setTimeout(() => {
      if (step === 3) location.hash = run.hash;
      else advance(step + 1);
    }, 340);
    return () => clearTimeout(timer);
  }, [run, step]);
  function submit(e) {
    e.preventDefault();
    try {
      const input =
        mode === "concept"
          ? Object.fromEntries(new FormData(e.currentTarget))
          : null;
      const p = input ? concept(input) : lookup(url);
      const result = analyse(p);
      start({
        hash: reportLink(p.id, input),
        steps: [
          input ? "Read concept brief" : "Read saved listing",
          "Extract composition · " + p.coverage.filled + " fields",
          "Match " + p.rows.length + " catalogue references",
          "Prepare report · " + result.benchmark.peers.length + " priced peers",
        ],
      });
    } catch (e) {
      fail(e.message);
    }
  }
  async function upload(e) {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    try {
      if (file.size > 1000000) throw Error();
      const d = JSON.parse(await file.text());
      if (
        d.schema !== "adlers-suite/1" ||
        !d.analysis?.summary ||
        !d.product?.id
      )
        throw Error();
      const id = d.product.id;
      if (id !== "custom" && !samples.some((p) => p.id === id)) throw Error();
      if (id === "custom") {
        if (JSON.stringify(d.input).length > 6000) throw Error();
        concept(d.input);
      }
      location.hash = reportLink(id, d.input, Number(d.price));
    } catch {
      fail("Choose a JSON report exported by this demo, under 1 MB.");
    }
  }
  function remove(next) {
    if (store(next)) update(next);
    else fail("Browser storage is unavailable.");
  }
  if (run)
    return (
      <section className="panel progress" role="status">
        <div className="kicker">Local analysis</div>
        <h1>Preparing your report</h1>
        {run.steps.map((s, i) => (
          <p key={s} className={i <= step ? "active" : ""}>
            {i < step ? <Check /> : i + 1} {s}
          </p>
        ))}
      </section>
    );
  return (
    <div className="studio">
      <div className="titlebar between">
        <h1>Product intelligence</h1>
        <button onClick={() => document.getElementById("restore").click()}>
          <Upload /> Import JSON
        </button>
        <input
          id="restore"
          type="file"
          hidden
          accept=".json"
          onChange={upload}
        />
      </div>
      <div className="stageNav">
        {[
          ["new", "Existing product", Package],
          ["concept", "Plan a concept", Sparkles],
          ["history", "History", History],
        ].map(([k, label, Icon]) => (
          <button
            key={k}
            aria-current={mode === k ? "page" : undefined}
            onClick={() => {
              fail("");
              location.hash = "product/" + k;
            }}
          >
            <Icon />
            {label}
          </button>
        ))}
      </div>
      {error && <p role="alert">{error}</p>}
      {mode === "history" ? (
        <section className="panel">
          <div className="between">
            <h2>Recent analyses</h2>
            <button
              disabled={!rows.length}
              onClick={() => {
                if (confirm("Clear all saved product reports on this browser?"))
                  remove([]);
              }}
            >
              Clear history
            </button>
          </div>
          <p>
            The last 20 reports stay in this browser. Export JSON to reopen one
            elsewhere.
          </p>
          {!rows.length && (
            <button
              onClick={() => {
                location.hash = "product/new";
              }}
            >
              Start an analysis
            </button>
          )}
          {rows.map((r) => (
            <div className="between past" key={r.hash}>
              <a href={r.hash}>
                {r.title}
                <small>
                  {new Date(r.time).toLocaleString("en-IN")}{" "}
                  {r.price ? " · ₹" + r.price : ""}
                </small>
              </a>
              <button
                aria-label={"Delete " + r.title}
                onClick={() => remove(rows.filter((x) => x !== r))}
              >
                <Trash2 />
              </button>
            </div>
          ))}
        </section>
      ) : (
        <div className="workbench">
          <form key={mode} className="panel" onSubmit={submit}>
            {mode === "new" ? (
              <>
                <div className="kicker">
                  <i /> Catalogue research
                </div>
                <h2>Analyse a product</h2>
                <p>
                  Choose a saved listing or paste its Adler’s Den URL. The demo
                  searches archived products locally.
                </p>
                <label>
                  Product URL
                  <input
                    required
                    type="url"
                    value={url}
                    onChange={(e) => {
                      setURL(e.target.value);
                      fail("");
                    }}
                  />
                </label>
                <div className="listing">
                  {samples
                    .filter((s) => s.source)
                    .map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        aria-pressed={url === s.source}
                        onClick={() => {
                          setURL(s.source);
                          fail("");
                        }}
                      >
                        {s.title}
                      </button>
                    ))}
                </div>
              </>
            ) : (
              <>
                <h2>Plan a concept</h2>
                <p>
                  Explore a launch idea using saved competitor listings. Inputs
                  stay in this browser’s history and appear in shared links. Use
                  sample details.
                </p>
                <div className="seg">
                  {["Structured form", "Text brief"].map((s, i) => (
                    <button
                      type="button"
                      key={s}
                      aria-pressed={free === !!i}
                      onClick={() => {
                        toggle(!!i);
                        fail("");
                      }}
                    >
                      {s}
                    </button>
                  ))}
                </div>
                {free ? (
                  <label>
                    Describe your concept
                    <textarea
                      name="brief"
                      rows="6"
                      maxLength="500"
                      required
                      placeholder="Christmas hamper with 12 items, almonds and coffee at ₹3,500"
                    />
                  </label>
                ) : (
                  <div className="spec">
                    {Object.entries({
                      name: "Concept name",
                      price: "Target price (₹)",
                      format: "Format",
                      chocolate: "Chocolate type",
                      cocoa: "Cocoa %",
                      weight: "Weight (g)",
                      ingredients: "Key ingredients",
                      dietary: "Dietary attributes",
                      certifications: "Certifications",
                      occasion: "Occasion",
                      positioning: "Positioning notes",
                    }).map(([k, v]) => {
                      const options = {
                        format: [
                          "Bar",
                          "Rocher",
                          "Bark",
                          "Truffle",
                          "Cluster",
                          "Bonbon",
                          "Snack",
                          "Other",
                        ],
                        chocolate: [
                          "",
                          "Dark",
                          "Milk",
                          "White",
                          "Ruby",
                          "Mixed",
                        ],
                      }[k];
                      const numeric = ["weight", "cocoa", "price"].includes(k);
                      return (
                        <label key={k}>
                          {v}
                          {options ? (
                            <select name={k}>
                              {options.map((s) => (
                                <option key={s}>{s}</option>
                              ))}
                            </select>
                          ) : (
                            <input
                              name={k}
                              type={numeric ? "number" : "text"}
                              min="1"
                              max={
                                k === "cocoa"
                                  ? 100
                                  : k === "weight"
                                    ? 10000
                                    : 99999
                              }
                              maxLength={k === "name" ? 85 : 160}
                              required={k === "name" || k === "price"}
                            />
                          )}
                        </label>
                      );
                    })}
                  </div>
                )}
                <small>
                  Use the text brief for hampers. Local rules recognise common
                  ingredients, whole grams, edible item counts and ₹ prices.
                </small>
              </>
            )}
            <button className="primary">
              Run analysis <ArrowRight />
            </button>
          </form>
          <aside className="panel">
            <div className="kicker">Report library</div>
            <h2>Explore examples</h2>
            {samples.map((s) => (
              <a key={s.id} href={reportLink(s.id)}>
                <span>
                  {s.title}
                  <small>{s.type}</small>
                </span>
                <ArrowRight />
              </a>
            ))}
          </aside>
        </div>
      )}
    </div>
  );
}
export default function Studio({ slug, query }) {
  if (["new", "concept", "history"].includes(slug))
    return <Desk initial={slug} />;
  let data;
  try {
    data = report(slug || "diwali", query);
  } catch {
    return (
      <section className="panel">
        <h1>Report unavailable</h1>
        <a href="#product/new">Start a new analysis</a>
      </section>
    );
  }
  return <Viewer data={data} />;
}
