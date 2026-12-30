import { test, expect } from "@playwright/test";

const violations = new WeakMap();
test.beforeEach(async ({ page, baseURL }) => {
  const errors = [];
  violations.set(page, errors);
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  await page.route("**/*", (route) => {
    const req = route.request();
    const url = new URL(req.url());
    if (
      url.origin !== new URL(baseURL).origin ||
      req.method() !== "GET" ||
      /\bapi\b/.test(url.pathname) ||
      ["fetch", "xhr"].includes(req.resourceType())
    ) {
      errors.push(req.url());
      return route.abort();
    }
    return route.continue();
  });
});
test.afterEach(({ page }) => {
  expect(violations.get(page)).toEqual([]);
});
test("reprice, reload the scenario, export and reset", async ({ page }) => {
  await page.goto("./");
  await expect(page.locator(".reading h2")).toContainText("24.1% below");
  await page.getByText("Test a price").click();
  await page.locator("[name=price]").fill("7200");
  await page.getByRole("button", { name: "Apply" }).click();
  await expect(page).toHaveURL(/diwali\?price=7200/);
  await page.reload();
  await expect(page.locator(".reading h2")).toContainText("12.7% above");
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export CSV" }).click();
  const file = await download;
  expect(file.suggestedFilename()).toBe("diwali-benchmark.csv");
  const csv = await (
    await import("node:fs/promises")
  ).readFile(await file.path(), "utf8");
  expect(csv).toContain('"7200","12","600.00"');
  await page.getByLabel("Reset demo").click();
  await expect(page.locator(".reading h2")).toContainText("24.1% below");
  await page.getByLabel("Included only").check();
  await expect(page.locator(".evidence details")).toHaveCount(4);
  await page.getByRole("button", { name: "Per pack" }).click();
  await expect(page.locator(".self strong")).toHaveText("₹4,852");
});
test("inspect multipack and missing variant evidence by keyboard", async ({
  page,
}) => {
  await page.goto("./#product/cardamom");
  const row = page.locator("details").filter({ hasText: "Manam Chocolate" });
  await row.locator("summary").press("Enter");
  await expect(row.locator(".detail")).toContainText("₹7.44/g");
  await page.getByText("Almond rochers", { exact: true }).click();
  await expect(page.locator(".reading h2")).toHaveText("Insufficient data");
  await expect(page.getByText("Test a price")).toHaveCount(0);
});

