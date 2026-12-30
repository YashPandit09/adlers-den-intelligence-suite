import React, { useState } from "react";
import { Copy, FileDown } from "lucide-react";

function Score({ label, value }) {
  return (
    <span className={"score " + (value === "Low" ? "low" : "")}>
      {label} · {value}
    </span>
  );
}
export function Overview({ p, a }) {
  const [copied, mark] = useState("");
  const { filled, total, missing } = p.coverage;
  const low = filled / total < 0.5 || p.rows.length < 2 || a.score === "Low";
  return (
    <section className="panel reportBlock">
      <div className="between">
        <h2>Executive summary</h2>
        <button
          className="noPrint"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(a.summary);
              mark("Copied");
            } catch {
              mark("Select summary to copy");
            }
          }}
        >
          <Copy />
          {copied || "Copy summary"}
        </button>
      </div>
      <p>{a.summary}</p>
      <div className="toolsRow">
        <Score label="Overall confidence" value={a.score} />
        <Score label="Search coverage" value={a.quality} />
        <small>
          {p.rows.length} listings · {a.benchmark.peers.length} pricing peers
        </small>
      </div>
      {low && (
        <p className="caveat">
          Directional findings.{" "}
          {a.benchmark.peers.length < 2
            ? "Fewer than two verified competitor unit prices qualify for comparison."
            : "The comparison is limited. Check the pack size, recipe and price before making a decision."}
        </p>
      )}
      {a.direct !== null && (
        <p className={a.direct < 2 ? "caveat" : ""}>
          {a.direct < 2 ? "Limited occasion matches. " : ""}
          {a.direct} of {p.rows.length} listing titles mention{" "}
          {p.profile.Occasion}. Check the occasion before treating broader gifts
          as direct alternatives.
        </p>
      )}
      <small>
        {p.id === "custom"
          ? "Local rules extracted this brief. Review the fields before using these suggestions."
          : p.id === "coffee" || p.id === "kunafa"
            ? "Illustrative launch brief. Weight and price are demo assumptions."
            : p.source
              ? "Archived product research. Prices may have changed."
              : "Saved concept brief for launch planning."}{" "}
        Confidence labels reflect available evidence. No live model runs.
      </small>
    </section>
  );
}
export function Profile({ p, a }) {
  const { filled, total, missing } = p.coverage;
  return (
    <>
      <section className="panel reportBlock">
        <div className="between">
          <h2>Composition profile</h2>
          <Score
            label={filled + " of " + total + " fields"}
            value={
              filled / total >= 0.8
                ? "High"
                : filled / total >= 0.5
                  ? "Medium"
                  : "Low"
            }
          />
        </div>
        {p.original && (
          <small>
            Original classification confidence ·{" "}
            {p.original.classificationConfidence}
          </small>
        )}
        {p.note && <p>{p.note}</p>}
        <dl className="attributes">
          {Object.entries(p.profile)
            .filter(([, v]) => v)
            .map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
        </dl>
        {p.contents && (
          <details>
            <summary>View all contents and packaging</summary>
            <ul>
              {p.contents.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </details>
        )}
        <details>
          <summary>Evidence and missing fields</summary>
          <p>
            {missing.length
              ? "Missing fields include " + missing.join(", ") + "."
              : "All tracked fields are available."}{" "}
            Unknown fields are excluded from the quality assessment.
            Certifications and dietary claims require independent confirmation.
          </p>
          <p>{p.limit}</p>
        </details>
      </section>
      <div className="insights">
        <section className="panel reportBlock">
          <div className="kicker">{a.assessment}</div>
          <h2>Composition quality</h2>
          {p.original ? (
            <>
              <p>
                Original model rating · <strong>{p.original.rating}</strong>
              </p>
              <Score
                label="Original confidence"
                value={p.original.qualityConfidence}
              />
            </>
          ) : (
            <Score
              label="Confidence"
              value={filled / total >= 0.5 ? "Medium" : "Low"}
            />
          )}
          <h3>{p.id === "custom" ? "Proposed composition" : "Strength"}</h3>
          <p>{a.strength}</p>
          <h3>What to check</h3>
          <p>{a.risk}</p>
        </section>
        <section className="panel reportBlock">
          <div className="kicker">First priority</div>
          <h2>Product improvement</h2>
          <Score label="Confidence" value={a.score} />
          <p>{a.action}</p>
          <h3>What to measure</h3>
          <p>{a.impact}</p>
        </section>
      </div>
      <section className="panel reportBlock">
        <div className="between">
          <h2>Market gaps & opportunities</h2>
          <Score label="Confidence" value="Low" />
        </div>
        <p>{a.gap}</p>
        <small>
          Launch hypothesis to validate with buyers. The catalogue does not
          establish market demand.
        </small>
      </section>
    </>
  );
}
export function Downloads({ p, price, input, a }) {
  const [message, set] = useState("");
  const report = {
    schema: "adlers-suite/1",
    product: p,
    input,
    price,
    analysis: a,
  };
  function json() {
    const el = document.createElement("a");
    el.href = URL.createObjectURL(
      new Blob([JSON.stringify(report, null, 2)], { type: "application/json" }),
    );
    el.download = p.id + "-analysis.json";
    el.click();
    setTimeout(() => URL.revokeObjectURL(el.href), 3000);
  }
  return (
    <>
      <button onClick={json}>Export JSON</button>
      <button
        disabled={message === "Preparing…"}
        onClick={async () => {
          set("Preparing…");
          try {
            await (await import("./reportPdf")).download(report);
            set("");
          } catch {
            set("Use Print to save as PDF.");
          }
        }}
      >
        <FileDown />
        Download PDF
      </button>
      {message && <small role="status">{message}</small>}
    </>
  );
}
