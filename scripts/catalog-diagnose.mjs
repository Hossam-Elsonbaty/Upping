
import lighthouse from "lighthouse";
import {launch} from "chrome-launcher";
import {mkdir,writeFile} from "node:fs/promises";
const base=process.env.STOREFRONT_URL||"http://localhost:3216";
const api=process.env.API_URL||"https://localhost:7043";
const first=await (await fetch(api+"/api/store/v1/products?limit=1")).json();
const chrome=await launch({chromePath:process.env.CHROME_PATH||"C:/Program Files/Google/Chrome/Application/chrome.exe",chromeFlags:["--headless"]});
try{
 const out={};
 for(const [name,path] of Object.entries({Home:"/en",Product:"/en/product/"+first.items[0].slug})){
  const {lhr}=await lighthouse(base+path,{port:chrome.port,formFactor:"mobile",logLevel:"error",onlyCategories:["performance","seo"]});
  out[name]={lcp:lhr.audits["largest-contentful-paint"].numericValue,seo:lhr.categories.seo.score,
    failingSeo:lhr.categories.seo.auditRefs.map(r=>lhr.audits[r.id]).filter(a=>a.score!==null&&a.score<1).map(a=>({id:a.id,title:a.title,description:a.description,details:a.details})),
    lcpAudits:Object.fromEntries(Object.entries(lhr.audits).filter(([k])=>k.includes("lcp")||k.includes("largest-contentful")).map(([k,v])=>[k,{title:v.title,score:v.score,details:v.details}]))};
  console.log(name,JSON.stringify(out[name]).slice(0,9000));
 }
 await mkdir("test-results/catalog-scale",{recursive:true});
 await writeFile("test-results/catalog-scale/diagnosis.json",JSON.stringify(out,null,2));
}finally{await chrome.kill()}
