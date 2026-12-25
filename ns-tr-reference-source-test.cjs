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
    const result = await page.evaluate(() => {
      const failures = [];
      let count = 0;
      const change = (id, value) => {
        const el = document.getElementById(id);
        el.value = value;
        el.dispatchEvent(new Event("change", { bubbles: true }));
      };
      for (const frame of [...document.querySelectorAll("#frame option")].map(o => o.value)) {
        change("frame", frame);
        for (const relay of [...document.querySelectorAll("#relay option")].map(o => o.value)) {
          change("relay", relay);
          for (const pole of [...document.querySelectorAll("#poles option")].map(o => o.value)) {
            change("poles", pole);
            for (const tr of ["0.5", "1"]) {
              change("trChoice", tr);
              const output = document.getElementById("output").textContent;
              const warning = document.getElementById("documentationWarning").textContent;
              if (!output.includes(`tr: ${tr === "0.5" ? "0,5" : "1"}s`)) failures.push([F().frame, R().name, P(), tr, "setting"]);
              if (tr === "0.5") {
                const ae = R().name === "MicroLogic 7.0" ? "A" : "A/E";
                if (!output.includes("0,7 s (0 til -40 %)") || !output.includes(`${ae} 0,5 s (0 til -20 %)`)) failures.push([F().frame, R().name, P(), tr, "reference"]);
                if (!output.includes("Ved 7,2 × Ir") || !output.includes("0,7 s (0 til -60 %)") || !output.includes(`${ae} 0,34 s (0 til -20 %)`) || !document.getElementById("rows").innerText.includes("0,34 s (0 til -20 %)")) failures.push([F().frame, R().name, P(), tr, "7.2 reference"]);
                if (!document.getElementById("copy").disabled || !warning.includes("variantafhængig referenceværdi")) failures.push([F().frame, R().name, P(), tr, "copy guard"]);
              } else if (output.includes("tr reference:")) failures.push([F().frame, R().name, P(), tr, "stale reference"]);
              const pFamily = ["MicroLogic 5.0", "MicroLogic 6.0", "MicroLogic 7.0"].includes(R().name);
              if (warning.includes("IDMTL deaktiverer neutralens overbelastningsbeskyttelse") !== pFamily) failures.push([F().frame, R().name, P(), tr, "IDMTL guard"]);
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
    console.log(`ComPacT NS: ${result.count} modelled tr reference cases, manual choice and copy guard: PASS`);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
