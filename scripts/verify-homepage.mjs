import { chromium } from "playwright";
import assert from "node:assert/strict";
import { XMLParser } from "fast-xml-parser";

const base = process.argv[2] ?? "http://127.0.0.1:3000";
const sitemap = await (await fetch(new URL("/sitemap.xml", base))).text();
const paths = new XMLParser().parse(sitemap).urlset.url.map(entry => new URL(entry.loc).pathname);
assert(paths.includes("/") && !paths.includes("/dashboard"));
const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try {
  for (const width of [390,1440]) {
    const page = await browser.newPage({viewport:{width,height:900},reducedMotion:"reduce"});
    const failures = [];
    page.on("pageerror", error => failures.push(error.message));
    page.on("response", response => {
      if (response.url().startsWith(base) && response.status() >= 400) failures.push(response.url());
    });
    for (const path of paths) {
      const response = await page.goto(new URL(path,base).href);
      assert.equal(response.status(),200,path);
      await page.locator("h1").first().waitFor({state:"attached"});
      assert.equal(await page.locator("h1").count(),1,path);
      assert.equal(await page.locator('a[href="/dashboard"]').count(),0,path);
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),path);
      if (path !== "/") continue;
      await page.screenshot({path:"home-"+width+".png"});
      const heading = await page.locator("h1").innerText();
      await page.getByLabel("Next highlight").click();
      await page.waitForFunction(original => document.querySelector("h1").innerText !== original,heading);
      await page.getByLabel("Previous highlight").click();
      await page.waitForFunction(original => document.querySelector("h1").innerText === original,heading);
      if (width === 390) {
        await page.locator(".editorial-menu-button").click();
        await page.locator("#site-menu").waitFor();
        await page.keyboard.press("Escape");
        await page.locator("#site-menu").waitFor({state:"detached"});
      }
    }
    await page.close();
    assert.deepEqual(failures,[]);
    console.log(paths.length,"pages passed at",width);
  }
} finally {
  await browser.close();
}
