const acorn=require('./tools/node_modules/acorn'),fs=require('fs');
const src=fs.readFileSync('site/app.js','utf8');
const ast=acorn.parse(src,{ecmaVersion:'latest',sourceType:'module'});
const code=fs.readFileSync('tools/extract.js','utf8');
const ev=eval('(()=>{const env={};'+code.match(/function ev\(n\)[\s\S]*?\n(?=for\(const st)/)[0]+'return ev})()');
const top=fs.readFileSync('tools/data.json','utf8');
const found=[];
(function w(n){if(!n||typeof n.type!=='string')return;
if(n.type==='ArrayExpression'&&n.elements.length>1&&n.elements[0]?.type==='ObjectExpression'){try{const v=ev(n);const ks=Object.keys(v[0]);const s=JSON.stringify(v);
 if(s.length>300&&ks.some(k=>/title|desc|trap|question|detail|summary|name/i.test(k))&&v.some(o=>Object.values(o).some(x=>typeof x==='string'&&x.length>40))&&!top.includes(s.slice(1,200)))found.push(v);return;}catch{}}
for(const k in n){const c=n[k];if(Array.isArray(c))c.forEach(w);else if(c&&typeof c==='object')w(c);}})(ast);
fs.writeFileSync('nested.json',JSON.stringify(found));
found.forEach((v,i)=>console.log(i,v.length,Object.keys(v[0]).join(','),'|',JSON.stringify(v[0]).slice(0,110)));
