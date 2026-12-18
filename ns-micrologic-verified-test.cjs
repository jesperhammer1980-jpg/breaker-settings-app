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
    page.on("pageerror", e => errors.push(e.message));
    await page.goto(pathToFileURL(path.resolve("test.html")).href);
    await page.selectOption("#brand",{label:"Schneider Electric"});
    await page.selectOption("#series",{label:"ComPacT NS"});
    await page.selectOption("#frame",{label:"NS800"});
    await page.selectOption("#relay",{label:"MicroLogic 2.0"});
    await page.selectOption("#poles",{label:"3P"});
    await page.fill("#desired","640"); await page.locator("#desired").dispatchEvent("change");
    await page.fill("#ikmin","10"); await page.locator("#ikmin").dispatchEvent("change");
    await page.locator("#ikmin").blur();
    const steps = await page.evaluate(() => ({ir:R().ir,tr:R().tr,isd:R().isd,ii:R().ii,tsd:R().tsd}));
    assert.deepStrictEqual(steps.ir,[0.4,0.5,0.6,0.7,0.8,0.9,0.95,0.98,1]);
    assert.deepStrictEqual(steps.tr,[0.5,1,2,4,8,12,16,20,24]);
    assert.deepStrictEqual(steps.isd,[1.5,2,2.5,3,4,5,6,8,10]);
    assert.strictEqual(steps.ii,undefined);
    assert.strictEqual(steps.tsd,undefined);
    for (const relay of ["MicroLogic 5.0","MicroLogic 6.0","MicroLogic 7.0"]) {
      await page.selectOption("#relay",{label:relay});
      const current = await page.evaluate(() => ({ir:R().ir,tr:R().tr,isd:R().isd,tsd:tsdSetting(R().tsd,F(),rating())}));
      assert.deepStrictEqual(current.ir,steps.ir,relay+" standard plug");
      assert.deepStrictEqual(current.tr,steps.tr,relay+" tr");
      assert.deepStrictEqual(current.isd,steps.isd,relay+" Isd");
      assert.strictEqual(current.tsd.options.length,9,relay+" tsd");
      assert.strictEqual(current.tsd.reference,"10 x Ir",relay+" tsd reference");
    }
    await page.selectOption("#relay",{label:"MicroLogic 2.0"});
    assert.match(await page.locator("#output").innerText(),/Isd-funktion: Momentan kortslutningsbeskyttelse/);
    assert(!/tsd:/.test(await page.locator("#output").innerText()));
    assert(await page.locator("#copy").isDisabled());
    assert.deepStrictEqual(await page.locator("#irSettings button").evaluateAll(nodes=>nodes.map(x=>x.dataset.irSetting)),["standard","lower","upper"]);
    await page.locator('#irSettings button[data-ir-setting="lower"]').click();
    assert.match(await page.locator('#irSettings button[data-ir-setting="lower"]').getAttribute("class"), /active/);
    await page.locator("#nsPlugConfirm").check();
    assert(await page.locator("#copy").isDisabled());
    assert.match(await page.locator("#output").innerText(), /tr reference:.*0,7 s.*0,5 s/);
    await page.selectOption("#trChoice", "1");
    assert(await page.locator("#copy").isEnabled());
    await page.evaluate(() => Object.defineProperty(navigator,"clipboard",{configurable:true,value:{writeText:async text => { window.__copied = text; }}}));
    await page.locator("#copy").click();
    assert.match(await page.evaluate(() => window.__copied), /Isd-funktion: Momentan kortslutningsbeskyttelse/);
    await page.fill("#ikmax","12"); await page.locator("#ikmax").dispatchEvent("change");
    await page.locator("#ikmax").blur();
    assert(await page.locator("#nsPlugConfirm").isChecked());
    await page.locator('#irSettings button[data-ir-setting="standard"]').click();
    assert.match(await page.locator('#irSettings button[data-ir-setting="standard"]').getAttribute("class"), /active/);
    assert(!(await page.locator("#nsPlugConfirm").isChecked()));
    assert(await page.locator("#copy").isDisabled());
    await page.locator("#nsPlugConfirm").check();
    await page.selectOption("#poles",{label:"4P"});
    assert(await page.locator("#copy").isDisabled());
    assert.match(await page.locator("#output").innerText(),/Neutral: Ikke identificeret/);
    await page.selectOption("#poles",{label:"3P"});
    for (const [relay,description] of [["MicroLogic 6.0",/Ig\/tg er ikke modelleret/],["MicroLogic 7.0",/sensor er ikke modelleret/]]) {
      await page.selectOption("#relay",{label:relay});
      await page.locator("#nsPlugConfirm").check();
      assert(await page.locator("#copy").isDisabled());
      assert.match(await page.locator("#output").innerText(),description);
    }
    assert.deepStrictEqual(errors,[]);
    console.log("ComPacT NS MicroLogic 2/6/7, plug confirmation and neutral: PASS");
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
