"use strict";
const {chromium} = require("playwright-core");
const {pathToFileURL} = require("url");
const path = require("path");
const assert = require("assert");

(async () => {
  const browser=await chromium.launch({executablePath:"C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",headless:true});
  try {
    const page=await browser.newPage();
    const errors=[];
    page.on("pageerror",e=>errors.push(e.message));
    await page.route("**/api/stats**",route=>route.abort());
    await page.goto(process.argv[2] || pathToFileURL(path.resolve("test.html")).href);
    const result=await page.evaluate(() => {
      const failures=[];
      let checked=0;
      const change=(id,value)=>{const el=document.getElementById(id);el.value=value;el.dispatchEvent(new Event("change",{bubbles:true}));};
      const label=(id,name)=>{const el=document.getElementById(id);const o=[...el.options].find(x=>x.textContent.trim()===name);if(!o)throw Error(`${id}: ${name}`);change(id,o.value);};
      label("brand","ABB");label("series","Tmax XT");
      for(const frame of ["XT2","XT4","XT5","XT6","XT7"]) {
        label("frame",frame);
        for(const relay of ["Ekip Dip LS/I","Ekip Dip LSI","Ekip Dip LIG","Ekip Dip LSIG"]) {
          label("relay",relay);
          const ratingOptions=[...document.querySelectorAll("#rating option")];
          const sample=[...new Set([ratingOptions[0]?.value,ratingOptions.find(o=>o.textContent.trim()==="100A")?.value,ratingOptions.at(-1)?.value].filter(v=>v!==undefined))];
          for(const rating of sample) for(const pole of ["3P","4P"]) for(const method of ["Calculated settings","Minimum settings"]) {
            change("rating",rating);label("poles",pole);label("method",method);
            const box=document.getElementById("dipSwitchGuide");
            if(box?.querySelector("svg,.dipSwitch,.dipBank,[data-contact][data-position]"))failures.push([frame,relay,rating,pole,method,"graphic"]);
            if(box && !box.classList.contains("hidden") && !box.innerText.includes("Fysiske kontaktpositioner vises ikke"))failures.push([frame,relay,rating,pole,method,"missing notice"]);
            if(!document.getElementById("abbXT2PanelControls")?.classList.contains("hidden") && box)failures.push([frame,relay,rating,pole,method,"graphic controls"]);
            checked++;
          }
          for(const id of ["siModeChoice","i2Choice","i3Choice","gChoice","tgChoice","trChoice","tsdChoice"]) {
            const el=document.getElementById(id);
            if(!el || el.parentElement.classList.contains("hidden"))continue;
            const options=[...el.options].filter(o=>!o.disabled&&!o.hidden).map(o=>o.value);
            for(const value of options) {
              if(![...el.options].some(o=>o.value===value&&!o.disabled&&!o.hidden))continue;
              change(id,value);
              const box=document.getElementById("dipSwitchGuide");
              if(box?.querySelector("svg,.dipSwitch,.dipBank,[data-contact][data-position]"))failures.push([frame,relay,id,value,"graphic"]);
              checked++;
            }
          }
        }
      }
      for(const brand of ["Schneider Electric","Siemens"]) {
        label("brand",brand);
        for(const series of [...document.querySelectorAll("#series option")].map(o=>o.value)) {
          change("series",series);
          for(const relay of [...document.querySelectorAll("#relay option")].map(o=>o.value)) {
            change("relay",relay);
            if(document.querySelector("#dipSwitchGuide svg,#dipSwitchGuide .dipSwitch,#dipSwitchGuide [data-contact][data-position]"))failures.push([brand,series,relay,"graphic"]);
            checked++;
          }
        }
      }
      return {checked,failures};
    });
    assert.deepStrictEqual(result.failures,[]);
    assert.deepStrictEqual(errors,[]);
    console.log(`ABB DIP and Schneider/Siemens graphic audit: ${result.checked} state combinations, no physical contact graphic: PASS`);
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
