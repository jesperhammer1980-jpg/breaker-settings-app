"use strict";
const { chromium } = require("playwright-core");
const { pathToFileURL } = require("url");
const path = require("path");
const fs = require("fs");
const assert = require("assert");

const screenshots = "C:\\breaker-settings-app-main\\research-test\\screenshots";
const original = "C:\\Users\\jespe\\Documents\\Codex\\2026-08-04\\forts-t-breakersettings-test-v6-27\\work\\research\\abb-xt2-xt4-page-3.png";
const originalPhase = "C:\\Users\\jespe\\Documents\\Codex\\2026-08-04\\forts-t-breakersettings-test-v6-27\\work\\research\\abb-xt2-xt4-page-2.png";
const positions = async (page, ids) => Promise.all(ids.map((id) => page.locator(`[data-contact="${id}"]`).getAttribute("data-position")));
async function run() {
  fs.mkdirSync(screenshots, { recursive: true });
  const browser = await chromium.launch({ executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe", headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(pathToFileURL(path.join(__dirname, "abb-xt2-lsi-kontrol.html")).href);
    assert.strictEqual(await page.locator("#neutral").inputValue(), "");
    await page.selectOption("#hardware", "dip");
    const unknown = async () => assert.strictEqual(await page.locator('[data-position]:not([data-position="unknown"])').count(), 0);
    await unknown();
    await page.selectOption("#i1", "0.8");
    await page.selectOption("#i2", "3");
    await page.selectOption("#i3", "7");
    await page.selectOption("#neutral", "on100");
    await page.selectOption("#time1", "12");
    await page.selectOption("#time2", "0.1");
    await page.selectOption("#curve", "on");
    assert.deepStrictEqual(await positions(page,["0.02","0.04","0.08","0.16","0.32"]),["down","down","up","down","up"]);
    assert.deepStrictEqual(await positions(page, ["N1", "N2"]), ["up", "up"]);
    for (const [value, expected] of Object.entries({3:["down","down"],12:["down","up"],36:["up","down"],60:["up","up"]})) {
      await page.selectOption("#time1", value);
      assert.deepStrictEqual(await positions(page, ["t1a", "t1b"]), expected);
    }
    await page.selectOption("#time1", "12"); await page.selectOption("#time2", "0.1"); await page.selectOption("#curve", "on");
    assert.deepStrictEqual(await positions(page, ["t2a", "t2b"]), ["down","up"]);
    assert.strictEqual(await page.locator('[data-contact="I²t"]').getAttribute("data-position"), "up");
    assert.deepStrictEqual(await page.locator('[data-contact="1"]').evaluateAll(els=>els.map(el=>el.getAttribute('data-position'))),["up","down"]);
    assert.deepStrictEqual(await page.locator('[data-contact="1.5"]').evaluateAll(els=>els.map(el=>el.getAttribute('data-position'))),["down","up"]);
    assert.deepStrictEqual(await page.locator('[data-contact="2"]').evaluateAll(els=>els.map(el=>el.getAttribute('data-position'))),["up","down"]);
    assert.deepStrictEqual(await page.locator('[data-contact="5.5"]').evaluateAll(els=>els.map(el=>el.getAttribute('data-position'))),["down","up"]);
    await page.screenshot({path:path.join(screenshots,"konfiguration-1.png"),fullPage:true});
    const prototype = await page.locator("#panel").screenshot();
    await page.selectOption("#neutral", "on50"); await page.selectOption("#time1", "36");
    assert.deepStrictEqual(await positions(page,["N1","N2","t1a","t1b","t2a","t2b"]),["up","down","up","down","down","up"]);
    await page.screenshot({path:path.join(screenshots,"konfiguration-2.png"),fullPage:true});
    for (const value of ["0.05","0.2","0.4"]) {
      await page.selectOption("#time2", value); await unknown();
    }
    await page.selectOption("#time2", "0.1");
    await page.selectOption("#i2", "7");
    assert((await page.locator("#status").innerText()).includes("FEJL")); await unknown();
    await page.selectOption("#i2", "3"); await page.selectOption("#i3", "1");
    assert((await page.locator("#status").innerText()).includes("FEJL")); await unknown();
    await page.selectOption("#i1", "1"); await page.selectOption("#i2", "1"); await page.selectOption("#i3", "7");
    assert((await page.locator("#status").innerText()).includes("FEJL")); await unknown();
    await page.selectOption("#i2", "3"); await page.selectOption("#i3", "1");
    assert((await page.locator("#status").innerText()).includes("FEJL")); await unknown();
    await page.selectOption("#i1", "0.8"); await page.selectOption("#i2", "off"); await page.selectOption("#i3", "7"); await unknown();
    await page.selectOption("#i2", "3");
    await page.selectOption("#curve", "off");
    await unknown();
    await page.selectOption("#neutral", "off");
    await unknown();
    await page.selectOption("#neutral", "on50"); await page.selectOption("#rating", "63");
    assert.strictEqual(await page.locator("#neutral").inputValue(), "");
    assert(await page.locator('#neutral option[value="on50"]').evaluate(el=>el.disabled));
    await page.selectOption("#hardware", "electronic"); await page.selectOption("#neutral", "on100");
    assert.deepStrictEqual(await positions(page,["N1","N2","t1a","t1b"]),["unknown","unknown","unknown","unknown"]);
    await page.selectOption("#rating", "100"); await page.selectOption("#hardware", "dip");
    await page.selectOption("#neutral", "on50"); await page.selectOption("#time1", "12"); await page.selectOption("#time2", "0.1"); await page.selectOption("#curve", "on");
    await page.setViewportSize({width:390,height:844});
    assert(!(await page.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth)));
    assert(await page.locator('.panel-scroll').evaluate(el=>el.scrollWidth>el.clientWidth));
    await page.screenshot({path:path.join(screenshots,"mobil.png"),fullPage:true});
    const image=fs.readFileSync(original).toString("base64");
    const phaseImage=fs.readFileSync(originalPhase).toString("base64");
    await page.setViewportSize({width:1600,height:1200});
    await page.setContent('<style>body{margin:0;font:18px Arial}.row{display:flex;align-items:flex-start;gap:12px}.col{width:50%}img{max-width:100%}</style><h2>ABB original diagram 3-8 | INTERN prototype: konfiguration 1</h2><div class="row"><div class="col"><img src="data:image/png;base64,'+phaseImage+'"><img src="data:image/png;base64,'+image+'"></div><div class="col"><img src="data:image/png;base64,'+prototype.toString('base64')+'"><p>Ufuldstaendig prototype - ikke en indstillingsanvisning.</p></div></div>');
    await page.screenshot({path:path.join(screenshots,"sammenligning.png"),fullPage:true});
    assert.deepStrictEqual(errors, []);
    console.log("Prototype: sample, neutral, tider, P0, hardware, ukendt OFF og mobil: PASS");
  } finally { await browser.close(); }
}
run().catch((error) => { console.error(error); process.exitCode = 1; });