test("multiple contacts, independent versions and reviewed sends", async ({
  page,
}) => {
  await page.goto("./#leads");
  await page.getByRole("checkbox", { name: "ICICI Bank" }).check();
  await page.getByRole("checkbox", { name: "JSW Group" }).check();
  await page.getByText("Find contacts (2)").click();
  await expect(page.locator(".person")).toHaveCount(5);
  await expect(page.getByText("Gift selection")).toHaveCount(0);
  await page.getByLabel("Head of HR at ICICI Bank").check();
  await page.getByLabel("Chief Executive Officer at JSW Group").check();
  await page.getByText("Review drafts (2)").click();
  await page.getByLabel("Subject").fill("My revised introduction");
  await page.getByRole("checkbox").check();
  await page.getByText("AI-generated draft").click();
  await expect(page.getByRole("checkbox")).not.toBeChecked();
  await expect(page.getByLabel("Message")).toHaveValue(/employee milestones/);
  await page.getByText("Predefined template").click();
  await expect(page.getByLabel("Subject")).toHaveValue(
    "My revised introduction",
  );
  await page.getByRole("checkbox").check();
  await page.getByText("Next unreviewed").click();
  await page.getByText("AI-generated draft").click();
  await page.getByRole("checkbox").check();
  await page.getByLabel("Subject").fill("Partnerships");
  await expect(page.getByRole("checkbox")).not.toBeChecked();
  await page.getByRole("checkbox").check();
  await page.getByText("Simulate send (2)").click();
  await expect(page.getByRole("status")).toContainText("No email was sent");
  await expect(page.locator(".leadFlow details")).toHaveCount(2);
  await page.getByText("Back to contacts").click();
  await expect(page.getByLabel("Head of HR at ICICI Bank")).toBeDisabled();
  await expect(
    page.getByLabel("Head of Operations at ICICI Bank"),
  ).toBeEnabled();
});
test("company totals and confidence follow each contact through review", async ({
  page,
}) => {
  await page.goto("./#leads/400051");
  for (const name of ["ICICI Bank", "JSW Group", "Kotak Mahindra Bank"]) {
    await page.getByRole("checkbox", { name, exact: true }).check();
  }
  await page.getByText("Find contacts (3)").click();
  await expect(page.getByText("Contacts 10", { exact: true })).toBeVisible();
  await expect(page.getByLabel("Select all eligible (10)")).toBeVisible();
  const groups = page.locator(".people");
  for (const [i, n] of [3, 2, 5].entries()) {
    await expect(groups.nth(i).locator(".confidence")).toHaveCount(n);
  }
  const row = page
    .locator(".person")
    .filter({ has: page.getByLabel("Head of Operations at ICICI Bank") });
  const score = await row.locator(".confidence strong").innerText();
  expect(score).toMatch(/^[56]\d%$/);
  await expect(row).toContainText("Verify current role");
  await page.getByLabel("Filter roles").fill("operations");
  await row.locator("input").check();
  await page.getByText("Review drafts (1)").click();
  await expect(page.locator(".editor .confidence")).toContainText(score);
  await page.getByText("Contacts 10", { exact: true }).click();
  await expect(row.locator(".confidence strong")).toHaveText(score);
});
test("search by business complex and PIN, handle no results and respect exclusions", async ({
  page,
}) => {
  await page.goto("./#leads");
  await page.getByLabel("Search location").fill("110001");
  await page.getByText("Discover companies").click();
  await expect(page.getByRole("alert")).toContainText("No saved example");
  await expect(page.locator(".companyRow")).toHaveCount(0);
  await page.getByText("Business complex / area").click();
  await page.getByLabel("Search location").fill("Godrej One");
  await page.getByText("Discover companies").click();
  await expect(page.getByText("Godrej Consumer Products")).toBeVisible();
  await expect(page.getByText("Business complex / area")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.getByRole("button", { name: "PIN code", exact: true }).click();
  await page.getByLabel("Search location").fill("400076");
  await page.getByText("Discover companies").click();
  await expect(page.getByText("CRISIL", { exact: true })).toBeVisible();
  await page.getByLabel("Search company or sector").fill("unknown");
  await page.getByText("Clear search and filters").click();
  await page.getByLabel("Select all 5").check();
  await page.getByText("Find contacts (5)").click();
  await expect(page.locator(".person input:disabled")).toHaveCount(2);
});
for (const width of [360, 640, 820, 1280]) {
  test("reports and outreach fit " + width + "px", async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    for (const route of [
      "product",
      "product/rochers",
      "product/cardamom",
      "leads",
      "story",
    ]) {
      await page.goto("./#" + route);
      await expect(page.locator("h1")).toBeVisible();
      if (route === "leads") {
        await expect(page.locator(".companyRow")).toHaveCount(5);
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
        ).toBeLessThanOrEqual(width);
        await page.getByText("View contacts").first().click();
        await expect(page.locator(".person").first()).toHaveCSS(
          "display",
          "grid",
        );
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
        ).toBeLessThanOrEqual(width);
        await page.getByLabel("Head of HR at ICICI Bank").check();
        await page.getByText("Review drafts (1)").click();
      }
      await page.evaluate(() => document.fonts.ready);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        route,
      ).toBeLessThanOrEqual(width);
    }
  });
}
test("impact distinguishes eligibility, coverage and estimated time", async ({
  page,
}) => {
  await page.goto("./");
  const impact = page.getByRole("region", { name: "Internship impact" });
  await expect(impact.locator("details")).toHaveCount(5);
  await impact
    .locator("summary")
    .filter({ hasText: "Decision-maker coverage" })
    .press("Enter");
  await expect(impact.getByText(/four more companies/)).toBeVisible();
  await impact.getByText("Estimated outreach effort").click();
  await expect(impact.getByText(/20 personalized emails/)).toBeVisible();
  await page.setViewportSize({ width: 360, height: 800 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    360,
  );
});
test("product discovery, progress, archived snack and history controls", async ({
  page,
}) => {
  await page.goto("./#product/new");
  await expect(page.locator(".studio aside a")).toHaveCount(8);
  await page
    .getByLabel("Product URL")
    .fill("https://adlersden.com/product/unknown/");
  await page.getByText("Run analysis").click();
  await expect(page.getByRole("alert")).toContainText("No saved listing");
  await page.getByRole("button", { name: "Chilli Guava" }).click();
  await page.getByText("Run analysis").click();
  await expect(page.getByRole("status")).toContainText("Prepare report");
  await expect(page.locator(".heroCopy h2")).toHaveText("Chilli Guava");
  await expect(page.locator(".evidence details")).toHaveCount(2);
  await page.getByText("History", { exact: true }).click();
  await page.reload();
  await page.getByLabel("Delete Chilli Guava").click();
  await expect(page.locator(".past")).toHaveCount(0);
});
test("structured launch, editable scenario, PDF and JSON round trip", async ({
  page,
}) => {
  await page.goto("./#product/concept");
  await page.getByLabel("Concept name").fill("Coffee test bar");
  await page.getByLabel("Target price").fill("315");
  await page.getByLabel("Weight (g)").fill("70");
  await page.getByLabel("Key ingredients").fill("coffee, cocoa");
  await page.getByText("Run analysis").click();
  await expect(page.locator(".heroCopy")).toContainText("₹4.50");
  await page.getByText("Test a price").click();
  await page.locator("[name=price]").fill("350");
  await page.getByText("Apply", { exact: true }).click();
  await expect(page.locator(".heroCopy")).toContainText("₹5.00");
  const fs = await import("node:fs/promises");
  const pdf = page.waitForEvent("download");
  await page.getByText("Download PDF").click();
  expect(
    (await fs.readFile(await (await pdf).path())).subarray(0, 5).toString(),
  ).toBe("%PDF-");
  const json = page.waitForEvent("download");
  await page.getByText("Export JSON").click();
  const path = await (await json).path();
  await page.getByText("New analysis", { exact: true }).click();
  await page.locator("#restore").setInputFiles(path);
  await expect(page.locator(".heroCopy")).toContainText("₹5.00");
  await page.getByText("Restore saved price").click();
  await expect(page.locator(".heroCopy")).toContainText("₹4.50");
});
test("text brief on mobile and occasion warning", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 820 });
  await page.goto("./#product/concept");
  await page.getByText("Text brief", { exact: true }).click();
  await page
    .locator("textarea")
    .fill("Rakhi hamper, 12 items, almonds, ₹3,600");
  await page.getByText("Run analysis").click();
  await expect(page.locator(".heroCopy")).toContainText("₹300.00");
  await expect(page.getByText(/Limited occasion matches/)).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    360,
  );
});
