// Renders the Second Exit email images: node second-exit/src/render.cjs
const {chromium}=require('playwright');const path=require('path');
const SRC=__dirname, OUT=path.resolve(__dirname,'../../assets');
const jobs=[['hero.html','second-exit-hero.jpg'],['progress.html','second-exit-progress.png'],['video.html','second-exit-video.jpg'],['spotlight.html','second-exit-spotlight.png']];
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:1600}});
for(const [f,o] of jobs.filter(j=>!process.argv[2]||j[0].startsWith(process.argv[2]))){
 await p.goto('file://'+path.join(SRC,f));await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
 const el=await p.$('#c');const opt={path:path.join(OUT,o)};if(o.endsWith('jpg'))opt.quality=86;
 await el.screenshot(opt);console.log('wrote',o);}
await b.close();})();
