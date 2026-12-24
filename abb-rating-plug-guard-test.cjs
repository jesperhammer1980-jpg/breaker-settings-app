"use strict";
const {chromium}=require("playwright-core");
const {pathToFileURL}=require("url");
const path=require("path");
const assert=require("assert");

// ABB 1SDC210100D0206 p.4/30; ABB IEC rating plug 1SDA101997R1.
(async()=>{
  const browser=await chromium.launch({executablePath:"C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",headless:true});
  try {
    const page=await browser.newPage();
    const errors=[];
    page.on("pageerror",e=>errors.push(e.message));
    await page.route("**/api/stats**",route=>route.abort());
    await page.goto(process.argv[2] || pathToFileURL(path.resolve("test.html")).href);
    await page.evaluate(()=>{
      window.__clipboardWrites=0;
      Object.defineProperty(navigator,"clipboard",{configurable:true,value:{writeText:async()=>{window.__clipboardWrites++;}}});
    });
    await page.selectOption("#brand",{label:"ABB"});
    await page.selectOption("#series",{label:"Tmax XT"});
    let checks=0;
    for(const [frame,relays] of [
      ["XT5",["Ekip Dip LSI","Ekip Dip LSIG"]],
      ["XT7",["Ekip Dip LS/I","Ekip Dip LIG","Ekip Dip LSI","Ekip Dip LSIG"]],
    ]){
      await page.selectOption("#frame",{label:frame});
      for(const relay of relays){
        await page.selectOption("#relay",{label:relay});
        for(const poles of ["3P","4P"]){
          await page.selectOption("#poles",{label:poles});
          for(const method of ["Calculated settings","Minimum settings"]){
            await page.selectOption("#method",{label:method});
            const missing=await page.evaluate(()=>documentationMissingForCurrentSelection());
            assert(missing.some(x=>x.includes("ABB rating plug")),`${frame}/${relay}/${poles}/${method}`);
            assert(await page.locator("#copy").isDisabled());
            await page.evaluate(()=>document.getElementById("copy").onclick());
            assert.strictEqual(await page.evaluate(()=>window.__clipboardWrites),0);
            checks++;
          }
        }
      }
    }
    for(const [frame,relay] of [["XT2","Ekip Dip LSI"],["XT4","Ekip Dip LSIG"],["XT6","Ekip Dip LSI"],["XT5","Ekip Dip LS/I"],["XT5","Ekip Dip LIG"]]){
      await page.selectOption("#frame",{label:frame});await page.selectOption("#relay",{label:relay});
      assert(!(await page.evaluate(()=>documentationMissingForCurrentSelection())).some(x=>x.includes("ABB rating plug")),`${frame}/${relay}`);
    }
    await page.selectOption("#frame",{label:"XT7"});
    await page.selectOption("#relay",{label:"Ekip Dip LS/I"});
    await page.selectOption("#rating",{label:"630A"});
    await page.selectOption("#poles",{label:"3P"});
    await page.fill("#desired","630");await page.locator("#desired").dispatchEvent("change");
    await page.fill("#ikmin","10");await page.locator("#ikmin").dispatchEvent("change");
    await page.fill("#ikmax","20");await page.locator("#ikmax").dispatchEvent("change");
    await page.selectOption("#siModeChoice","I");
    const complete=await page.evaluate(()=>documentationMissingForCurrentSelection());
    assert.deepStrictEqual(complete,["ABB rating plug: faktisk In, plugtype og kompatibilitet er ikke identificeret i appen."]);
    assert(await page.locator("#copy").isDisabled());
    assert.match(await page.locator("#output").innerText(),/I3:/);
    assert.deepStrictEqual(errors,[]);
    console.log(`ABB rating-plug guard: ${checks} affected frame/relay/pole/method cases; direct copy blocked; 5 scope controls PASS`);
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
