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
    const data=await page.evaluate(()=>DATA.filter(s=>s.brand==="Siemens" && ["3VA","3WA","3WL"].includes(s.series)).map(s=>({series:s.series,relays:s.relays.map(r=>({name:r.name,hasIo:Object.hasOwn(r,"io")}))})));
    assert.strictEqual(data.reduce((n,s)=>n+s.relays.length,0),17);
    assert(data.every(s=>s.relays.every(r=>!r.hasIo)));
    await page.selectOption("#brand",{label:"Siemens"});
    let count=0;
    for (const series of ["3VA","3WA","3WL"]) {
      await page.selectOption("#series",{label:series});
      const result=await page.evaluate(()=>{
        const change=(id,value)=>{const el=document.getElementById(id);el.value=value;el.dispatchEvent(new Event("change",{bubbles:true}));};
        let count=0;
        const failures=[];
        for(const frame of [...document.querySelectorAll("#frame option")].map(o=>o.value)) {
          change("frame",frame);
          for(const relay of [...document.querySelectorAll("#relay option")].map(o=>o.value)) {
            change("relay",relay);
            for(const rating of [...document.querySelectorAll("#rating option")].map(o=>o.value)) {
              change("rating",rating);
              for(const pole of [...document.querySelectorAll("#poles option")].map(o=>o.value)) {
                change("poles",pole); count++;
                const out=document.getElementById("output").textContent;
                if(/^Io\s*:/im.test(out) || [...document.querySelectorAll("#rows tr")].some(row=>row.firstElementChild?.textContent.trim()==="Io")) failures.push([frame,relay,rating,pole]);
              }
            }
          }
        }
        return {count,failures};
      });
      assert.deepStrictEqual(result.failures,[]);
      count+=result.count;
    }
    assert.deepStrictEqual(errors,[]);
    console.log(`Siemens 3VA/3WA/3WL standard overload has no separate Io: 17 relay types, ${count} modelled frame/rating/pole combinations: PASS`);
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
