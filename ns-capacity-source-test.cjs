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
    await page.selectOption("#brand",{label:"Schneider Electric"});
    await page.selectOption("#series",{label:"ComPacT NS"});
    let tested=0;
    for (const [frame,classes] of [["NS1000",["LB"]],["NS1250",["L","LB"]],["NS1600",["L","LB"]],["NS2000",["N","H"]],["NS2500",["N","H"]],["NS3200",["N","H"]]]) {
      await page.selectOption("#frame",{label:frame});
      for (const cls of classes) {
        await page.selectOption("#cls",{label:`${cls} (Icu uafklaret)`});
        for (const relay of ["MicroLogic 2.0","MicroLogic 5.0","MicroLogic 6.0","MicroLogic 7.0"]) {
          await page.selectOption("#relay",{label:relay});
          for (const pole of ["3P","4P"]) {
            await page.selectOption("#poles",{label:pole});
            assert.strictEqual(await page.locator("#chipClass").innerText(),"Icu: uafklaret");
            assert.match(await page.locator("#warning").innerText(),/Icu er uafklaret/);
            assert.match(await page.locator("#output").innerText(),/Icu: Uafklaret/);
            assert.match(await page.locator("#backupPanel").innerText(),/Cascading vises ikke/);
            assert(await page.locator("#copy").isDisabled()); tested++;
          }
        }
      }
    }
    await page.selectOption("#frame",{label:"NS800"});
    await page.selectOption("#cls",{label:"N (50kA)"});
    assert.strictEqual(await page.locator("#chipClass").innerText(),"Icu: 50 kA");
    assert(!/Cascading vises ikke/.test(await page.locator("#backupPanel").innerText()));
    assert.deepStrictEqual(errors,[]);
    console.log(`ComPacT NS uncertain Icu: ${tested} relay/pole/class combinations, documentation and cascading guarded; NS800 unchanged: PASS`);
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
