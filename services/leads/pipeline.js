// Browser-only analogue of the internship's domain, tier and outreach checks.
// No transport, external storage, or arbitrary address can be supplied here.
export const areas = [
  ["400051", "Bandra Kurla Complex"],
  ["400013", "Lower Parel"],
  ["400076", "Powai"],
  ["400063", "Goregaon East"],
];
const buyers = [
  ["Ananya Deshpande", "Head of Human Resources", "onboarding gifts"],
  ["Rohit Kulkarni", "Marketing Director", "client appreciation boxes"],
  ["Meera Pillai", "Facilities Manager", "team celebrations"],
  ["Kabir Sethi", "VP, People & Culture", "employee milestones"],
  ["Ishita Rao", "Brand Manager", "branded event gifts"],
  ["Devansh Bhatt", "Procurement Lead", "festive gifting"],
];
const firms = [
  ["Northwind Analytics", "Technology"],
  ["Harbourline Logistics", "Logistics"],
  ["Saffron Peak Consulting", "Consulting"],
  ["Bluewave Fintech", "Finance"],
  ["Marigold Events", "Events"],
  ["Crestview Realty", "Real estate"],
  ["Indigo Ledger Advisory", "Finance"],
  ["Tidewater Insurance", "Insurance"],
  ["Cobalt Cloud Systems", "Technology"],
  ["Rosewood Hospitality", "Hospitality"],
  ["Lotus Grid Technologies", "Technology"],
  ["Monsoon Media Works", "Media"],
  ["Quillstone Legal", "Legal"],
  ["Banyan Health Partners", "Healthcare"],
  ["Copperleaf Retail", "Retail"],
  ["Arcadia Software Labs", "Technology"],
  ["Silverline Wealth Advisors", "Finance"],
  ["Kestrel Events", "Events"],
  ["Peregrine Supply Chain", "Logistics"],
  ["Opaline Interiors", "Interiors"],
];
export function tier(domain, rating) {
  if (!domain?.trim() || /\b(wixsite|blogspot|business\.site)\b/i.test(domain))
    return "C";
  return rating >= 4 ? "A" : "B";
}
export const companies = firms.map(([name, industry], i) => {
  const slot = i % 5;
  const rating = [4.7, 3.9, 4.4, 4.2, 4.5][slot];
  const domain =
    slot === 4 ? "" : name.toLowerCase().replaceAll(" ", "") + ".example";
  const [person, role, occasion] = buyers[i % buyers.length];
  const email = domain
    ? person.split(" ")[0].toLowerCase() + "@" + domain
    : null;
  return {
    id: i,
    name,
    industry,
    rating,
    domain,
    email,
    person,
    role,
    occasion,
    area: Math.floor(i / 5),
    tier: tier(domain, rating),
    optOut: slot === 3,
    prior: slot === 2,
    provider: slot === 1 ? "Hunter fallback" : "Apollo",
  };
});
export const cooldown = 90 * 86400000;
export function status(c, log, now = Date.now()) {
  if (!c.email || c.tier === "C") return "No domain";
  if (c.optOut) return "Opted out";
  if (c.prior || log.some((e) => e.id === c.id && now - e.time < cooldown))
    return "Cooldown";
  return "Eligible";
}
export function draft(c, product) {
  return {
    subject: product + " for " + c.name,
    body:
      "Hi " +
      c.person.split(" ")[0] +
      ",\n\nWould you be interested in a chocolate selection for " +
      c.occasion +
      " at " +
      c.name +
      "? We could prepare a proposal around the " +
      product +
      ", with a personal note for each recipient.\n\nWhat quantity and budget would work for your team?\n\nThe Adler’s Den team",
  };
}
export function simulate(log, id, copy, now = Date.now()) {
  const c = companies.find((row) => row.id === id);
  if (
    !c ||
    status(c, log, now) !== "Eligible" ||
    !copy.subject.trim() ||
    !copy.body.trim()
  )
    return log;
  return [{ id, time: now, subject: copy.subject }, ...log];
}
