"use strict";
const { chromium } = require("playwright-core");
const { pathToFileURL } = require("url");
const path = require("path");
const assert = require("assert");

(async () => {
  const browser = await chromium.launch({ executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe", headless: true });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    await page.route("**/api/stats**", route => route.abort());
    await page.goto(process.argv[2] || pathToFileURL(path.resolve("test.html")).href);
    await page.selectOption("#brand", { label: "Schneider Electric" });
    await page.selectOption("#series", { label: "ComPacT NSX" });
    let checks = 0;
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
        for (const rating of await page.locator("#rating option").allTextContents()) {
          await page.selectOption("#rating", { label: rating });
          if (await page.locator("#poles option").filter({hasText:"3P"}).isDisabled()) continue;
          await page.selectOption("#poles", { label: "3P" });
          for (const method of ["Calculated settings", "Minimum settings"]) {
            await page.selectOption("#method", { label: method });
            const output = await page.locator("#output").innerText();
            const row = await page.locator("#rows tr").filter({ has: page.locator("td", { hasText: /^Neutral$/ }) }).innerText();
            if (relay.includes("Vigi 7.")) {
              assert.match(output, /Neutral: Separat neutraloverstrømsbeskyttelse via ENCT er ikke angivet for MicroLogic 7 3P/);
              assert.match(row, /ikke angivet for MicroLogic 7 3P/);
            } else {
              assert.match(output, /Neutral: Eventuel ekstern neutraltransformer \(ENCT\) og dens indstillinger er ikke identificeret/);
              assert.match(row, /ENCT/);
              assert(await page.locator("#copy").isDisabled());
            }
            checks++;
          }
          await page.selectOption("#poles", { label: "4P" });
          assert.doesNotMatch(await page.locator("#output").innerText(), /Neutral: Eventuel ekstern neutraltransformer/);
          assert(await page.locator("#copy").isDisabled());
        }
      }
    }
    assert.deepStrictEqual(errors, []);
    console.log(`NSX 5/6/7: ${checks} modelled 3P neutral and method cases, ENCT scope and copy guard: PASS`);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
