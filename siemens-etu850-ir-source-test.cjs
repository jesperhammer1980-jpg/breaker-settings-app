"use strict";
const {chromium} = require("playwright-core");
const {pathToFileURL} = require("url");
const path = require("path");
const assert = require("assert");

// OEZ MO03-2023-CZ p.50 and Siemens A5E03603177010-03 p.134.
// Tests modelled rows, not their product availability or disputed variants.
const rows = [
  ["3VA20 100",[[25,10],[40,16],[63,25],[100,40]]],
  ["3VA21 160",[[25,10],[40,16],[63,25],[100,40],[160,63]]],
  ["3VA22 250",[[160,63],[250,100]]],
  ["3VA23 400",[[250,100],[400,160]]],
  ["3VA24 630",[[400,160],[500,200],[630,250]]],
  ["3VA25 1000",[[630,250],[800,320],[1000,400]]],
];
(async () => {
  const browser = await chromium.launch({executablePath:"C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",headless:true});
  try {
    const page = await browser.newPage();
    const errors=[];
    page.on("pageerror",error=>errors.push(error.message));
    await page.route("**/api/stats**",route=>route.abort());
    await page.goto(process.env.TEST_URL || pathToFileURL(path.resolve("test.html")).href);
    const result = await page.evaluate(rows => {
      let sets=0, boundaries=0, ui=0, shortBoundaries=0;
      const failures=[];
      const select=(id,label)=>{
        const el=document.getElementById(id);
        const opt=[...el.options].find(o=>o.textContent.trim()===label);
        if(!opt) throw new Error(`${id}: ${label} missing`);
        el.value=opt.value; el.dispatchEvent(new Event("change",{bubbles:true}));
      };
      select("brand","Siemens"); select("series","3VA");
      for (const [frame,ratings] of rows) {
        select("frame",frame); select("relay","ETU850 LSI");
        const shown=[...document.querySelectorAll("#rating option")].map(o=>o.textContent.trim());
        if(shown.join("|")!==ratings.map(([n])=>`${n}A`).join("|")) failures.push([frame,"ratings"]);
        for(const [inA,min] of ratings) {
          select("rating",`${inA}A`);
          const expected=[];
          for(let halves=min*2; halves<=inA*2; halves += halves<100 ? 1 : 2) expected.push(halves/2);
          const factors=settingValues(R().ir,F(),rating());
          const actual=factors.map(x=>settingAmpValue(x*inA));
          const id=`${frame} | ${inA}A`;
          const row = SIEMENS_3VA_ETU850_ROWS.find(x=>x.frame===frame && x.inA===inA);
          for (const [label, limits, map, halves] of [
            ["Isd",row.isd,SIEMENS_3VA_ETU850_ISD,true],
            ["Ii",row.ii,SIEMENS_3VA_ETU850_II,false],
          ]) {
            const settings=map[`${frame}|${inA}`];
            const physical=[];
            for(let x=limits[0]*2;x<=limits[1]*2;x+=halves && x<100?1:2) physical.push(x/2);
            if(JSON.stringify(settings.map(x=>settingAmpValue(x*inA)))!==JSON.stringify(physical))
              failures.push([id,label,"physical steps"]);
            const indices=[...new Set([0,1,Math.floor(physical.length/2),physical.length-1])];
            for(const i of indices) for(const [limit,want] of [[physical[i],physical[i]],[physical[i]-0.001,i===0?null:physical[i-1]]]) {
              const picked=under(settings,inA,limit,true);
              if(want===null ? !picked.error : picked.error || picked.value!==want || picked.value>limit)
                failures.push([id,label,"boundary",limit,want,picked]);
              shortBoundaries++;
            }
          }
          if(JSON.stringify(actual)!==JSON.stringify(expected)) failures.push([id,"physical steps"]);
          for(let i=0;i<expected.length;i++) {
            for(const [desired,want] of [[expected[i],expected[i]],[expected[i]-0.001,i===0?null:expected[i-1]]]) {
              const picked=best([inA],factors,desired);
              if(want===null ? !picked.error : picked.error || picked.value!==want || picked.value>desired)
                failures.push([id,"boundary",desired,want,picked]);
              boundaries++;
            }
          }
          const probes=[min,expected[Math.floor(expected.length/2)]-0.001,inA];
          for(const pole of ["3P","4P"]) for(const method of ["Calculated settings","Minimum settings"]) {
            select("poles",pole); select("method",method);
            for(const desired of probes) {
              st.desired=String(desired); render();
              const want=expected.filter(x=>x<=desired).at(-1);
              const valueText=String(want).replace(".",",")+"A";
              const outputLine=document.getElementById("output").innerText.split("\n").find(line=>line.startsWith("Ir:")) || "";
              const irRow=[...document.querySelectorAll("#rows tr")].find(row=>row.cells[0]?.textContent.trim()==="Ir");
              const tableValue=irRow?.cells[2]?.innerText.trim() || "";
              if(!outputLine.endsWith(`= ${valueText}`) || !tableValue.endsWith(`= ${valueText}`))
                failures.push([id,pole,method,"UI",desired,want]);
              ui++;
            }
          }
          sets++;
        }
      }
      select("frame","3VA20 100"); select("relay","ETU850 LSI"); select("rating","63A");
      st.desired="63"; st.ikmax="10";
      for (const [ikmin,expected] of [["0,0475","38A"],["0,04749875","FEJL"]]) {
        st.ikmin=ikmin; render();
        const outputLine=document.getElementById("output").innerText.split("\n").find(line=>line.startsWith("Isd:")) || "";
        const row=[...document.querySelectorAll("#rows tr")].find(x=>x.cells[0]?.textContent.trim()==="Isd");
        if(!outputLine.includes(expected) || !row?.innerText.includes(expected)) failures.push(["UI Isd boundary",ikmin,outputLine,row?.innerText]);
        ui++;
      }
      return {sets,boundaries,ui,shortBoundaries,count:failures.length,failures:failures.slice(0,20)};
    },rows);
    assert.strictEqual(result.sets,19);
    assert.strictEqual(result.count,0,JSON.stringify(result.failures));
    assert.deepStrictEqual(errors,[]);
    console.log(`ETU850: ${result.sets} modelled rows, ${result.boundaries} Ir and ${result.shortBoundaries} Isd/Ii boundary checks, ${result.ui} UI/documentation checks: PASS`);
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
