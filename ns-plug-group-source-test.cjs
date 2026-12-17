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
    await page.selectOption("#brand",{label:"Schneider Electric"});
    await page.selectOption("#series",{label:"ComPacT NS"});
    const result=await page.evaluate(()=>{
      const expected={standard:[0.4,0.5,0.6,0.7,0.8,0.9,0.95,0.98,1],lower:[0.4,0.45,0.5,0.55,0.6,0.65,0.7,0.75,0.8],upper:[0.8,0.82,0.85,0.88,0.9,0.92,0.95,0.98,1]};
      const change=(id,value)=>{const el=document.getElementById(id);el.value=value;el.dispatchEvent(new Event("change",{bubbles:true}));};
      const failures=[];
      const types=S().irSettingTypes;
      if(JSON.stringify(types.map(o=>o.id))!==JSON.stringify(Object.keys(expected))) failures.push("plug types");
      for(const opt of types) if(JSON.stringify(opt.ir)!==JSON.stringify(expected[opt.id])) failures.push([opt.id,"settings"]);
      let count=0;
      for(const frame of [...document.querySelectorAll("#frame option")].map(o=>o.value)) {
        change("frame",frame);
        for(const relay of [...document.querySelectorAll("#relay option")].map(o=>o.value)) {
          change("relay",relay);
          for(const id of Object.keys(expected)) {
            const button=document.querySelector(`#irSettings button[data-ir-setting="${id}"]`);
            if(!button) {failures.push([frame,relay,id,"missing"]);continue;}
            button.click(); count++;
            if(st.irSetting!==id || !document.querySelector(`#irSettings button[data-ir-setting="${id}"]`).classList.contains("active")) failures.push([frame,relay,id,"not active"]);
            if(document.getElementById("nsPlugConfirm").checked || !document.getElementById("copy").disabled) failures.push([frame,relay,id,"confirmation"]);
          }
        }
      }
      return {count,failures};
    });
    assert.deepStrictEqual(result.failures,[]);
    assert.strictEqual(result.count,96);
    assert.deepStrictEqual(errors,[]);
    console.log(`ComPacT NS IEC standard/low/high plugs: 4 relay groups, 8 frames, ${result.count} selections and confirmation guard: PASS`);
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
