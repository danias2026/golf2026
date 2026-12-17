// Builds preview.html (images embedded) and preview PNGs: node second-exit/preview.cjs
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const dir=__dirname, assets=path.resolve(dir,'../assets');
let h=fs.readFileSync(dir+'/index.html','utf8').replace(/\{\{ASSET_BASE_URL\}\}\/([\w.-]+)/g,(m,f)=>
 `data:image/${f.endsWith('png')?'png':'jpeg'};base64,`+fs.readFileSync(path.join(assets,f)).toString('base64'));
fs.writeFileSync(dir+'/preview.html',h);
(async()=>{const b=await chromium.launch();
for(const [w,n] of [[680,'preview.png'],[390,'preview-mobile.png']]){const p=await b.newPage({viewport:{width:w,height:800},deviceScaleFactor:2});
await p.goto('file://'+dir+'/preview.html');await p.screenshot({path:dir+'/'+n,fullPage:true});}
await b.close();})();
