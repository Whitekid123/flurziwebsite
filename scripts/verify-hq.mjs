import assert from "node:assert/strict";
import { chromium } from "playwright";

const origin = process.argv[2] ?? "http://127.0.0.1:3000";
const password = process.env.HQ_TEST_PASSWORD;
assert(password, "Provide the local test password via HQ_TEST_PASSWORD");
assert(["localhost","127.0.0.1"].includes(new URL(origin).hostname), "Use a local test server");
const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH});
try {
  const page = await browser.newPage({baseURL: origin});
  const api = async () => (await page.request.get("/api/hq/analytics")).status();
  await page.goto("/dashboard");
  assert.equal(await api(), 401);
  assert.equal(await page.locator(".workspace").count(), 0);
  const demo = await page.getByLabel("Demo password").count() > 0;
  async function signIn(value) {
    await page.fill("#password", value);
    await page.locator("form button").click();
  }
  await signIn("invalid");
  await page.locator("form [role=alert]").waitFor();
  assert.equal(await api(), 401);
  await signIn(password);
  await page.locator(".workspace").waitFor();
  assert.equal(await api(), demo ? 401 : 501);
  if (!demo) await page.getByText("Explore sample data").click();
  await page.getByText("Sample data · Illustrative figures only").waitFor();
  for (const period of ["Daily", "Weekly", "Monthly"]) {
    await page.getByText(period, {exact:true}).click();
    for (const platform of ["android", "ios", "web", "all"]) {
      await page.selectOption("select[aria-label=Platform]", platform);
      await page.locator(".plot").waitFor();
      assert.equal(await page.locator(".plot polyline").count(), ["android","ios"].includes(platform) ? 1 : 3);
    }
  }
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({width, height:850});
    for (const name of ["Markets","Sign-up funnel","Retention cohorts","Revenue","SEO rankings"]) {
      await page.locator(".explorer nav").getByText(name).click();
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), name);
    }
  }
  const [file] = await Promise.all([
    page.waitForEvent("download"),
    page.getByText("Download report", {exact:false}).click()
  ]);
  assert.match(file.suggestedFilename(), /Sample.*csv$/);
  await page.getByText("Sign out").click();
  await page.locator("#password").waitFor();
  assert.equal(await api(), 401);
  console.log(demo ? "Demo checks passed" : "Staff checks passed");
} finally {
  await browser.close();
}
