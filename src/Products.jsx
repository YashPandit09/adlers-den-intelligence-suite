import React, { useState } from "react";
import {
  ArrowRight,
  Check,
  ChevronDown,
  Download,
  ExternalLink,
  Gift,
  Link2,
  Package,
  Printer,
  Sprout,
  SlidersHorizontal,
  Info,
} from "lucide-react";
import { samples } from "../services/product/intelligence";
import { analyse } from "../services/product/intelligence";
import { Overview, Profile, Downloads } from "./Insights";
import Artwork from "./Artwork";

const money = (n, d = 0) =>
  n == null
    ? "—"
    : "₹" +
      n.toLocaleString("en-IN", {
        minimumFractionDigits: d,
        maximumFractionDigits: d,
      });
const reason = (r) =>
  r.exclude ||
  (r.context ? "Format differs" : r.estimate ? "Estimated count" : "Included");
const Link = ({ url, children }) =>
  url ? (
    <a className="inline" href={url} target="_blank" rel="noreferrer">
      {children} <ExternalLink size={14} />
    </a>
  ) : (
    children
  );
function exportReport(p, price, b) {
  const data = [
    [
      "Company",
      "Product",
      "Price INR",
      "Size (" + p.unit + ")",
      "INR per " + p.unit,
      "Decision",
      "Basis",
      "Source",
    ],
    [
      "Adler’s Den",
      p.title,
      price ?? p.listing,
      p.size,
      b.own?.toFixed(2),
      price === p.price ? "Saved sample" : "Scenario",
      p.basis,
      p.source,
    ],
    ...b.rows.map((r) => [
      r.brand,
      r.name,
      r.price,
      r.size,
      r.rate?.toFixed(2),
      reason(r),
      r.basis,
      r.url,
    ]),
  ];
  const csv = data
    .map((line) =>
      line
        .map(
          (v) =>
            '"' +
            String(v ?? "")
              .replace(/^([=+@-])/, "'$1")
              .replaceAll('"', '""') +
            '"',
        )
        .join(","),
    )
    .join("\r\n");
  const el = document.createElement("a");
  el.href = URL.createObjectURL(
    new Blob(["\ufeff", csv], { type: "text/csv;charset=utf-8" }),
  );
  el.download = p.id + "-benchmark.csv";
  el.click();
  setTimeout(() => URL.revokeObjectURL(el.href), 3000);
}

