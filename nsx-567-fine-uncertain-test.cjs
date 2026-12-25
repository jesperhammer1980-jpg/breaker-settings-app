"use strict";
const { chromium } = require("playwright-core");
const { pathToFileURL } = require("url");
const path = require("path");
const assert = require("assert");

// DOCA0188EN-03 p.173: 40 A and 160 A characteristics show 16-40 A and 56-160 A.
// They do not establish every keypad step; no unsupported step is assumed here.
(async()=>{
  const browser=await chromium.launch({executablePath:"C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",headless:true});
  try {
    const page=await browser.newPage();
    const errors=[];
    page.on("pageerror",e=>errors.push(e.message));
    await page.route("**/api/stats**",route=>route.abort());
    await page.goto(process.env.TEST_URL || pathToFileURL(path.resolve("test.html")).href);
    const result=await page.evaluate(async()=>{
      const failures=[];
      let cases=0, boundaries=0, writes=0, controls=0;
      Object.defineProperty(navigator,"clipboard",{configurable:true,value:{writeText:async()=>{writes++;}}});
      function select(id,label){
        const el=document.getElementById(id), option=[...el.options].find(x=>x.textContent.trim()===label);
        if(!option) throw new Error(`${id}: ${label} missing`);
        el.value=option.value; el.dispatchEvent(new Event("change",{bubbles:true}));
      }
      select("brand","Schneider Electric"); select("series","ComPacT NSX");
      for(const frame of ["NSX100","NSX160","NSX250"]) {
        select("frame",frame);
        for(const relay of ["MicroLogic 5.2 E","MicroLogic 6.2 E","MicroLogic Vigi 7.2 E-AL"]) {
          select("relay",relay);
          for(const [rating,graphMin,dialMin] of [[40,16,18],[160,56,63]]) {
            if(![...document.getElementById("rating").options].some(o=>o.textContent.trim()===`${rating}A`)) continue;
            select("rating",`${rating}A`);
            for(const pole of ["3P","4P"]) {
              const option=[...document.getElementById("poles").options].find(o=>o.textContent.trim()===pole);
              if(!option || option.disabled) continue;
              select("poles",pole);
              for(const method of ["Calculated settings","Minimum settings"]) {
                select("method",method); cases++;
                for(const desired of [graphMin,dialMin]) {
                  st.desired=String(desired); render(); boundaries++;
                  const out=document.getElementById("output").innerText;
                  const ir=out.split("\n").find(x=>x.startsWith("Ir:")) || "";
                  if(!out.includes("Ir-finjustering kontrol:") || !document.getElementById("copy").disabled || !documentationMissingForCurrentSelection().some(x=>x.includes("Ir-finjusteringens gyldige trin")))
                    failures.push([frame,relay,rating,pole,method,desired,"missing guard"]);
                  if(desired===graphMin && (!ir.includes("Uafklaret") || ir.includes("FEJL") || !out.includes("Ir-drejeknap: Uafklaret") || out.includes("Io: Uafklaret")))
                    failures.push([frame,relay,rating,pole,method,desired,"ambiguous minimum",ir]);
                  if(desired===dialMin && !ir.includes(`${dialMin}A`)) failures.push([frame,relay,rating,pole,method,desired,"dial result",ir]);
                  await document.getElementById("copy").onclick();
                  if(writes) failures.push([frame,relay,rating,pole,method,desired,"clipboard write"]);
                }
              }
            }
          }
          select("rating","100A"); select("poles","3P"); render(); controls++;
          if(document.getElementById("output").innerText.includes("Ir-finjustering kontrol:")) failures.push([frame,relay,"100A control"]);
        }
      }
      return {cases,boundaries,controls,count:failures.length,failures:failures.slice(0,12)};
    });
    assert.strictEqual(result.cases,54);
    assert.strictEqual(result.boundaries,108);
    assert.strictEqual(result.controls,9);
    assert.strictEqual(result.count,0,JSON.stringify(result.failures));
    assert.deepStrictEqual(errors,[]);
    console.log(`NSX 5/6/7 40/160 A: ${result.cases} frame/rating/pole/method cases, ${result.boundaries} boundary and copy checks, ${result.controls} 100 A controls: PASS`);
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
