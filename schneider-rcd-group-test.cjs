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
    const delays = ["0 ms", "60 ms", "150 ms", "500 ms", "1 s"];
    let checked = 0;
    for (const [frame, relay, ratings] of [
      ["NSX250", "MicroLogic Vigi 4.2", [40, 100, 160, 250]],
      ["NSX630", "MicroLogic Vigi 4.3", [400, 570]],
      ["NSX250", "MicroLogic Vigi 7.2 E-AL", [100, 160, 250]],
      ["NSX630", "MicroLogic Vigi 7.3 E", [400, 570]],
    ]) {
      await page.selectOption("#series", { label: "ComPacT NSX" });
      await page.selectOption("#frame", { label: frame });
      await page.selectOption("#relay", { label: relay });
      for (const rating of ratings) {
        await page.selectOption("#rating", { label: `${rating}A` });
        await page.selectOption("#poles", { label: "3P" });
        await page.click("#rcdToggle");
        const expected = rating < 400
          ? ["30 mA", "100 mA", "300 mA", "500 mA", "1 A", "3 A", "5 A", "OFF"]
          : ["300 mA", "500 mA", "1 A", "3 A", "5 A", "10 A", "OFF"];
        assert.deepStrictEqual(await page.locator("#rcdSensitivity option").allTextContents(), expected, `${relay} ${rating}`);
        for (const sensitivity of expected) {
          await page.selectOption("#rcdSensitivity", { label: sensitivity });
          const output = await page.locator("#output").innerText();
          assert(output.includes(`Følsomhed: ${sensitivity}`), `${relay} ${rating} ${sensitivity}`);
          if (sensitivity === "OFF") {
            assert(await page.locator("#rcdDelayWrap").isHidden());
            assert(!output.includes("Forsinkelse:"));
          } else {
            const expectedDelays = sensitivity === "30 mA" ? ["0 ms"] : delays;
            assert.deepStrictEqual(await page.locator("#rcdDelay option").allTextContents(), expectedDelays);
            for (const delay of expectedDelays) {
              await page.selectOption("#rcdDelay", { label: delay });
              assert((await page.locator("#output").innerText()).includes(`Forsinkelse: ${delay}`));
              checked++;
            }
          }
        }
        if (relay.includes("E-AL")) assert.match(await page.locator("#output").innerText(), /ingen automatisk udkobling/i);
        await page.click("#rcdToggle");
      }
    }
    await page.selectOption("#series", { label: "ComPacT NSXm" });
    for (const [frame, ratings] of [["NSXm63", [25, 50]], ["NSXm160", [100, 160]]]) {
      await page.selectOption("#frame", { label: frame });
      await page.selectOption("#relay", { label: "MicroLogic 4.1" });
      for (const rating of ratings) {
        await page.selectOption("#rating", { label: `${rating}A` });
        await page.selectOption("#poles", { label: "3P" });
        await page.click("#rcdToggle");
        assert(await page.locator("#copy").isDisabled());
        for (const [type, sensitivities] of [["A", ["30 mA", "100 mA", "300 mA", "500 mA", "1 A"]], ["AC", ["30 mA", "100 mA", "300 mA", "1 A", "3 A", "5 A"]]]) {
          await page.selectOption("#rcdType", { label: type });
          assert.deepStrictEqual(await page.locator("#rcdSensitivity option").allTextContents(), sensitivities);
          for (const sensitivity of sensitivities) {
            await page.selectOption("#rcdSensitivity", { label: sensitivity });
            const expectedDelays = sensitivity === "30 mA" ? ["0 ms"] : delays;
            assert.deepStrictEqual(await page.locator("#rcdDelay option").allTextContents(), expectedDelays);
            for (const delay of expectedDelays) {
              await page.selectOption("#rcdDelay", { label: delay });
              const output = await page.locator("#output").innerText();
              assert(output.includes(`Følsomhed: ${sensitivity}`) && output.includes(`Type: ${type}`) && output.includes(`Forsinkelse: ${delay}`));
              checked++;
            }
          }
        }
        await page.click("#rcdToggle");
      }
    }
    assert.deepStrictEqual(errors, []);
    console.log(`Schneider RCD group: ${checked} sensitivity/delay combinations checked; PASS`);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
