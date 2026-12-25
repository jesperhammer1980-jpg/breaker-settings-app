"use strict";
const { chromium } = require("playwright-core");
const { pathToFileURL } = require("url");
const path = require("path");
const assert = require("assert");

// Schneider DOCA0187: TM-D 3P/4P tables, up to 63 A and 80-250 A.
const steps = {
  16:[11,13,14,16], 25:[18,20,23,25], 32:[22,26,29,32],
  40:[28,32,36,40], 50:[35,40,45,50], 63:[44,50,57,63],
  80:[56,64,72,80], 100:[70,80,90,100], 125:[88,100,113,125],
  160:[112,128,144,160], 200:[140,160,180,200], 250:[175,200,225,250],
};
const fixedMagnetic = {16:190,25:300,32:400,40:500,50:500,63:500,80:640,100:800,125:1250,160:1250};
const frames = {NSX100:[16,25,32,40,50,63,80,100], NSX160:[32,40,50,63,80,100,125,160], NSX250:[63,80,100,125,160,200,250]};

(async()=>{
  const browser=await chromium.launch({executablePath:"C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",headless:true});
  try {
    const page=await browser.newPage();
    const errors=[];
    page.on("pageerror",e=>errors.push(e.message));
    await page.route("**/api/stats**",route=>route.abort());
    await page.goto(process.env.TEST_URL || pathToFileURL(path.resolve("test.html")).href);
    const result=await page.evaluate(({steps, fixedMagnetic, frames})=>{
      const failures=[];
      let combinations=0,boundaries=0;
      function select(id,label){
        const el=document.getElementById(id);
        const option=[...el.options].find(x=>x.textContent.trim()===label);
        if(!option) throw new Error(`${id}: ${label} missing`);
        el.value=option.value; el.dispatchEvent(new Event("change",{bubbles:true}));
      }
      select("brand","Schneider Electric"); select("series","ComPacT NSX");
      for(const [frame,ratings] of Object.entries(frames)){
        select("frame",frame); select("relay","TM-D");
        for(const n of ratings){
          select("rating",`${n}A`);
          const actual=settingValues(R().ir,F(),rating()).map(x=>settingAmpValue(x*n));
          if(JSON.stringify(actual)!==JSON.stringify(steps[n])) failures.push([frame,n,"Ir steps",actual]);
          if(n<200 && R().imByRating[n]!==`${fixedMagnetic[n]}A`) failures.push([frame,n,"fixed Im"]);
          if(n>=200 && JSON.stringify(settingValues(R().ii,F(),rating()))!==JSON.stringify([5,6,7,8,9,10])) failures.push([frame,n,"Im steps"]);
          for(const pole of ["3P","4P"]) for(const method of ["Calculated settings","Minimum settings"]){
            select("poles",pole); select("method",method); combinations++;
            for(let i=0;i<steps[n].length;i++) for(const [desired,want] of [[steps[n][i],steps[n][i]],[steps[n][i]-0.001,i===0?null:steps[n][i-1]]]){
              st.desired=String(desired); render();
              const output=document.getElementById("output").innerText.split("\n").find(x=>x.startsWith("Ir:")) || "";
              const row=[...document.querySelectorAll("#rows tr")].find(x=>x.cells[0]?.textContent.trim()==="Ir");
              const value=row?.cells[2]?.innerText || "";
              if(want===null ? !output.includes("FEJL") || !value.includes(`${String(desired).replace(".",",")}A`) : !output.includes(`${want}A`) || !value.includes(`${want}A`))
                failures.push([frame,n,pole,method,desired,want,output,value]);
              if(want===null && !document.getElementById("copy").disabled) failures.push([frame,n,pole,method,"invalid copy enabled"]);
              boundaries++;
            }
          }
        }
      }
      return {combinations,boundaries,count:failures.length,failures:failures.slice(0,12)};
    },{steps,fixedMagnetic,frames});
    assert.strictEqual(result.combinations,92);
    assert.strictEqual(result.boundaries,736);
    assert.strictEqual(result.count,0,JSON.stringify(result.failures));
    assert.deepStrictEqual(errors,[]);
    console.log(`NSX TM-D: ${result.combinations} frame/rating/pole/method combinations, ${result.boundaries} Ir UI/documentation boundaries and magnetic tables: PASS`);
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
