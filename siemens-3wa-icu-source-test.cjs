"use strict";
const { chromium } = require("playwright-core");
const { pathToFileURL } = require("url");
const path = require("path");
const assert = require("assert");

(async () => {
  const browser = await chromium.launch({ executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe", headless: true });
  try {
    const page = await browser.newPage();
    await page.route("**/api/stats**", route => route.fulfill({ status: 200, contentType: "application/json", body: "{}" }));
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    await page.goto(process.env.TEST_URL || pathToFileURL(path.resolve("test.html")).href);
    await page.selectOption("#brand", { label: "Siemens" });
    await page.selectOption("#series", { label: "3WA" });
    await page.selectOption("#frame", { label: "3WA13 Size 3" });
    for (const relay of ["ETU300 LSI", "ETU300 LSIG", "ETU600 LSI", "ETU600 LSIG", "ETU600 LSIG Hi-Z"]) {
      await page.selectOption("#relay", { label: relay });
      for (const [poles, icu] of [["3P", 150], ["4P", 130]]) {
        await page.selectOption("#poles", { label: poles });
        await page.selectOption("#cls", { label: `C (${icu}kA)` });
        await page.locator("#ikmax").fill("140");
        await page.locator("#ikmax").dispatchEvent("input");
        assert.strictEqual(await page.locator("#chipClass").innerText(), `Icu: ${icu} kA`);
        assert.strictEqual(await page.locator("#warning").isVisible(), poles === "4P");
        assert.strictEqual(await page.locator("#copy").isDisabled(), true);
        await page.selectOption("#cls", { label: "E (Icu uafklaret)" });
        assert.match(await page.locator("#chipClass").innerText(), /uafklaret/i);
        assert.match(await page.locator("#output").innerText(), /Icu: Uafklaret/);
        assert.strictEqual(await page.locator("#copy").isDisabled(), true);
      }
    }
    assert.deepStrictEqual(errors, []);
    console.log("3WA13: all five relays, C 3P/4P Icu and warning, E uncertainty and copy block: PASS");
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
