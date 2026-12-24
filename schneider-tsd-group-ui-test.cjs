"use strict";
const { chromium } = require("playwright-core");
const { pathToFileURL } = require("url");
const path = require("path");
const assert = require("assert");

// DOCA0188EN-03 p.65; DOCA0217EN-00 short-time protection;
// DOCA0218EN-00 p.60; DOCA0219EN-00 short-time protection.
const expected = ["0 s - I²t OFF", "0,1 s - I²t OFF", "0,2 s - I²t OFF", "0,3 s - I²t OFF", "0,4 s - I²t OFF", "0,1 s - I²t ON", "0,2 s - I²t ON", "0,3 s - I²t ON", "0,4 s - I²t ON"];
(async () => {
  const browser = await chromium.launch({executablePath:"C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",headless:true});
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror",e=>errors.push(e.message));
    await page.route("**/api/stats**",route=>route.abort());
    await page.goto(process.argv[2] || pathToFileURL(path.resolve("test.html")).href);
    const result = await page.evaluate((expected) => {
      const failures = [];
      let combinations = 0, selections = 0;
      const select = (id, label) => {
        const el = document.getElementById(id);
        const opt = [...el.options].find(o=>o.textContent.trim()===label);
        if (!opt) throw new Error(`${id}: ${label} missing`);
        el.value=opt.value; el.dispatchEvent(new Event("change",{bubbles:true}));
      };
      const groups = [
        ["ComPacT NSX",["NSX100","NSX160","NSX250"],["MicroLogic 5.2 E","MicroLogic 6.2 E","MicroLogic Vigi 7.2 E-AL"]],
        ["ComPacT NSX",["NSX400","NSX630"],["MicroLogic 5.3 E","MicroLogic 6.3 E","MicroLogic Vigi 7.3 E"]],
        ["ComPacT NS",["NS630b","NS800","NS1000","NS1250","NS1600","NS2000","NS2500","NS3200"],["MicroLogic 5.0","MicroLogic 6.0","MicroLogic 7.0"]],
      ];
      select("brand","Schneider Electric");
      for (const [series,frames,relays] of groups) {
        select("series",series);
        for (const frame of frames) {
          select("frame",frame);
          for (const relay of relays) {
            select("relay",relay);
            const ratings=[...document.querySelectorAll("#rating option")].map(o=>o.textContent.trim());
            for (const rating of ratings) {
              select("rating",rating);
              for (const poles of ["3P","4P"]) {
                if ([...document.querySelectorAll("#poles option")].find(o=>o.textContent.trim()===poles)?.disabled) continue;
                select("poles",poles);
                for (const method of ["Calculated settings","Minimum settings"]) {
                  select("method",method);
                  st.tsdChoice=""; render();
                  const el=document.getElementById("tsdChoice");
                  const actual=[...el.options].map(o=>o.value);
                  const id=[series,frame,relay,rating,poles,method].join(" | ");
                  if (JSON.stringify(actual)!==JSON.stringify(expected)) failures.push([id,"options",actual]);
                  if (el.value!==expected[0]) failures.push([id,"default",el.value]);
                  for (const value of expected) {
                    select("tsdChoice",value);
                    const output=document.getElementById("output").innerText;
                    if (!output.includes(`tsd: ${value}`)) failures.push([id,"documentation",value]);
                    render();
                    if (document.getElementById("tsdChoice").value!==value) failures.push([id,"preservation",value]);
                    selections++;
                  }
                  combinations++;
                }
              }
            }
          }
        }
      }
      return {combinations,selections,failures:failures.slice(0,20),failureCount:failures.length};
    },expected);
    assert.deepStrictEqual(result.failures,[]);
    assert.deepStrictEqual(errors,[]);
    console.log(`Schneider tsd UI: ${result.combinations} modelled combinations, ${result.selections} selection/documentation/preservation checks: PASS`);
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
