"use strict";
const {chromium}=require("playwright-core");
const assert=require("assert");
const candidate=process.argv[2]||"file:///C:/Users/jespe/AppData/Local/Temp/breaker-p0-live-candidate/index.html";
const live="https://breaker-settings-app.vercel.app/";
(async()=>{
  const browser=await chromium.launch({executablePath:"C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",headless:true});
  try{
    const snapshot=async(url)=>{
      const page=await browser.newPage();
      const errors=[];
      page.on("pageerror",e=>errors.push(e.message));
      await page.route("**/api/stats**",route=>route.abort());
      await page.goto(url);
      const result=await page.evaluate(()=>{
        const change=(id,value)=>{const el=document.getElementById(id);el.value=value;el.dispatchEvent(new Event("change",{bubbles:true}));};
        const label=(id,name)=>{const el=document.getElementById(id),o=[...el.options].find(x=>x.textContent.trim()===name);if(!o)throw Error(`${id}: ${name}`);change(id,o.value);};
        const results=[];
        label("brand","ABB");label("series","Tmax XT");
        for(const frame of ["XT2","XT4","XT5","XT6","XT7"]){
          label("frame",frame);
          for(const relay of ["Ekip Dip LS/I","Ekip Dip LSI","Ekip Dip LIG","Ekip Dip LSIG"]){
            label("relay",relay);
            for(const pole of ["3P","4P"])for(const method of ["Calculated settings","Minimum settings"]){
              label("poles",pole);label("method",method);
              results.push([frame,relay,pole,method,document.getElementById("output").textContent,document.getElementById("rows").innerText,document.getElementById("documentationWarning").textContent,document.getElementById("copy").disabled]);
            }
          }
        }
        for(const brand of ["Schneider Electric","Siemens"]){
          label("brand",brand);
          for(const series of [...document.querySelectorAll("#series option")].map(o=>o.value)){
            change("series",series);
            for(const relay of [...document.querySelectorAll("#relay option")].map(o=>o.value)){
              change("relay",relay);
              results.push([brand,series,relay,document.getElementById("output").textContent,document.getElementById("rows").innerText,document.getElementById("documentationWarning").textContent,document.getElementById("copy").disabled]);
            }
          }
        }
        return results;
      });
      assert.deepStrictEqual(errors,[]);
      return {page,result};
    };
    const before=await snapshot(live),after=await snapshot(candidate);
    assert.deepStrictEqual(after.result,before.result,"candidate changed calculated rows, documentation or copy validation");
    const guard=await after.page.evaluate(()=>{
      const box=document.createElement("section");box.id="dipSwitchGuide";box.innerHTML='<svg><g data-contact="x" data-position="up"></g></svg>';document.body.appendChild(box);
      renderDipSwitchGuide({s:S(),f:F(),r:R(),inA:rating()});
      return {hidden:box.classList.contains("hidden"),children:box.children.length};
    });
    assert.deepStrictEqual(guard,{hidden:true,children:0});
    console.log(`LIVE candidate: ${before.result.length} ABB/Schneider/Siemens cases match public calculations, documentation and copy status; injected-container guard PASS`);
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
