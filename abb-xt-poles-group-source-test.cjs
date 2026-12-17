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
    await page.selectOption("#series",{label:"Tmax XT"});
    const result=await page.evaluate(()=>{
      const groups=["Ekip Dip LS/I","Ekip Dip LIG","Ekip Dip LSI","Ekip Dip LSIG","Ekip Touch","Ekip Hi-Touch"];
      const change=(id,value)=>{const el=document.getElementById(id);el.value=value;el.dispatchEvent(new Event("change",{bubbles:true}));};
      let count=0;
      const failures=[],seen={};
      for(const frame of [...document.querySelectorAll("#frame option")].map(o=>o.value)) {
        change("frame",frame);
        for(const opt of [...document.querySelectorAll("#relay option")].map(o=>({value:o.value,name:o.textContent.trim()}))) {
          if(!groups.includes(opt.name)) continue;
          change("relay",opt.value);
          seen[opt.name]=(seen[opt.name]||0)+1;
          for(const rating of [...document.querySelectorAll("#rating option")].map(o=>o.value)) {
            change("rating",rating);
            const poles=[...document.querySelectorAll("#poles option")].map(o=>o.textContent.trim());
            if(poles.join("|")!=="3P|4P") failures.push([frame,opt.name,rating,"poles",poles]);
            for(const pole of [...document.querySelectorAll("#poles option")].map(o=>({value:o.value,label:o.textContent.trim()}))) {
              change("poles",pole.value); count++;
              if(!document.getElementById("output").textContent.includes(pole.label)) failures.push([frame,opt.name,rating,pole.label,"output"]);
              if(["Ekip Touch","Ekip Hi-Touch"].includes(opt.name) && !document.getElementById("copy").disabled) failures.push([frame,opt.name,rating,pole.label,"copy"]);
            }
          }
        }
      }
      return {count,failures,seen};
    });
    assert.deepStrictEqual(result.failures,[]);
    assert.deepStrictEqual(result.seen,{"Ekip Dip LS/I":5,"Ekip Dip LSI":5,"Ekip Dip LIG":5,"Ekip Dip LSIG":5,"Ekip Touch":4,"Ekip Hi-Touch":4});
    assert.strictEqual(result.count,248);
    assert.deepStrictEqual(errors,[]);
    console.log(`ABB Tmax XT: 6 relay groups, 248 modelled frame/rating/pole combinations and Touch copy guard: PASS`);
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
