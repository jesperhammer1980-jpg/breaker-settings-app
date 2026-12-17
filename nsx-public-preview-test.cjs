"use strict";
const {chromium}=require("playwright-core");
const assert=require("assert");
const {createHash}=require("crypto");
const {readFileSync}=require("fs");

(async()=>{
  const browser=await chromium.launch({executablePath:"C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",headless:true});
  try {
    const page=await browser.newPage();
    await page.route("**/api/stats",route=>route.fulfill({status:200,contentType:"application/json",body:"{}"}));
    const errors=[],scripts=[];
    page.on("pageerror",e=>errors.push(e.message));
    page.on("response",r=>{if(r.url().includes("app-test.js")) scripts.push({url:r.url(),status:r.status()});});
    const url=process.argv[2];
    assert(url,"A public TEST URL is required");
    const response=await page.goto(url,{waitUntil:"networkidle"});
    assert.strictEqual(response.status(),200);
    const sw=await page.evaluate(async()=>navigator.serviceWorker ? (await navigator.serviceWorker.getRegistrations()).map(r=>r.scope) : []);
    const badge=await page.locator("body").innerText();
    assert.match(badge,/TEST\s*v6\.46\.1/i);
    assert.strictEqual(scripts.length,1);
    assert.strictEqual(scripts[0].status,200);
    const expectedBuild=createHash("sha256").update(readFileSync("app-test.js","utf8").replace(/\r\n/g,"\n")).digest("hex").slice(0,12);
    assert(scripts[0].url.endsWith(`app-test.js?v=6.46.1&build=${expectedBuild}`));
    assert.deepStrictEqual(sw,[]);
    const remoteHash=await page.evaluate(async url=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",await (await fetch(url)).arrayBuffer()))).map(x=>x.toString(16).padStart(2,"0")).join(""),scripts[0].url);
    const localHash=createHash("sha256").update(readFileSync("app-test.js","utf8").replace(/\r\n/g,"\n")).digest("hex");
    assert.strictEqual(remoteHash,localHash);
    await page.selectOption("#brand",{label:"Schneider Electric"});
    await page.selectOption("#series",{label:"ComPacT NSX"});
    await page.selectOption("#frame",{label:"NSX100"});
    await page.selectOption("#cls",{label:"B (25kA)"});
    await page.selectOption("#relay",{label:"TM-D"});
    await page.selectOption("#rating",{label:"100A"});
    await page.selectOption("#method",{label:"Calculated settings"});
    for (const pole of ["3P","4P"]) {
      await page.selectOption("#poles",{label:pole});
      for (const value of [70,80,90,100]) {
        await page.fill("#desired",String(value));
        await page.locator("#desired").dispatchEvent("change");
        const output=await page.locator("#output").innerText();
        assert.match(output,new RegExp(`Ir:\\s*${value}\\s*A`),`${pole} desired ${value}: ${output}`);
        assert.doesNotMatch(output,/Ir:\s*FEJL/);
        const calculated=await page.evaluate(()=>best([rating()],settingValues(R().ir,F(),rating()),parseDk(st.desired)));
        assert.strictEqual(calculated.value,value);
        if(pole==="4P") assert(await page.locator("#copy").isDisabled());
        console.log(`${pole} requested ${value} A -> Ir ${calculated.value} A; output matches`);
      }
    }
    assert.deepStrictEqual(errors,[]);
    const oldPage=await browser.newPage();
    await oldPage.route("**/api/stats",route=>route.fulfill({status:200,contentType:"application/json",body:"{}"}));
    const oldResponse=await oldPage.goto("https://breaker-settings-app.vercel.app/test.html",{waitUntil:"networkidle"});
    const old=await oldPage.evaluate(async()=>({scripts:[...document.scripts].map(s=>s.src).filter(s=>s.includes("app-test.js")),serviceWorkers:navigator.serviceWorker?(await navigator.serviceWorker.getRegistrations()).map(r=>r.scope):[],version:document.body.innerText.match(/TEST\s*v\d+\.\d+/i)?.[0]}));
    const stats=await page.evaluate(async()=>{try{return (await fetch("/api/stats")).status}catch{return "network-error"}});
    console.log(JSON.stringify({url,response:response.status(),cacheControl:response.headers()["cache-control"],script:scripts[0],remoteHash,serviceWorkers:sw,old:{status:oldResponse.status(),cacheControl:oldResponse.headers()["cache-control"],...old},staticHostStatsStatus:stats,errors}));
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
