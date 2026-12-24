"use strict";
const {chromium}=require("playwright-core");
const {pathToFileURL}=require("url");
const path=require("path");
const assert=require("assert");

// IEC standard plug: DOCA0217EN-00 Long-Time Overcurrent Protection.
// Frame/rating availability is tracked independently in the source matrix.
(async()=>{
  const browser=await chromium.launch({executablePath:"C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",headless:true});
  try {
    const page=await browser.newPage();
    const errors=[];
    page.on("pageerror",e=>errors.push(e.message));
    await page.route("**/api/stats**",route=>route.abort());
    await page.goto(process.argv[2] || pathToFileURL(path.resolve("test.html")).href);
    const result=await page.evaluate(()=>{
      const failures=[];
      let comparisons=0;
      const frames={NS630b:630,NS800:800,NS1000:1000,NS1250:1250,NS1600:1600,NS2000:2000,NS2500:2500,NS3200:3200};
      const factors=[0.4,0.5,0.6,0.7,0.8,0.9,0.95,0.98,1];
      const select=(id,label)=>{
        const el=document.getElementById(id);
        const opt=[...el.options].find(o=>o.textContent.trim()===label);
        if(!opt) throw new Error(`${id} missing ${label}`);
        el.value=opt.value;el.dispatchEvent(new Event("change",{bubbles:true}));
      };
      const input=(id,value)=>{
        const el=document.getElementById(id);el.value=String(value).replace(".",",");
        el.dispatchEvent(new Event("input",{bubbles:true}));el.dispatchEvent(new Event("change",{bubbles:true}));
      };
      select("brand","Schneider Electric");select("series","ComPacT NS");
      for(const [frame,rating] of Object.entries(frames)){
        select("frame",frame);
        for(const relay of ["MicroLogic 2.0","MicroLogic 5.0","MicroLogic 6.0","MicroLogic 7.0"]){
          select("relay",relay);select("rating",`${rating}A`);
          for(const poles of ["3P","4P"]){
            select("poles",poles);
            for(const method of ["Calculated settings","Minimum settings"]){
              select("method",method);
              for(const fraction of [0.4,0.67,1]){
                const desired=Number((rating*fraction).toFixed(6));
                input("desired",desired);
                document.querySelector('#irSettings button[data-ir-setting="standard"]').click();
                const output=document.getElementById("output").innerText;
                const match=output.match(/^Ir:.*=\s*([0-9.,]+)A/m);
                const expected=Math.max(...factors.map(f=>Number((rating*f).toFixed(6))).filter(v=>v<=desired));
                const actual=match?Number(match[1].replace(",",".")):NaN;
                if(!Number.isFinite(actual)||Math.abs(actual-expected)>0.001||actual>desired)
                  failures.push([frame,relay,poles,method,desired,expected,match&&match[0]]);
                if(!document.getElementById("copy").disabled || document.getElementById("nsPlugConfirm").checked)
                  failures.push([frame,relay,poles,method,"unconfirmed plug"]);
                comparisons++;
              }
            }
          }
        }
      }
      return {comparisons,failures:failures.slice(0,20),failureCount:failures.length};
    });
    assert.deepStrictEqual(result.failures,[]);
    assert.deepStrictEqual(errors,[]);
    console.log(`ComPacT NS standard plug: ${result.comparisons} modelled frame/relay/pole/method/target UI and documentation checks: PASS`);
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
