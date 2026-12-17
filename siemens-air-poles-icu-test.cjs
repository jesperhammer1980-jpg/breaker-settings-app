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
    for (const [series, frames, relays] of [
      ["3WA", ["3WA11 Size 1", "3WA12 Size 2", "3WA13 Size 3"], ["ETU300 LSI", "ETU300 LSIG", "ETU600 LSI", "ETU600 LSIG"]],
      ["3WL", ["3WL Size I", "3WL Size II", "3WL Size III"], ["ETU15B", "ETU25B", "ETU27B", "ETU45B", "ETU55B", "ETU76B"]],
    ]) {
      await page.selectOption("#series", { label: series });
      for (const frame of frames) {
        await page.selectOption("#frame", { label: frame });
        for (const relay of relays) {
          if (frame === "3WL Size III" && relay === "ETU15B") continue;
          await page.selectOption("#relay", { label: relay });
          assert.deepStrictEqual(await page.locator("#poles option").allTextContents(), ["3P", "4P"]);
          for (const poles of ["3P", "4P"]) {
            await page.selectOption("#poles", { label: poles });
            assert((await page.locator("#output").innerText()).includes(poles));
            assert(await page.locator("#copy").isDisabled());
            if (frame === "3WL Size III") {
              const icu = poles === "3P" ? 150 : 130;
              await page.selectOption("#cls", { label: `C (${icu}kA)` });
              await page.locator("#ikmax").fill("140");
              await page.locator("#ikmax").dispatchEvent("input");
              assert.strictEqual(await page.locator("#chipClass").innerText(), `Icu: ${icu} kA`);
              assert.strictEqual(await page.locator("#warning").isVisible(), poles === "4P");
              await page.selectOption("#cls", { label: "B (Icu uafklaret)" });
              assert.match(await page.locator("#output").innerText(), /Icu: Uafklaret/);
              assert(await page.locator("#copy").isDisabled());
            }
          }
        }
      }
    }
    assert.deepStrictEqual(errors, []);
    console.log("3WA/3WL: ten relay groups, 3P/4P inventory; 3WL C pole-dependent Icu and B uncertainty: PASS");
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