function Evidence({ b, p }) {
  const [sort, setSort] = useState("rate");
  const [included, setIncluded] = useState(false);
  const rows = [...(included ? b.peers : b.rows)].sort((a, b) =>
    sort === "brand"
      ? a.brand.localeCompare(b.brand)
      : (a[sort] ?? Infinity) - (b[sort] ?? Infinity),
  );
  return (
    <section className="panel evidence" id="evidence" tabIndex={-1}>
      <div className="between">
        <h2>Competitor evidence</h2>
        <div className="controls">
          {!!b.peers.length && (
            <label>
              <input
                type="checkbox"
                checked={included}
                onChange={(e) => setIncluded(e.target.checked)}
              />{" "}
              Included only
            </label>
          )}
          <select
            aria-label="Sort competitors"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="rate">Unit price ↑</option>
            <option value="price">Pack price ↑</option>
            <option value="brand">Brand A–Z</option>
          </select>
        </div>
      </div>
      <p>
        Saved listings · Capture date unavailable · Open a row to inspect its
        calculation.
      </p>
      <div className="gridrow label">
        <span>Brand and product</span>
        <span>Pack price</span>
        <span>Per {p.unit}</span>
        <span>Benchmark</span>
      </div>
      {!rows.length && (
        <p>No comparable saved listings. Try another format or ingredient.</p>
      )}
      {rows.map((r) => (
        <details key={r.id}>
          <summary className="gridrow">
            <span>
              <strong>{r.brand}</strong>
              <small>{r.name}</small>
            </span>
            <span>{money(r.price)}</span>
            <b>{money(r.rate, 2)}</b>
            <span className="between">
              {reason(r)} <ChevronDown size={15} />
            </span>
          </summary>
          <div className="detail">
            {r.rate && (
              <strong>
                {money(r.price)} ÷ {r.size} {p.unit}
                {p.unit === "item" ? "s" : ""} = {money(r.rate, 2)}/{p.unit}
                .{" "}
              </strong>
            )}
            {r.basis || r.exclude + "."}{" "}
            <Link url={r.url}>
              {r.url ? "Source listing" : "No direct listing"}
            </Link>
          </div>
        </details>
      ))}
    </section>
  );
}
function Chart({ b, p }) {
  const [mode, setMode] = useState(
    b.rows.some((r) => r.rate) ? "rate" : "price",
  );
  const isRate = mode === "rate";
  const rows = [
    {
      id: "self",
      brand: "Adler’s Den",
      name: p.title,
      rate: b.own,
      price: b.price,
    },
    ...b.rows.filter(
      (r) =>
        !r.exclude ||
        (!isRate && ["Reference only", "Wider market"].includes(r.exclude)),
    ),
  ]
    .filter((r) => r[mode])
    .sort((a, b) => a[mode] - b[mode]);
  const max = Math.max(...rows.map((x) => x[mode]));
  return (
    <section className="panel chart">
      <div className="between">
        <h2>Price comparison</h2>
        <div className="seg">
          {[
            ["rate", "Per " + p.unit],
            ["price", "Per pack"],
          ].map(([v, title]) => (
            <button
              key={v}
              aria-pressed={mode === v}
              onClick={() => setMode(v)}
            >
              {title}
            </button>
          ))}
        </div>
      </div>
      <p>
        {isRate
          ? "Normalized by " +
            (p.unit === "g" ? "total weight" : "edible retail packs") +
            "."
          : "Pack totals reflect different sizes."}{" "}
        {b.rows.some((r) => r.context || r.exclude)
          ? "Other formats are context only."
          : "Estimates stay outside the median."}
      </p>
      {!rows.length && (
        <p>
          Switch to pack prices for context. No verified unit prices are
          available.
        </p>
      )}
      <div className="bars">
        {rows.map((r) => (
          <div
            className={"barrow " + (r.id === "self" ? "self" : "")}
            key={r.id}
          >
            <span>
              {r.brand}
              <small>
                {r.id === "self"
                  ? "Your selection"
                  : (r.estimate
                      ? "Estimate · "
                      : r.context || r.exclude
                        ? "Context · "
                        : "") + r.name.split(" | ")[0]}
              </small>
            </span>
            <div className="track">
              <div style={{ width: (100 * r[mode]) / max + "%" }} />
            </div>
            <strong>
              {r.estimate && isRate ? "≈ " : ""}
              {money(r[mode], isRate ? 2 : 0)}
            </strong>
          </div>
        ))}
      </div>
    </section>
  );
}

