// Optional browser regression tests. Run after npm run build, see docs/LIVRAISON.md.
const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");

async function check(browser, origin, width, height) {
  const page = await browser.newPage({
    viewport: { width, height }, hasTouch: width < 600,
    locale: "fr-FR", colorScheme: "dark", reducedMotion: "reduce"
  });
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.setDefaultTimeout(20000);
  await page.route(/^https?:/, route => new URL(route.request().url()).origin === origin
    ? route.continue() : route.abort());
  const visit = path => page.goto(origin + "/#" + path);
  try {
    await visit("/");
    await page.locator(".cellar-tour button").first().click();
    await page.click("#passage .under");
    await page.waitForSelector("[data-wine=Effervescent]");
    const count = await page.evaluate(() => history.length);
    await page.locator(".recipe").nth(2).click();
    await page.waitForURL(/cepage=syrah&methode=long/);
    assert.equal(await page.evaluate(() => history.length), count);
    await page.reload();
    await page.waitForSelector("[data-wine=Rouge]");
    await page.click(".return-link");
    await page.waitForSelector(".opening");

    await visit("/le-jeu");
    await page.locator(".flight .step").first().click();
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.locator("#taste h3").innerText(), "Blanc de Noirs");
    const result = await page.locator("#taste h3").boundingBox();
    assert.ok(result.y + result.height <= height);

    await visit("/simulateur/vin/trouver");
    const calculate = page.locator(".button-primary:visible").first();
    const box = await calculate.boundingBox();
    assert.ok(box.y + box.height <= height);
    await page.locator(".wine-add-row .choice").last().click();
    await page.locator(".choice-menu [role=option]").nth(2).click();
    await page.click(".wine-priority-button");
    assert.equal(await page.getAttribute(".wine-priority-button", "aria-pressed"), "true");
    const ranges = page.locator(".finder-fold").last();
    if (!await ranges.locator("input").first().isVisible()) await ranges.locator("summary").click();
    await ranges.locator("input").first().press("ArrowRight");
    assert.match(await ranges.innerText(), /0,5/);
    await ranges.locator("summary").click();
    await calculate.click();
    await page.waitForFunction(() => /[1-9]/.test(document.querySelector(".evaluations")?.textContent));
    await page.click(".computing button");
    await page.getByText("Calcul annulé.", { exact: false }).waitFor();
    assert.equal(await page.locator(".profile-pill").count(), 1);

    // Direct fragment changes without a router key must keep page state separate.
    await visit("/simulateur/vin");
    await page.waitForSelector(".wine-outcome");
    assert.equal(await page.locator(".vine-context .choice").first().innerText(), "Calcaire");
    if (width <= 1050) {
      await page.click(".switch-map");
      const map = page.locator(".map-preview");
      await map.waitFor();
      const bounds = await map.boundingBox();
      await map.click({ position: { x: bounds.width - 12, y: 25 } });
      await page.waitForFunction(() => document.querySelector(".trellis-scroll").scrollLeft > 100);
    }
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
    assert.deepEqual(errors, []);
    console.log("OK", width, height);
  } finally {
    await page.close();
  }
}

async function main() {
  const { preview } = await import("vite");
  const server = await preview({ preview: { host: "127.0.0.1", port: 0, open: false } });
  try {
    const origin = "http://127.0.0.1:" + server.httpServer.address().port;
    const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
    try {
      for (const [width, height] of [[320, 720], [390, 844], [768, 1024], [1440, 900]]) {
        await check(browser, origin, width, height);
      }
    } finally {
      await browser.close();
    }
  } finally {
    server.httpServer.close();
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
