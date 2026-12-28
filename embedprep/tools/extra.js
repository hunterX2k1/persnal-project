// Adds data the strict extractor misses (objects holding functions or computed values).
const fs=require('fs'),acorn=require('./node_modules/acorn');
const src=fs.readFileSync(process.argv[2],'utf8'),out=process.argv[3];
const ast=acorn.parse(src,{ecmaVersion:'latest',sourceType:'module'});
function ev(n){switch(n.type){case'Literal':return n.value;case'TemplateLiteral':return n.expressions.length?undefined:n.quasis[0].value.cooked;
case'UnaryExpression':{const v=ev(n.argument);return n.operator==='-'&&typeof v==='number'?-v:n.operator==='!'&&typeof v==='number'?!v:undefined}
case'ArrayExpression':return n.elements.map(e=>e&&ev(e)).filter(x=>x!==undefined);
case'ObjectExpression':{const o={};for(const p of n.properties){if(p.type!=='Property')continue;const v=ev(p.value);if(v!==undefined)o[p.key.name??p.key.value]=v}return o}}}
const arrays=[],roadmap=[];
(function walk(n){if(!n||typeof n.type!=='string')return;
if(n.type==='ArrayExpression'&&n.elements.length>1){const v=ev(n);if(v.length>1&&v.every(x=>x&&typeof x==="object"))arrays.push(v)}
if(n.type==='ObjectExpression'){const v=ev(n);if(v.label&&v.importance&&v.groupName)roadmap.push(v)}
for(const k in n){const c=n[k];if(Array.isArray(c))c.forEach(walk);else if(c&&typeof c==='object')walk(c)}})(ast);
const find=(...keys)=>{const a=arrays.find(a=>keys.every(k=>k in a[0]));if(!a)throw new Error('missing '+keys);return a};
const D=JSON.parse(fs.readFileSync(out,'utf8').replace(/^const D=|;$/g,''));
Object.assign(D,{water:find('waterObject','slider'),companies:find('vendor','featuredProblem'),sets_meta:find('code','estimatedMinutes'),
 quarks:find('symbol','charge','colorTop'),frames:find('bytesX64','detail'),roadmap:require('./roadmap.json').map(r=>({...r,...roadmap.find(x=>x.label===r.label)}))});
fs.writeFileSync(out,'const D='+JSON.stringify(D)+';');
console.log('water',D.water.length,'companies',D.companies.length,'meta',D.sets_meta.length,'roadmap',D.roadmap.length,'frames',D.frames.length);
