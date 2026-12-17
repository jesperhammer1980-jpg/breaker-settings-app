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
    await page.selectOption("#series",{label:"Emax 2"});
    const result=await page.evaluate(()=>{
      const change=(id,value)=>{const el=document.getElementById(id);el.value=value;el.dispatchEvent(new Event("change",{bubbles:true}));};
      let count=0;
      const failures=[];
      for (const frame of [...document.querySelectorAll("#frame option")].map(o=>o.value)) {
        change("frame",frame);
        const names=[...document.querySelectorAll("#relay option")].map(o=>o.textContent.trim()).sort();
        if (names.join("|")!==["Ekip Dip","Ekip Hi-Touch","Ekip Touch"].join("|")) failures.push([frame,"relays",names]);
        for (const relay of [...document.querySelectorAll("#relay option")].map(o=>o.value)) {
          change("relay",relay);
          for (const rating of [...document.querySelectorAll("#rating option")].map(o=>o.value)) {
            change("rating",rating);
            const poles=[...document.querySelectorAll("#poles option")].map(o=>o.textContent.trim());
            if (poles.join("|")!=="3P|4P") failures.push([frame,relay,rating,"poles",poles]);
            for(const pole of [...document.querySelectorAll("#poles option")].map(o=>o.value)) {
              change("poles",pole); count++;
              if (!document.getElementById("copy").disabled) failures.push([frame,relay,rating,pole,"copy enabled"]);
            }
          }
        }
      }
      return {count,failures};
    });
    assert.deepStrictEqual(result.failures,[]);
    assert.strictEqual(result.count,96);
    assert.deepStrictEqual(errors,[]);
    console.log(`ABB Emax 2 Ekip Dip/Touch/Hi-Touch: 3P/4P and copy guard across ${result.count} modelled combinations: PASS`);
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
