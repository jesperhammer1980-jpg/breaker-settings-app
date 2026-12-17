"use strict";
const { chromium } = require("playwright-core");
const { pathToFileURL } = require("url");
const path = require("path");
const assert = require("assert");

(async () => {
  const browser = await chromium.launch({
    executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    headless: true,
  });
  try {
    const page = await browser.newPage();
    await page.route("**/api/stats", route => route.fulfill({status:200, contentType:"application/json", body:"{}"}));
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(process.argv[2] || pathToFileURL(path.resolve("test.html")).href);
    await page.selectOption("#brand", { label: "Schneider Electric" });
    await page.selectOption("#series", { label: "ComPacT NSXm" });
    for (const [frame, ratings] of [["NSXm63", ["25A", "50A"]], ["NSXm160", ["100A", "160A"]]]) {
      await page.selectOption("#frame", { label: frame });
      await page.selectOption("#relay", { label: "MicroLogic 4.1" });
      for (const rating of ratings) {
        await page.selectOption("#rating", { label: rating });
        for (const method of ["Calculated settings", "Minimum settings"]) {
          await page.selectOption("#method", { label: method });
          const result = await page.evaluate(() => {
            const values = settingValues(R().isd, F(), rating());
            const row = Array.from(document.querySelectorAll("#rows tr")).find((tr) => tr.cells[0]?.textContent.trim() === "Isd");
            return { values, row: row?.innerText, output: document.querySelector("#output").textContent, ir: document.querySelector("#rows").innerText };
          });
          assert.deepStrictEqual(result.values, [1.5, 2, 3, 4, 5, 6, 7, 8, 10]);
          assert.match(result.row, /× Ir = .*A/);
          assert.match(result.output, /Isd: .*× Ir = .*A/);
          assert(!result.row.includes("1,5 ... 10 x Ir"));
        }
        await page.selectOption("#poles", {label:"4P"});
        assert.match(await page.locator("#output").innerText(), /Neutral: Vælg faktisk neutralindstilling/);
        assert.match(await page.locator("#output").innerText(), /Produktvariant: Frame- og produktvariant er ikke entydigt identificeret/);
        assert(await page.locator("#copy").isDisabled());
        await page.selectOption("#poles", {label:"3P"});
      }
    }
    await page.selectOption("#frame", { label: "NSXm63" });
    await page.selectOption("#relay", { label: "MicroLogic 4.1" });
    await page.selectOption("#rating", { label: "25A" });
    await page.selectOption("#method", { label: "Calculated settings" });
    await page.fill("#ikmin", "0,1");
    await page.locator("#ikmin").dispatchEvent("change");
    assert.match(await page.locator("#output").innerText(), /Isd: 3 × Ir = 75A/);
    await page.fill("#ikmin", "0,02");
    await page.locator("#ikmin").dispatchEvent("change");
    assert.match(await page.locator("#output").innerText(), /Isd:.*FEJL/);
    assert((await page.evaluate(() => st.documentationIssues.length)) > 0);
    await page.fill("#ikmin", "3,1");
    await page.locator("#ikmin").dispatchEvent("change");
    await page.selectOption("#relay", { label: "TM-D" });
    await page.selectOption("#rating", { label: "16A" });
    assert.match(await page.locator("#output").innerText(), /Ii: 500A/);
    for (const [frame, ratings] of [["NSXm63",[16,25,32,40,50,63]],["NSXm160",[80,100,125,160]]]) {
      await page.selectOption("#frame", {label:frame});
      await page.selectOption("#relay", {label:"TM-D"});
      for (const n of ratings) {
        await page.selectOption("#rating", {label:n+"A"});
        for (const pole of ["3P","4P"]) {
          await page.selectOption("#poles", {label:pole});
          await page.fill("#desired", String(n));
          await page.locator("#desired").dispatchEvent("change");
          assert.match(await page.locator("#output").innerText(), new RegExp("Ir: "+n+"A"));
          if (pole === "4P") assert(await page.locator("#copy").isDisabled());
          const min = Math.round(n * 0.7 * 1000) / 1000;
          await page.fill("#desired", String(min).replace(".",","));
          await page.locator("#desired").dispatchEvent("change");
          const actual = await page.evaluate(() => best([rating()], settingValues(R().ir, F(), rating()), parseDk(st.desired)));
          assert.strictEqual(actual.value, min);
        }
      }
    }
    await page.selectOption("#frame", {label:"NSXm63"});
    await page.selectOption("#relay", {label:"TM-D"});
    await page.selectOption("#rating", { label: "20A" });
    assert.match(await page.locator("#output").innerText(), /Ikke dokumenteret/);
    assert(await page.locator("#copy").isDisabled());
    await page.selectOption("#frame", { label: "NSXm160" });
    await page.selectOption("#relay", { label: "TM-D" });
    await page.selectOption("#rating", {label:"160A"});
    await page.selectOption("#poles", {label:"4P"});
    await page.fill("#desired", "160");
    await page.locator("#desired").dispatchEvent("change");
    assert.match(await page.locator("#output").innerText(), /Neutral: Ikke afklaret/);
    assert(await page.locator("#copy").isDisabled());
    await page.selectOption("#poles", {label:"3P"});
    for (const value of [112,128,144,160]) {
      await page.fill("#desired", String(value));
      await page.locator("#desired").dispatchEvent("change");
      assert.match(await page.locator("#output").innerText(), new RegExp("Ir: "+value+"A"));
      assert.match(await page.locator("#rows").innerText(), new RegExp("Ir\\s+112A - "+value+"A - 160A"));
      assert(await page.locator("#copy").isEnabled());
    }
    await page.evaluate(() => {
      window.__copied = "";
      Object.defineProperty(navigator, "clipboard", {value: {writeText: async (value) => { window.__copied = value; }}, configurable: true});
    });
    await page.locator("#copy").click();
    assert.match(await page.evaluate(() => window.__copied), /Ir: 160A/);
    await page.fill("#desired", "136");
    await page.locator("#desired").dispatchEvent("change");
    assert.match(await page.locator("#output").innerText(), /136A.*ikke verificeret/i);
    assert(await page.locator("#copy").isDisabled());
    await page.selectOption("#rating", { label: "125A" });
    await page.fill("#desired", "125");
    await page.locator("#desired").dispatchEvent("change");
    assert.match(await page.locator("#output").innerText(), /Ir: 125A/);
    await page.selectOption("#rating", { label: "80A" });
    await page.fill("#desired", "70");
    await page.locator("#desired").dispatchEvent("change");
    assert.match(await page.locator("#output").innerText(), /70A.*ikke verificeret/i);
    assert(await page.locator("#copy").isDisabled());
    assert.deepStrictEqual(errors, []);
    console.log("NSXm 4.1 four ratings, both methods, TM-D and unsupported rating: PASS");
  } finally { await browser.close(); }
})().catch((e) => { console.error(e); process.exitCode = 1; });
