"use strict";
const {chromium} = require("playwright-core");
const {pathToFileURL} = require("url");
const path = require("path");
const assert = require("assert");

// OEZ MO03-2023-CZ p.50, ETU550/850 table; Siemens A5E03603177010-03 p.134.
const rows = [
  ["3VA20 100",[[25,25],[40,25],[63,25],[100,25]]],
  ["3VA21 160",[[25,25],[40,25],[63,25],[100,25],[160,20]]],
  ["3VA22 250",[[160,25],[250,15]]],
  ["3VA23 400",[[250,25],[400,17]]],
  ["3VA24 630",[[400,25],[500,20],[630,12]]],
  ["3VA25 1000",[[630,25],[800,25],[1000,25]]],
];
(async () => {
  const browser = await chromium.launch({executablePath:"C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",headless:true});
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror",error => errors.push(error.message));
    await page.route("**/api/stats**",route => route.abort());
    await page.goto(process.env.TEST_URL || pathToFileURL(path.resolve("test.html")).href);
    const result = await page.evaluate(rows => {
      let checked = 0, selections = 0;
      const failures = [];
      const select = (id,label) => {
        const el = document.getElementById(id);
        const option = [...el.options].find(o => o.textContent.trim() === label);
        if (!option) throw new Error(`${id}: ${label} missing`);
        el.value = option.value;
        el.dispatchEvent(new Event("change",{bubbles:true}));
      };
      select("brand","Siemens"); select("series","3VA");
      for (const [frame,ratings] of rows) {
        select("frame",frame); select("relay","ETU850 LSI");
        const shown = [...document.querySelectorAll("#rating option")].map(o=>o.textContent.trim());
        if (shown.join("|") !== ratings.map(([inA])=>`${inA}A`).join("|")) failures.push([frame,"ratings",shown]);
        for (const [inA,max] of ratings) {
          select("rating",`${inA}A`);
          for (const pole of ["3P","4P"]) for (const method of ["Calculated settings","Minimum settings"]) {
            select("poles",pole); select("method",method);
            st.trChoice = ""; render();
            const el = document.getElementById("trChoice");
            const expected = Array.from({length:Math.round((max-0.5)*10)+1},(_,i)=>Number(((i+5)/10).toFixed(1)));
            const actual = [...el.options].map(o=>Number(o.value));
            const id = [frame,inA,pole,method].join(" | ");
            if (JSON.stringify(actual)!==JSON.stringify(expected)) failures.push([id,"choices",actual.length,expected.length]);
            if (Number(el.value)!==0.5) failures.push([id,"default",el.value]);
            for (const time of [0.5,1.3,max]) {
              el.value = String(time); el.dispatchEvent(new Event("change",{bubbles:true}));
              const output = document.getElementById("output").innerText;
              if (!output.includes(`tr: ${String(time).replace(".",",")}s ved 6 × Ir`)) failures.push([id,"documentation or reference",time]);
              if (!document.getElementById("rows").innerText.includes(`${String(time).replace(".",",")}s ved 6 × Ir`)) failures.push([id,"table or reference",time]);
              render();
              if (Number(document.getElementById("trChoice").value)!==time) failures.push([id,"preservation",time]);
              selections++;
            }
            checked++;
          }
        }
      }
      return {checked,selections,failures:failures.slice(0,20),failureCount:failures.length};
    },rows);
    assert.strictEqual(result.checked,76);
    assert.strictEqual(result.failureCount,0,JSON.stringify(result.failures));
    assert.deepStrictEqual(errors,[]);
    console.log(`ETU850 tr: ${result.checked} frame/rating/pole/method combinations, ${result.selections} selection/documentation checks: PASS`);
  } finally {await browser.close();}
})().catch(error => {console.error(error);process.exitCode=1;});
