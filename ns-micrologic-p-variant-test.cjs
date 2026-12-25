"use strict";
const { chromium } = require("playwright-core");
const { pathToFileURL } = require("url");
const path = require("path");
const assert = require("assert");

(async () => {
  const browser = await chromium.launch({ executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe", headless: true });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.route("**/api/stats**", route => route.abort());
    await page.goto(process.argv[2] || pathToFileURL(path.resolve("test.html")).href);
    await page.selectOption("#brand", { label: "Schneider Electric" });
    await page.selectOption("#series", { label: "ComPacT NS" });
    const result = await page.evaluate(async () => {
      const failures = [];
      let count = 0;
      let writes = 0;
      Object.defineProperty(navigator, "clipboard", { configurable:true, value:{ writeText:async()=>{writes++;} } });
      const change = (id, value) => {
        const el = document.getElementById(id);
        el.value = value;
        el.dispatchEvent(new Event("change", { bubbles: true }));
      };
      for (const frame of [...document.querySelectorAll("#frame option")].map(o => o.value)) {
        change("frame", frame);
        for (const relay of [...document.querySelectorAll("#relay option")].map(o => o.value)) {
          change("relay", relay);
          const isPFamily = ["MicroLogic 5.0", "MicroLogic 6.0", "MicroLogic 7.0"].includes(R().name);
          for (const pole of [...document.querySelectorAll("#poles option")].map(o => o.value)) {
            change("poles", pole);
            for (const method of [...document.querySelectorAll("#method option")].map(o => o.value)) {
              change("method", method);
              const output = document.getElementById("output").textContent;
              const warning = document.getElementById("documentationWarning").textContent;
              const hasDetail = output.includes("MicroLogic P har Ir-finjustering i 1 A-trin samt yderligere tr- og Isd-trin");
              if (hasDetail !== isPFamily) failures.push([F().frame, R().name, P(), method, "wrong variant notice"]);
              if (isPFamily && !document.getElementById("rows").innerText.includes("Ir-finjustering i 1 A-trin")) failures.push([F().frame, R().name, P(), method, "missing table notice"]);
              const curveDetail = "Hvis IDMTL er valgt, er neutralens langtidsoverstrømsbeskyttelse frakoblet";
              if (output.includes(curveDetail) !== isPFamily || document.getElementById("rows").innerText.includes(curveDetail) !== isPFamily) failures.push([F().frame, R().name, P(), method, "wrong IDMTL notice"]);
              if (isPFamily && (!document.getElementById("copy").disabled || !warning.includes("P-varianten har yderligere Ir-finjustering samt tr- og Isd-trin"))) failures.push([F().frame, R().name, P(), method, "copy guard"]);
              if (isPFamily) {
                await document.getElementById("copy").onclick();
                if (writes !== 0) failures.push([F().frame, R().name, P(), method, "clipboard write"]);
              }
              count++;
            }
          }
        }
      }
      return { count, failures };
    });
    assert.strictEqual(result.count, 128);
    assert.deepStrictEqual(result.failures, []);
    assert.deepStrictEqual(errors, []);
    console.log(`ComPacT NS: ${result.count} modelled 2/5/6/7 frame/pole/method cases, P limitation and copy guard: PASS`);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
