"use strict";
const { chromium } = require("playwright-core");
const { pathToFileURL } = require("url");
const path = require("path");
const assert = require("assert");

// DOCA0187EN and Schneider LVPED221001EN: physical dial values, in amperes.
const dial = {
  40: [18,20,23,25,28,32,36,40],
  100: [40,45,50,55,63,70,80,90,100],
  160: [63,70,80,90,100,110,125,150,160],
  250: [100,110,125,140,160,175,200,225,250],
  400: [160,180,200,230,250,280,320,360,400],
  570: [250,280,320,350,400,450,500,570],
  630: [250,280,320,350,400,450,500,570,630],
};
const cases = [];
for (const [frame, ratings] of [["NSX100",[40,100]],["NSX160",[40,100,160]],["NSX250",[40,100,160,250]]])
  for (const relay of ["MicroLogic 2.2", "MicroLogic Vigi 4.2"])
    for (const rating of ratings) cases.push({frame,relay,rating,bases:dial[rating]});
for (const [frame, ratings] of [["NSX400",[250,400]],["NSX630",[250,400,630]]])
  for (const rating of ratings) cases.push({frame,relay:"MicroLogic 2.3",rating,bases:rating===250?[70,100,125,140,160,175,200,225,250]:dial[rating]});
for (const [frame, ratings] of [["NSX400",[400]],["NSX630",[400,570]]])
  for (const rating of ratings) cases.push({frame,relay:"MicroLogic Vigi 4.3",rating,bases:dial[rating]});

(async () => {
  const browser = await chromium.launch({executablePath:"C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",headless:true});
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    await page.route("**/api/stats**", route => route.abort());
    await page.goto(process.argv[2] || pathToFileURL(path.resolve("test.html")).href);
    await page.selectOption("#brand",{label:"Schneider Electric"});
    await page.selectOption("#series",{label:"ComPacT NSX"});
    const result = await page.evaluate(cases => {
      const failures = [];
      let comparisons = 0;
      let renderChecks = 0;
      const factors = [90,92,93,94,95,96,97,98,100];
      const changeLabel = (id,label) => {
        const el = document.getElementById(id);
        const option = [...el.options].find(o => o.textContent.trim() === label);
        if (!option) throw new Error(`Missing ${id} ${label}`);
        el.value = option.value;
        el.dispatchEvent(new Event("change", {bubbles:true}));
      };
      for (const test of cases) {
        changeLabel("frame",test.frame);
        changeLabel("relay",test.relay);
        changeLabel("rating",`${test.rating}A`);
        for (const pole of ["3P","4P"]) {
          changeLabel("poles",pole);
          const actualBases = settingValues(R().io,F(),rating()).map(v => settingAmpValue(v * rating()));
          const actualFactors = settingValues(R().ir,F(),rating());
          if (JSON.stringify(actualBases) !== JSON.stringify(test.bases) || JSON.stringify(actualFactors) !== JSON.stringify(factors.map(x=>x/100))) {
            failures.push([test.frame,test.relay,test.rating,pole,"dial data",actualBases,actualFactors]);
            continue;
          }
          const candidates = test.bases.flatMap(base => factors.map(f => ({base, factor:f/100, milliamps:Math.round(base*f*10)})));
          const points = [...new Set(candidates.map(x=>x.milliamps))].sort((a,b)=>a-b);
          const targets = new Set();
          for (let i=0;i<points.length;i++) {
            targets.add(points[i]);
            targets.add(points[i]-1);
            if (i) targets.add(Math.floor((points[i-1]+points[i])/2));
          }
          for (const target of targets) {
            const eligible = candidates.filter(x=>x.milliamps<=target).sort((a,b)=>b.milliamps-a.milliamps || b.factor-a.factor || Math.abs(a.base-target/1000)-Math.abs(b.base-target/1000) || a.base-b.base);
            const expected = eligible[0];
            const actual = best(actualBases,actualFactors,target/1000);
            if ((!expected && !actual?.error) || (expected && (actual?.error || Math.abs(actual.value-expected.milliamps/1000)>1e-7 || actual.base!==expected.base || actual.factor!==expected.factor))) {
              failures.push([test.frame,test.relay,test.rating,pole,target,expected,actual]);
              if (failures.length >= 10) return {comparisons,failures};
            }
            comparisons++;
          }
          changeLabel("method", "Calculated settings");
          for (const target of [points[points.length-1], points[points.length-1]-1, points[Math.floor(points.length/2)]]) {
            const expected = candidates.filter(x=>x.milliamps<=target).sort((a,b)=>b.milliamps-a.milliamps || b.factor-a.factor || Math.abs(a.base-target/1000)-Math.abs(b.base-target/1000) || a.base-b.base)[0];
            const input = document.getElementById("desired");
            input.value = String(target/1000).replace(".", ",");
            input.dispatchEvent(new Event("input", {bubbles:true}));
            input.dispatchEvent(new Event("change", {bubbles:true}));
            const output = document.getElementById("output").textContent;
            const rows = [...document.querySelectorAll("#rows tr")];
            const io = rows.find(row=>row.cells[0]?.textContent.trim()==="Io");
            const ir = rows.find(row=>row.cells[0]?.textContent.trim()==="Ir");
            const expectedIo = fmtA(expected.base);
            const expectedIr = `${fmt(expected.factor)} × Io = ${fmtA(expected.milliamps/1000)}`;
            if (!output.includes(`Io: ${expectedIo}`) || !output.includes(`Ir: ${expectedIr}`) || !io?.cells[2]?.textContent.includes(expectedIo) || !ir?.cells[2]?.textContent.includes(expectedIr)) {
              failures.push([test.frame,test.relay,test.rating,pole,target,"render",expected,output]);
              if (failures.length >= 10) return {comparisons,renderChecks,failures};
            }
            renderChecks++;
          }
        }
      }
      return {comparisons,renderChecks,failures};
    }, cases);
    assert.deepStrictEqual(result.failures,[]);
    assert(result.comparisons > 10000, `only ${result.comparisons} comparisons`);
    assert.strictEqual(result.renderChecks, cases.length*2*3);
    assert.deepStrictEqual(errors,[]);
    console.log(`NSX 2.2/2.3/Vigi 4.2/4.3: ${cases.length*2} modelled 3P/4P cases, ${result.comparisons} independent Io/Ir comparisons and ${result.renderChecks} result/documentation checks: PASS`);
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
