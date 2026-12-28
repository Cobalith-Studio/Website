// Run with Playwright Core and CHROMIUM_PATH. Build in memory, intercept every request.
// No local configuration, server, credentials or real data are used.
const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const { resolve } = require("node:path");

const site = "http://127.0.0.1:49158";
const api = "http://127.0.0.1:49159";
const id = "11111111-2222-4333-8444-555555555555";
const profile = { id, email:"demo@example.invalid", role:"admin", status:"approved" };
const expense = {
  id:"e1", label:"Illustration", type:"expense", amount:42.9, status:"paid",
  date:"2026-12-01", category:"assets_graphics", invoice_name:"Essai.pdf", invoice_path:"test.pdf"
};

async function test(browser, assets, width) {
  const context = await browser.newContext({
    viewport:{width, height:width===390 ? 844 : 900}, locale:"fr-FR",
    serviceWorkers:"block", reducedMotion:"reduce", colorScheme:width===390 ? "light" : "dark"
  });
  const calls = [], errors = [], links = [];
  let mode = "denied";
  const headers = {
    "access-control-allow-origin":site,
    "access-control-allow-headers":"*",
    "access-control-allow-methods":"GET, POST, DELETE, OPTIONS"
  };
  await context.route("**/*", route => {
    const req = route.request(), url = new URL(req.url()), method = req.method();
    if (url.origin === site && assets.has(url.pathname)) return route.fulfill(assets.get(url.pathname));
    if (url.origin !== api) return route.abort();
    const send = (json, status=200) => route.fulfill({ json, status, headers });
    if (method === "OPTIONS") return send({});
    if (url.pathname.endsWith("/profiles")) return send([profile]);
    if (url.pathname.endsWith("/user")) return send(profile);
    if (url.pathname.includes("/sign/")) return send({signedURL:"/mock-invoice"});
    if (url.pathname.endsWith("/mock-invoice")) return route.fulfill({body:"Fake document",contentType:"text/html"});
    if (url.pathname.endsWith("/admin_records")) {
      if (url.searchParams.get("collection") === "eq.team_links") {
        links.push([method, url.searchParams.get("id")]);
        return send([{id:"sillage",payload:{url:"https://sillage.example/"}}]);
      }
      if (method === "GET") return send([{id:expense.id,payload:expense}]);
      calls.push(method);
      if (mode === "denied") return send({code:"42501",message:"Simulated refusal"},403);
      if (method === "DELETE") return send(mode === "zero" ? [] : [{id:expense.id}]);
      return send([]);
    }
    if (url.pathname.includes("/storage/") && method === "DELETE") calls.push("PDF");
    return send([]);
  });
  const page = await context.newPage();
  page.setDefaultTimeout(6000);
  page.on("pageerror", e => errors.push(e.message));
  await page.addInitScript(user => {
    localStorage.setItem("sb-127-auth-token",JSON.stringify({
      access_token:"fake",token_type:"bearer",refresh_token:"fake",
      expires_at:Math.floor(Date.now()/1000)+3600,user
    }));
  },profile);
  try {
    await page.goto(site+"/#/equipe/budget");
    const find = s => page.locator(s);
    const external = find('nav a[href="https://sillage.example/"]');
    await external.waitFor();
    assert.equal(await external.getAttribute("target"),"_blank");
    assert.equal(await external.getAttribute("rel"),"noopener noreferrer");
    assert.deepEqual(links,[["GET","eq.sillage"]]);
    const [tab] = await Promise.all([context.waitForEvent("page"),find(".budget-invoice-link").click()]);
    await tab.waitForURL("**/mock-invoice");
    assert.equal(await tab.evaluate(() => window.opener),null);
    assert.ok(page.url().endsWith("#/equipe/budget"));
    await tab.close();
    await find(".budget-row-side button").click();
    for (mode of ["denied","zero"]) {
      await find("dialog .admin-button--danger").click();
      await find("dialog [role=alert]").waitFor();
      assert.equal(await find(".budget-row").count(),1);
      assert.ok(!calls.includes("PDF"));
    }
    await page.keyboard.press("Escape");
    mode = "denied";
    await find(".edit-name").click();
    const title = find("dialog input").first();
    await title.fill("Nouveau titre");
    await page.keyboard.press("Control+s");
    await find("dialog [role=alert]").waitFor();
    assert.equal(await title.inputValue(),"Nouveau titre");
    mode = "accepted";
    await page.keyboard.press("Control+s");
    await find("dialog").waitFor({state:"detached"});
    assert.equal(await find(".edit-name").innerText(),"Nouveau titre");
    await find(".budget-row-side button").click();
    await find("dialog .admin-button--danger").click();
    await find("dialog").waitFor({state:"detached"});
    assert.equal(await find(".budget-row").count(),0);
    assert.deepEqual(calls,["DELETE","DELETE","POST","POST","DELETE","PDF"]);
    assert.deepEqual(errors,[]);
    console.log("OK", width);
  } finally { await context.close(); }
}

async function run() {
  const { build } = await import("vite");
  const react = (await import("@vitejs/plugin-react")).default;
  const result = await build({
    root:resolve(__dirname,".."), configFile:false, publicDir:false, envFile:false, plugins:[react()],
    logLevel:"error", define:{
      "import.meta.env.VITE_SUPABASE_URL":JSON.stringify(api),
      "import.meta.env.VITE_SUPABASE_ANON_KEY":JSON.stringify("fake")
    }, build:{write:false}
  });
  const assets = new Map();
  const types = {html:"text/html",js:"text/javascript",css:"text/css",woff2:"font/woff2",webp:"image/webp"};
  for (const file of result.output) {
    assets.set(file.fileName==="index.html" ? "/" : "/"+file.fileName,{
      body:Buffer.from(file.type==="chunk" ? file.code : file.source),
      contentType:types[file.fileName.split(".").pop()] || "application/octet-stream"
    });
  }
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try { for (const w of [390,1440]) await test(browser, assets, w); }
  finally { await browser.close(); }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
