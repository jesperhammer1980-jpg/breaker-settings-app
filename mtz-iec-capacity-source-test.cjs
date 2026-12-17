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
    await page.selectOption("#series",{label:"MasterPact MTZ"});
    const expected={MTZ1:[["H1",42],["H2",50],["H3",66],["L1",150]],MTZ2:[["N1",42],["H1",66],["H2",100],["H3",150]],MTZ3:[["H1",100],["H2",150]]};
    let count=0;
    for(const frame of Object.keys(expected)) {
      await page.selectOption("#frame",{label:frame});
      const actual=await page.evaluate(()=>F().classes);
      assert.deepStrictEqual(actual,expected[frame],frame);
      assert.deepStrictEqual(await page.locator("#cls option").allTextContents(),expected[frame].map(([name,value])=>`${name} (${value}kA)`));
      for(const [name,value] of expected[frame]) {
        await page.selectOption("#cls",{label:`${name} (${value}kA)`});
        for(const pole of ["3P","4P"]) {
          await page.selectOption("#poles",{label:pole});
          assert.strictEqual(await page.locator("#chipClass").innerText(),`Icu: ${value} kA`);
          assert(await page.locator("#copy").isDisabled());
          count++;
        }
      }
      for(const rating of await page.locator("#rating option").allTextContents()) {
        await page.selectOption("#rating",{label:rating});
        for(const pole of ["3P","4P"]) {
          await page.selectOption("#poles",{label:pole});
          assert.match(await page.locator("#output").innerText(),new RegExp(`\\b${pole}\\b`));
          assert(await page.locator("#copy").isDisabled());
        }
      }
    }
    await page.selectOption("#frame",{label:"MTZ2"});
    await page.selectOption("#cls",{label:"H3 (150kA)"});
    await page.selectOption("#frame",{label:"MTZ3"});
    assert.strictEqual(await page.locator("#cls").inputValue(),"0");
    assert.strictEqual(await page.locator("#chipClass").innerText(),"Icu: 100 kA");
    assert.deepStrictEqual(errors,[]);
    console.log(`MTZ IEC class labels and Icu at 415 V: ${count} frame/class/pole selections, MTZ3 switch and copy guard: PASS`);
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
