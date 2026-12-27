const acorn=require('acorn'),fs=require('fs');
const src=fs.readFileSync(process.argv[2],'utf8');
const ast=acorn.parse(src,{ecmaVersion:'latest',sourceType:'module'});
const env={};const out=[];
function ev(n){switch(n.type){
case'Literal':return n.value;
case'TemplateLiteral':return n.quasis.map((q,i)=>q.value.cooked+(i<n.expressions.length?ev(n.expressions[i]):'')).join('');
case'ArrayExpression':return n.elements.flatMap(e=>e.type==='SpreadElement'?ev(e.argument):[ev(e)]);
case'ObjectExpression':{const o={};for(const p of n.properties){if(p.type==='SpreadElement')Object.assign(o,ev(p.argument));else o[p.computed?ev(p.key):(p.key.name??p.key.value)]=ev(p.value);}return o;}
case'UnaryExpression':if(n.operator==='!')return !ev(n.argument);if(n.operator==='-')return -ev(n.argument);throw 0;
case'Identifier':if(n.name in env)return env[n.name];throw 0;
case'BinaryExpression':if(n.operator==='+')return ev(n.left)+ev(n.right);throw 0;
default:throw 0;}}
for(const st of ast.body){if(st.type!=='VariableDeclaration')continue;for(const d of st.declarations){if(!d.init||d.id.type!=='Identifier')continue;try{const v=ev(d.init);env[d.id.name]=v;if(v&&typeof v==='object'){const j=JSON.stringify(v);if(j&&j.length>1500)out.push([d.id.name,v,j.length,d.start]);}}catch{}}}
fs.writeFileSync('data.json',JSON.stringify(Object.fromEntries(out.map(x=>[x[0],x[1]]))));
for(const [n,v,l,s] of out){const a=Array.isArray(v)?v:Object.values(v);console.log(n,l,Array.isArray(v)?'arr':'obj',a.length,Object.keys(a[0]&&typeof a[0]==='object'?a[0]:v).slice(0,12).join(','));}
