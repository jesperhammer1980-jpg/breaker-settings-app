"use strict";
const {chromium}=require("playwright-core");
const {pathToFileURL}=require("url");
const path=require("path");
const assert=require("assert");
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
        const save=(tag)=>results.push([tag,document.getElementById("output").textContent,document.getElementById("rows").innerText,document.getElementById("documentationWarning").textContent,document.getElementById("copy").disabled]);
        label("brand","ABB");label("series","Tmax XT");
        for(const frame of ["XT2","XT4","XT5","XT6","XT7"]){
          label("frame",frame);
          for(const relay of ["Ekip Dip LS/I","Ekip Dip LSI","Ekip Dip LIG","Ekip Dip LSIG"]){
            label("relay",relay);
            for(const pole of ["3P","4P"])for(const method of ["Calculated settings","Minimum settings"]){
              label("poles",pole);label("method",method);save(`${frame}/${relay}/${pole}/${method}`);
            }
            for(const id of ["siModeChoice","i2Choice","i3Choice","gChoice","tgChoice","trChoice","tsdChoice"]){
              const el=document.getElementById(id);
              if(!el||el.parentElement.classList.contains("hidden"))continue;
              for(const value of [...el.options].filter(o=>!o.disabled&&!o.hidden).map(o=>o.value)){
                if(![...el.options].some(o=>o.value===value&&!o.disabled&&!o.hidden))continue;
                change(id,value);save(`${frame}/${relay}/${id}/${value}`);
              }
            }
          }
        }
        return results;
      });
      assert.deepStrictEqual(errors,[]);
      await page.close();
      return result;
    };
    const before=await snapshot("https://breaker-settings-app.vercel.app/test.html");
    const after=await snapshot(pathToFileURL(path.resolve("test.html")).href);
    assert.deepStrictEqual(after,before,"TEST result, documentation or copy validation changed");
    console.log(`TEST graphic removal: ${before.length} ABB state snapshots match public calculations, documentation and copy status PASS`);
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
