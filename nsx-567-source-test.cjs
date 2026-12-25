"use strict";
const {chromium} = require("playwright-core");
const {pathToFileURL} = require("url");
const path = require("path");
const assert = require("assert");
const isd = Array.from({length:18}, (_, i) => 1.5 + i * 0.5);
const ii = (max) => Array.from({length:(max-1.5)*2+1}, (_,i) => 1.5+i*0.5);
(async () => {
  const browser = await chromium.launch({executablePath:"C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",headless:true});
  try {
    const page = await browser.newPage();
    await page.route("**/api/stats",route=>route.fulfill({status:200,contentType:"application/json",body:"{}"}));
    const errors = [];
    page.on("pageerror", e=>errors.push(e.message));
    await page.goto(process.argv[2] || pathToFileURL(path.resolve("test.html")).href);
    await page.selectOption("#brand",{label:"Schneider Electric"});
    await page.selectOption("#series",{label:"ComPacT NSX"});
    const dialCases = await page.evaluate(() => {
      const s = DATA.find(x => x.brand === "Schneider Electric" && x.series === "ComPacT NSX");
      return s.relays.filter(r => /^MicroLogic [56]\.[23] E$/.test(r.name)).flatMap(r =>
        s.frames.filter(f => r.frames.includes(f.frame)).flatMap(f =>
          r.ratingsByFrame[f.frame].map(n => ({name:r.name, frame:f.frame, rating:n,
            values:settingValues(r.io,f,n).map(x => Math.round(x*n))}))));
    });
    const dialByRating = {
      40:[18,20,23,25,28,32,36,40], 100:[40,45,50,55,63,70,80,90,100],
      160:[63,70,80,90,100,110,125,150,160], 250:[100,110,125,140,175,200,225,250],
      400:[160,180,200,230,250,280,320,360,400], 630:[250,280,320,400,450,500,630],
    };
    assert(dialCases.length > 0);
    for (const c of dialCases) assert.deepStrictEqual(c.values,dialByRating[c.rating],`${c.name}/${c.frame}/${c.rating}`);
    for (const [frame,relay,rating,max] of [
      ["NSX100","MicroLogic 5.2 E",100,15],
      ["NSX160","MicroLogic 6.2 E",160,15],
      ["NSX250","MicroLogic Vigi 7.2 E-AL",250,12],
      ["NSX400","MicroLogic 5.3 E",400,12],
      ["NSX630","MicroLogic 6.3 E",630,11],
      ["NSX630","MicroLogic Vigi 7.3 E",570,null],
    ]) {
      await page.selectOption("#frame",{label:frame});
      await page.selectOption("#relay",{label:relay});
      await page.selectOption("#rating",{label:rating+"A"});
      const actual = await page.evaluate(() => ({
        dial:settingValues(R().io,F(),rating()).map(v => Math.round(v*rating())),
        tr:settingValues(R().tr,F(),rating()),
        isd:settingValues(R().isd,F(),rating()),
        ii:settingValues(R().ii,F(),rating()),
        tsd:tsdSetting(R().tsd,F(),rating()).options.map(o=>o.value),
      }));
      assert.deepStrictEqual(actual.tr,[0.5,1,2,4,8,16],relay+" tr");
      assert.deepStrictEqual(actual.isd,isd,relay+" Isd");
      if (max === null) assert.deepStrictEqual(actual.ii,["Uafklaret: Schneider angiver både 11 og 12 × In som øvre Ii-grænse"],relay+" Ii");
      else assert.deepStrictEqual(actual.ii,ii(max),relay+" Ii");
      if (relay === "MicroLogic Vigi 7.2 E-AL")
        assert.deepStrictEqual(actual.dial,[100,110,125,140,175,200,225,250]);
      if (relay === "MicroLogic Vigi 7.3 E") {
        assert.deepStrictEqual(actual.dial,[250,280,320,350,400,450,500,570]);
        assert(await page.locator("#copy").isDisabled());
        assert((await page.evaluate(()=>documentationMissingForCurrentSelection())).some(s=>s.includes("Nedre grænse for Ir-finjustering")));
        for (const pole of ["3P", "4P"]) {
          await page.selectOption("#poles",{label:pole});
          assert.deepStrictEqual(await page.evaluate(()=>settingValues(R().ii,F(),rating())),["Uafklaret: Schneider angiver både 11 og 12 × In som øvre Ii-grænse"]);
          assert.match(await page.locator("#output").innerText(),/Uafklaret: Schneider angiver både 11 og 12/);
          assert(await page.locator("#copy").isDisabled());
          assert((await page.evaluate(()=>documentationMissingForCurrentSelection())).some(x=>x.includes("11 og 12")));
          const writes=await page.evaluate(async()=>{
            let count=0;
            Object.defineProperty(navigator,"clipboard",{configurable:true,value:{writeText:async()=>{count++;}}});
            await document.getElementById("copy").onclick();
            return count;
          });
          assert.strictEqual(writes,0,"unresolved Ii cannot be copied");
        }
      }
      assert.strictEqual(actual.tsd.length,9,relay+" tsd");
    }
    await page.selectOption("#frame",{label:"NSX100"});
    await page.selectOption("#relay",{label:"MicroLogic 5.2 E"});
    await page.selectOption("#rating",{label:"100A"});
    await page.fill("#desired","100"); await page.locator("#desired").dispatchEvent("change");
    await page.fill("#ikmin","0,82"); await page.locator("#ikmin").dispatchEvent("change");
    const output = await page.locator("#output").innerText();
    assert.match(output,/Isd-drejeknap: 7 × Ir/);
    assert.match(output,/Isd: 6,5 × Ir = 650A/);
    await page.fill("#desired","92"); await page.locator("#desired").dispatchEvent("change");
    const fine = await page.locator("#output").innerText();
    assert.match(fine,/Ir-drejeknap: 100A/);
    assert.match(fine,/Ir: 92A \(keypad-finjustering/);
    await page.selectOption("#frame",{label:"NSX400"});
    await page.selectOption("#relay",{label:"MicroLogic 5.3 E"});
    await page.selectOption("#rating",{label:"400A"});
    await page.fill("#desired","273"); await page.locator("#desired").dispatchEvent("change");
    const fine273 = await page.locator("#output").innerText();
    assert.match(fine273,/Ir-drejeknap: 280A/);
    assert.match(fine273,/Ir: 273A \(keypad-finjustering/);
    for (const [frame,relay,rating,wanted,dial] of [
      ["NSX250","MicroLogic 5.2 E",250,145,175],
      ["NSX250","MicroLogic 6.2 E",250,145,175],
      ["NSX250","MicroLogic Vigi 7.2 E-AL",250,145,175],
      ["NSX630","MicroLogic 5.3 E",630,355,400],
      ["NSX630","MicroLogic 6.3 E",630,565,630],
    ]) {
      await page.selectOption("#frame",{label:frame});
      await page.selectOption("#relay",{label:relay});
      await page.selectOption("#rating",{label:rating+"A"});
      await page.fill("#desired",String(wanted)); await page.locator("#desired").dispatchEvent("change");
      const text=await page.locator("#output").innerText();
      assert(text.includes(`Ir-drejeknap: ${dial}A`),text);
      assert(text.includes(`Ir: ${wanted}A`),text);
      assert.match(text,/producentkilderne er uenige/);
      assert(await page.locator("#copy").isDisabled());
    }
    await page.selectOption("#frame",{label:"NSX100"});
    await page.selectOption("#relay",{label:"MicroLogic 5.2 E"});
    await page.selectOption("#rating",{label:"100A"});
    await page.selectOption("#poles",{label:"4P"});
    assert(await page.locator("#copy").isDisabled());
    assert.match(await page.locator("#output").innerText(),/Neutral: Vælg faktisk neutralindstilling/);
    assert.match(await page.locator("#output").innerText(),/OSN er ikke fuldt modelleret/);
    await page.selectOption("#poles",{label:"3P"});
    await page.selectOption("#relay",{label:"MicroLogic 6.2 E"});
    assert(await page.locator("#copy").isDisabled());
    assert.match(await page.locator("#output").innerText(),/G: Ig\/tg er ikke modelleret/);
    await page.selectOption("#relay",{label:"MicroLogic 5.2 E"});
    await page.selectOption("#rating",{label:"40A"});
    assert(await page.locator("#copy").isDisabled());
    assert.deepStrictEqual(await page.evaluate(()=>settingValues(R().ii,F(),rating())),ii(15));
    await page.selectOption("#relay",{label:"MicroLogic 6.2 E"});
    await page.selectOption("#rating",{label:"40A"});
    assert.deepStrictEqual(await page.evaluate(()=>settingValues(R().ii,F(),rating())),ii(15));
    assert.deepStrictEqual(errors,[]);
    console.log("NSX 5/6/7 tr, Isd, tsd, Ii, common dial positions and source-conflict guard: PASS");
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
