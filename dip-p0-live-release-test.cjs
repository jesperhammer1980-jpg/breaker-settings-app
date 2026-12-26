"use strict";
const {chromium}=require("playwright-core");
const assert=require("assert");
const url=process.argv[2]||"https://breaker-settings-app.vercel.app/";
(async()=>{
  const browser=await chromium.launch({executablePath:"C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",headless:true});
  try{
    const page=await browser.newPage();
    const errors=[];
    page.on("pageerror",e=>errors.push(e.message));
    await page.route("**/api/stats**",route=>route.abort());
    await page.addInitScript(()=>{
      window.testClipboardWrites=[];
      Object.defineProperty(navigator,"clipboard",{configurable:true,value:{writeText:async text=>window.testClipboardWrites.push(text)}});
    });
    await page.goto(url);
    assert.match(await page.locator("body").innerText(),/LIVEVERSION v6\.46\.2/);
    assert(await page.locator('script[src="app.js?v=6.46.2"]').count());
    for(const [id,value] of [["brand","Schneider Electric"],["series","ComPacT NSX"],["frame","NSX100"],["relay","TM-D"],["rating","100A"],["poles","3P"]])await page.selectOption(`#${id}`,{label:value});
    await page.fill("#desired","100");await page.locator("#desired").dispatchEvent("change");
    assert(!(await page.locator("#copy").isDisabled()),"valid calculation not copyable");
    const output=await page.locator("#output").innerText();
    assert.match(output,/Ir:.*100A/);
    await page.locator("#copy").click();
    await page.waitForFunction(()=>window.testClipboardWrites.length===1);
    assert.strictEqual(await page.evaluate(()=>window.testClipboardWrites[0]),output);
    await page.fill("#desired","1");await page.locator("#desired").dispatchEvent("change");
    assert(await page.locator("#copy").isDisabled(),"invalid calculation copy enabled");
    await page.evaluate(async()=>document.getElementById("copy").onclick());
    assert.strictEqual(await page.evaluate(()=>window.testClipboardWrites.length),1,"invalid calculation copied");
    const guard=await page.evaluate(()=>{
      const box=document.createElement("section");box.id="dipSwitchGuide";box.innerHTML='<svg><g data-contact="x" data-position="up"></g></svg>';document.body.appendChild(box);
      renderDipSwitchGuide({s:S(),f:F(),r:R(),inA:rating()});
      return {hidden:box.classList.contains("hidden"),children:box.children.length};
    });
    assert.deepStrictEqual(guard,{hidden:true,children:0});
    if(url.startsWith("https:")){
      const history=await page.request.get(new URL("history.html",url).href);
      assert(history.ok());
      assert.match(await history.text(),/<h2>v6\.46\.2<\/h2>/);
    }
    assert.deepStrictEqual(errors,[]);
    console.log(`LIVE v6.46.2: version/cache, valid and invalid copy, documentation and dormant graphic guard${url.startsWith("https:")?", history":""}: PASS`);
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
