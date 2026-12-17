"use strict";
const { chromium } = require("playwright-core");
const { pathToFileURL } = require("url");
const path = require("path");
const assert = require("assert");
const expected = { 40:600, 100:1500, 160:2400, 250:3000, 400:4800, 570:6900, 630:6900 };

(async () => {
  const browser = await chromium.launch({ executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe", headless: true });
  try {
    const page = await browser.newPage();
    await page.route("**/api/stats**", route => route.fulfill({ status: 200, contentType: "application/json", body: "{}" }));
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.goto(process.env.TEST_URL || pathToFileURL(path.resolve("test.html")).href);
    await page.selectOption("#brand", { label: "Schneider Electric" });
    await page.selectOption("#series", { label: "ComPacT NSX" });
    let count = 0;
    for (const [frame, relays] of [
      ["NSX100", ["MicroLogic 2.2", "MicroLogic Vigi 4.2"]],
      ["NSX160", ["MicroLogic 2.2", "MicroLogic Vigi 4.2"]],
      ["NSX250", ["MicroLogic 2.2", "MicroLogic Vigi 4.2"]],
      ["NSX400", ["MicroLogic 2.3", "MicroLogic Vigi 4.3"]],
      ["NSX630", ["MicroLogic 2.3", "MicroLogic Vigi 4.3"]],
    ]) {
      await page.selectOption("#frame", { label: frame });
      for (const relay of relays) {
        await page.selectOption("#relay", { label: relay });
        const ratings = await page.locator("#rating option").allTextContents();
        for (const label of ratings) {
          const rating = Number.parseInt(label, 10);
          assert(expected[rating], `${frame} ${relay} ${label}`);
          await page.selectOption("#rating", { label });
          await page.locator("#desired").fill(String(rating));
          await page.locator("#desired").dispatchEvent("change");
          for (const poles of ["3P", "4P"]) {
            await page.selectOption("#poles", { label: poles });
            const text = await page.locator("#output").innerText();
            assert.match(text, new RegExp(`Ii: ${expected[rating]}\\s*A`), `${frame} ${relay} ${label} ${poles}: ${text}`);
            assert.doesNotMatch(text, /6930\s*A/);
            count++;
          }
        }
      }
    }
    assert.deepStrictEqual(errors, []);
    console.log(`NSX MicroLogic 2.2/2.3/Vigi 4.2/4.3: ${count} modelled frame/rating/pole fixed-Ii documentation cases PASS`);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
