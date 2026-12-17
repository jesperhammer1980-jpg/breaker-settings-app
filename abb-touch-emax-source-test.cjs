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
    await page.selectOption("#brand",{label:"ABB"});
    let total=0;
    for (const series of ["Tmax XT", "Emax 2"]) {
      await page.selectOption("#series",{label:series});
      const result=await page.evaluate((series)=>{
        const change=(id,value)=>{const el=document.getElementById(id);el.value=value;el.dispatchEvent(new Event("change",{bubbles:true}));};
        let count=0;
        const failures=[];
        for(const frame of [...document.querySelectorAll("#frame option")].map(o=>o.value)) {
          change("frame",frame);
          for(const relay of [...document.querySelectorAll("#relay option")].map(o=>o.value)) {
            change("relay",relay);
            const name=document.querySelector("#relay").selectedOptions[0].textContent;
            if(series==="Tmax XT" && !["Ekip Touch","Ekip Hi-Touch"].includes(name)) continue;
            for(const rating of [...document.querySelectorAll("#rating option")].map(o=>o.value)) {
              change("rating",rating);
              for(const pole of [...document.querySelectorAll("#poles option")].map(o=>o.value)) {
                change("poles",pole); count++;
                if(!document.getElementById("copy").disabled) failures.push([frame,name,rating,pole]);
              }
            }
          }
        }
        return {count,failures};
      },series);
      total+=result.count;
      assert.deepStrictEqual(result.failures,[]);
    }
    await page.selectOption("#series",{label:"Emax 2"});
    await page.selectOption("#frame",{label:"E1.2"});
    await page.selectOption("#relay",{label:"Ekip Touch"});
    await page.selectOption("#rating",{label:"800A"});
    await page.fill("#desired","400"); await page.locator("#desired").dispatchEvent("change");
    await page.fill("#ikmin","10"); await page.locator("#ikmin").dispatchEvent("change");
    await page.fill("#ikmax","2"); await page.locator("#ikmax").dispatchEvent("change");
    assert.match(await page.locator("#output").innerText(),/ABB parameterinkonsistens: I2 ≥ I3/);
    assert(await page.locator("#copy").isDisabled());
    await page.selectOption("#brand",{label:"Schneider Electric"});
    await page.selectOption("#series",{label:"ComPacT NSX"});
    await page.selectOption("#frame",{label:"NSX100"});
    for (const relay of ["MicroLogic 5.2 E", "MicroLogic 6.2 E"]) {
      await page.selectOption("#relay",{label:relay});
      await page.selectOption("#rating",{label:"100A"});
      await page.selectOption("#poles",{label:"3P"});
      await page.fill("#desired","80"); await page.locator("#desired").dispatchEvent("change");
      await page.fill("#ikmin","3"); await page.locator("#ikmin").dispatchEvent("change");
      await page.fill("#ikmax","15"); await page.locator("#ikmax").dispatchEvent("change");
      assert(await page.locator("#copy").isDisabled(), relay);
      assert.match(await page.locator("body").innerText(),/Mulig ekstern neutraltransformer/);
    }
    assert.deepStrictEqual(errors,[]);
    console.log(`ABB Touch/Emax 2: ${total} modelled combinations, copy block and I2 >= I3; Schneider 5/6 3P ENCT copy block: PASS`);
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
