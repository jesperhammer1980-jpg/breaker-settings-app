"use strict";
const {chromium}=require("playwright-core");
const {pathToFileURL}=require("url");
const path=require("path");
const assert=require("assert");

// App UI inventory only. Absence of a control does not prove a component absent.
(async()=>{
  const browser=await chromium.launch({executablePath:"C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",headless:true});
  try {
    const page=await browser.newPage();
    const errors=[];
    page.on("pageerror",e=>errors.push(e.message));
    await page.route("**/api/stats**",route=>route.abort());
    await page.goto(process.argv[2] || pathToFileURL(path.resolve("test.html")).href);
    const result=await page.evaluate(()=>{
      let comparisons=0;
      const failures=[],types=new Set();
      const select=(id,label)=>{
        const el=document.getElementById(id);
        const opt=[...el.options].find(o=>o.textContent.trim()===label);
        if(!opt) throw new Error(`${id}: ${label} missing`);
        el.value=opt.value;el.dispatchEvent(new Event("change",{bubbles:true}));
      };
      const labels=(id)=>[...document.querySelectorAll(`#${id} option`)].filter(o=>!o.disabled).map(o=>o.textContent.trim());
      select("brand","Schneider Electric");
      for(const series of ["ComPacT NSX","ComPacT NSXm"]){
        select("series",series);
        for(const frame of labels("frame")){
          select("frame",frame);
          for(const relay of labels("relay")){
            select("relay",relay);types.add(`${series}|${relay}`);
            for(const rating of labels("rating")){
              select("rating",rating);
              for(const poles of labels("poles")){
                select("poles",poles);
                for(const method of ["Calculated settings","Minimum settings"]){
                  select("method",method);
                  const key=[series,frame,relay,rating,poles,method].join(" | ");
                  if(!document.getElementById("nsPlugConfirmWrap").classList.contains("hidden")) failures.push([key,"plug confirmation visible"]);
                  for(const id of ["standard","lower","upper"])
                    if(document.querySelector(`#irSettings button[data-ir-setting="${id}"]`)) failures.push([key,"NS rating-plug control",id]);
                  if(!document.getElementById("output").innerText.includes(relay)) failures.push([key,"wrong relay in output"]);
                  comparisons++;
                }
              }
            }
          }
        }
      }
      return {comparisons,types:[...types],failures:failures.slice(0,20)};
    });
    assert.strictEqual(result.types.length,13);
    assert.deepStrictEqual(result.failures,[]);
    assert.deepStrictEqual(errors,[]);
    console.log(`NSX/NSXm plug UI: ${result.types.length} relay groups, ${result.comparisons} modelled frame/rating/pole/method cases: PASS`);
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
