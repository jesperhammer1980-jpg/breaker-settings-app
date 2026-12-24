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
          await page.selectOption("#rating", { label });
          await page.locator("#desired").fill(String(Number.parseInt(label, 10)));
          await page.locator("#desired").dispatchEvent("change");
          for (const poles of ["3P", "4P"]) {
            if (await page.locator("#poles option").filter({hasText:poles}).isDisabled()) continue;
            await page.selectOption("#poles", { label: poles });
            for (const method of ["Calculated settings", "Minimum settings"]) {
              await page.selectOption("#method", { label: method });
              const rows = await page.locator("#rows tr td:first-child").allTextContents();
              const output = await page.locator("#output").innerText();
              assert(!rows.includes("Io"), `${frame}/${relay}/${label}/${poles}/${method}`);
              assert.doesNotMatch(output, /^Io\s*:/m);
              assert.match(output, /Ir-drejeknap:/);
              count++;
            }
          }
        }
      }
    }
    await page.selectOption("#frame", { label: "NSX100" });
    await page.selectOption("#relay", { label: "MicroLogic 2.2" });
    await page.selectOption("#rating", { label: "100A" });
    await page.locator("#desired").fill("100");
    await page.locator("#desired").dispatchEvent("change");
    assert.match(await page.locator("#output").innerText(), /^Io:/m);
    await page.selectOption("#series", { label: "MasterPact MTZ" });
    for (const frame of ["MTZ1", "MTZ2", "MTZ3"]) {
      await page.selectOption("#frame", { label: frame });
      for (const label of await page.locator("#rating option").allTextContents()) {
        const n = Number.parseInt(label, 10);
        await page.selectOption("#rating", { label });
        await page.locator("#desired").fill(String(n));
        await page.locator("#desired").dispatchEvent("change");
        for (const poles of ["3P", "4P"]) {
          await page.selectOption("#poles", { label: poles });
          for (const method of ["Calculated settings", "Minimum settings"]) {
            await page.selectOption("#method", { label: method });
            const rows = await page.locator("#rows tr td:first-child").allTextContents();
            assert(!rows.includes("Io"));
            assert.doesNotMatch(await page.locator("#output").innerText(), /^Io\s*:/m);
            assert(await page.locator("#copy").isDisabled());
            count++;
          }
        }
      }
    }
    await page.selectOption("#frame", { label: "MTZ1" });
    await page.selectOption("#rating", { label: "1000A" });
    await page.selectOption("#method", { label: "Calculated settings" });
    await page.locator("#desired").fill("873");
    await page.locator("#desired").dispatchEvent("change");
    for (const id of ["mtzQuick", "mtzFine"]) {
      await page.locator(`#irSettings button[data-ir-setting="${id}"]`).click();
      assert.doesNotMatch(await page.locator("#output").innerText(), /^Io\s*:/m);
    }
    assert.deepStrictEqual(errors, []);
    console.log(`Schneider NSX 5/6/7 and MTZ X: ${count} modelled frame/rating/pole cases; no separate Io, 2.2 positive control and MTZ Quick/Fine PASS`);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
