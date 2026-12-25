"use strict";
const {chromium} = require("playwright-core");
const {pathToFileURL} = require("url");
const path = require("path");
const assert = require("assert");

// Siemens A5E03603177010-03 p.145; Siemens Fichas técnicas 2025 p.165.
(async () => {
  const browser = await chromium.launch({executablePath:"C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",headless:true});
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror",error => errors.push(error.message));
    await page.route("**/api/stats**",route => route.abort());
    await page.addInitScript(() => {
      window.testClipboardWrites = [];
      Object.defineProperty(navigator,"clipboard",{value:{writeText:async text => window.testClipboardWrites.push(text)},configurable:true});
    });
    await page.goto(process.env.TEST_URL || pathToFileURL(path.resolve("test.html")).href);
    const result = await page.evaluate(async () => {
      let checked = 0, controls = 0;
      const failures = [];
      const select = (id,label) => {
        const el = document.getElementById(id);
        const option = [...el.options].find(o => o.textContent.trim() === label);
        if (!option) throw new Error(`${id}: ${label} missing`);
        el.value = option.value;
        el.dispatchEvent(new Event("change",{bubbles:true}));
      };
      select("brand","Siemens"); select("series","3VA");
      for (const [frame,relay,expected] of [["3VA25 1000","ETU850 LSI",true],["3VA25 1000","ETU350 LSI",false],["3VA24 630","ETU850 LSI",false]]) {
        select("frame",frame); select("relay",relay);
        for (const rating of [...document.querySelectorAll("#rating option")].map(o => o.textContent.trim())) {
          select("rating",rating);
          for (const pole of ["3P","4P"]) for (const method of ["Calculated settings","Minimum settings"]) {
            select("poles",pole); select("method",method);
            const id = [frame,relay,rating,pole,method].join(" | ");
            const text = "Producentkilderne er uenige om ETU850 LSI på 3VA25";
            const output = document.getElementById("output").innerText;
            const table = document.getElementById("rows").innerText;
            const warning = document.getElementById("documentationWarning").innerText;
            if (output.includes(text) !== expected || table.includes(text) !== expected) failures.push([id,"variant text"]);
            if (warning.includes("3VA25 ETU850: producentkilderne er uenige") !== expected) failures.push([id,"guard reason"]);
            if (!document.getElementById("copy").disabled) failures.push([id,"copy enabled"]);
            const before = window.testClipboardWrites.length;
            await document.getElementById("copy").onclick();
            if (before !== window.testClipboardWrites.length) failures.push([id,"clipboard write"]);
            expected ? checked++ : controls++;
          }
        }
      }
      return {checked,controls,failures};
    });
    assert.strictEqual(result.checked,12);
    assert.deepStrictEqual(result.failures,[]);
    assert.deepStrictEqual(errors,[]);
    console.log(`3VA25 ETU850: ${result.checked} affected cases and ${result.controls} controls: PASS`);
  } finally {await browser.close();}
})().catch(error => {console.error(error);process.exitCode=1;});
