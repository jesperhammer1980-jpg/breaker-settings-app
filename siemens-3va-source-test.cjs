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
    await page.selectOption("#brand",{label:"Siemens"});
    await page.selectOption("#series",{label:"3VA"});
    const combos=await page.evaluate(()=>{
      let n=0;
      const failures=[];
      const change=(id,value)=>{const el=document.getElementById(id);el.value=value;el.dispatchEvent(new Event("change",{bubbles:true}));};
      const frames=[...document.querySelectorAll("#frame option")].map(o=>o.value);
      for(const frame of frames){
        change("frame",frame);
        const relays=[...document.querySelectorAll("#relay option")].map(o=>o.value);
        for(const relay of relays){
          change("relay",relay);
          const ratings=[...document.querySelectorAll("#rating option")].map(o=>o.value);
          for(const rating of ratings){
            change("rating",rating);
            const poles=[...document.querySelectorAll("#poles option")].map(o=>o.value);
            const poleLabels=[...document.querySelectorAll("#poles option")].map(o=>o.textContent.trim());
            if(poleLabels.join("|")!=="3P|4P") failures.push([frame,relay,rating,"pole options",poleLabels]);
            for(const pole of poles){
              change("poles",pole); n++;
              if(!document.getElementById("copy").disabled || !document.getElementById("output").textContent.includes("3VA kontrol:") || !document.getElementById("output").textContent.includes(poleLabels[Number(pole)])) failures.push([frame,relay,rating,pole]);
            }
          }
        }
      }
      return {n,failures};
    });
    assert.strictEqual(combos.n,178);
    assert.deepStrictEqual(combos.failures,[]);
    await page.selectOption("#frame",{label:"3VA27 1600"});
    for (const relay of ["ETU350 LSI","ETU360 LSIG","ETU650 LSI","ETU660 LSIG"]) {
      await page.selectOption("#relay",{label:relay});
      await page.selectOption("#rating",{label:"1000A"});
      await page.fill("#desired","500"); await page.locator("#desired").dispatchEvent("change");
      await page.fill("#ikmin","5"); await page.locator("#ikmin").dispatchEvent("change");
      await page.fill("#ikmax","30"); await page.locator("#ikmax").dispatchEvent("change");
      assert.match(await page.locator("#output").innerText(),/Isd:.*4\s*×\s*In\s*=\s*4000\s*A/,relay);
      if(relay.includes("LSIG")) assert.match(await page.locator("#output").innerText(),/G: Jordfejlsbeskyttelsen er ikke modelleret/);
    }
    await page.selectOption("#frame",{label:"3VA25 1000"});
    await page.selectOption("#relay",{label:"ETU350 LSI"});
    await page.selectOption("#rating",{label:"1000A"});
    await page.fill("#desired","500"); await page.locator("#desired").dispatchEvent("change");
    await page.fill("#ikmin","5"); await page.locator("#ikmin").dispatchEvent("change");
    assert.match(await page.locator("#output").innerText(),/Isd:.*8\s*×\s*Ir\s*=\s*4000\s*A/);
    await page.selectOption("#frame",{label:"3VA23 400"});
    await page.selectOption("#relay",{label:"ETU850 LSI"});
    await page.selectOption("#rating",{label:"400A"});
    await page.fill("#desired","273"); await page.locator("#desired").dispatchEvent("change");
    await page.fill("#ikmin","6,4"); await page.locator("#ikmin").dispatchEvent("change");
    assert.match(await page.locator("#output").innerText(),/Ir:.*273\s*A/);
    assert.match(await page.locator("#output").innerText(),/Isd:.*10\s*×\s*In\s*=\s*4000\s*A/);
    assert(await page.locator("#copy").isDisabled());
    assert.deepStrictEqual(errors,[]);
    console.log(`3VA: ${combos.n} frame/relay/rating/pole combinations, 3VA27 In and 3VA25 Ir references, copy block: PASS`);
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
