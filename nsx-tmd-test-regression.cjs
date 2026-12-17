"use strict";
const { chromium } = require("playwright-core");
const { pathToFileURL } = require("url");
const path = require("path");
const assert = require("assert");

const steps = {
  16:[11,13,14,16], 25:[18,20,23,25], 32:[22,26,29,32], 40:[28,32,36,40], 50:[35,40,45,50],
  63:[44,50,57,63], 80:[56,64,72,80], 100:[70,80,90,100],
  125:[88,100,113,125], 160:[112,128,144,160],
  200:[140,160,180,200], 250:[175,200,225,250],
};
(async () => {
  const browser = await chromium.launch({executablePath:"C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",headless:true});
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    await page.route("**/api/stats**", route => route.fulfill({status:200,contentType:"application/json",body:"{}"}));
    await page.goto(process.env.TEST_URL || pathToFileURL(path.resolve("test.html")).href);
    await page.selectOption("#brand", {label:"Schneider Electric"});
    await page.selectOption("#series", {label:"ComPacT NSX"});
    for (const [frame, ratings] of [["NSX100",[16,25,32,40,50,63,80,100]],["NSX160",[32,40,50,63,80,100,125,160]],["NSX250",[63,80,100,125,160,200,250]]]) {
      await page.selectOption("#frame", {label:frame});
      await page.selectOption("#relay", {label:"TM-D"});
      assert.deepStrictEqual(await page.locator("#rating option").allTextContents(), ratings.map(rating => rating + "A"));
      for (const rating of ratings) {
        await page.selectOption("#rating", {label:rating+"A"});
        if (frame === "NSX250" && [63,80,125].includes(rating)) {
          const value = {63:500, 80:640, 125:1250}[rating];
          assert.match(await page.locator("#rows").innerText(), new RegExp(`${value}\\s*A`));
          assert.match(await page.locator("#output").innerText(), new RegExp(`Ii: ${value}\\s*A`));
        }
        if (rating === 32 || rating === 50) {
          const value = rating === 32 ? 400 : 500;
          assert.match(await page.locator("#output").innerText(), new RegExp("Ii: "+value+"A"));
        }
        for (const pole of ["3P", "4P"]) {
          await page.selectOption("#poles", {label:pole});
          if (pole === "4P") {
            assert(await page.locator("#copy").isDisabled());
            assert.match(await page.locator("#output").innerText(), /Neutral: Ikke identificeret/);
          } else {
            assert.doesNotMatch(await page.locator("#output").innerText(), /Neutral: Ikke identificeret/);
          }
          for (const value of steps[rating]) {
          await page.fill("#desired", String(value));
          await page.locator("#desired").dispatchEvent("change");
          const result = await page.evaluate(() => {
            const factors = settingValues(R().ir, F(), rating());
            const result = best([rating()], factors, parseDk(st.desired));
            return { result, output:document.querySelector("#output").textContent };
          });
          assert.strictEqual(result.result.value, value, frame+" "+rating+" -> "+value);
            assert.match(result.output, new RegExp("Ir: "+value+"A"));
          }
        }
        for (let i = 1; i < steps[rating].length; i++) {
          await page.fill("#desired", String(steps[rating][i] - 0.1).replace(".",","));
          await page.locator("#desired").dispatchEvent("change");
          assert.match(await page.locator("#output").innerText(), new RegExp("Ir: "+steps[rating][i-1]+"A"));
        }
        await page.fill("#desired", String(steps[rating][0] - 0.1).replace(".",","));
        await page.locator("#desired").dispatchEvent("change");
        assert.match(await page.locator("#output").innerText(), /Ir: FEJL/);
      }
    }
    await page.selectOption("#frame", {label:"NSX100"});
    await page.selectOption("#relay", {label:"TM-D"});
    await page.selectOption("#rating", {label:"100A"});
    await page.fill("#desired", "89");
    await page.locator("#desired").dispatchEvent("change");
    assert.match(await page.locator("#output").innerText(), /Ir: 80A/);
    await page.selectOption("#method", {label:"Minimum settings"});
    await page.fill("#desired", "80");
    await page.locator("#desired").dispatchEvent("change");
    assert.match(await page.locator("#output").innerText(), /Ir: 80A/);
    await page.selectOption("#frame", {label:"NSX250"});
    await page.selectOption("#relay", {label:"TM-D"});
    await page.selectOption("#rating", {label:"200A"});
    await page.fill("#desired", "200");
    await page.locator("#desired").dispatchEvent("change");
    assert.match(await page.locator("#output").innerText(), /Ii: 10 × In = 2000A/);
    await page.selectOption("#rating", {label:"250A"});
    await page.fill("#desired", "250");
    await page.locator("#desired").dispatchEvent("change");
    assert.match(await page.locator("#output").innerText(), /Ii: 9 × In = 2250A/);
    await page.fill("#ikmin", "0,1");
    await page.locator("#ikmin").dispatchEvent("change");
    assert.match(await page.locator("#output").innerText(), /Ii: FEJL/);
    assert(await page.locator("#copy").isDisabled());
    assert.deepStrictEqual(errors, []);
    console.log("NSX TM-D documented Ir steps, below-minimum and 89 A: PASS");
  } finally { await browser.close(); }
})().catch(e => {console.error(e);process.exitCode=1;});
