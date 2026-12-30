import React, { useState } from "react";
import {
  ArrowRight,
  MapPin,
  CheckCircle2,
  Send,
  Search,
  ExternalLink,
  Users,
  FileText,
  Sparkles,
} from "lucide-react";
import {
  areas,
  companies,
  contacts,
  status,
  draft,
  sendBatch,
} from "../services/leads/pipeline";

const toggle = (ids, id) =>
  ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
const fresh = (c) => ({
  kind: "template",
  template: draft(c),
  ai: draft(c, "ai"),
  reviewed: false,
});
function Discovery({ area, chosen, choose, next, complex }) {
  const [mode, modeSet] = useState(complex ? "complex" : "pin");
  const [query, setQuery] = useState(areas[area][complex ? 1 : 0]);
  const route = (pin) =>
    "#leads/" + pin + (mode === "complex" ? "?by=complex" : "");
  const [error, fail] = useState("");
  const [term, search] = useState("");
  const [industry, sector] = useState("");
  const [filter, tier] = useState("");
  const group = companies.filter((c) => c.area === area);
  const visible = group.filter(
    (c) =>
      (!filter || c.tier === filter) &&
      (!industry || industry === c.industry) &&
      (c.name + " " + c.industry)
        .toLowerCase()
        .includes(term.trim().toLowerCase()),
  );
  function discover(e) {
    e.preventDefault();
    const key = query.toLowerCase().trim().replace(/[\s-]/g, "");
    const index = areas.findIndex(([pin, name, alias]) =>
      mode === "pin"
        ? pin === key
        : key.length >= 3 &&
          [name, alias].some((s) =>
            s.toLowerCase().replaceAll(" ", "").includes(key),
          ),
    );
    if (index < 0) {
      fail("No saved example for this search. Choose a Mumbai location below.");
      return;
    }
    location.hash = route(areas[index][0]);
    fail("");
    search("");
    sector("");
    tier("");
  }
  const all = visible.length > 0 && visible.every((c) => chosen.includes(c.id));
  return (
    <>
      <section className="panel finder">
        <form onSubmit={discover} className="controls">
          <div className="seg">
            {[
              ["pin", "PIN code"],
              ["complex", "Business complex / area"],
            ].map(([k, v]) => (
              <button
                type="button"
                key={k}
                aria-pressed={mode === k}
                onClick={() => {
                  modeSet(k);
                  setQuery(areas[area][k === "pin" ? 0 : 1]);
                  fail("");
                }}
              >
                {v}
              </button>
            ))}
          </div>
          <input
            aria-label="Search location"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              mode === "pin" ? "Six-digit PIN" : "Try BKC or Godrej One"
            }
          />
          <button className="primary">
            <Search />
            Discover companies
          </button>
        </form>
        {error && <p role="alert">{error}</p>}
        <div className="locations">
          <MapPin />
          {areas.map(([pin, name], idx) => (
            <a
              key={pin}
              aria-current={idx === area ? "page" : undefined}
              href={route(pin)}
              onClick={() => {
                setQuery(mode === "pin" ? pin : name);
                fail("");
              }}
            >
              {name} · {pin}
            </a>
          ))}
        </div>
      </section>
      {!error && (
        <section className="panel">
          <div className="between">
            <h2>{areas[area][1]}</h2>
            <div className="controls">
              <input
                aria-label="Search company or sector"
                type="search"
                placeholder="Company or sector"
                value={term}
                onChange={(e) => search(e.target.value)}
              />
              <select
                aria-label="Industry"
                value={industry}
                onChange={(e) => sector(e.target.value)}
              >
                <option value="">All industries</option>
                {[...new Set(group.map((c) => c.industry))].map((i) => (
                  <option key={i}>{i}</option>
                ))}
              </select>
              <select
                aria-label="Lead tier"
                value={filter}
                onChange={(e) => tier(e.target.value)}
              >
                <option value="">All tiers</option>
                <option value="A">Tier A</option>
                <option value="B">Tier B</option>
              </select>
            </div>
          </div>
          <div className="between batch">
            <label>
              <input
                type="checkbox"
                checked={all}
                disabled={!visible.length}
                onChange={() =>
                  choose(
                    all
                      ? chosen.filter((id) => !visible.some((c) => c.id === id))
                      : [...new Set([...chosen, ...visible.map((c) => c.id)])],
                  )
                }
              />{" "}
              Select all {visible.length}
            </label>
            <button
              className="primary"
              disabled={!chosen.length}
              onClick={next}
            >
              <Users />
              Find contacts ({chosen.length}) <ArrowRight />
            </button>
          </div>
          {visible.map((c) => (
            <div
              key={c.id}
              className={
                "companyRow " + (chosen.includes(c.id) ? "picked" : "")
              }
            >
              <label>
                <input
                  type="checkbox"
                  checked={chosen.includes(c.id)}
                  onChange={() => choose(toggle(chosen, c.id))}
                />
                <strong>{c.name}</strong>
              </label>
              <span>{c.industry}</span>
              <span>Tier {c.tier}</span>
              <a
                className="inline"
                target="_blank"
                rel="noreferrer"
                href={c.source}
                aria-label={"Location source for " + c.name}
              >
                Source <ExternalLink />
              </a>
              <button
                onClick={() => {
                  choose([c.id]);
                  next();
                }}
              >
                View contacts <ArrowRight />
              </button>
            </div>
          ))}
          {!visible.length && (
            <button
              onClick={() => {
                search("");
                sector("");
                tier("");
              }}
            >
              Clear search and filters
            </button>
          )}
          <small>
            Tiers are simulated. Sources document a local presence only.
          </small>
        </section>
      )}
    </>
  );
}
function Confidence({ contact }) {
  const check = contact.confidence < 70;
  return (
    <span className={"confidence" + (check ? " caution" : "")}>
      <strong>{contact.confidence}%</strong> confidence
      {check && <small>Verify current role</small>}
    </span>
  );
}
function People({ group, ids, select, log, next }) {
  const [query, search] = useState("");
  const available = group
    .flatMap((c) => c.contacts)
    .filter((c) => status(c, log) === "Eligible");
  const visible = (c) =>
    (c.company + " " + c.role)
      .toLowerCase()
      .includes(query.toLowerCase().trim());
  const shown = available.filter(visible);
  const all = shown.length > 0 && shown.every((c) => ids.includes(c.id));
  return (
    <>
      <section className="panel">
        <div className="between">
          <h2>Decision-makers</h2>
          <input
            aria-label="Filter roles"
            placeholder="Company or role"
            type="search"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
        </div>
        <p>
          Scores reflect confidence in a contact match. Verify the current role
          before outreach, especially below 70%.
        </p>
        <details className="scoreGuide">
          <summary>How to read the scores</summary>
          <p>
            In the original tool, Apollo matches received 85%. Hunter supplied
            its own scores, and the tool kept results at 50% or above. Even a
            high score can belong to someone who has changed jobs.
          </p>
          <p>
            These sample roles, inboxes and scores are simulated. The original
            lookup returned up to three contacts at a time. This demo shows up
            to five per company.
          </p>
        </details>
        <div className="between batch">
          <label>
            <input
              type="checkbox"
              disabled={!shown.length}
              checked={all}
              onChange={() =>
                select(
                  all
                    ? ids.filter((id) => !shown.some((c) => c.id === id))
                    : [...new Set([...ids, ...shown.map((c) => c.id)])],
                )
              }
            />{" "}
            Select all eligible ({shown.length})
          </label>
          <button className="primary" disabled={!ids.length} onClick={next}>
            Review drafts ({ids.length}) <ArrowRight />
          </button>
        </div>
        {group.map((c) => {
          const people = c.contacts.filter(visible);
          if (!people.length) return null;
          return (
            <div className="people" key={c.id}>
              <h3>
                {c.name}{" "}
                <span>
                  {people.length} {people.length === 1 ? "contact" : "contacts"}
                </span>
              </h3>
              {people.map((person) => {
                const state = status(person, log);
                const ok = state === "Eligible";
                return (
                  <label
                    className={
                      "person " + (ids.includes(person.id) ? "picked" : "")
                    }
                    key={person.id}
                  >
                    <input
                      type="checkbox"
                      aria-label={person.role + " at " + c.name}
                      checked={ids.includes(person.id)}
                      disabled={!ok}
                      onChange={() => select(toggle(ids, person.id))}
                    />
                    <span>
                      <strong>{person.role}</strong>
                      <small>{person.email}</small>
                    </span>
                    <span className="provider">{person.provider}</span>
                    <Confidence contact={person} />
                    <span className={"status " + (ok ? "yes" : "")}>
                      {state}
                    </span>
                  </label>
                );
              })}
            </div>
          );
        })}
        {!group.some((c) => c.contacts.some(visible)) && (
          <p>
            No matching roles.{" "}
            <button onClick={() => search("")}>Clear filter</button>
          </p>
        )}
      </section>
    </>
  );
}
function Composer({ people, copies, save, send }) {
  const [index, setIndex] = useState(0);
  const c = people[index];
  const entry = copies[c.id] ?? fresh(c);
  const { kind, reviewed } = entry;
  const copy = entry[kind];
  const edit = (updates) =>
    save({ ...copies, [c.id]: { ...entry, reviewed: false, ...updates } });
  const queue = people.map((p) => {
    const record = copies[p.id] ?? fresh(p);
    return {
      ...record[record.kind],
      id: p.id,
      kind: record.kind,
      reviewed: record.reviewed,
    };
  });
  const done = queue.filter((q) => q.reviewed).length;
  return (
    <div className="compose">
      <aside className="panel">
        <h2>Recipients</h2>
        <p>
          {done} of {queue.length} reviewed
        </p>
        {people.map((p, i) => (
          <button
            key={p.id}
            aria-pressed={i === index}
            onClick={() => setIndex(i)}
          >
            <span>
              {p.role}
              <small>{p.company}</small>
            </span>
            {queue[i].reviewed && <CheckCircle2 aria-label="Reviewed" />}
          </button>
        ))}
      </aside>
      <section className="panel editor" key={c.id}>
        <h2>{c.company}</h2>
        <p>
          {c.role} · {c.email}
        </p>
        <Confidence contact={c} />
        <div className="choices">
          {[
            ["template", "Predefined template", FileText],
            ["ai", "AI-generated draft", Sparkles],
          ].map(([key, title, Icon]) => (
            <button
              key={key}
              aria-pressed={kind === key}
              onClick={() => {
                if (key !== kind) edit({ kind: key });
              }}
            >
              <b>
                <Icon />
                {title}
              </b>
              <span>{entry[key].subject}</span>
            </button>
          ))}
        </div>
        <small>
          Role-based sample template and prewritten AI example. Each version
          keeps its edits. No live model runs.
        </small>
        <label>
          Subject
          <input
            value={copy.subject}
            onChange={(e) =>
              edit({ [kind]: { ...copy, subject: e.target.value } })
            }
          />
        </label>
        <label>
          Message
          <textarea
            rows={13}
            value={copy.body}
            onChange={(e) =>
              edit({ [kind]: { ...copy, body: e.target.value } })
            }
          />
        </label>
        <div className="between">
          <label>
            <input
              type="checkbox"
              disabled={!copy.body.trim() || !copy.subject.trim()}
              checked={reviewed}
              onChange={() => edit({ reviewed: !reviewed })}
            />{" "}
            I’ve reviewed this draft
          </label>
          <button onClick={() => edit({ [kind]: draft(c, kind) })}>
            Restore original
          </button>
        </div>
        <div className="between batch">
          <small>Simulation only. No email will be sent.</small>
          {done < queue.length && queue.length > 1 ? (
            <button
              className="primary"
              disabled={!reviewed}
              onClick={() => setIndex(queue.findIndex((q) => !q.reviewed))}
            >
              Next unreviewed <ArrowRight />
            </button>
          ) : (
            <button
              className="primary"
              disabled={done !== queue.length}
              onClick={() => send(queue)}
            >
              <Send />
              Simulate send ({done})
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
export default function Leads({ area, log, setLog, complex }) {
  const [step, go] = useState(0);
  const [chosen, setChosen] = useState([]);
  const [ids, select] = useState([]);
  const [copies, save] = useState({});
  const [notice, notify] = useState("");
  const group = companies.filter((c) => chosen.includes(c.id));
  const people = contacts.filter((c) => ids.includes(c.id));
  function move(n) {
    go(n);
    notify("");
    window.scrollTo(0, 0);
  }
  function choose(list) {
    setChosen(list);
    select(
      ids.filter((id) =>
        list.some((i) => companies[i].contacts.some((c) => c.id === id)),
      ),
    );
  }
  function send(queue) {
    const result = sendBatch(log, queue);
    if (result === log) {
      notify("Check eligibility and review each draft.");
      return;
    }
    setLog(result);
    select([]);
    save({});
    move(3);
    notify(
      "Simulation recorded for " +
        queue.length +
        " recipient" +
        (queue.length === 1 ? "" : "s") +
        ". No email was sent. Each recipient now has a 90-day cooldown.",
    );
  }
  return (
    <div className="leadFlow">
      <div className="titlebar">
        <h1>Lead intelligence</h1>
        <p>
          The original tool searched across India. Try five saved Mumbai
          searches with real companies and simulated contacts. No customer
          relationship is implied and no email is sent.
        </p>
      </div>
      <div className="stageNav">
        {["Companies", "Contacts", "Outreach", "Activity"].map((title, i) => (
          <button
            key={title}
            aria-current={step === i ? "step" : undefined}
            disabled={(i === 1 && !chosen.length) || (i === 2 && !ids.length)}
            onClick={() => move(i)}
          >
            {title}{" "}
            {i === 1
              ? group.reduce((sum, company) => sum + company.contacts.length, 0)
              : i === 2
                ? ids.length
                : i === 3
                  ? log.length
                  : null}
          </button>
        ))}
      </div>
      {notice && (
        <p role="status" className="note">
          {notice}
        </p>
      )}
      {step === 0 && (
        <Discovery
          area={area}
          complex={complex}
          chosen={chosen}
          choose={choose}
          next={() => move(1)}
        />
      )}
      {step === 1 && (
        <People
          group={group}
          ids={ids}
          select={select}
          log={log}
          next={() => move(2)}
        />
      )}
      {step === 2 && (
        <Composer people={people} copies={copies} save={save} send={send} />
      )}
      {step === 3 && (
        <section className="panel">
          <h2>Session activity</h2>
          <p>
            {log.length
              ? "Open a simulated message to see the version reviewed."
              : "No simulations yet."}{" "}
            Refresh or reset to clear this session.
          </p>
          {log.map((e) => (
            <details key={e.id}>
              <summary>
                {e.company} · {e.role} ·{" "}
                {e.kind === "ai" ? "AI draft" : "Predefined template"}
              </summary>
              <strong>{e.subject}</strong>
              <p style={{ whiteSpace: "pre-line" }}>{e.body}</p>
            </details>
          ))}
          <button onClick={() => move(chosen.length ? 1 : 0)}>
            Back to {chosen.length ? "contacts" : "companies"}
          </button>
        </section>
      )}
    </div>
  );
}
