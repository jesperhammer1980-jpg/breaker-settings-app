"use strict";
const {chromium}=require("playwright-core");
const {pathToFileURL}=require("url");
const path=require("path");
const assert=require("assert");

// ABB 1SDC210100D0206 p.3/25: XT6 LSI/LSIG t1 3/12/36/MAX at 3 x I1.
// MAX is frame-dependent; a 630 A trip unit alone does not identify that frame.
(async()=>{
  const browser=await chromium.launch({executablePath:"C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",headless:true});
  try {
    const page=await browser.newPage();
    const errors=[];
    page.on("pageerror",e=>errors.push(e.message));
    await page.route("**/api/stats**",route=>route.abort());
    await page.goto(process.env.TEST_URL || pathToFileURL(path.resolve("test.html")).href);
    const result=await page.evaluate(async()=>{
      let cases=0, settings=0, writes=0, controls=0;
      const failures=[];
      Object.defineProperty(navigator,"clipboard",{configurable:true,value:{writeText:async()=>{writes++;}}});
      function select(id,label){
        const el=document.getElementById(id), option=[...el.options].find(x=>x.textContent.trim()===label);
        if(!option) throw new Error(`${id}: ${label} missing`);
        el.value=option.value; el.dispatchEvent(new Event("change",{bubbles:true}));
      }
      select("brand","ABB"); select("series","Tmax XT"); select("frame","XT6");
      for(const relay of ["Ekip Dip LSI","Ekip Dip LSIG"]) {
        select("relay",relay);
        for(const [rating,expected] of [[630,[3,12,36]],[800,[3,12,36,72]],[1000,[3,12,36,42]]]) {
          select("rating",`${rating}A`);
          for(const pole of ["3P","4P"]) for(const method of ["Calculated settings","Minimum settings"]) {
            select("poles",pole); select("method",method); cases++;
            const options=[...document.getElementById("trChoice").options].map(o=>Number(o.value));
            if(JSON.stringify(options)!==JSON.stringify(expected)) failures.push([relay,rating,pole,method,"options",options]);
            for(const value of expected) {
              const el=document.getElementById("trChoice"); el.value=String(value); el.dispatchEvent(new Event("change",{bubbles:true}));
              const out=document.getElementById("output").innerText;
              const t1=out.split("\n").find(x=>x.startsWith("t1:")) || "";
              const row=[...document.querySelectorAll("#rows tr")].find(x=>x.cells[0]?.textContent.trim()==="t1");
              if(!t1.includes(`${value}s`) || !row?.cells[2]?.innerText.includes(`${value}s`)) failures.push([relay,rating,pole,method,value,"output",t1,row?.innerText]);
              if(rating===630) {
                if(!out.includes("t1, begrænsning:") || !document.getElementById("copy").disabled || !documentationMissingForCurrentSelection().some(x=>x.includes("t1 MAX"))) failures.push([relay,rating,pole,method,value,"guard"]);
                await document.getElementById("copy").onclick();
                if(writes) failures.push([relay,rating,pole,method,value,"clipboard"]);
              } else if(out.includes("t1, begrænsning:")) failures.push([relay,rating,pole,method,value,"unexpected guard"]);
              settings++;
            }
          }
        }
      }
      for(const [frame,relays,expected] of [["XT6",["Ekip Dip LS/I","Ekip Dip LIG"],[12,36]],["XT5",["Ekip Dip LSI","Ekip Dip LSIG"],[3,12,36,48]]]) {
        select("frame",frame);
        for(const relay of relays) {
          select("relay",relay); select("rating","630A");
          const options=[...document.getElementById("trChoice").options].map(o=>Number(o.value));
          if(JSON.stringify(options)!==JSON.stringify(expected) || document.getElementById("output").innerText.includes("t1, begrænsning:")) failures.push([frame,relay,"scope control",options]);
          controls++;
        }
      }
      return {cases,settings,controls,count:failures.length,failures:failures.slice(0,12)};
    });
    assert.strictEqual(result.cases,24);
    assert.strictEqual(result.settings,88);
    assert.strictEqual(result.controls,4);
    assert.strictEqual(result.count,0,JSON.stringify(result.failures));
    assert.deepStrictEqual(errors,[]);
    console.log(`ABB XT6 LSI/LSIG: ${result.cases} rating/pole/method cases, ${result.settings} t1 selections, 630 A copy guard and ${result.controls} scope controls: PASS`);
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
