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
    const result = await page.evaluate(() => {
      const failures = [];
      let comparisons = 0;
      const bases = [40,100,125,250,400,630,800,1250,1600];
      const factors = [0.4,0.5,0.7,0.8,0.9,0.95,0.98,1];
      for (const base of bases) for (const factor of factors) {
        const point = settingAmpValue(base * factor);
        for (const delta of [-0.0000005,0,0.0000005]) {
          const desired = point + delta;
          const dial = best([base],factors,desired);
          if (!dial.error && dial.value > desired) failures.push(["dial",base,factor,desired,dial]);
          if (delta === 0 && (dial.error || dial.value !== point)) failures.push(["exact",base,factor,desired,dial]);
          comparisons++;
        }
      }
      for (const base of [100,250,400,630]) for (const step of [0.1,0.5,1]) {
        const minimum = 0.4 * base;
        for (const n of [0,1,2,10]) for (const delta of [-0.0000005,0,0.0000005]) {
          const desired = minimum + n * step + delta;
          const fine = bestFineIr([base],{min:minimum,step},desired);
          if (!fine.error && (fine.value > desired || fine.value > base)) failures.push(["fine",base,step,desired,fine]);
          if (delta === 0 && desired <= base && (fine.error || Math.abs(fine.value - desired) > 1e-8)) failures.push(["fine exact",base,step,desired,fine]);
          comparisons++;
        }
      }
      return {comparisons,failures};
    });
    assert.deepStrictEqual(result.failures,[]);
    await page.selectOption("#brand",{label:"Schneider Electric"});
    await page.selectOption("#series",{label:"ComPacT NSX"});
    for (const test of [
      {frame:"NSX100",relay:"TM-D",rating:"100A",below:"89,9999995",expect:/Ir: 80A/,exact:"90",exactExpect:/Ir: 90A/},
      {frame:"NSX100",relay:"MicroLogic 2.2",rating:"40A",below:"39,9999995",expect:/Ir: 0,98 × Io = 39,2A/,exact:"40",exactExpect:/Ir: 1 × Io = 40A/},
      {frame:"NSX400",relay:"MicroLogic 5.3 E",rating:"400A",below:"272,9999995",expect:/Ir: 272A/,exact:"273",exactExpect:/Ir: 273A/},
    ]) {
      for (const [id,label] of [["frame",test.frame],["relay",test.relay],["rating",test.rating],["poles","3P"]]) await page.selectOption(`#${id}`,{label});
      for (const [desired,expected] of [[test.below,test.expect],[test.exact,test.exactExpect]]) {
        await page.fill("#desired",desired);
        await page.locator("#desired").dispatchEvent("change");
        assert.match(await page.locator("#output").innerText(),expected,`${test.relay} ${desired}`);
      }
    }
    await page.selectOption("#series",{label:"MasterPact MTZ"});
    await page.selectOption("#frame",{label:"MTZ1"});
    await page.selectOption("#rating",{label:"1000A"});
    await page.fill("#desired","999,9999995");
    await page.locator("#desired").dispatchEvent("change");
    await page.locator('#irSettings button[data-ir-setting="mtzQuick"]').click();
    assert.match(await page.locator("#output").innerText(),/Ir:.*980\s*A/);
    await page.locator('#irSettings button[data-ir-setting="mtzFine"]').click();
    assert.match(await page.locator("#output").innerText(),/Ir:.*999\s*A/);
    await page.fill("#desired","1000");
    await page.locator("#desired").dispatchEvent("change");
    assert.match(await page.locator("#output").innerText(),/Ir:.*1000\s*A/);
    await page.selectOption("#brand",{label:"ABB"});
    await page.selectOption("#series",{label:"Tmax XT"});
    await page.selectOption("#frame",{label:"XT5"});
    await page.selectOption("#relay",{label:"TMA"});
    await page.selectOption("#rating",{label:"400A"});
    await page.fill("#desired","339,9999995");
    await page.locator("#desired").dispatchEvent("change");
    assert.match(await page.locator("#output").innerText(),/I1:.*280\s*A/);
    await page.fill("#desired","340");
    await page.locator("#desired").dispatchEvent("change");
    assert.match(await page.locator("#output").innerText(),/I1:.*340\s*A/);
    await page.selectOption("#brand",{label:"Siemens"});
    await page.selectOption("#series",{label:"3VA"});
    await page.selectOption("#frame",{label:"3VA23 400"});
    await page.selectOption("#relay",{label:"ETU850 LSI"});
    await page.selectOption("#rating",{label:"400A"});
    await page.fill("#desired","272,9999995");
    await page.locator("#desired").dispatchEvent("change");
    assert.match(await page.locator("#output").innerText(),/Ir:.*272\s*A/);
    await page.fill("#desired","273");
    await page.locator("#desired").dispatchEvent("change");
    assert.match(await page.locator("#output").innerText(),/Ir:.*273\s*A/);
    assert.deepStrictEqual(errors,[]);
    console.log(`Ir strict-limit: ${result.comparisons} dial/fine boundaries; NSX, MTZ Quick/Fine, ABB TMA and Siemens ETU850 UI cases: PASS`);
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
