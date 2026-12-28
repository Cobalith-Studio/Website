// Run against the standalone demo only. All HTTP traffic is blocked.
const assert = require("node:assert/strict");
const { resolve } = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright-core");

async function check(browser, url, width, height) {
  const mobile = width < 600;
  const context = await browser.newContext({
    viewport:{width, height}, isMobile:mobile, hasTouch:mobile, locale:"fr-FR",
    colorScheme:mobile ? "dark" : "light", reducedMotion:mobile ? "reduce" : "no-preference"
  });
  const errors = [];
  await context.route(/^https?:/, route => {
    errors.push("Unexpected network request");
    return route.abort();
  });
  const page = await context.newPage();
  page.setDefaultTimeout(5000);
  page.on("pageerror", error => errors.push(error.message));
  const find = selector => page.locator(selector);
  const key = value => page.keyboard.press(value);
  async function tool(path) {
    const link = find('nav a[href^="#/equipe/' + path + '"]');
    if (mobile) await link.tap();
    else await link.click();
  }
  try {
    await page.goto(url);
    await find(".missing-links a").first().click();
    await find("dialog[open]").waitFor();
    assert.match(page.url(), /item=/);
    await page.reload();
    await find("dialog[open]").waitFor();
    await key("Escape");
    assert.equal(await find(".admin-row").count(), 2);

    await key("/");
    await page.keyboard.type("secateur");
    assert.equal(await find(".admin-row").count(), 1);
    assert.ok(!page.url().includes("secateur"));
    await tool("budget");
    await find(".stat-filter").first().click();
    assert.equal(await find(".budget-row").count(), 2);
    await find(".budget-view-button").click();
    const total = find(".ledger-totals strong");
    await total.waitFor();
    assert.match(await total.textContent(), /57,90/);
    await find(".tool-search input").fill("textures");
    assert.equal(await find(".budget-chart-row").count(), 1);
    assert.match(await total.textContent(), /39,90/);
    await find(".tool-search input").fill("");
    await tool("assets");
    await find(".edit-name").first().click();
    const name = find("dialog input").first();
    await name.fill("Test");
    await key("Escape");
    await find(".discard").waitFor();
    await key("Escape");
    assert.equal(await name.inputValue(), "Test");
    await name.fill("");
    await key("Control+s");
    await find("dialog [aria-invalid=true]:focus").waitFor();
    await name.fill("Pruning shears");
    await key("Control+s");
    await find("dialog").waitFor({state:"detached"});
    await find(".edit-name:focus").waitFor();
    await tool("audience");
    await find(".report-tabs button").last().click();
    await find(".compare-series").click();
    await tool("budget");
    await find(".budget-row").first().waitFor();
    assert.equal(await find(".budget-row").count(), 2);
    await tool("audience");
    await find(".screen-bars").waitFor();
    assert.equal(await find(".compare-series").getAttribute("aria-pressed"), "true");
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    await page.goto(url + "#/equipe/assets");
    const group = find(".asset-section").first();
    await group.locator("h2 button").press("Enter");
    assert.equal(await group.locator(".admin-row:visible").count(), 0);
    await key("Enter");
    assert.ok(await group.locator(".admin-row:visible").count());
    const press = find(".admin-row").filter({hasText:"Presse à panier"}).locator(".inspect");
    if (mobile) await press.tap();
    else await press.press("Enter");
    const image = find(".asset-preview img");
    await image.waitFor();
    await image.evaluate(img => img.decode());
    assert.ok(await image.evaluate(img => img.naturalHeight > img.naturalWidth && getComputedStyle(img).objectFit === "contain"));
    if (mobile) await find(".preview-close").tap();
    else await key("Escape");
    assert.equal(await press.getAttribute("aria-expanded"), "false");
    assert.ok(await press.evaluate(el => document.activeElement === el));
    // Back must offer the same choice as closing a modified record with Escape.
    await find('.workbar nav a').first().click();
    await find(".completion").waitFor();
    await find(".missing-links a").first().click();
    await find("dialog[open]").waitFor();
    await key("Escape");
    await find(".admin-row .edit-name:focus").waitFor();
    for (const section of ["assets", "budget"]) {
      await find('.workbar nav a').first().click();
      await find(".completion").waitFor();
      if (section === "assets") await find(".missing-links a").first().click();
      else {
        await tool("budget");
        await find(".budget-row .edit-name").first().click();
      }
      const note = find("dialog textarea").first();
      await note.fill("Brouillon de test");
      await page.goBack();
      await find(".discard").waitFor();
      await key("Escape");
      await find(".discard").waitFor({state:"detached"});
      assert.equal(await note.inputValue(), "Brouillon de test");
      await page.goBack();
      await find(".discard button").last().click();
      await find(".completion").waitFor();
      assert.equal(await find("dialog").count(), 0);
    }
    assert.deepEqual(errors, []);
    console.log("OK", width, height);
  } finally {
    await context.close();
  }
}
async function run() {
  assert.ok(process.argv[2], "Provide the path to the standalone HTML demo");
  const url = pathToFileURL(resolve(process.argv[2])).href;
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try {
    for (const [w,h] of [[390,844],[1440,900]]) await check(browser, url, w, h);
  } finally {
    await browser.close();
  }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
