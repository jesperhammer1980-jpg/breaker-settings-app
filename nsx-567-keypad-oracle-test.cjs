"use strict";
const {chromium} = require("playwright-core");
const {pathToFileURL} = require("url");
const path = require("path");
const assert = require("assert");

// DOCA0188EN-03 long-time table and distribution curves, pp. 63 and 173-175.
// The 250/630 A dials below are the common subset of conflicting sources.
const cases = [
  {name:"MicroLogic 5.2 E",frame:"NSX100",rating:100,min:36,dials:[40,45,50,55,63,70,80,90,100]},
  {name:"MicroLogic 6.2 E",frame:"NSX160",rating:100,min:36,dials:[40,45,50,55,63,70,80,90,100]},
  {name:"MicroLogic Vigi 7.2 E-AL",frame:"NSX250",rating:100,min:36,dials:[40,45,50,55,63,70,80,90,100]},
  ...["MicroLogic 5.2 E","MicroLogic 6.2 E","MicroLogic Vigi 7.2 E-AL"].map(name=>({name,frame:"NSX250",rating:250,min:90,dials:[100,110,125,140,175,200,225,250]})),
  ...["MicroLogic 5.3 E","MicroLogic 6.3 E","MicroLogic Vigi 7.3 E"].map(name=>({name,frame:"NSX400",rating:400,min:100,dials:[160,180,200,230,250,280,320,360,400]})),
  ...["MicroLogic 5.3 E","MicroLogic 6.3 E"].map(name=>({name,frame:"NSX630",rating:630,min:225,dials:[250,280,320,400,450,500,630]})),
];

(async () => {
  const browser = await chromium.launch({executablePath:"C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",headless:true});
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror",error=>errors.push(error.message));
    await page.route("**/api/stats**",route=>route.abort());
    await page.goto(process.argv[2] || pathToFileURL(path.resolve("test.html")).href);
    const result = await page.evaluate((cases) => {
      const failures = [];
      let comparisons = 0;
      const series = DATA.find(s=>s.brand === "Schneider Electric" && s.series === "ComPacT NSX");
      for (const c of cases) {
        const relay = series.relays.find(r=>r.name === c.name);
        const frame = series.frames.find(f=>f.frame === c.frame);
        const dials = settingValues(relay.io,frame,c.rating).map(v=>settingAmpValue(v*c.rating));
        if (JSON.stringify(dials)!==JSON.stringify(c.dials)) failures.push([c.name,c.rating,"dial",dials]);
        const cfg = fineIrConfig(relay.irFine,c.frame,c.rating);
        if (cfg?.min !== c.min || cfg?.step !== 1) failures.push([c.name,c.rating,"range",cfg]);
        const factors = settingValues(relay.ir,frame,c.rating,[1]);
        for (let tenth=c.min*10-10; tenth<=c.rating*10+10; tenth++) {
          const desired=tenth/10;
          const actual=bestDialOrFineIr(dials,factors,cfg,desired);
          if (desired<c.min) {
            if (!actual?.error || actual.minValue!==c.min) failures.push([c.name,c.rating,desired,"minimum",actual]);
          } else {
            const expected=Math.min(c.rating,Math.floor(desired));
            const expectedBase=c.dials.find(x=>x>=expected);
            if (actual?.error || actual.value!==expected || actual.base!==expectedBase || actual.value>desired)
              failures.push([c.name,c.rating,desired,"oracle",expected,expectedBase,actual]);
          }
          comparisons++;
        }
      }
      return {comparisons,failures:failures.slice(0,20),failureCount:failures.length};
    },cases);
    assert.strictEqual(result.failureCount,0,JSON.stringify(result.failures));
    await page.selectOption("#brand",{label:"Schneider Electric"});
    await page.selectOption("#series",{label:"ComPacT NSX"});
    for (const relay of ["MicroLogic 5.3 E","MicroLogic 6.3 E","MicroLogic Vigi 7.3 E"]) {
      await page.selectOption("#frame",{label:"NSX400"});
      await page.selectOption("#relay",{label:relay});
      await page.selectOption("#rating",{label:"400A"});
      await page.fill("#ikmin","3,1");
      await page.locator("#ikmin").dispatchEvent("change");
      for (const method of ["Calculated settings","Minimum settings"]) {
        await page.selectOption("#method",{label:method});
        await page.fill("#desired","273");
        await page.locator("#desired").dispatchEvent("change");
        const output=await page.locator("#output").innerText();
        assert.match(output,/Ir-drejeknap: 280A/,relay);
        assert.match(output,/Ir: 273A \(keypad-finjustering/,relay);
        assert.match(output,/Isd: 9 × Ir = 2457A/,relay);
      }
    }
    assert.deepStrictEqual(errors,[]);
    console.log(`NSX 5/6/7 keypad: ${cases.length} scoped relay/rating cases, ${result.comparisons} independent threshold checks and six UI/Isd checks PASS`);
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
