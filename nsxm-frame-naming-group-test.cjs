"use strict";
const {chromium} = require("playwright-core");
const {pathToFileURL} = require("url");
const path = require("path");
const assert = require("assert");

// LVPED318033EN p.A-28 and LVPED221003EN pp.16, 21, plus the
// manufacturer's C11B3TM080B and C11N34V025B product descriptions.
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
      let affected = 0, controls = 0;
      const select = (id,label) => {
        const el = document.getElementById(id);
        const option = [...el.options].find(o => o.textContent.trim() === label);
        if (!option) throw new Error(`${id}: ${label} missing`);
        el.value = option.value;
        el.dispatchEvent(new Event("change",{bubbles:true}));
      };
      select("brand","Schneider Electric"); select("series","ComPacT NSXm");
      for (const frame of ["NSXm63","NSXm160"]) {
        select("frame",frame);
        for (const relay of ["TM-D","MicroLogic 4.1"]) {
          select("relay",relay);
          for (const rating of [...document.querySelectorAll("#rating option")].map(o=>o.textContent.trim())) {
            select("rating",rating);
            const uncertain = Number.parseInt(rating,10) <= 100;
            for (const pole of ["3P","4P"]) for (const method of ["Calculated settings","Minimum settings"]) {
              select("poles",pole); select("method",method);
              const id=[frame,relay,rating,pole,method].join(" | ");
              const output=document.getElementById("output").innerText;
              const table=document.getElementById("rows").innerText;
              const warning=document.getElementById("documentationWarning").innerText;
              const text="Producentkilderne bruger forskellige NSXm63/100/160-betegnelser";
              if (output.includes(text)!==uncertain || table.includes(text)!==uncertain) failures.push([id,"detail"]);
              if (warning.includes("NSXm framebetegnelsen er forskellig")!==uncertain) failures.push([id,"guard"]);
              if (uncertain) {
                if (!document.getElementById("copy").disabled) failures.push([id,"copy enabled"]);
                const before=window.testClipboardWrites.length;
                await document.getElementById("copy").onclick();
                if (window.testClipboardWrites.length!==before) failures.push([id,"clipboard write"]);
                affected++;
              } else controls++;
            }
          }
        }
      }
      select("series","ComPacT NSX");
      if (document.getElementById("output").innerText.includes("NSXm produkt:")) failures.push(["NSX","false positive"]);
      return {affected,controls,failures};
    });
    assert.strictEqual(result.affected,48);
    assert.strictEqual(result.controls,12);
    assert.deepStrictEqual(result.failures,[]);
    assert.deepStrictEqual(errors,[]);
    console.log(`NSXm frame naming: ${result.affected} guarded and ${result.controls} control combinations, NSX isolation: PASS`);
  } finally {await browser.close();}
})().catch(error => {console.error(error);process.exitCode=1;});
