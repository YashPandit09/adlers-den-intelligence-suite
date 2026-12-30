import { jsPDF } from "jspdf";
// Use browser typography so rupees, accents and multilingual briefs survive export.
export async function download({ product: p, price, analysis: a }) {
  await document.fonts.ready;
  const pdf = new jsPDF({ unit: "pt", format: "a4", compress: true });
  const page = document.createElement("canvas");
  page.width = 1240;
  page.height = 1754;
  const ctx = page.getContext("2d");
  let y,
    index = 0;
  function begin() {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, page.width, page.height);
    ctx.fillStyle = "#a82536";
    ctx.font = "bold 23px SourceSans";
    ctx.fillText("ADLER’S DEN     /     PRODUCT INTELLIGENCE", 86, 82);
    ctx.fillStyle = "#675f5a";
    ctx.fillText(
      "Yash Pandit    ·    Portfolio demo                                      Saved evidence    /    " +
        ++index,
      86,
      1692,
    );
    y = 154;
  }
  function end() {
    pdf.addImage(page.toDataURL("image/jpeg", 0.95), "JPEG", 0, 0, 595, 842);
  }
  function next() {
    end();
    pdf.addPage();
    begin();
  }
  function text(s, head = false) {
    if (!s) return;
    if (y > (head ? 1500 : 1610)) next();
    const font = head ? "bold 36px SourceSerif" : "27px SourceSans";
    ctx.font = font;
    let line = "";
    function draw() {
      if (y > 1610) next();
      ctx.font = font;
      ctx.fillStyle = head ? "#231d19" : "#463c36";
      ctx.fillText(line, 86, y);
      y += head ? 51 : 37;
      line = "";
    }
    for (const word of String(s).split(/\s+/)) {
      if (ctx.measureText(line + word).width > 1060 && line) draw();
      for (const c of word) {
        if (ctx.measureText(line + c).width > 1060) draw();
        line += c;
      }
      line += " ";
    }
    if (line) draw();
    y += 13;
  }
  begin();
  text(p.title, true);
  text(
    "Portfolio simulation · " +
      p.type +
      " · " +
      (price ? "₹" + price : p.listing) +
      " · Overall confidence " +
      a.score,
  );
  text(a.summary);
  text(p.note);
  text("Composition profile", true);
  text(
    Object.entries(p.profile)
      .filter(([, v]) => v)
      .map(([k, v]) => k + " · " + v)
      .join("    /    "),
  );
  text(p.contents?.join(", "));
  text(
    "Coverage " +
      p.coverage.filled +
      "/" +
      p.coverage.total +
      ". " +
      (p.coverage.missing.length
        ? "Missing fields include " + p.coverage.missing.join(", ")
        : ""),
  );
  text("Pricing verdict", true);
  text(
    a.verdict +
      ". " +
      p.basis +
      " " +
      (a.benchmark.own
        ? "₹" + a.benchmark.own.toFixed(2) + " per " + p.unit + ". "
        : "") +
      a.next,
  );
  if (a.range) text("Peer range at this size · ₹" + a.range.join(" to ₹"));
  text(p.limit);
  text("Composition quality", true);
  if (p.original)
    text(
      "Original model rating · " +
        p.original.rating +
        " / " +
        p.original.qualityConfidence +
        " confidence",
    );
  text(a.strength + " " + a.risk);
  text("First priority", true);
  text(a.action + " " + a.impact);
  text("Market opportunity to test", true);
  text(a.gap);
  if (y > 900) next();
  text("Competitor evidence", true);
  text(
    "Search coverage · " +
      a.quality +
      " / " +
      a.benchmark.peers.length +
      " comparable listings",
  );
  for (const r of a.benchmark.rows) {
    if (y > 1440) next();
    ctx.fillStyle = "#f0e7df";
    ctx.fillRect(86, y - 27, 1068, 2);
    y += 12;
    text(
      r.brand +
        " · " +
        r.name +
        " · " +
        (r.price ? "₹" + r.price : "Price unavailable") +
        " · " +
        (r.exclude ||
          (r.context ? "Context" : r.estimate ? "Estimate" : "Included")),
    );
    text(
      (r.rate ? "₹" + r.rate.toFixed(2) + "/" + p.unit + ". " : "") +
        (r.basis || ""),
    );
  }
  end();
  pdf.save(p.id + "-report.pdf");
}
