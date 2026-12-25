"use strict";
const {chromium} = require("playwright-core");
const {pathToFileURL} = require("url");
const path = require("path");
const assert = require("assert");

(async () => {
  const browser = await chromium.launch({executablePath:"C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",headless:true});
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    await page.route("**/api/stats**", route => route.abort());
    await page.addInitScript(() => {
      window.__copied = "";
      Object.defineProperty(navigator, "clipboard", {value:{writeText:async (value) => {window.__copied=value;}}, configurable:true});
    });
    await page.goto(pathToFileURL(path.resolve("test.html")).href);
    await page.selectOption("#brand", {label:"Schneider Electric"});
    await page.selectOption("#series", {label:"ComPacT NSX"});
    const cases = [
      ["NSX100","MicroLogic 2.2",[40,100]],
      ["NSX160","MicroLogic 2.2",[40,100,160]],
      ["NSX250","MicroLogic 2.2",[40,100,160,250]],
      ["NSX400","MicroLogic 2.3",[250,400]],
      ["NSX630","MicroLogic 2.3",[250,400,630]],
    ];
    for (const [frame,relay,ratings] of cases) for (const n of ratings) {
      await page.selectOption("#frame", {label:frame});
      await page.selectOption("#relay", {label:relay});
      await page.selectOption("#rating", {label:n+"A"});
      await page.fill("#desired", String(n));
      await page.locator("#desired").dispatchEvent("change");
      await page.selectOption("#poles", {label:"3P"});
      assert(await page.locator("#nsxNeutralPanel").isHidden());
      await page.selectOption("#poles", {label:"4P"});
      assert(await page.locator("#nsxNeutralPanel").isVisible());
      assert(await page.locator("#copy").isDisabled());
      assert.match(await page.locator("#output").innerText(), /Neutral: Vælg/);
      for (const [choice,label] of [["off","4P 3D"],["half","3D + N/2"],["full","4P 4D"]]) {
        await page.selectOption("#nsxNeutralChoice", choice);
        const iiConflict = relay === "MicroLogic 2.3" && n === 630;
        assert.strictEqual(await page.locator("#copy").isDisabled(), iiConflict);
        const output = await page.locator("#output").innerText();
        assert(output.includes("Neutral: " + label) || (choice === "off" && output.includes("Neutral: OFF (" + label)));
        if (!iiConflict) {
          await page.locator("#copy").click();
          assert.strictEqual(await page.evaluate(() => window.__copied), await page.locator("#output").textContent());
        }
        if (choice !== "off") {
          const expected = await page.evaluate((choice) => {
            const actualIr = best([ ...settingValues(R().io,F(),rating()).map(v => settingAmpValue(v * rating())) ], settingValues(R().ir,F(),rating()), parseDk(st.desired));
            const actualIsd = under(settingValues(R().isd,F(),rating()), actualIr.value, parseDk(st.ikmin)*800);
            const factor = choice === "half" ? 0.5 : 1;
            return { ir:fmtA(actualIr.value*factor), isd:fmtA(actualIsd.value*factor) };
          }, choice);
          assert(output.includes("Ir,N = "+expected.ir));
          assert(output.includes("Isd,N = "+expected.isd));
        }
      }
      await page.selectOption("#poles", {label:"3P"});
      await page.selectOption("#poles", {label:"4P"});
      assert.strictEqual(await page.locator("#nsxNeutralChoice").inputValue(), "");
      assert(await page.locator("#copy").isDisabled());
    }
    assert.deepStrictEqual(errors,[]);
    console.log("NSX MicroLogic 2.2/2.3: neutral choices and reset: PASS");
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
