// A price belongs to a specific pack. Never pair a range minimum with an unrelated weight.
const positive = (n) => Number.isFinite(n) && n > 0;
export function amount(value) {
  if (typeof value === "number") return positive(value) ? value : null;
  const m =
    /^\s*(?:₹|INR|Rs\.?)?\s*(\d+|\d{1,3}(?:,\d{2})*,\d{3})(?:\.(\d{1,2}))?\s*$/i.exec(
      value,
    );
  if (!m) return null;
  const n = Number(m[1].replaceAll(",", "") + "." + (m[2] || "0"));
  return positive(n) ? n : null;
}
export function totalGrams(weights) {
  if (!Array.isArray(weights) || !weights.length || !weights.every(positive))
    return null;
  return weights.reduce((a, b) => a + b, 0);
}
export function unitPrice(price, size) {
  const rupees = amount(price);
  return rupees && positive(size) ? rupees / size : null;
}
export function median(numbers) {
  const a = numbers.filter(positive).sort((x, y) => x - y);
  if (a.length < 2) return null;
  return (a[Math.floor((a.length - 1) / 2)] + a[Math.floor(a.length / 2)]) / 2;
}
export function benchmark(report, price = report.price) {
  const own = unitPrice(price, report.size);
  const rows = report.rows.map((r) => ({
    ...r,
    rate: r.exclude ? null : unitPrice(r.price, r.size),
  }));
  const peers = rows.filter((r) => r.rate && !r.context && !r.estimate);
  const center = median(peers.map((r) => r.rate));
  return {
    rows,
    peers,
    center,
    own,
    delta: own && center ? (own / center - 1) * 100 : null,
  };
}