export default function Products({ p, price, input, link }) {
  const [edit, setEdit] = useState(false);
  const [share, setShare] = useState("");
  const a = analyse(p, price);
  const b = { ...a.benchmark, price };
  const direction =
    b.delta == null
      ? "Insufficient data"
      : Math.abs(b.delta) < 0.05
        ? "At median"
        : Math.abs(b.delta).toFixed(1) +
          "% " +
          (b.delta < 0 ? "below" : "above") +
          " median";
  const changed = price !== p.price;
  const shareLink = async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      setShare("Copied");
    } catch {
      setShare("Select the address in your browser to copy this report.");
    }
    setTimeout(() => setShare(""), 3200);
  };
  return (
    <>
      <div className="between titlebar">
        <h1>Product intelligence</h1>
        <div className="controls noPrint">
          <Downloads p={p} input={input} price={price} a={a} />
          <button onClick={shareLink}>
            {share === "Copied" ? <Check /> : <Link2 />}
            {share === "Copied" ? "Copied" : "Share"}
          </button>
          <button
            onClick={() => window.print()}
            aria-label="Print or save as PDF"
          >
            <Printer />
          </button>
          <button className="primary" onClick={() => exportReport(p, price, b)}>
            <Download />
            Export CSV
          </button>
        </div>
      </div>
      {share.length > 8 && <p role="status">{share}</p>}
      <div className="toolsRow noPrint">
        <a href="#product/new">
          <Package />
          New analysis
        </a>
        <a href="#product/concept">
          <Sprout />
          Plan a concept
        </a>
        <a href="#product/history">History</a>
      </div>
      <div className="tabs noPrint" aria-label="Sample products">
        {samples.slice(0, 3).map((item, i) => {
          const Icon = [Gift, Package, Sprout][i];
          return (
            <a
              key={item.id}
              href={"#product/" + item.id}
              aria-current={p === item ? "page" : undefined}
            >
              <Icon />
              {["Diwali hamper", "Almond rochers", "Cardamom bar"][i]}
            </a>
          );
        })}
      </div>
      <section className="hero">
        <div className="heroCopy">
          <div className="kicker">
            <i />
            {p.type} ·{" "}
            {changed
              ? "Price scenario"
              : p.id === "custom"
                ? "Your brief"
                : "Saved sample"}
          </div>
          <h2>{p.title}</h2>
          <div className="figures">
            <div>
              <small>Pack price</small>
              <strong>{price ? money(price) : p.listing}</strong>
            </div>
            <div>
              <small>
                {p.size
                  ? p.unit === "g"
                    ? "Weight"
                    : "Edible packs"
                  : p.id === "rochers"
                    ? "Pack options"
                    : p.unit === "item"
                      ? "Edible packs"
                      : "Weight"}
              </small>
              <strong>
                {p.size
                  ? p.size + (p.unit === "g" ? " g" : "")
                  : p.id === "rochers"
                    ? "65 / 100 g"
                    : "Unknown"}
              </strong>
            </div>
            <div>
              <small>Price per {p.unit}</small>
              <strong>{money(b.own, 2)}</strong>
            </div>
          </div>
          <div className="heroActions">
            {(p.price || p.id === "custom") && (
              <button
                className="primary"
                onClick={() => setEdit(!edit)}
                aria-expanded={edit}
              >
                <SlidersHorizontal />
                Test a price
              </button>
            )}
            <button
              className="plain"
              onClick={() => {
                const section = document.getElementById("evidence");
                section.focus({ preventScroll: true });
                section.scrollIntoView();
              }}
            >
              View evidence <ArrowRight />
            </button>
          </div>
          {edit && (
            <form
              className="controls pricing"
              onSubmit={(e) => {
                e.preventDefault();
                location.hash = link(Number(e.target.price.value));
                setEdit(false);
              }}
            >
              <label>
                Price (₹){" "}
                <input
                  autoFocus
                  name="price"
                  type="number"
                  defaultValue={price ?? ""}
                  min="1"
                  max="99999"
                  step="1"
                  required
                />
              </label>
              <button>Apply</button>
            </form>
          )}
          {changed && (
            <a className="inline" href={link()}>
              Restore saved price
            </a>
          )}
        </div>
        <div className="art">
          <Artwork
            id={
              p.unit === "item"
                ? "diwali"
                : ["guava", "rochers", "kunafa"].includes(p.id)
                  ? "rochers"
                  : "cardamom"
            }
          />
        </div>
      </section>
      <Overview p={p} a={a} />
      <div className="split">
        <Chart p={p} b={b} />
        <aside className="panel reading">
          <div className="kicker">
            <i />
            Pricing insight
          </div>
          <h2>{direction}</h2>
          {b.delta != null && (
            <div className="proof">
              <details>
                <summary>
                  Check the math <ChevronDown />
                </summary>
                <p>
                  {money(price)} ÷ {p.size} = {money(b.own, 2)} per {p.unit}.
                </p>
                <p>
                  Sorted peer prices per {p.unit}:{" "}
                  {[...b.peers]
                    .sort((x, y) => x.rate - y.rate)
                    .map((x) => money(x.rate, 2))
                    .join(", ")}
                  . The median is {money(b.center, 2)}.
                </p>
                <p>
                  Percentage change = (your unit price ÷ peer median − 1) × 100.
                  Rounding happens after comparison.
                </p>
              </details>
            </div>
          )}
          <p>
            {b.center
              ? "The median of " +
                b.peers.length +
                " comparable listings is " +
                money(b.center, 2) +
                " per " +
                p.unit +
                ". "
              : ""}
            {p.basis}
          </p>
          <hr />
          <h3>What to do next</h3>
          <p>{a.next}</p>
          {a.range && (
            <p>
              <strong>Peer price range at this size</strong>
              <br />
              {money(a.range[0])} – {money(a.range[1])}. Use as a test range
              pending cost review.
            </p>
          )}
          <small>Pricing confidence · {a.score}</small>
          <details>
            <summary>
              <Info /> Sources and limitations <ChevronDown />
            </summary>
            <p>{p.limit}</p>
            <p>
              Profile covers {p.coverage.filled} of {p.coverage.total} tracked
              fields.
            </p>
            {p.contents && (
              <ul>
                {p.contents.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            )}
            <Link url={p.source}>
              {p.source ? "Original product" : "Source: sample concept brief"}
            </Link>
          </details>
        </aside>
      </div>
      <Profile p={p} a={a} />
      <Evidence b={b} p={p} />
      <a className="next" href="#leads/400051">
        Explore corporate gifting leads <ArrowRight />
      </a>
    </>
  );
}
