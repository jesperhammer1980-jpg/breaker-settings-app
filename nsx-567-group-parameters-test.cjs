"use strict";
const { chromium } = require("playwright-core");
const { pathToFileURL } = require("url");
const path = require("path");
const assert = require("assert");
const stepped = (start, end) => Array.from({ length: Math.round((end - start) * 2) + 1 }, (_, i) => start + i / 2);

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
      ["NSX100", ["MicroLogic 5.2 E", "MicroLogic 6.2 E", "MicroLogic Vigi 7.2 E-AL"]],
      ["NSX160", ["MicroLogic 5.2 E", "MicroLogic 6.2 E", "MicroLogic Vigi 7.2 E-AL"]],
      ["NSX250", ["MicroLogic 5.2 E", "MicroLogic 6.2 E", "MicroLogic Vigi 7.2 E-AL"]],
      ["NSX400", ["MicroLogic 5.3 E", "MicroLogic 6.3 E", "MicroLogic Vigi 7.3 E"]],
      ["NSX630", ["MicroLogic 5.3 E", "MicroLogic 6.3 E", "MicroLogic Vigi 7.3 E"]],
    ]) {
      await page.selectOption("#frame", { label: frame });
      for (const relay of relays) {
        await page.selectOption("#relay", { label: relay });
        for (const label of await page.locator("#rating option").allTextContents()) {
          const n = Number.parseInt(label, 10);
          await page.selectOption("#rating", { label });
          await page.locator("#desired").fill(String(n));
          await page.locator("#desired").dispatchEvent("change");
          for (const poles of ["3P", "4P"]) {
            if (await page.locator("#poles option").filter({hasText:poles}).isDisabled()) continue;
            await page.selectOption("#poles", { label: poles });
            const data = await page.evaluate(() => ({
              tr: settingValues(R().tr, F(), rating()),
              isd: settingValues(R().isd, F(), rating()),
              ii: settingValues(R().ii, F(), rating()),
              tsd: tsdSetting(R().tsd, F(), rating()).options.map(option => option.value),
            }));
            assert.deepStrictEqual(data.tr, [0.5, 1, 2, 4, 8, 16]);
            assert.deepStrictEqual(data.isd, stepped(1.5, 10));
            assert.deepStrictEqual(data.ii, n === 570 && relay === "MicroLogic Vigi 7.3 E"
              ? ["Uafklaret: Schneider angiver både 11 og 12 × In som øvre Ii-grænse"]
              : stepped(1.5, n <= 160 ? 15 : n === 630 ? 11 : 12));
            assert.deepStrictEqual(data.tsd, [
              "0 s - I²t OFF", "0,1 s - I²t OFF", "0,2 s - I²t OFF", "0,3 s - I²t OFF", "0,4 s - I²t OFF",
              "0,1 s - I²t ON", "0,2 s - I²t ON", "0,3 s - I²t ON", "0,4 s - I²t ON",
            ]);
            const output = await page.locator("#output").innerText();
            assert.match(output, /tr:/);
            assert.match(output, /tsd:/);
            assert.match(output, /Ii:/);
            if (poles === "4P") assert(await page.locator("#copy").isDisabled());
            count++;
          }
        }
      }
    }
    assert.deepStrictEqual(errors, []);
    console.log(`NSX MicroLogic 5/6/7: ${count} modelled frame/rating/pole parameter and documentation cases PASS`);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
