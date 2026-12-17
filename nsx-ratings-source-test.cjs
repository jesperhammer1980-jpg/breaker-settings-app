"use strict";
const {chromium}=require("playwright-core");
const {pathToFileURL}=require("url");
const path=require("path");
const assert=require("assert");

(async()=>{
  const browser=await chromium.launch({executablePath:"C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",headless:true});
  try {
    const page=await browser.newPage();
    await page.route("**/api/stats",route=>route.fulfill({status:200,contentType:"application/json",body:"{}"}));
    const errors=[];
    page.on("pageerror",e=>errors.push(e.message));
    await page.goto(process.argv[2] || pathToFileURL(path.resolve("test.html")).href);
    const relays=await page.evaluate(()=>DATA.find(s=>s.series==="ComPacT NSX").relays.map(r=>({name:r.name,ratings:r.ratingsByFrame})));
    const model=Object.fromEntries(relays.map(r=>[r.name,r.ratings]));
    const small={NSX100:[40,100],NSX160:[40,100,160],NSX250:[40,100,160,250]};
    const vigiSmall={NSX100:[100],NSX160:[100,160],NSX250:[100,160,250]};
    for (const n of ["MicroLogic 2.2","MicroLogic 5.2 E","MicroLogic 6.2 E"]) assert.deepStrictEqual(model[n],small,n);
    assert.deepStrictEqual(model["MicroLogic Vigi 4.2"],small);
    assert.deepStrictEqual(model["MicroLogic Vigi 7.2 E-AL"],vigiSmall);
    assert.deepStrictEqual(model["MicroLogic 2.3"],{NSX400:[250,400],NSX630:[250,400,630]});
    for (const n of ["MicroLogic 5.3 E","MicroLogic 6.3 E"]) assert.deepStrictEqual(model[n],{NSX400:[400],NSX630:[400,630]},n);
    for (const n of ["MicroLogic Vigi 4.3","MicroLogic Vigi 7.3 E"]) assert.deepStrictEqual(model[n],{NSX400:[400],NSX630:[400,570]},n);
    await page.selectOption("#brand",{label:"Schneider Electric"});
    await page.selectOption("#series",{label:"ComPacT NSX"});
    for (const frame of ["NSX100","NSX160","NSX250"]) {
      await page.selectOption("#frame",{label:frame});
      await page.selectOption("#relay",{label:"MicroLogic Vigi 4.2"});
      await page.selectOption("#rating",{label:"40A"});
      const actual=await page.evaluate(()=>({io:settingValues(R().io,F(),rating()).map(v=>Math.round(v*rating())),ii:ratingSetting(R().iiByRating,F(),rating())}));
      assert.deepStrictEqual(actual.io,[18,20,23,25,28,32,36,40]);
      assert.strictEqual(actual.ii,"600A");
      for (const pole of ["3P","4P"]) {
        await page.selectOption("#poles",{label:pole});
        await page.fill("#desired","20"); await page.locator("#desired").dispatchEvent("change");
        const out=await page.locator("#output").innerText();
        assert.match(out,/MicroLogic Vigi 4\.2 40A/);
        assert.match(out,/Ir:.*20\s*A/);
        assert.match(out,/Ii:.*600\s*A/);
        if (pole === "4P") {
          assert(await page.locator('#nsxNeutralChoice option[value="half"]').isDisabled());
          await page.evaluate(()=>{const el=document.querySelector("#nsxNeutralChoice");el.value="half";el.dispatchEvent(new Event("change",{bubbles:true}));});
          assert.strictEqual(await page.locator("#nsxNeutralChoice").inputValue(),"");
          assert(await page.locator("#copy").isDisabled());
          await page.selectOption("#nsxNeutralChoice","full");
          assert.match(await page.locator("#output").innerText(),/4P 4D/);
          await page.selectOption("#nsxNeutralChoice","off");
          assert.match(await page.locator("#output").innerText(),/Neutral: OFF/);
        }
      }
      await page.selectOption("#rating",{label:"100A"});
      assert(!(await page.locator('#nsxNeutralChoice option[value="half"]').isDisabled()));
    }
    await page.selectOption("#frame",{label:"NSX630"});
    for (const relay of ["MicroLogic Vigi 4.3","MicroLogic 5.3 E","MicroLogic 6.3 E","MicroLogic Vigi 7.3 E"]) {
      await page.selectOption("#relay",{label:relay});
      for (const pole of ["3P","4P"]) {
        await page.selectOption("#poles",{label:pole});
        await page.selectOption("#rating",{label:"400A"});
        await page.fill("#desired","273"); await page.locator("#desired").dispatchEvent("change");
        const out=await page.locator("#output").innerText();
        assert(out.includes(`${relay} 400A`),`${relay} ${pole}: ${out}`);
        if(relay!=="MicroLogic Vigi 4.3") assert.match(out,/Ir:.*273\s*A/,relay);
        else assert.doesNotMatch(out,/Ir:.*FEJL/,relay);
      }
    }
    assert.deepStrictEqual(errors,[]);
    console.log("NSX source rating tables: 10 relays; Vigi 4.2/40A across NSX100/160/250 and NSX630/400A across four relays, 3P/4P: PASS");
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
