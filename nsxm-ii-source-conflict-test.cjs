"use strict";
const {chromium} = require("playwright-core");
const {pathToFileURL} = require("url");
const path = require("path");
const assert = require("assert");

// DOCA0096EN-00 p.14 versus DOCA0185EN-01, TM-D magnetic table.
(async () => {
  const browser = await chromium.launch({executablePath:"C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",headless:true});
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror",error => errors.push(error.message));
    await page.route("**/api/stats**",route => route.abort());
    await page.addInitScript(() => {
      window.testClipboardWrites=[];
      Object.defineProperty(navigator,"clipboard",{value:{writeText:async text=>window.testClipboardWrites.push(text)},configurable:true});
    });
    await page.goto(process.env.TEST_URL || pathToFileURL(path.resolve("test.html")).href);
    const result = await page.evaluate(async () => {
      const failures = [];
      const select = (id,label) => {
        const el = document.getElementById(id);
        const option = [...el.options].find(o => o.textContent.trim() === label);
        if (!option) throw new Error(`${id}: ${label} missing`);
        el.value = option.value;
        el.dispatchEvent(new Event("change",{bubbles:true}));
      };
      select("brand","Schneider Electric"); select("series","ComPacT NSXm");
      select("frame","NSXm63"); select("relay","TM-D");
      let affected=0, controls=0;
      for (const rating of [16,20,25,32,40,50,63]) {
        select("rating",`${rating}A`);
        for (const poles of ["3P","4P"]) for (const method of ["Calculated settings","Minimum settings"]) {
          select("poles",poles); select("method",method);
          const output=document.getElementById("output").innerText;
          const table=document.getElementById("rows").innerText;
          const warning=document.getElementById("documentationWarning").innerText;
          const conflict=[25,32,40].includes(rating);
          const detail="Uafklaret: 500 A (manual 2016) / 600 A (nyere manual)";
          const id=[rating,poles,method].join(" | ");
          if (output.includes(detail)!==conflict || table.includes(detail)!==conflict) failures.push([id,"detail"]);
          if (warning.includes("Schneider angiver forskellige værdier")!==conflict) failures.push([id,"guard"]);
          if (conflict) {
            if (!document.getElementById("copy").disabled) failures.push([id,"copy enabled"]);
            const before=window.testClipboardWrites.length;
            await document.getElementById("copy").onclick();
            if (window.testClipboardWrites.length!==before) failures.push([id,"clipboard write"]);
            affected++;
          } else controls++;
        }
      }
      select("series","ComPacT NSX");
      if (document.getElementById("output").innerText.includes("manual 2016")) failures.push(["NSX","false positive"]);
      return {affected,controls,failures};
    });
    assert.strictEqual(result.affected,12);
    assert.strictEqual(result.controls,16);
    assert.deepStrictEqual(result.failures,[]);
    assert.deepStrictEqual(errors,[]);
    console.log(`NSXm Ii source conflict: ${result.affected} guarded, ${result.controls} controls, NSX isolation: PASS`);
  } finally {await browser.close();}
})().catch(error => {console.error(error);process.exitCode=1;});
