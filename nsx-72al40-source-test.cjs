"use strict";
const { chromium } = require("playwright-core");
const { pathToFileURL } = require("url");
const path = require("path");
const assert = require("assert");

// Schneider 2021 substitution guide p.45: LV433898 / C1047A040, 4P 40 A.
(async () => {
  const browser = await chromium.launch({executablePath:"C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",headless:true});
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror",e=>errors.push(e.message));
    await page.route("**/api/stats**",route=>route.abort());
    await page.goto(process.argv[2] || pathToFileURL(path.resolve("test.html")).href);
    await page.selectOption("#brand",{label:"Schneider Electric"});
    await page.selectOption("#series",{label:"ComPacT NSX"});
    for (const frame of ["NSX100","NSX160","NSX250"]) {
      await page.selectOption("#frame",{label:frame});
      await page.selectOption("#relay",{label:"MicroLogic Vigi 7.2 E-AL"});
      await page.selectOption("#rating",{label:"100A"});
      await page.selectOption("#poles",{label:"3P"});
      await page.selectOption("#rating",{label:"40A"});
      assert.strictEqual(await page.locator("#poles option:checked").innerText(),"4P",frame);
      assert(await page.locator('#poles option').filter({hasText:"3P"}).isDisabled(),frame);
      await page.evaluate(() => { const el=document.querySelector("#poles"); el.options[0].disabled=false; el.value=el.options[0].value; el.dispatchEvent(new Event("change",{bubbles:true})); });
      assert.strictEqual(await page.locator("#poles option:checked").innerText(),"4P",`${frame} forced 3P`);
      assert(await page.locator('#nsxNeutralChoice option[value="half"]').isDisabled(),frame);
      await page.selectOption("#nsxNeutralChoice","full");
      if (!(await page.evaluate(() => st.rcdEnabled))) await page.click("#rcdToggle");
      await page.selectOption("#rcdSensitivity",{label:"OFF"});
      for (const method of ["Calculated settings","Minimum settings"]) {
        await page.selectOption("#method",{label:method});
        assert(await page.locator("#copy").isDisabled(),`${frame} ${method}`);
        assert.match(await page.locator("#documentationWarning").innerText(),/Vigi 7\.2 E-AL 40 A/);
        assert.match(await page.locator("#output").innerText(),/Fejlstrømsalarm/);
      }
      await page.selectOption("#rating",{label:"100A"});
      assert(!(await page.locator('#poles option').filter({hasText:"3P"}).isDisabled()),frame);
      await page.selectOption("#poles",{label:"3P"});
      assert.strictEqual(await page.locator("#poles option:checked").innerText(),"3P",frame);
      assert.doesNotMatch(await page.locator("#documentationWarning").innerText(),/Vigi 7\.2 E-AL 40 A/);
    }
    assert.deepStrictEqual(errors,[]);
    console.log("MicroLogic 7.2 E-AL: 40 A 4P on 3 frames, both methods, neutral, alarm, copy guard and 100 A return: PASS");
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
