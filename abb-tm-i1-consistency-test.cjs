"use strict";
const { chromium } = require("playwright-core");
const { pathToFileURL } = require("url");
const path = require("path");
const assert = require("assert");

(async () => {
  const browser = await chromium.launch({executablePath:"C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",headless:true});
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror",e=>errors.push(e.message));
    await page.route("**/api/stats**",route=>route.abort());
    await page.goto(process.argv[2] || pathToFileURL(path.resolve("test.html")).href);
    const result = await page.evaluate(() => {
      const failures = [];
      let comparisons = 0, guarded = 0;
      const select = (id, label) => {
        const el = document.getElementById(id);
        const option = [...el.options].find(o => o.textContent.trim() === label);
        if (!option) throw new Error(`${id}: ${label} missing`);
        el.value = option.value;
        el.dispatchEvent(new Event("change", {bubbles:true}));
      };
      const input = (id, value) => {
        const el = document.getElementById(id);
        el.value = String(value).replace(".", ",");
        el.dispatchEvent(new Event("input", {bubbles:true}));
        el.dispatchEvent(new Event("change", {bubbles:true}));
      };
      select("brand", "ABB"); select("series", "Tmax XT");
      for (const [relay, data] of [["TMD",ABB_TMD_L_STEPS],["TMA",ABB_TMA_L_STEPS]]) {
        for (const [key, steps] of Object.entries(data)) {
          const [frame, rating] = key.split("|");
          select("frame",frame); select("relay",relay); select("rating",`${rating.replace(".",",")}A`); select("poles","3P");
          for (const method of ["Calculated settings","Minimum settings"]) {
            select("method",method);
            for (const target of [...new Set(steps.flatMap((v,i)=>[v, Number((Number(rating)*ABB_TM_L_FACTORS[i]).toFixed(6)), Number((Math.min(v,Number(rating)*ABB_TM_L_FACTORS[i])-0.001).toFixed(6))]))]) {
              input("desired",target);
              const output = document.getElementById("output").innerText;
              const issue = output.includes("ABB-tabel og faktorberegning afviger");
              if (issue) {
                guarded++;
                if (!document.getElementById("copy").disabled) failures.push([key,method,target,"copy enabled"]);
                if (/I1: (?:MIN|MED|MAX) /.test(output)) failures.push([key,method,target,"misleading result"]);
              } else {
                const match = output.match(/I1: (?:MIN|MED|MAX) [^\n]*= ([\d,.]+) A/);
                if (match && Number(match[1].replace(",",".")) > target + 0.000001)
                  failures.push([key,method,target,"above target",match[0]]);
              }
              comparisons++;
            }
          }
        }
      }
      return {comparisons,guarded,failures};
    });
    assert.deepStrictEqual(result.failures,[]);
    assert(result.guarded > 0);
    assert.deepStrictEqual(errors,[]);
    console.log(`ABB TMD/TMA I1: ${result.comparisons} UI comparisons, ${result.guarded} ambiguous cases blocked: PASS`);
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
