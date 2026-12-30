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
test("review required, no outbound action, duplicate blocked across routes", async ({
  page,
}) => {
  await page.goto("./#leads");
  await page.getByText("Find sample contact").click();
  const send = page.getByText("Simulate send", { exact: true });
  await expect(send).toBeDisabled();
  await page.getByRole("checkbox").check();
  await page.getByLabel("Subject").fill("Sample test");
  await expect(send).toBeDisabled();
  await page.getByRole("checkbox").check();
  await send.click();
  await expect(page.getByText("Simulation recorded")).toBeVisible();
  await page.getByText("Case study", { exact: true }).first().click();
  await page.locator("nav").getByText("Lead intelligence").click();
  await expect(page.getByText("Simulation recorded")).toBeVisible();
  await page.getByText("Bluewave Fintech").click();
  await expect(page.getByText(/Outreach is blocked/)).toBeVisible();
  await page.getByLabel("Search company or sector").fill("none-available");
  await page.getByText("Clear search and filters").click();
  await page.getByLabel("Area").selectOption("2");
  await expect(page.getByText("Lotus Grid Technologies").first()).toBeVisible();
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
      if (route === "leads")
        await page.getByText("Find sample contact").click();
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
