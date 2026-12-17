// Renders the clean-design images: node second-exit/src/render2.cjs
const {chromium}=require('playwright');const path=require('path');
const OUT=path.resolve(__dirname,'../../assets');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:1000}});
for(const [f,o] of [['hero2.html','second-exit-hero.jpg'],['video2.html','second-exit-video.jpg']]){
 await p.goto('file://'+path.join(__dirname,f));await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
 await (await p.$('#c')).screenshot({path:path.join(OUT,o),quality:86});console.log('wrote',o);}
await b.close();})();
