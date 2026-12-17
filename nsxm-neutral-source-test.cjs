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
    await page.selectOption("#series", { label: "ComPacT NSXm" });
    let checks = 0;
    for (const [frame, ratings] of [["NSXm63", [25, 50]], ["NSXm160", [100, 160]]]) {
      await page.selectOption("#frame", { label: frame });
      await page.selectOption("#relay", { label: "MicroLogic 4.1" });
      for (const rating of ratings) {
        await page.selectOption("#rating", { label: `${rating}A` });
        await page.fill("#desired", String(rating));
        await page.locator("#desired").dispatchEvent("change");
        await page.selectOption("#poles", { label: "3P" });
        assert(await page.locator("#nsxNeutralPanel").isHidden());
        await page.selectOption("#poles", { label: "4P" });
        assert(await page.locator("#nsxNeutralPanel").isVisible());
        assert.strictEqual(await page.locator("#nsxNeutralChoice").inputValue(), "");
        assert(await page.locator("#copy").isDisabled());
        const half = page.locator('#nsxNeutralChoice option[value="half"]');
        assert.strictEqual(await half.isDisabled(), rating < 100);
        const choices = rating < 100 ? ["off", "full"] : ["off", "half", "full"];
        for (const choice of choices) {
          await page.selectOption("#nsxNeutralChoice", choice);
          const output = await page.locator("#output").innerText();
          if (choice === "off") assert.match(output, /Neutral: OFF \(4P 3D\)/);
          else {
            const expected = await page.evaluate(choice => {
              const s = S(), f = F(), r = R(), n = rating();
              const ir = best([n], settingValues(r.ir, f, n), parseDk(st.desired));
              const isd = under(settingValues(r.isd, f, n), ir.value, parseDk(st.ikmin) * 800);
              const factor = choice === "half" ? 0.5 : 1;
              return { ir: fmtA(ir.value * factor), isd: fmtA(isd.value * factor) };
            }, choice);
            assert(output.includes(`Ir,N = ${expected.ir}`), output);
            assert(output.includes(`Isd,N = ${expected.isd}`), output);
          }
          assert(await page.locator("#copy").isDisabled());
          assert.match(await page.locator("#documentationWarning").innerText(), /produktvariant/);
          checks++;
        }
        await page.selectOption("#poles", { label: "3P" });
        await page.selectOption("#poles", { label: "4P" });
        assert.strictEqual(await page.locator("#nsxNeutralChoice").inputValue(), "");
      }
    }
    assert.deepStrictEqual(errors, []);
    console.log(`NSXm 4.1: ${checks} documented 4P neutral choices, reset and copy guard: PASS`);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
