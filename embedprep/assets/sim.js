'use strict';
/* 2D animations. SIM.run(canvas, draw) loops draw(g, t) on a 360x220 board; SIM.stop() ends all loops. */
const SIM=(()=>{
let loops=[],paused=false;
const W=360,H=220,TAU=Math.PI*2;
function run(cv,draw,h=H){
 const dpr=Math.min(devicePixelRatio||1,2);cv.width=W*dpr;cv.height=h*dpr;cv.style.width='100%';cv.style.aspectRatio=W+'/'+h;
 const g=cv.getContext('2d');let t=0,last=0,id;
 const loop=now=>{if(!paused&&last)t+=Math.min(now-last,50)/1000;last=now;g.setTransform(dpr,0,0,dpr,0,0);g.fillStyle='#0f1a17';g.fillRect(0,0,W,h);g.textAlign='left';g.lineWidth=1;draw(g,t,W,h);id=requestAnimationFrame(loop)};
 id=requestAnimationFrame(loop);loops.push(()=>cancelAnimationFrame(id));
}
const stop=()=>{loops.forEach(f=>f());loops=[];paused=false};
/* drawing helpers */
const C={ink:'#e4ece8',mut:'#8fa59c',line:'#3d564c',water:'#3ea6e8',deep:'#14679c',cu:'#d98a45',e:'#5ec8ff',p:'#ff6b5e',n:'#a9b4b0',gold:'#f2c94c',green:'#5fc796'};
const rect=(g,x,y,w,h,f,s)=>{if(f){g.fillStyle=f;g.fillRect(x,y,w,h)}if(s){g.strokeStyle=s;g.strokeRect(x,y,w,h)}};
const dot=(g,x,y,r,f)=>{g.fillStyle=f;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};
const ring=(g,x,y,r,s,w=1)=>{g.strokeStyle=s;g.lineWidth=w;g.beginPath();g.arc(x,y,r,0,TAU);g.stroke();g.lineWidth=1};
const line=(g,pts,s,w=1)=>{g.strokeStyle=s;g.lineWidth=w;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();g.lineWidth=1};
const text=(g,s,x,y,f=C.mut,size=11,align='left')=>{g.fillStyle=f;g.font=size+'px plex,sans-serif';g.textAlign=align;g.fillText(s,x,y);g.textAlign='left'};
const mod=(a,b)=>((a%b)+b)%b,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=i=>mod(Math.sin(i*91.7)*4375.85,1);
const flow=(g,x,y,w,h,speed,t,n,col=C.water,r=3)=>{for(let i=0;i<n;i++)dot(g,x+mod(i*w/n+t*speed+rnd(i)*9,w),y+4+rnd(i+3)*(h-8),r,col)};
/* a battery-and-load loop with electrons going round */
function circuit(g,t,speed,volts,load){
 const pts=[[70,60],[290,60],[290,170],[70,170]],len=[220,110,220,110],total=660;
 line(g,[...pts,pts[0]],C.cu,7);rect(g,52,88,36,54,'#22332d',C.ink);text(g,'+',70,104,C.p,14,'center');text(g,'−',70,136,C.e,14,'center');text(g,volts,70,84,C.ink,12,'center');
 load(g);for(let i=0;i<30;i++){let d=mod(i*22+t*speed,total),k=0;while(d>len[k]){d-=len[k];k++}const a=pts[k],b=pts[(k+1)%4],f=d/len[k];dot(g,a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,3,C.e)}
}
/* ---------- Electrical fundamentals: [analogy, real, readouts] per lesson; n is the slider position 0..1 ---------- */
const water={
voltage:{read:v=>[['Outlet pressure',(v*.14).toFixed(2)+' bar'],['Current (470 Ω load)',(v/470*1000).toFixed(1)+' mA']],
 a:(g,t,v,n)=>{const top=185-30-n*120;rect(g,20,top,120,185-top,C.deep);for(let x=20;x<140;x+=2)rect(g,x,top+Math.sin(x/11+t*3)*2-2,2,4,C.water);rect(g,140,30,18,155,'#66756f');rect(g,158,168,70,14,C.water);
  const reach=30+n*105;for(let i=0;i<26;i++){const f=mod(i/26+t*(.6+n),1);dot(g,228+reach*f,175+38*f*f,3,C.water)}text(g,'Reservoir head '+v+' V eq.',22,205);ring(g,200,120,24,C.ink,2);const an=2.4+n*4.4;line(g,[[200,120],[200+Math.cos(an)*18,120+Math.sin(an)*18]],C.p,2);text(g,(v*.14).toFixed(2)+' bar',200,158,C.ink,11,'center')},
 r:(g,t,v)=>{circuit(g,t,v*9,v+' V',g=>{rect(g,268,92,44,46,'#3a2a1c',C.cu);text(g,'470 Ω',290,119,C.ink,11,'center')});text(g,'Electric field pushes electrons round the loop',180,205,C.mut,11,'center')}},
current:{read:v=>[['Electrons each second',(v*6.242).toFixed(1)+' × 10¹⁸'],['Current',v.toFixed(1)+' A']],
 a:(g,t,v)=>{rect(g,0,75,360,70,'#123a4f',C.water);flow(g,0,75,360,70,v*42,t,60);line(g,[[180,60],[180,160]],C.gold,2);text(g,'count water passing this line each second',180,190,C.mut,11,'center')},
 r:(g,t,v)=>{rect(g,0,70,360,80,'#3b2414',C.cu);for(let i=0;i<24;i++){const x=18+(i%12)*30,y=i<12?92:128;dot(g,x+Math.sin(t*20+i)*1.2,y,8,'#8d5a34');text(g,'+',x,y+4,C.ink,11,'center')}flow(g,0,70,360,80,v*40,t,34,C.e);text(g,'electrons drift from − to +',20,185);text(g,'← conventional current',340,205,C.gold,11,'right')}},
resistance:{read:v=>[['Current at 12 V',(12000/v).toFixed(1)+' mA'],['Heat',(144/v*1000).toFixed(0)+' mW']],
 a:(g,t,v,n)=>{const gap=62-n*52,mid=110;rect(g,0,75,360,70,'#123a4f',C.water);rect(g,170,75,20,(70-gap)/2,'#8b9a94');rect(g,170,mid+gap/2,20,(70-gap)/2,'#8b9a94');line(g,[[180,40],[180,75]],C.ink,4);ring(g,180,34,12,C.p,3);for(let i=0;i<40;i++){const x=mod(i*9+t*(150-n*125),360),near=clamp(1-Math.abs(x-180)/60,0,1),y=80+rnd(i)*60;dot(g,x,y+(mid-y)*near,3,C.water)}text(g,'valve closes as ohms rise',180,190,C.mut,11,'center')},
 r:(g,t,v,n)=>{const heat=1-n;rect(g,70,80,220,60,`rgb(${80+heat*150},${50+heat*30},30)`,C.cu);line(g,[[0,110],[70,110]],C.cu,5);line(g,[[290,110],[360,110]],C.cu,5);const atoms=6+Math.round(n*18);for(let i=0;i<atoms;i++)dot(g,85+rnd(i)*190+Math.sin(t*30+i)*heat*3,90+rnd(i+40)*40,5,'#c9a07a');flow(g,0,80,360,60,180-n*150,t,24,C.e);text(g,v+' Ω',180,170,C.ink,13,'center')}},
power:{read:v=>[['At 12 V that needs',(v/12).toFixed(2)+' A'],['Energy per minute',(v*60).toFixed(0)+' J']],
 a:(g,t,v,n)=>{rect(g,0,40,160,22,'#123a4f',C.water);flow(g,0,40,160,22,40+n*200,t,20);for(let i=0;i<14;i++){const f=mod(i/14+t*(.8+n*2),1);dot(g,160+f*30,52+f*70,2+n*2,C.water)}const a=t*(.4+n*6);ring(g,200,130,52,C.cu,5);for(let k=0;k<8;k++){const q=a+k*TAU/8;line(g,[[200,130],[200+Math.cos(q)*52,130+Math.sin(q)*52]],C.cu,3);dot(g,200+Math.cos(q)*56,130+Math.sin(q)*56,6,'#a66a35')}text(g,'pressure × flow turns the wheel',200,208,C.mut,11,'center')},
 r:(g,t,v,n)=>{circuit(g,t,20+n*170,'12 V',g=>{const gl=g.createRadialGradient(290,115,4,290,115,30+n*55);gl.addColorStop(0,`rgba(255,214,90,${.35+n*.65})`);gl.addColorStop(1,'rgba(255,214,90,0)');g.fillStyle=gl;g.fillRect(200,20,160,200);ring(g,290,115,20,C.gold,2);line(g,[[278,115],[284,105],[290,125],[296,105],[302,115]],C.gold,2)});text(g,v+' W',180,205,C.ink,13,'center')}},
ground:{read:v=>[['Meter shows',(v>0?'+':'')+v+' V'],['Compared with ground',v>0?'higher':v<0?'lower':'same level']],
 a:(g,t,v)=>{const sea=115,y=sea-v*7;rect(g,0,sea,360,105,C.deep);for(let x=0;x<360;x+=2)rect(g,x,sea+Math.sin(x/14+t*2)*2,2,3,C.water);line(g,[[0,sea],[360,sea]],C.ink);text(g,'sea level = 0 V',10,sea-6,C.ink);line(g,[[200,sea],[200,y]],C.gold,3);dot(g,200,y+Math.sin(t*2)*2,11,C.p);text(g,(v>0?'+':'')+v+' V',220,y+4,C.ink,13)},
 r:(g,t,v)=>{rect(g,20,160,320,34,'#14532f');for(let x=30;x<340;x+=20)dot(g,x,177,3,C.cu);text(g,'ground plane, 0 V',180,210,C.mut,11,'center');rect(g,120,20,120,44,'#1c2b26',C.ink);text(g,(v>0?'+':'')+v.toFixed(1)+' V',180,49,C.green,20,'center');line(g,[[130,64],[70,120],[70,168]],C.n,3);line(g,[[230,64],[280,110]],C.p,3);rect(g,262,110,36,24,'#3a2a1c',C.cu);line(g,[[280,134],[280,160]],C.cu,3);dot(g,70,168,5,'#111');dot(g,280,110,4+Math.sin(t*5),C.p)}},
energy:{read:v=>[['Energy used by a 5 W node',(5*v).toFixed(1)+' Wh'],['In joules',(5*v*3600/1000).toFixed(0)+' kJ']],
 a:(g,t,v,n)=>{rect(g,30,35,90,18,'#123a4f',C.water);flow(g,30,35,90,18,60,t,10);for(let i=0;i<10;i++){const f=mod(i/10+t,1);dot(g,125+f*20,45+f*130,2.5,C.water)}rect(g,110,60,150,135,null,C.ink);const h=(.08+n*.92)*133;rect(g,111,194-h,148,h,C.deep);rect(g,111,194-h+Math.sin(t*3)*1.5,148,3,C.water);text(g,v+' h of flow collected',185,212,C.mut,11,'center')},
 r:(g,t,v,n)=>{rect(g,70,70,200,90,null,C.ink);rect(g,270,95,14,40,C.ink);const left=1-n*.85;rect(g,74,74,192*left,82,left>.4?C.green:left>.2?C.gold:C.p);text(g,Math.round(left*100)+'% left',170,120,'#06120c',18,'center');text(g,'5 W node running for '+v+' h',180,190,C.ink,12,'center')}},
charge:{read:v=>[['Electrons stored',(v/1.602e-19/1e18).toFixed(1)+' × 10¹⁸'],['Charge',v+' C']],
 a:(g,t,v)=>{rect(g,100,30,160,165,null,C.ink);const N=Math.round(v*8);for(let i=0;i<N;i++){const col=i%10,row=Math.floor(i/10);dot(g,108+col*16,187-row*15+Math.sin(t*3+i)*1.2,7,C.water)}text(g,'each drop stands for a packet of charge',180,212,C.mut,11,'center')},
 r:(g,t,v)=>{rect(g,60,150,240,18,C.cu);rect(g,170,168,20,30,'#66756f');const N=Math.round(v*9);for(let i=0;i<N;i++){const x=68+(i%19)*12.4,y=142-Math.floor(i/19)*14+Math.sin(t*6+i)*1.5;dot(g,x,y,5,C.e);text(g,'−',x,y+3,'#06120c',10,'center')}text(g,'isolated metal plate',180,212,C.mut,11,'center')}},
capacitor:{read:v=>[['Charge at 5 V',(v*5/1000).toFixed(2)+' mC'],['Stored energy',(.5*v*25/1000).toFixed(2)+' mJ']],
 a:(g,t,v,n)=>{const w=40+n*150,rip=(1-n)*22+2,lvl=110-Math.sin(t*5)*rip;rect(g,0,150,360,24,'#123a4f',C.water);rect(g,180-w/2,50,w,100,null,C.ink);rect(g,180-w/2+1,lvl,w-2,150-lvl,C.deep);for(let i=0;i<30;i++){const x=mod(i*13+t*90,180);if(Math.sin(t*5-i)>0)dot(g,x,162,3,C.water);dot(g,180+mod(i*6+t*90,180),162,2.5+rip/25*Math.sin(t*5+i/3),C.water)}text(g,'surges in',10,195);text(g,'calmer out',350,195,C.mut,11,'right')},
 r:(g,t,v,n)=>{rect(g,60,35,240,10,C.cu);rect(g,60,115,240,10,C.cu);const N=4+Math.round(n*18);for(let i=0;i<N;i++){const x=70+i*220/(N-1);text(g,'+',x,32,C.p,13,'center');text(g,'−',x,140,C.e,13,'center');line(g,[[x,48],[x,112]],`rgba(242,201,76,${.3+.3*Math.sin(t*4+i)})`)}const p=[];for(let x=20;x<=340;x+=4)p.push([x,185+Math.abs(Math.sin(x/22-t*4))*-(2+(1-n)*28)+10]);line(g,p,C.green,2);text(g,'supply ripple',20,212)}},
inductor:{read:v=>[['Energy at 1 A',(v/2).toFixed(1)+' mJ'],['Response',v>60?'slow and smooth':v>20?'damped':'quick']],
 a:(g,t,v,n)=>{rect(g,0,160,360,24,'#123a4f',C.water);flow(g,0,160,360,24,80-n*40+Math.sin(t*2)*(1-n)*70,t,40);const a=t*(3.4-n*2.6)+Math.sin(t*2)*(1-n)*1.5,R=38+n*38;ring(g,180,160-R+14,R,C.cu,5+n*9);for(let k=0;k<6;k++){const q=a+k*TAU/6;line(g,[[180,174-R],[180+Math.cos(q)*R,174-R+Math.sin(q)*R]],C.cu,2)}text(g,'a heavier wheel resists sudden change',180,210,C.mut,11,'center')},
 r:(g,t,v,n)=>{const cur=Math.sin(t*2);for(let k=1;k<=4;k++){g.strokeStyle=`rgba(94,200,255,${(.15+n*.5)*Math.abs(cur)})`;g.beginPath();g.ellipse(180,110,85+k*14*(.4+n),18+k*17*Math.abs(cur),0,0,TAU);g.stroke()}rect(g,100,98,160,24,'#4a5551');for(let x=108;x<256;x+=13)line(g,[[x,88],[x+8,132]],C.cu,4);line(g,[[20,110],[105,88]],C.cu,3);line(g,[[260,132],[340,110]],C.cu,3);flow(g,20,102,320,16,cur*90,t,14,C.e,2.5);text(g,'field grows and collapses with the current',180,210,C.mut,11,'center')}},
frequency:{read:v=>[['Period T',(1000/v).toFixed(0)+' ms'],['Cycles in 10 s',(v*10).toFixed(0)]],
 a:(g,t,v)=>{const x=170+Math.sin(t*v*TAU)*80;rect(g,60,80,240,60,'#123a4f',C.water);rect(g,x,82,18,56,'#8b9a94');line(g,[[x+9,110],[330,110]],C.n,5);for(let i=0;i<18;i++)dot(g,66+i*(x-72)/18,95+rnd(i)*30,3,C.water);text(g,'piston pushes water back and forth',180,185,C.mut,11,'center')},
 r:(g,t,v)=>{for(let x=20;x<=340;x+=40)line(g,[[x,20],[x,190]],'#1f2e29');for(let y=20;y<=190;y+=34)line(g,[[20,y],[340,y]],'#1f2e29');const p=[];for(let x=20;x<=340;x+=2)p.push([x,105-Math.sin((x/320*2-t)*v*TAU)*70]);line(g,p,C.green,2);text(g,'oscilloscope, '+v+' Hz',20,212)}}
};
/* ---------- Physics lessons, one per concept (keyed by loupeMode) ---------- */
function atom(g,t,x,y,r,shells=[2,4]){
 shells.forEach((n,s)=>{const R=r*(.55+s*.45);ring(g,x,y,R,C.line);for(let i=0;i<n;i++){const a=t*(1.8-s*.8)+i*TAU/n;dot(g,x+Math.cos(a)*R,y+Math.sin(a)*R,4,C.e)}});
 for(let i=0;i<6;i++)dot(g,x+Math.cos(i*2.4)*r*.12*(i%3),y+Math.sin(i*2.4)*r*.12*(i%3),r*.09+1,i%2?C.n:C.p)}
function lattice(g,t,speed,n){for(let i=0;i<15;i++){const x=40+(i%5)*70,y=60+Math.floor(i/5)*52;dot(g,x,y,12,'#8d5a34');text(g,'+',x,y+4,C.ink,13,'center')}for(let i=0;i<n;i++)dot(g,mod(rnd(i)*360+t*speed+Math.sin(t*2+i*3)*18,360),34+rnd(i+9)*150+Math.sin(t*3+i)*12,3.5,C.e)}
const physics={
'matter-to-atom':(g,t)=>{rect(g,20,90,130,44,C.cu);for(let x=30;x<150;x+=12)line(g,[[x,90],[x-8,134]],'#8d5a34');ring(g,110,112,14,C.gold,2);line(g,[[118,100],[222,46]],C.gold);line(g,[[118,124],[222,178]],C.gold);ring(g,268,112,76,C.gold,2);for(let i=0;i<9;i++)atom(g,t+i,228+(i%3)*40,72+Math.floor(i/3)*40,13,[3]);text(g,'copper wire',85,160,C.mut,11,'center');text(g,'magnified: atoms',268,210,C.mut,11,'center')},
'atom-to-inside':(g,t)=>{atom(g,t,180,110,90,[2,4]);text(g,'nucleus',180,142,C.ink,11,'center');text(g,'electrons orbit in shells',180,213,C.mut,11,'center')},
'particle-inspector':(g,t)=>{[['Proton','+1 e',C.p,70],['Neutron','0',C.n,180],['Electron','−1 e',C.e,290]].forEach(([n,q,col,x],i)=>{dot(g,x,100,i<2?38:14+Math.sin(t*4),col);if(i<2)['u',i?'d':'u','d'].forEach((s,k)=>{const a=t*2+k*TAU/3;dot(g,x+Math.cos(a)*18,100+Math.sin(a)*18,9,'#1c2b26');text(g,s,x+Math.cos(a)*18,104+Math.sin(a)*18,C.ink,11,'center')});text(g,n,x,170,C.ink,13,'center');text(g,q,x,188,col,12,'center')})},
'charge-field':(g,t)=>{const d=55+Math.sin(t)*25;[[180-d,'+',C.p],[180+d,'−',C.e]].forEach(([x,s,col])=>{dot(g,x,110,20,col);text(g,s,x,117,'#06120c',20,'center')});for(let k=-3;k<=3;k++){const p=[];for(let i=0;i<=20;i++){const f=i/20;p.push([180-d+2*d*f,110+Math.sin(f*Math.PI)*k*26])}line(g,p,C.line);const f=mod(t*.6+k*.1,1);dot(g,180-d+2*d*f,110+Math.sin(f*Math.PI)*k*26,2.5,C.gold)}text(g,'unlike charges attract',180,208,C.mut,11,'center')},
'negative-electron':(g,t)=>{atom(g,t,110,110,70,[2,1]);const a=mod(t*.5,1),x=170+a*130;dot(g,x,110-Math.sin(a*Math.PI)*60,7,C.e);text(g,'−',x,113-Math.sin(a*Math.PI)*60,'#06120c',12,'center');text(g,'leaving electron carries −1 e',270,170,C.ink,11,'center');text(g,a>.5?'atom left behind is +1':'atom is neutral',110,208,a>.5?C.p:C.mut,12,'center')},
'electron-movement':(g,t)=>{for(let i=0;i<4;i++)atom(g,i,55+i*83,110,32,[2]);const f=mod(t*.6,1)*3,i=Math.floor(f),k=f-i,x=55+i*83+k*83;dot(g,x,78-Math.sin(k*Math.PI)*42,7,C.gold);text(g,'an outer electron hops from atom to atom',180,200,C.mut,11,'center')},
'electric-field':(g,t)=>{rect(g,20,30,14,160,C.p);rect(g,326,30,14,160,C.e);text(g,'+',27,22,C.p,16,'center');text(g,'−',333,22,C.e,16,'center');for(let y=45;y<190;y+=34)for(let x=50;x<300;x+=60){const o=mod(t*40,60);line(g,[[x+o-14,y],[x+o,y],[x+o-6,y-4],[x+o,y],[x+o-6,y+4]],C.gold)}const x=310-mod(t*60,270);dot(g,x,128,9,C.e);text(g,'−',x,132,'#06120c',13,'center');text(g,'field arrows point + to −, the electron is pushed the other way',180,212,C.mut,11,'center')},
'current-flow':(g,t)=>circuit(g,t,80,'battery',g=>{ring(g,290,115,18,C.gold,2);dot(g,290,115,10,`rgba(242,201,76,${.7+.3*Math.sin(t*8)})`)}),
'free-electrons':(g,t)=>{lattice(g,t,0,26);text(g,'loose electrons wander between fixed copper ions',180,212,C.mut,11,'center')},
'materials-compare':(g,t)=>{[['Copper',14,70,'conductor'],['Silicon',4,22,'semiconductor'],['Rubber',0,0,'insulator']].forEach(([n,N,s,k],i)=>{const x=10+i*118;rect(g,x,30,106,140,'#182722',C.line);for(let a=0;a<9;a++)dot(g,x+22+(a%3)*31,60+Math.floor(a/3)*40,9,i==2?'#56605c':'#8d5a34');for(let e=0;e<N;e++)dot(g,x+mod(rnd(e)*106+t*s,106),40+rnd(e+5)*120,3,C.e);if(!N)for(let e=0;e<9;e++)dot(g,x+22+(e%3)*31+Math.cos(t*3+e)*12,60+Math.floor(e/3)*40+Math.sin(t*3+e)*12,3,C.e);text(g,n,x+53,190,C.ink,13,'center');text(g,k,x+53,206,C.mut,11,'center')})}
};
/* ---------- Logic oscilloscope ---------- */
function scope(g,t,mode,freq,duty){
 for(let x=0;x<=360;x+=30)line(g,[[x,0],[x,220]],'#17251f');for(let y=10;y<=220;y+=30)line(g,[[0,y],[360,y]],'#17251f');
 const byte=(b,i)=>b>>(7-i)&1,off=t*freq*40;
 const sig={i2c:[['SCL clock',p=>{const c=mod(p,11*20);return c<10||c>=200?1:mod(c,20)>=10?1:0}],['SDA data: address 0x3C, write, ACK',p=>{const c=mod(p,220),i=Math.floor((c-10)/20);return c<5?1:c<10?0:i<8?byte(0x78,i):i<9?0:c<210?0:1}]],
 spi:[['SCK clock',p=>mod(p,200)<160?(mod(p,20)>=10?1:0):0],['MOSI 0xA5 / MISO 0x3C',p=>mod(p,200)<160?byte(0xA5,Math.floor(mod(p,200)/20)):0]],
 uart:[['TX: idle, start, 0x55 LSB first, stop',p=>{const i=Math.floor(mod(p,260)/20)-2;return i<0?1:i==0?0:i<9?0x55>>(i-1)&1:1}],['bit clock',p=>mod(p,20)<10?1:0]],
 pwm:[['ePWM output, duty '+duty+'%',p=>mod(p,60)<60*duty/100?1:0],['counter',p=>mod(p,60)/60]]}[mode];
 sig.forEach(([name,f],ch)=>{const base=ch?190:85,pts=[];for(let x=0;x<=360;x++)pts.push([x,base-f(x+off)*55]);line(g,pts,ch?C.green:C.e,2);text(g,name,6,base-64,C.ink)});
}
return{run,stop,water,physics,scope,toggle:()=>paused=!paused,C};
})();
