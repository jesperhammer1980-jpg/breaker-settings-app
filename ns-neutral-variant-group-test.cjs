"use strict";
const {chromium} = require("playwright-core");
const {pathToFileURL} = require("url");
const path = require("path");
const assert = require("assert");

// DOCA0218EN-00 p.64 and DOCA0219EN-00, Neutral Protection.
(async () => {
  const browser = await chromium.launch({executablePath:"C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe", headless:true});
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.route("**/api/stats**", route => route.abort());
    await page.addInitScript(() => {
      window.testClipboardWrites = [];
      Object.defineProperty(navigator,"clipboard",{value:{writeText:async text => window.testClipboardWrites.push(text)},configurable:true});
    });
    await page.goto(process.env.TEST_URL || pathToFileURL(path.resolve("test.html")).href);
    const result = await page.evaluate(async () => {
      const failures = [];
      let checked = 0;
      const select = (id, label) => {
        const el = document.getElementById(id);
        const option = [...el.options].find(o => o.textContent.trim() === label);
        if (!option) throw new Error(`${id}: ${label} missing`);
        el.value = option.value;
        el.dispatchEvent(new Event("change", {bubbles:true}));
      };
      select("brand","Schneider Electric"); select("series","ComPacT NS");
      for (const frame of ["NS630b","NS800","NS1000","NS1250","NS1600","NS2000","NS2500","NS3200"]) {
        select("frame",frame);
        for (const relay of ["MicroLogic 5.0","MicroLogic 6.0","MicroLogic 7.0"]) {
          select("relay",relay);
          for (const method of ["Calculated settings","Minimum settings"]) {
            select("method",method);
            for (const pole of ["3P","4P"]) {
              select("poles",pole);
              const id = [frame,relay,method,pole].join(" | ");
              const output = document.getElementById("output").innerText;
              const table = document.getElementById("rows").innerText;
              if (pole === "3P") {
                for (const text of ["MicroLogic P kan beskytte neutral via ekstern føler", "A/E har ikke neutralbeskyttelse på 3P"]) {
                  if (!output.includes(text) || !table.includes(text)) failures.push([id,"missing",text]);
                }
                if (!document.getElementById("documentationWarning").innerText.includes("P-varianten kan have ekstern neutralføler")) failures.push([id,"warning"]);
              } else {
                if (output.includes("A/E har ikke neutralbeskyttelse på 3P")) failures.push([id,"3P text in 4P"]);
                if (!output.includes("Neutral: Ikke identificeret")) failures.push([id,"4P missing"]);
              }
              if (!document.getElementById("copy").disabled) failures.push([id,"copy enabled"]);
              const before = window.testClipboardWrites.length;
              await document.getElementById("copy").onclick();
              if (window.testClipboardWrites.length !== before) failures.push([id,"clipboard write"]);
              checked++;
            }
          }
        }
        select("relay","MicroLogic 2.0"); select("poles","3P");
        if (document.getElementById("output").innerText.includes("P kan beskytte neutral")) failures.push([frame,"2.0 false positive"]);
      }
      return {checked, count:failures.length, failures:failures.slice(0,20)};
    });
    assert.strictEqual(result.checked,96);
    assert.deepStrictEqual(result.failures,[]);
    assert.strictEqual(result.count,0);
    assert.deepStrictEqual(errors,[]);
    console.log(`NS 5/6/7 neutral: ${result.checked} frame/method/pole combinations and 8 MicroLogic 2.0 controls: PASS`);
  } finally { await browser.close(); }
})().catch(error => {console.error(error);process.exitCode=1;});
