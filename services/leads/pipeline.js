import { areas, directory } from "./directory.js";
export { areas };
export const cooldown = 90 * 86400000;
export function tier(domain, rating) {
  if (!domain?.trim() || /\b(wixsite|blogspot|business\.site)\b/i.test(domain))
    return "C";
  return rating >= 4 ? "A" : "B";
}
// Only names, industries and location references describe real organizations.
// The lead tiers, inboxes, history and job titles are synthetic examples.
const roles = [
  [
    "Head of HR",
    "hr",
    "employee recognition",
    "welcoming new hires and celebrating work anniversaries",
    "Would a short conversation about recognizing employee milestones be useful?",
  ],
  [
    "Head of Operations",
    "operations",
    "team events",
    "coordinating delivery for teams across offices",
    "When several locations share an event date, organizing deliveries can take time. Could we discuss how your team plans those occasions?",
  ],
  [
    "Procurement Lead",
    "procurement",
    "vendor coordination",
    "planning quantities, budgets and delivery dates",
    "Would a single proposal with quantities and delivery windows help your vendor review?",
  ],
  [
    "Chief Executive Officer",
    "ceo",
    "strategic partnerships",
    "recognizing the clients and partners who support your business",
    "Would you be open to exploring a personal way to thank key partners at the end of the year?",
  ],
  [
    "Marketing Director",
    "marketing",
    "client engagement",
    "planning branded experiences for client events",
    "Could we share a few ideas for following up with clients after an event?",
  ],
];
// Sample once per page load so filtering, approval and cooldowns share the same records.
const randomInt = (min, max) =>
  min + Math.floor(Math.random() * (max - min + 1));
function sample(items, count) {
  const pool = [...items];
  return Array.from(
    { length: count },
    () => pool.splice(randomInt(0, pool.length - 1), 1)[0],
  );
}
const walkthrough = new Map([
  ["ICICI Bank", ["hr", "operations", "procurement"]],
  ["JSW Group", ["hr", "ceo"]],
  ["Kotak Mahindra Bank", roles.map(([, inbox]) => inbox)],
]);
export const companies = directory.flatMap((rows, area) => {
  const counts = sample([2, 3, 4, 5, randomInt(2, 5)], rows.length);
  return rows.map(([name, industry, source], index) => {
    const id = area * 5 + index;
    const inboxes =
      walkthrough.get(name) ??
      sample(
        roles.map(([, inbox]) => inbox),
        counts[index],
      );
    const matched = roles.filter(([, inbox]) => inboxes.includes(inbox));
    const apollo =
      matched.length <= 3 &&
      name !== "ICICI Bank" &&
      (name === "JSW Group" || Math.random() < 0.5);
    // V2 assigned Apollo matches 85. Hunter passed through scores of 50 or higher.
    // Keep a lower-confidence example available during the ICICI walkthrough.
    function score(inbox) {
      if (apollo) return 85;
      if (name !== "ICICI Bank") return randomInt(50, 98);
      return inbox === "operations" ? randomInt(50, 69) : randomInt(70, 98);
    }
    const contacts = matched.map(
      ([role, inbox, theme, focus, question], i) => ({
        id: id + "-" + inbox,
        companyId: id,
        company: name,
        role,
        theme,
        focus,
        question,
        email: inbox + "@company" + (id + 1) + ".example",
        prior: index === 3 && i === 1,
        optOut: index === 4 && i === 0,
        provider: apollo ? "Apollo" : "Hunter fallback",
        confidence: score(inbox),
      }),
    );
    return {
      id,
      area,
      name,
      industry,
      source,
      contacts,
      tier: index % 3 === 1 ? "B" : "A",
    };
  });
});
export const contacts = companies.flatMap((c) => c.contacts);
export function status(c, log, now = Date.now()) {
  if (!c?.email?.endsWith(".example")) return "Unavailable";
  if (c.optOut) return "Opted out";
  if (c.prior || log.some((e) => e.id === c.id && now - e.time < cooldown))
    return "Cooldown";
  return "Eligible";
}
export function draft(c, kind = "template") {
  const sign = "\n\nWarm regards,\nThe Adler’s Den team";
  if (kind === "ai")
    return {
      subject: "A conversation about " + c.theme + " at " + c.company,
      body:
        "Hello,\n\n" +
        c.question +
        "\n\nI’m reaching out from Adler’s Den in Mumbai. We work with corporate teams on personalized gifting, and I’d like to understand how " +
        c.company +
        " approaches " +
        c.theme +
        ".\n\nCould we connect for 15 minutes next week, or is there a colleague you would recommend?" +
        sign,
    };
  return {
    subject: "Corporate gifting enquiry for " + c.company,
    body:
      "Hello,\n\nI’m writing from Adler’s Den. We help companies with corporate gifting and " +
      c.theme +
      ".\n\nAs " +
      c.role +
      " at " +
      c.company +
      ", would you be open to a brief conversation about " +
      c.focus +
      "?\n\nPlease let me know a convenient time for a 15-minute call." +
      sign,
  };
}
export function simulate(log, id, copy, now = Date.now()) {
  const c = contacts.find((c) => c.id === id);
  if (
    status(c, log, now) !== "Eligible" ||
    !copy?.subject?.trim() ||
    !copy?.body?.trim()
  )
    return log;
  return [
    {
      id,
      company: c.company,
      role: c.role,
      time: now,
      subject: copy.subject,
      body: copy.body,
      kind: copy.kind,
    },
    ...log,
  ];
}
export function sendBatch(log, queue, now = Date.now()) {
  if (!queue.length || queue.some((q) => !q.reviewed)) return log;
  const next = queue.reduce((acc, q) => simulate(acc, q.id, q, now), log);
  return next.length === log.length + queue.length ? next : log;
}
