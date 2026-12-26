"use strict";
const {chromium}=require("playwright-core");
const {pathToFileURL}=require("url");
const path=require("path");
const assert=require("assert");
(async()=>{
  const browser=await chromium.launch({executablePath:"C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",headless:true});
  try{
    const page=await browser.newPage();
    await page.route("**/api/stats**",route=>route.abort());
    await page.goto(process.argv[2]||pathToFileURL(path.resolve("test.html")).href);
    for(const [id,value] of [["brand","ABB"],["series","Tmax XT"],["frame","XT2"],["relay","Ekip Dip LSI"],["rating","100A"],["poles","4P"]]) await page.selectOption(`#${id}`,{label:value});
    for(const [id,value] of [["desired","80"],["ikmin","10"],["ikmax","14"]]){await page.fill(`#${id}`,value);await page.locator(`#${id}`).dispatchEvent("change");}
    await page.selectOption("#trChoice","12");
    await page.selectOption("#i2Choice","3");
    await page.selectOption("#i3Choice","7");
    const tsd=await page.locator("#tsdChoice option").evaluateAll(opts=>opts.find(o=>o.textContent.includes("0,1 s")&&o.textContent.includes("I²t ON"))?.value);
    assert(tsd,"0.1 s I2t ON option missing");
    await page.selectOption("#tsdChoice",tsd);
    const controls=page.locator("#abbXT2PanelControls");
    if(await controls.isVisible()){
      await page.check("#abbXT2Confirmed");
      await page.selectOption("#abbXT2Neutral","on100");
    }
    const output=await page.locator("#output").innerText();
    assert.match(output,/I1:.*80A/);
    assert.match(output,/I2:.*300A/);
    assert.match(output,/I3:.*700A/);
    const count=await page.locator("#dipSwitchGuide svg [data-contact][data-position]").count();
    if(process.argv.includes("--expect-old"))assert.strictEqual(count,20,"old public example did not expose the expected graphical switches");
    else {
      assert.strictEqual(count,0,"unverified graphical switches present");
      assert(await controls.isHidden(),"obsolete illustration controls visible");
    }
    console.log(`XT2 LSI example: 80/300/700 A, graphical contacts=${count}, ${process.argv.includes("--expect-old")?"old reproduction":"safe"}: PASS`);
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
