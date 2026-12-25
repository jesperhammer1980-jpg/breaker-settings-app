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
    page.on("pageerror", e => errors.push(e.message));
    await page.route("**/api/stats**", route => route.abort());
    await page.goto(process.argv[2] || pathToFileURL(path.resolve("test.html")).href);
    await page.selectOption("#brand", { label: "Schneider Electric" });
    await page.selectOption("#series", { label: "ComPacT NSX" });
    let combinations = 0;
    for (const [frame, relays] of [
      ["NSX100", ["MicroLogic 5.2 E", "MicroLogic 6.2 E", "MicroLogic Vigi 7.2 E-AL"]],
      ["NSX160", ["MicroLogic 5.2 E", "MicroLogic 6.2 E", "MicroLogic Vigi 7.2 E-AL"]],
      ["NSX250", ["MicroLogic 5.2 E", "MicroLogic 6.2 E", "MicroLogic Vigi 7.2 E-AL"]],
      ["NSX400", ["MicroLogic 5.3 E", "MicroLogic 6.3 E", "MicroLogic Vigi 7.3 E"]],
      ["NSX630", ["MicroLogic 5.3 E", "MicroLogic 6.3 E", "MicroLogic Vigi 7.3 E"]],
    ]) {
      await page.selectOption("#frame", { label: frame });
      for (const relay of relays) {
        await page.selectOption("#relay", { label: relay });
        for (const label of await page.locator("#rating option").allTextContents()) {
          const rating = Number.parseInt(label, 10);
          await page.selectOption("#rating", { label });
          await page.locator("#desired").fill(String(rating));
          await page.locator("#desired").dispatchEvent("change");
          if (!(await page.locator("#poles option").filter({hasText:"3P"}).isDisabled())) {
            await page.selectOption("#poles", { label: "3P" });
            assert(await page.locator("#nsxNeutralPanel").isHidden());
            assert(!(await page.locator("#output").innerText()).includes("Neutral, kildeforskel: Producentkilderne er uenige om 50 % neutral"));
          }
          await page.selectOption("#poles", { label: "4P" });
          assert(await page.locator("#nsxNeutralPanel").isVisible());
          assert.strictEqual(await page.locator("#nsxNeutralChoice").inputValue(), "");
          assert(await page.locator("#copy").isDisabled());
          const uncertain = rating === 40 && ["MicroLogic 5.2 E", "MicroLogic 6.2 E"].includes(relay);
          const half = page.locator('#nsxNeutralChoice option[value="half"]');
          if (uncertain) {
            assert(await half.isDisabled());
            assert.strictEqual(await half.getAttribute("hidden"), null);
            assert.match(await half.textContent(), /uafklaret/);
            assert.match(await page.locator("#output").innerText(), /Neutral, kildeforskel: Producentkilderne er uenige om 50 % neutral/);
            assert.match(await page.locator("#rows").innerText(), /50 % uafklaret/);
            await page.evaluate(() => { nsxNeutralState.value="half"; render(); });
            assert.strictEqual(await page.locator("#nsxNeutralChoice").inputValue(), "");
          } else if (rating !== 40 || !relay.includes("Vigi 7.")) {
            assert(!(await half.isDisabled()), `${frame}/${relay}/${rating}: half unexpectedly disabled`);
          }
          for (const choice of ["off", "half", "full", "osn"]) {
            if (await page.locator(`#nsxNeutralChoice option[value="${choice}"]`).isDisabled()) continue;
            await page.selectOption("#nsxNeutralChoice", choice);
            const output = await page.locator("#output").innerText();
            assert.strictEqual((output.match(/^Neutral:/gm) || []).length, 1, output);
            if (choice === "off") assert.match(output, /^Neutral: OFF$/m);
            if (choice === "osn") assert.match(output, /^Neutral: OSN valgt - ikke understøttet/m);
            if (choice === "half" || choice === "full") {
              const phaseIr = output.match(/^Ir: ([\d,]+)A$/m);
              const phaseIsd = output.match(/^Isd: .* = ([\d,]+)A$/m);
              assert(phaseIr && phaseIsd, output);
              const factor = choice === "half" ? 0.5 : 1;
              const ir = Number(phaseIr[1].replace(",", "."));
              const isd = Number(phaseIsd[1].replace(",", "."));
              const expected = await page.evaluate(([ir, isd, factor]) => [fmtA(ir * factor), fmtA(isd * factor)], [ir, isd, factor]);
              assert(output.includes(`Ir,N = ${expected[0]}; Isd,N = ${expected[1]}`), output);
            }
            assert(await page.locator("#copy").isDisabled());
            if (uncertain && choice === "full") {
              const writes=await page.evaluate(async()=>{
                let count=0;
                Object.defineProperty(navigator,"clipboard",{configurable:true,value:{writeText:async()=>{count++;}}});
                await document.getElementById("copy").onclick();
                return count;
              });
              assert.strictEqual(writes,0,"unresolved neutral cannot be copied");
            }
          }
          combinations++;
        }
      }
    }
    assert.deepStrictEqual(errors, []);
    console.log(`NSX 5/6/7: ${combinations} modelled 4P combinations, neutral choices and OSN copy guard: PASS`);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
