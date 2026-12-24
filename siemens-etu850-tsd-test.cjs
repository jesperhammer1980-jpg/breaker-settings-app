"use strict";
const { chromium } = require("playwright-core");
const { pathToFileURL } = require("url");
const path = require("path");
const assert = require("assert");

// Siemens A5E03603177010-03, p. 134: 0.05-0.50 s, 0.01 s steps,
// 8 x Ir reference; I²t characteristic can be deactivated.
const expected = ["I²t OFF (t=const.)", "I²t ON"].flatMap(curve =>
  Array.from({length: 46}, (_, i) => `${((5 + i) / 100).toString().replace(".", ",")} s - ${curve}`));

(async () => {
  const browser = await chromium.launch({executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe", headless: true});
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    await page.route("**/api/stats**", route => route.abort());
    await page.goto(process.argv[2] || pathToFileURL(path.resolve("test.html")).href);
    const result = await page.evaluate(expected => {
      const failures = [];
      let combinations = 0, selections = 0;
      const select = (id, label) => {
        const el = document.getElementById(id);
        const option = [...el.options].find(o => o.textContent.trim() === label);
        if (!option) throw new Error(`${id}: ${label} missing`);
        el.value = option.value;
        el.dispatchEvent(new Event("change", {bubbles: true}));
      };
      select("brand", "Siemens"); select("series", "3VA");
      for (const frame of ["3VA20 100", "3VA21 160", "3VA22 250", "3VA23 400", "3VA24 630", "3VA25 1000"]) {
        select("frame", frame); select("relay", "ETU850 LSI");
        for (const rating of [...document.querySelectorAll("#rating option")].map(o => o.textContent.trim())) {
          select("rating", rating);
          for (const poles of ["3P", "4P"]) {
            select("poles", poles);
            for (const method of ["Calculated settings", "Minimum settings"]) {
              select("method", method); st.tsdChoice = ""; render();
              const el = document.getElementById("tsdChoice");
              const id = [frame, rating, poles, method].join(" | ");
              if (JSON.stringify([...el.options].map(o => o.value)) !== JSON.stringify(expected)) failures.push([id, "options"]);
              if (el.value !== expected[0]) failures.push([id, "default", el.value]);
              for (const value of combinations === 0 ? expected : [expected[0], expected[45], expected[46], expected[91]]) {
                select("tsdChoice", value);
                if (!document.getElementById("output").innerText.includes(`tsd: ${value}`)) failures.push([id, "documentation", value]);
                render();
                if (document.getElementById("tsdChoice").value !== value) failures.push([id, "preservation", value]);
                selections++;
              }
              combinations++;
            }
          }
        }
      }
      return {combinations, selections, failureCount: failures.length, failures: failures.slice(0, 20)};
    }, expected);
    assert.deepStrictEqual(result.failures, []);
    assert.strictEqual(result.failureCount, 0);
    assert.deepStrictEqual(errors, []);
    console.log(`ETU850 tsd: ${result.combinations} combinations, ${result.selections} selection/documentation checks: PASS`);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
