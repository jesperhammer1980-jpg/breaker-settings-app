"use strict";
const { chromium } = require("playwright-core");
const { pathToFileURL } = require("url");
const path = require("path");
const assert = require("assert");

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
      await page.selectOption("#relay",{label:"MicroLogic Vigi 4.2"});
      await page.selectOption("#rating",{label:"40A"});
      await page.selectOption("#poles",{label:"4P"});
      await page.fill("#desired","40");
      await page.locator("#desired").dispatchEvent("change");
      if (!await page.evaluate(()=>st.rcdEnabled)) await page.click("#rcdToggle");
      await page.selectOption("#rcdSensitivity",{label:"OFF"});
      assert(await page.locator('#nsxNeutralChoice option[value="half"]').isDisabled());
      for (const choice of ["off","full"]) {
        await page.selectOption("#nsxNeutralChoice",choice);
        assert(await page.locator("#copy").isDisabled());
        assert.match(await page.locator("#documentationWarning").innerText(),/producentkilderne er uenige om 50 % neutral/);
        assert.match(await page.locator("#output").innerText(),/Neutral, kildeforskel:.*uenige/);
      }
      await page.selectOption("#poles",{label:"3P"});
      assert.doesNotMatch(await page.locator("#output").innerText(),/Neutral, kildeforskel/);
      await page.selectOption("#rating",{label:"100A"});
      await page.selectOption("#poles",{label:"4P"});
      await page.fill("#desired","100");
      await page.locator("#desired").dispatchEvent("change");
      if (!await page.evaluate(()=>st.rcdEnabled)) await page.click("#rcdToggle");
      await page.selectOption("#rcdSensitivity",{label:"OFF"});
      await page.selectOption("#nsxNeutralChoice","half");
      assert.doesNotMatch(await page.locator("#output").innerText(),/Neutral, kildeforskel/);
      assert(await page.locator("#copy").isEnabled());
    }
    assert.deepStrictEqual(errors,[]);
    console.log("Vigi 4.2 40 A: 3 frames, OFF/full and RCD OFF guarded; 3P and 100 A controls: PASS");
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
