// All figures are assembled on a fixed pixel grid. Only the small number of
// distinct animation poses rasterise, independent of the camera and zoom.
const density=24, cache=new Map();
const ink="#251931", leather="#673439", wood="#b56639", edge="#ffe39a", gold="#f3ac38";
const steel="#7c91aa", white="#f9f1d9", ice="#91f6ff", aqua="#25cfc6";
const {floor,round,abs,sin,cos,PI}=Math;
const skins={dawn:"#ffbc85",olive:"#cb8658",ember:"#a86042",moon:"#efbda2"};
const garments={
 warrior:["#1a295c","#3059a2","#5c9cea","#ffbb30"],
 mage:["#362559","#5749ac","#9885e5","#67faf2"],
 ranger:["#15413b","#328054","#89c655","#ffb843"],
 shadow:["#342041","#6a3469","#b76099","#ee5584"],
 spellknight:["#15365d","#216570","#60b1c2","#68f3ee"]
};
function shade(color,delta){
 const n=parseInt(color.slice(1),16);
 return "#"+[16,8,0].map(k=>Math.min(255,Math.max(0,((n>>k)&255)+delta)).toString(16).padStart(2,"0")).join("");
}
function sprite(key,draw){
 if(cache.has(key))return cache.get(key);
 if(cache.size>=160)cache.delete(cache.keys().next().value);
 const canvas=document.createElement("canvas");
 canvas.width=canvas.height=80;
 const ctx=canvas.getContext("2d");
 ctx.translate(40,40);
 const box=(c,x,y,w=1,h=1)=>{ctx.fillStyle=c;ctx.fillRect(round(x),round(y),w,h)};
 function line(c,x,y,u,v,size=1){
  const n=Math.max(abs(u-x),abs(v-y),1);
  for(let i=0;i<=n;i++)box(c,x+(u-x)*i/n,y+(v-y)*i/n,size,size);
 }
 function oval(c,x,y,w,h){
  for(let i=-h;i<=h;i++){
   const r=floor(Math.sqrt(1-(i/(h+.45))**2)*(w+.4));
   box(c,x-r,y+i,r*2+1);
  }
 }
 function shape(c,...p){
  let min=Infinity,max=-Infinity;
  for(let i=1;i<p.length;i+=2){min=Math.min(min,p[i]);max=Math.max(max,p[i])}
  for(let y=min;y<max;y++){
   const cuts=[];
   for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
    if((p[i+1]>y)!==(p[j+1]>y))cuts.push(round(p[i]+(y-p[i+1])*(p[j]-p[i])/(p[j+1]-p[i+1])));
   }
   cuts.sort((a,b)=>a-b);
   for(let i=0;i<cuts.length;i+=2)box(c,cuts[i],y,cuts[i+1]-cuts[i]+1);
  }
 }
 function gem(x,y,col){
  shape(ink,x,y-5,x+4,y,x,y+5,x-4,y);
  shape(col,x,y-4,x+3,y,x,y+4,x-3,y);
  box(white,x-1,y-2,1,3);
 }
 draw({ctx,box,line,oval,shape,gem});
 cache.set(key,canvas);
 return canvas;
}
export function paintPortrait(canvas,game){
 if(!canvas||!game)return;
 const ctx=canvas.getContext("2d");
 ctx.clearRect(0,0,canvas.width,canvas.height);
 ctx.imageSmoothingEnabled=false;
 const hero={role:"player",job:game.save.job,skin:skins[game.save.appearance],equipped:{...game.save.equipment,...game.save.workshop.equipped}};
 const tile=figure(hero,0,0,0,0);
 ctx.drawImage(tile,8,1,64,64,0,0,canvas.width,canvas.height);
}
function beast(a,frame){
 const color=a.color||"#b49679",id=a.id,k=a.kind;
 return sprite(["foe",id,k,color,frame,a.boss].join("."),({box:b,oval:o,line:l,shape:s,gem,ctx})=>{
  const dark=shade(color,-80),low=shade(color,-42),glint=shade(color,58);
  const flier=["drake","wisp","fae"].includes(k)||id==="gale";
  const eyes=a.boss?"#ff3852":k==="wisp"?ice:"#ffd441";
  if(a.dummy||id==="dummy"){
   b(ink,-4,-15,9,32);b(wood,-2,-15,5,32);
   b(ink,-17,-11,35,7);b(wood,-16,-10,33,4);
   o(ink,0,-6,12,12);o(edge,0,-6,10,10);o("#b3303f",0,-6,7,7);o(edge,0,-6,4,4);o("#b3303f",0,-6,2,2);
   return;
  }
  for(const dir of [-1,1]){
   if(!flier){
    const y=14-(frame*dir>0?2:0);
    b(ink,6*dir-5,y-7,10,10);b(dark,6*dir-4,y-6,8,8);b(low,6*dir-4,y-3,7,2);
   }
  }
  ctx.translate(0,frame*(flier?3:1));
  if(k==="haven"){
   const guard=a.havenRole==="guard",chief=id==="ash-chief";
   s(ink,-16,10,-12,-8,0,-16,12,-8,16,10,7,6,0,11,-8,5);
   s(low,-13,6,-9,-10,9,-10,13,6,0,1);
   b(ink,-9,-10,19,20);b(guard?steel:dark,-7,-8,15,14);
   b(color,-7,-7,5,13);b(leather,-8,3,17,4);b(gold,-1,3,4,4);
   o(ink,0,-17,13,13);o(guard?steel:color,0,-18,11,10);
   b(ink,-10,-19,21,9);b(white,-7,-17,4,2);b(white,4,-17,4,2);
   b(low,-10,-10,21,4);b(glint,-8,-10,11,1);
   if(guard||chief){
    b(gold,-12,-22,25,3);b(edge,-1,-27,3,15);
    s(color,-3,-28,-2,-36,8,-34,11,-29,3,-31,1,-28);
    o(ink,-12,1,8,10);o(low,-12,1,6,8);gem(-12,1,gold);
   }else s(glint,-10,-22,0,-31,10,-22,0,-26);
   b(wood,13,-17,3,28);gem(14,-18,chief?gold:glint);
   return;
  }
  if(flier&&k!=="wisp"){
   for(const dir of [-1,1]){
    ctx.save();ctx.scale(dir,1);
    const top=-13+frame*7;
    s(ink,2,-5,17,top-4,31,top-9,32,top,29,top+10,23,top+9,20,top+13,15,top+11,10,top+15);
    s(low,4,-4,18,top-2,30,top-7,30,top,28,top+7,23,top+6,20,top+10,15,top+9,11,top+12);
    l(glint,8,-5,18,top-1,2);l(color,18,top-1,28,top-6,2);
    for(let j=0;j<3;j++)l(dark,18,top,13+j*7,top+10-j*2,2);
    ctx.restore();
   }
  }
  if(k==="wisp"||k==="wizard"||id==="oracle"||id==="mordrak"){
   s(ink,0,-27,-10,-19,-12,-6,-17,14,-8,10,-3,15,4,11,14,13,10,0,12,-18);
   s(dark,0,-25,-8,-18,-10,-5,-14,11,-7,7,-2,13,4,8,12,10,8,-1,10,-17);
   s(low,-8,-9,-6,-16,3,-19,-2,-1,-9,7);
   o(ink,0,-12,8,7);l(glint,-9,-14,-1,-23,2);
   for(const x of [-12,13])gem(x,-4-frame*3,glint);
   gem(0,0,color);
  }else if(k==="golem"||k==="boss"||a.boss){
   for(const dir of [-1,1]){
    const y=frame*3*dir;
    o(ink,15*dir,-2+y,9,13);o(dark,15*dir,-2+y,8,11);
    o(low,16*dir,-9+y,8,7);b(glint,16*dir-4,-15+y,6,2);
    for(let i=-1;i<=1;i++)b(color,15*dir+i*4,4+y,3,4);
   }
   s(ink,-13,-14,13,-14,13,3,5,12,-6,12,-13,4);
   s(low,-11,-12,11,-12,11,3,4,10,-5,10,-11,3);
   b(dark,-9,5,19,3);b(color,-9,2,19,2);gem(0,4,eyes);
   o(ink,0,-15,12,13);o(dark,0,-15,10,11);
   s(color,-10,-14,-8,-22,0,-26,9,-21,11,-12,1,-16);
   l(glint,-8,-20,-2,-24,2);
   b(ink,-9,-15,19,9);b(steel,-1,-17,3,13);
   l(dark,-8,-8,0,-3,2);l(dark,8,-8,0,-3,2);
   if(id==="ash-engine"){
    for(const x of [-17,13]){b(ink,x,-33,7,22);b(steel,x+1,-32,5,19);b("#ff6423",x+1,-31,5,5);}
    for(let j=-2;j<=2;j++)b(gold,4*j,-7,2,4);
   }
  }else{
   o(ink,0,2,10,11);o(dark,0,2,8,9);o(low,-2,-1,5,6);
   if(k==="skeleton"){
    for(const x of [-12,9])b(glint,x,-4,3,10);
    for(let i=0;i<3;i++)b(color,-6,i*3,13,2);
   }
   const skull=k==="skeleton",spiky=k==="drake"||k==="goblin"||id==="briar";
   if(spiky)for(const dir of [-1,1]){
    s(ink,7*dir,-19,20*dir,-28,16*dir,-10,7*dir,-8);
    s(low,9*dir,-18,18*dir,-24,15*dir,-12,9*dir,-10);
   }
   o(ink,0,-12,13,11);o(low,0,-12,12,10);o(color,-2,-15,10,7);
   b(glint,-7,-21,7,2);
   if(skull){b(ink,-9,-14,8,6);b(ink,2,-14,8,6);b(color,-6,-6,12,5);for(const x of [-4,-1,2,5])b(dark,x,-4,1,3);}
   else if(id==="mossling"||id==="briar"){
    for(let j=-1;j<=1;j++){o(ink,9*j,-21+j*j*3,7,6);o(color,9*j,-21+j*j*3,6,5);b(glint,9*j-3,-25+j*j*3,6,2);}
    l("#64ab52",1,-25,6,-32,3);o(gold,6,-30,3,3);
   }else{
    b(ink,-6,-6,12,2);b(white,-5,-6,2,4);b(white,3,-6,2,4);
   }
  }
  for(const dir of [-1,1]){
   const x=dir*5;
   b(ink,x-3,-14,7,6);b(eyes,x-2,-13,4,3);b(white,x-2,-13,2);
   l(ink,x-4*dir,-14,x+3*dir,-17,2);
  }
  if(a.boss){
   s(ink,-13,-31,-6,-27,0,-36,7,-27,13,-31,10,-22,-10,-22);
   s(gold,-11,-28,-5,-25,0,-33,6,-25,11,-28,9,-23,-9,-23);
   gem(0,-25,id==="oracle"?aqua:"#f2445a");
  }
 });
}
function companion(a,frame){
 const n=a.index;
 if(a.ally)return figure({id:["apothecary","trainer","scribe"][n-10],role:"npc",color:a.color},0,frame,0,0);
 return sprite("pet"+n+"/"+frame,({box:b,oval:o,line:l,shape:s,gem,ctx})=>{
  const coat=["#71bccf","#39476b","#f89239","#594379","#834530","#9c9094","#5cdbba","#b475e2","#c5a876","#40405a"][n]||a.color;
  const winged=[0,4,6,7,9].includes(n),shadeCoat=shade(coat,-35);
  if(winged)ctx.translate(0,frame*2);
  for(const dir of [-1,1]){
   ctx.save();ctx.scale(dir,1);
   if(winged){
    const y=frame*4;
    s(ink,3,-5,18,-12+y,15,5+y,5,8);
    s(coat,5,-4,16,-10+y,14,3+y,6,6);
    l(shadeCoat,7,-2,14,2+y);
    if(n===7)o(ice,12,-2+y,2,2);
   }
   if(n===8){l(ink,5,-8,12,-20,2);l(gold,7,-13,6,-20);l(gold,7,-13,13,-19);}
   if([0,2,3,4].includes(n)){
    s(ink,1,-9,9,-18,10,-5);s(shadeCoat,3,-9,8,-15,9,-6);
   }
   b(ink,2,6,5,4);b(coat,3,7,3,2);ctx.restore();
  }
  o(ink,0,2,8,7);o(shadeCoat,0,2,7,6);o(white,0,3,4,4);
  o(ink,0,-5,10,8);o(coat,0,-5,9,7);b(shade(coat,36),-4,-11,7,2);
  if(n===5)gem(0,-8,aqua);
  for(const d of [-1,1]){
   if(n===4||n===1)o(white,d*4,-4,4,4);
   b(ink,d*4-1,-6,3,4);b(white,d*4,-6);
  }
  b([1,4,9].includes(n)?gold:ink,-1,-2,3,2);
 });
}
function anchor(ctx,x,z){
 // Align the sprite edge once using the exact camera transform.
 const m=ctx.getTransform();
 ctx.translate(x+(round(m.a*x+m.e)-(m.a*x+m.e))/m.a,z+(round(m.d*z+m.f)-(m.d*z+m.f))/m.d);
 ctx.imageSmoothingEnabled=false;
}
function shadow(ctx,w,h,y){
 ctx.fillStyle="#19162760";ctx.beginPath();ctx.ellipse(.08,y,w,h,0,0,PI*2);ctx.fill();
}
function blit(ctx,tile,size){
 const width=80*size/density;
 ctx.drawImage(tile,-width/2,-width/2,width,width);
}
export function paintFriend(ctx,a,time){
 const size=a.ally?.88:1;
 shadow(ctx,.48,.16,a.ally?.55:.32);
 blit(ctx,companion(a,round(sin(time*4+a.index))),size);
}
function eventSite(a,frame){
 return sprite(["site",a.eventArt,a.phase,frame].join("/"),({box:b,line:l,oval:o,shape:s,gem})=>{
  if(a.eventArt==="statue"){
   o(ink,0,5,19,6);b(ink,-16,-3,33,10);b(steel,-14,-2,29,8);b(edge,-10,-1,21,5);
   b(ink,-16,-6,33,4);b(gold,-14,-6,29,2);
   s(ink,-14,-8,-10,-22,-2,-29,8,-20,10,-8);
   s("#37827c",-12,-8,-6,-21,6,-20,8,-8);
   b("#163c50",-4,-19,10,14);b("#5ab5a4",-3,-20,6,12);
   o(ink,0,-26,9,9);o("#328278",0,-26,7,7);b("#98d7aa",-6,-30,10,3);
   b(gold,-7,-25,14,2);l(edge,3,-18,14,-26,3);gem(15,-29,frame?white:aqua);
  }else if(a.eventArt==="bell"){
   const flag=a.phase==="outlaw"?"#e54443":a.phase==="ruined"?"#65596d":aqua;
   for(const x of [-18,13]){b(ink,x,-26,6,34);b(wood,x+1,-25,4,32);b(edge,x+1,-23,1,29);b(steel,x-1,2,8,6)}
   b(ink,-22,-29,45,7);b(wood,-21,-28,43,4);b(edge,-20,-28,40);
   s(ink,-24,-28,0,-39,24,-28);s(flag,-18,-29,0,-36,18,-29);
   const swing=a.phase==="marching"?(frame?2:-2):0;
   gem(0,-29,gold);b(ink,-2,-24,5,9);o(ink,swing*2,-4,4,5);o(gold,swing*2,-5,3,4);
   o(ink,swing,-13,10,9);o(gold,swing,-13,8,8);b(ink,swing-11,-9,23,5);
   b(edge,swing-10,-8,21,2);b(wood,swing+4,-17,4,9);b(white,swing-5,-18,2,6);
   if(frame){b(white,-10,-17,5);b(white,-8,-19,1,5)}
  }else if(a.eventArt==="camp"){
   s(ink,-37,6,-9,-34,19,6);s("#9f2e40",-33,4,-9,-31,16,4);
   s(ink,-26,5,-9,-25,3,5);l(edge,-31,0,-9,-31,2);l(gold,-9,-31,13,1,2);
   b(wood,18,-32,3,37);s("#d44143",21,-32,36,-31,32,-25,36,-20,21,-21);gem(26,-26,gold);
   o(ink,8,6,11,4);s("#fa5723",0,4,3,-10,7,-5,11,-15+frame*4,16,4);o(gold,8,1,4,5);
  }else{
   b(ink,-3,-14,6,23);b(wood,-2,-13,4,20);b(ink,-14,-26,29,22);b(edge,-12,-24,25,18);
   if(a.eventArt==="east"){b("#ad303a",-2,-22,5,14);b("#ad303a",-7,-17,15,5)}
   else{l(leather,-6,-10,5,-20,3);l(steel,-1,-22,7,-14,4)}
  }
 });
}
export function paintActor(ctx,a,time){
 const npc=a.role==="npc",player=a.role==="player",enemy=!player&&!npc;
 const size=a.boss?1.55:player?1:npc?({trainer:.96,elder:.88,blacksmith:.99,miner:.82}[a.id]||.9):.92;
 ctx.save();anchor(ctx,a.x,a.z);
 if(a.eventArt){
   const large=a.eventArt==="camp";
   shadow(ctx,large?2:1,.28,.26);
   blit(ctx,eventSite(a,Math.floor(time*3)%2),large?1.55:1.2);
   if(a.interactable||a.phase==="waiting"){
     ctx.fillStyle=ink;ctx.fillRect(-.27,large?-3.05:-2.65,.55,.66);
     ctx.fillStyle=gold;ctx.fillRect(-.07,large?-2.97:-2.57,.15,.3);ctx.fillRect(-.07,large?-2.58:-2.18,.15,.1);
   }
   ctx.restore();return;
 }
 if(a.id==="board"){
  blit(ctx,props(a,0),1);ctx.restore();return;
 }
 shadow(ctx,size*.65,size*.22,size*.58);
 if(a.shielded||a.empowered||a.boss){
  ctx.strokeStyle=a.boss?a.color:a.shielded?ice:gold;
  ctx.lineWidth=.07;ctx.beginPath();ctx.ellipse(0,.36,size*.9,size*.42,0,0,2*PI);ctx.stroke();
 }
 const dir=sin(a.yaw||0),face=npc?0:cos(a.yaw||0)<-.55?2:abs(dir)>.56?1:0;
 const step=player?(a.speed>0?round(sin(a.stride||0)*(a.running?4:3)):0):round(sin(time*(a.marching?12:2.6)+a.x));
 const lift=a.attack>0?round(6*sin(PI*a.attack/(a.castColor?.18:.28))):0;
 const lean=a.dodging?3:a.running&&a.speed>0?1:0;
 const tile=enemy?beast(a,a.telegraph>0?-1:step):figure(a,face,step,lift,lean);
 ctx.save();
 if(dir<-.2&&!npc)ctx.scale(-1,1);
 if(a.defeated)ctx.rotate(-1.25);
 if(a.dodging){ctx.globalAlpha=.4;ctx.translate(-.24,0);blit(ctx,tile,size);ctx.translate(.24,0);ctx.globalAlpha=1;}
 if(a.hitFlash>0)ctx.globalAlpha=.68;
 blit(ctx,tile,size);
 ctx.restore();
 if(a.frozen>0){
  ctx.strokeStyle=ice;ctx.lineWidth=.09;ctx.beginPath();
  for(let k=0;k<7;k++){const m=k*PI*2/7;ctx.lineTo(cos(m)*size*.88,sin(m)*size*.88);}
  ctx.closePath();ctx.stroke();
 }
 if(a.stunned>0||a.markedUntil>time){
  ctx.fillStyle=a.stunned>0?edge:"#ec80fd";
  for(let k=0;k<3;k++)ctx.fillRect(.47*sin(time*6+k*2),-1.4+.1*cos(time*6+k*2),.16,.14);
 }
 if(enemy&&a.boss){
  ctx.fillStyle=ink;ctx.fillRect(-1,-2.66,2,.22);
  ctx.fillStyle="#f76361";ctx.fillRect(-.95,-2.61,1.9*Math.max(0,a.hp/a.maxHp),.12);
 }
 if(npc||a.interactable){
  const id=a.id;
  const badge=a.interactable?"!":({blacksmith:"⚒",apothecary:"⚗",alchemist:"⚗",scribe:"✦",trainer:"✪",toolmaker:"⚙",miner:"⚙",gardener:"❧",caravan:"◈",trader:"◈"})[id];
  if(badge){
   const y=a.boss?-3.1:-1.86*size+.035*sin(time*3);
   ctx.fillStyle="#172036";ctx.strokeStyle=gold;ctx.lineWidth=.05;
   ctx.beginPath();ctx.arc(0,y,.37,0,PI*2);ctx.fill();ctx.stroke();
   ctx.fillStyle=edge;ctx.font="bold .5px system-ui";ctx.textAlign="center";ctx.fillText(badge,0,y+.16);
  }
 }
 ctx.restore();
}
function props(a,f){
 const k=a.id==="board"?"board":a.kind==="fieldwork"?a.model:a.kind;
 const c=a.color||"#ffe07b";
 return sprite(["prop",k,a.item,c,f,!!a.plants,a.complete,a.defending].join("/"),({box:b,oval:o,line:l,shape:s,gem,ctx})=>{
  const rim="#b7c6cc",stone="#717891",dark="#454062";
  function plank(x,y,w,h){
   b(ink,x,y,w,h);b(leather,x+1,y+1,w-2,h-2);b(wood,x+1,y+1,w-2,h-4);
   b("#efa960",x+1,y+1,w-2);b("#c9854c",x+3,y+3,w-6);
  }
  function pillar(x,y,w,h){
   b(ink,x,y,w,h);b(dark,x+1,y+1,w-2,h-2);b(stone,x+1,y+1,w-5,h-3);
   b(rim,x+2,y+1,w-4);b(rim,x+1,y+1,2,h-4);
  }
  function shard(x,y,w,h,tint){
   s(ink,x,y,x+w,y-h+4,x,y-h,x-w,y-h+6,x-w+2,y);
   s(shade(tint,-50),x,y-1,x+w-1,y-h+5,x,y-h+1,x-w+1,y-h+6,x-w+3,y-1);
   s(tint,x,y-h+1,x,y-1,x-w+1,y-h+6);l(white,x-w+1,y-h+6,x,y-h+1);
  }
  if(k==="board"){
   for(const x of [-15,10])plank(x,-21,6,32);
   for(let j=0;j<3;j++)plank(-19,-20+j*7,39,8);
   for(let j=0;j<3;j++){
    const x=-16+j*11,y=-17+(j%2)*3;
    b(leather,x,y,10,13);b(white,x,y,9,11);b(gold,x+3,y-1,3,2);
    for(let h=0;h<3;h++)b("#926449",x+2,y+3+h*2,5-h);
   }
   plank(-21,-26,43,7);gem(0,-23,gold);
  }else if(k==="chest"||k==="satchel"){
   if(k==="satchel")ctx.rotate(-.2);
   o(ink,0,-3,16,10);o(wood,0,-3,15,9);o("#da8840",-1,-6,13,5);
   plank(-16,-5,33,16);b(ink,-15,0,32,2);
   for(const x of [-13,9]){
    b(ink,x,-10,5,20);b(gold,x+1,-10,3,19);b(edge,x+1,-9,1,15);b(leather,x+2,6);
   }
   b(ink,-4,-4,9,10);b(gold,-3,-3,7,8);b(edge,-3,-3,7,2);b(ink,-1,0,3,3);
  }else if(k==="resource"||k==="pickup"||k==="crystal"){
   if(k==="pickup")ctx.scale(.72,.72);
   if(a.plants||a.item==="herb"||a.item==="ingredient"){
    for(const d of [-1,1]){
     s("#174a3e",0,8,15*d,3,19*d,-8,9*d,-5,0,3);
     s("#3b9960",0,6,14*d,2,17*d,-6,9*d,-3);
     l("#b7e758",2,4,13*d,-3);
     l("#245132",0,7,8*d,-12,2);o(dark,8*d,-12,5,5);o(c,8*d,-12,4,4);b(edge,8*d-1,-14,3,3);
    }
    l("#295d40",0,6,0,-16,3);o("#6b2f55",0,-17,6,6);
    for(let i=0;i<4;i++)o("#ff7196",3*cos(i*PI*.5),-17+3*sin(i*PI*.5),2,2);
    b(edge,-1,-18,3,3);
   }else if(a.item==="mote"){
    o("#403455",0,-6+f,11,11);o(c,0,-6+f,9,9);o(white,-2,-8+f,4,4);
   }else{
    o(ink,0,5,17,5);o(stone,0,4,16,4);
    shard(-9,6,6,21,c);shard(9,6,6,16,c);shard(1,7,8,29+f,c);
   }
   if(f>0){b(white,11,-22,7);b(white,14,-25,1,7);}
  }else if(k==="vault"){
   o(ink,0,-10,25,25);o(dark,0,-10,23,23);o("#110f29",0,-10,17,18);
   for(const d of [-1,1]){
    for(let j=0;j<4;j++)pillar(21*d-4,-18+j*7,9,8);
    pillar(21*d-6,8,13,6);gem(14*d,-24,c);
   }
   pillar(-6,-36,13,11);gem(0,-30,c);pillar(-17,8,35,5);
   for(let j=-1;j<=1;j++)shard(8*j,6,5,12+f-j*j*5,c);
  }else if(k==="guild"||k==="pin"){
   const x=k==="guild"?-10:0,top=k==="guild"?-32:-20;
   plank(x-2,top,5,10-top);gem(x,top,gold);
   s(ink,x+2,top+1,x+29,top+2+f,x+24,top+11,x+29,top+22+f,x+2,top+21);
   s(k==="pin"?"#e6423b":"#972b48",x+3,top+2,x+27,top+3+f,x+22,top+11,x+27,top+20+f,x+3,top+19);
   l(edge,x+3,top+3,x+26,top+4+f);gem(x+12,top+11,c);
  }else if(k==="home"){
   plank(-16,-12,33,24);b(edge,-12,-6,8,8);b(leather,-9,-6,2,8);b(leather,-12,-3,8,2);
   b(ink,2,-5,11,16);b(wood,4,-3,7,13);b(edge,5,3,2,2);
   s(ink,-21,-8,0,-27,21,-8);s("#b74843",-18,-10,0,-25,18,-10);
   l("#ff9a5c",-16,-10,-1,-23,2);gem(0,-14,c);
  }else if(k==="alchemy-lab"){
   for(const x of [-11,6])plank(x,0,6,12);
   plank(-18,-2,37,9);
   o(ink,1,-8,13,11);o(dark,1,-8,11,10);b(steel,-7,-9,2,5);
   o(ink,1,-15,15,6);o(aqua,1,-15,13,5);o("#166078",1,-15,11,3);
   o("#6af997",-1,-14,9,2);b(white,-6,-15,5);
   for(let i=0;i<3;i++){o("#43eab1",i*6-5,-21-i*5+f,2,2);b(white,i*6-6,-22-i*5+f);}
  }else if(k==="altar"||k==="beacon"){
   pillar(-12,5,25,7);pillar(-8,-12,17,18);pillar(-14,-18,29,8);
   gem(0,-3,c);o(ink,0,-17,10,3);
   if(a.complete||a.defending){
    o(c,0,-17,9,2);
    s(c,-6,-17,-6,-27,-3,-25,f,-35,6,-23,5,-16);o(white,0,-20,3,4);
   }
  }else if(k==="tracks"){
   for(let j=0;j<6;j++){
    const x=-11+j*4+(-1)**j*5,y=-23+j*9;
    o("#784c35",x,y,3,4);o("#493131",x,y-1,2,3);o("#67362e",x-2,y+6,2,1);
   }
   for(const d of [-1,1]){l("#e0bb78",-13+15*d,-24,13+15*d,25,3);l("#694431",-13+15*d,-24,13+15*d,25,2);}
  }else{
   const slab=k==="inscription"||k==="seal";
   pillar(-12,slab?-9:-22,25,slab?20:33);pillar(-15,7,31,6);
   if(slab)for(let i=0;i<3;i++)b(a.complete?dark:c,-8,-5+i*4,16-i*2,2);
   else{
    pillar(-9,-25,19,6);l(c,-7,3,0,-15,2);l(c,0,-15,6,3,2);l(c,-6,-4,6,-4,2);
    if(k==="enchant")gem(0,-27+f,c);
   }
  }
 });
}
export function paintProp(ctx,a,time){
 const frame=round(sin(time*4+a.x));
 shadow(ctx,a.kind==="pickup"?.5:.78,.23,.35);
 blit(ctx,props(a,frame),1);
}
const trades={
 blacksmith:"smith",toolmaker:"smith",trader:"hat",caravan:"hat",scout:"hood",miner:"miner",guide:"hood",
 apothecary:"wreath",gardener:"wreath",alchemist:"cap",elder:"bun",scribe:"witch",archivist:"bun",
 trainer:"soldier",spirit:"veil"
};
const hairTones={blacksmith:"#82402b",trader:"#622f36",apothecary:"#9b5039",miner:"#ab693e",elder:"#d6ccc0",
 gardener:"#522838",archivist:"#593349",scribe:"#ded3fe",alchemist:"#e1d5c4",trainer:"#603742",spirit:"#c8fff7"};
function figure(a,face,step,action,lean){
 const player=a.role==="player",job=a.job,gear=a.equipped||{};
 const craft=player?({mage:"witch",ranger:"hood",shadow:"veil",warrior:"soldier",spellknight:"knight"})[job]:trades[a.id];
 const key=[a.id||job,a.skin,a.color,face,step,action,lean,a.blocking,a.castColor,...Object.keys(gear).filter(k=>gear[k])].join("|");
 return sprite(key,P=>{
  const {ctx,box:b,line:l,oval:o,shape:s,gem}=P;
  const skin=a.skin||"#ffbe88",tan=shade(skin,-53),base=a.color||"#82b0a3";
  const [dark,mid,light,scarf]=garments[job]||[shade(base,-85),shade(base,-32),base,edge];
  const back=face===2, profile=face===1, armored=player&&(job==="warrior"||job==="spellknight"||gear.armor);
  const hair=hairTones[a.id]||(job==="mage"?"#a66ac8":job==="ranger"?"#be6236":job==="shadow"?"#753e72":"#4a2d3e");
  const detail=shade(hair,37),hairShade=shade(hair,-30),bob=Math.sign(abs(step))-(step===0?0:1);
  // Front and back boots pivot on the planted sole.
  for(const side of [-1,1]){
   const dx=side*(profile?2:5)+(profile?step*side:0);
   const lift=Math.max(0,side*step);
   b(ink,dx-3,5,7,12-lift);
   b("#403147",dx-2,6,5,6);
   b(ink,dx-3,14-lift,9,4);
   b(gear.boots?steel:leather,dx-2,11-lift,5,6);
   b(gear.boots?"#b3cadd":wood,dx-2,11-lift,5,2);
   b("#8b4740",dx,15-lift,5);
   b(edge,dx-2,11-lift,2);
  }
  ctx.translate(lean,(step===0?0:-1)+abs(lean));
  const sway=step+(lean?4:0),tail=-15-sway;
  if(player||["veil","witch","hood"].includes(craft)){
   s(ink,-8,-6,5,-4,9,11,2,9,-4,13,tail,10,-10,4);
   s(dark,-7,-5,4,-3,7,9,1,8,-4,11,tail+2,9,-8,4);
   l(mid,-8,1,tail+3,8,2);
  }
  if(craft==="veil"||craft==="witch"||craft==="wreath"){
   o(ink,-4,-8,10,12);o(hairShade,-4,-8,9,11);b(hair,-11,-8,2,8);
  }
  const robe=["witch","veil","bun","wreath","cap"].includes(craft);
  const hem=robe?13:9;
  s(ink,-8,-8,8,-8,11,hem,1,hem+1,-10,hem);
  s(dark,-7,-7,7,-7,9,hem-1,0,hem,-8,hem-1);
  s(mid,-6,-6,5,-7,5,hem-2,-6,hem-1);
  b(light,-6,0,2,hem-2);l(scarf,-8,hem-2,8,hem-2);
  if(armored){
   s(ink,-8,-5,8,-5,6,3,0,6,-7,3);
   s(steel,-7,-4,7,-4,5,2,0,4,-6,2);
   s("#c0d6dc",-6,-4,2,-4,-2,1,-6,1);
   l(white,-6,-2,0,-2);l("#41456a",5,-3,3,2);
  }
  if(craft==="smith"||craft==="miner"){
   b(ink,-6,-5,13,15);b(leather,-5,-4,11,13);b(wood,-5,-4,3,12);
   for(const x of [-4,3])b(edge,x,-2,2,2);
  }
  b(ink,-8,3,17,4);b(leather,-7,4,15,2);
  b(gold,0,3,4,4);b(ink,1,4,2,2);
  b(ink,-10,3,7,7);b(wood,-9,4,5,4);b(edge,-7,5);
  for(const k of [-1,1]){
   const x=k*9,y=-3+(k===1?-action:0)+k*Math.sign(step);
   o(ink,x,y+3,4,6);o(mid,x,y+2,3,5);
   o(ink,x,y,4,4);o(armored?steel:light,x,y,3,3);
   b(armored?white:scarf,x-2,y-2,4);
   b(ink,x-2,y+5,6,5);b(skin,x-1,y+5,4,4);
   b(tan,x-1,y+8,4);b(gear.ring?ice:edge,x-2,y+4,6);
  }
  // Knotted scarf; the trailing end follows the stride.
  if(player){
   s(ink,-5,-8,tail-4,-7+sway,tail-7,1+sway,tail-2,-2+sway,tail,1+sway,-5,-2);
   s(scarf,-6,-7,tail-3,-6+sway,tail-5,-2+sway,tail-2,-4+sway,tail,-1+sway,-5,-3);
   l(edge,tail-2,-6+sway,-7,-7);
  }
  if(back) {
   s(ink,-7,-5,7,-5,9,9,1,12,-9,9);s(mid,-6,-4,6,-4,8,8,1,11,-8,8);
   l(light,-5,-3,-6,6);
   b(ink,-5,-3,11,11);b(wood,-4,-2,9,8);b(leather,-4,2,9);b(gold,-1,2,3,3);
  }
  o(ink,0,-6,10,5);o(shade(scarf,-55),0,-6,9,4);
  b(scarf,-8,-6,16,3);b(white,-6,-5,5);
  if(gear.amulet||craft==="knight")gem(0,-2,aqua);
  // Head and hair occupy a separate pivot, independent of the ground anchor.
  ctx.save();ctx.translate(profile?2:0,step===-1?1:0);
  o(ink,0,-17,11,11);o(hairShade,0,-17,10,10);
  if(craft==="bun"){o(ink,-4,-27,6,5);o(hair,-4,-27,5,4);b(gold,-8,-27,12);}
  if(!back){
   const dx=profile?3:0;
   o(ink,dx,-15,9,9);o(tan,dx,-15,8,8);o(skin,dx+1,-15,7,7);
   b(shade(skin,32),dx-4,-15,9,4);
   for(const x of profile?[6]:[-4,4]){
    b(ink,x-1,-16,3,5);b(white,x,-16);b(dark,x,-13,2,2);b(ink,x-2,-18,4);
    b("#d3755d",x-1,-11,3);
   }
   if(profile){o(ink,-5,-13,3,3);o(skin,-5,-13,2,2);b(gold,-6,-11,2,2);}
   b(tan,dx+2,-10,2);
   if(craft==="veil"){
    s(ink,-9,-13,2,-11,10,-14,8,-7,-5,-6);
    b(mid,-6,-10,12,2);b(scarf,4,-10,3);
   }
   if(craft==="smith"||craft==="miner"){
    o(hairShade,0,-8,7,4);b(hair,-5,-8,9,3);b(ink,-2,-10,6);
   }
  }
  if(back){o(hair,0,-18,9,9);for(const x of [-7,-4,2,5])b(hairShade,x,-14,2,4);}
  for(const [x,y,r] of [[-8,-21,4],[-5,-25,4],[1,-25,5],[6,-23,4],[9,-21,3]]){
   o(ink,x,y,r+1,r+1);o(hair,x,y,r,r);
   b(detail,x-2,y-2,r,2);
  }
  s(hair,-11,-23,-4,-25,9,-22,6,-17,4,-19,-2,-15,-1,-20,-9,-16);
  b(detail,-7,-21,5,2);b(detail,1,-22,4);
  if(craft==="hood"||craft==="veil"){
   s(ink,-13,-13,-11,-26,-6,-30,4,-32,12,-25,13,-15,4,-21,-5,-18);
   s(mid,-12,-15,-10,-25,-5,-29,4,-31,11,-24,12,-17,4,-22,-5,-19);
   l(light,-9,-25,-3,-29,2);l(scarf,-8,-19,4,-22);
   if(back)o(mid,0,-18,11,10);
   if(job==="ranger"){l(ink,-8,-21,-14,-34,3);l(gold,-8,-21,-14,-34,2);}
  }
  if(["witch","hat","cap","miner"].includes(craft)){
   const cone=craft==="witch",hat=craft==="miner"?gold:craft==="hat"?wood:mid;
   s(ink,-11,-22,-8,-30,cone?4:1,cone?-38:-32,cone?15:8,-30,11,-22);
   s(hat,-10,-22,-7,-29,cone?4:1,cone?-36:-31,cone?13:7,-30,10,-22);
   l(scarf,-9,-24,8,-24,2);
   o(ink,0,-21,cone?16:13,3);o(shade(hat,-28),0,-21,cone?15:12,2);
   l(shade(hat,48),-12,-22,5,-22);
   gem(4,-23,cone?aqua:gold);
  }else if(craft==="wreath"){
   for(let x=-9;x<=9;x+=4){o("#37633a",x,-22,3,2);o(x<0?"#ffabb7":edge,x,-22,2,2);b(gold,x,-22);}
  }else if(gear.helm||craft==="knight"){
   s(ink,-12,-19,-10,-27,0,-33,10,-27,12,-19,0,-21);
   s(steel,-11,-20,-9,-26,0,-31,9,-26,11,-20,0,-22);
   l(white,-9,-26,-1,-30,2);l(gold,-10,-21,9,-22,2);gem(2,-21,aqua);
  }
  ctx.restore();
  if(!player){
   if(craft==="smith"){b(ink,11,-8,4,15);b(wood,12,-7,2,13);b(ink,8,-10,11,7);b(steel,9,-9,9,5);b(white,9,-9,8);}
   if(["cap","wreath"].includes(craft)){o(ink,11,2,4,4);o("#8cd4e7",11,2,3,3);b("#df4d77",9,2,5,3);b(white,10,0);b(gold,10,-3,3,2);}
   return;
  }
  if(a.castColor){gem(11,-7-action,a.castColor);b(edge,15,-10-action,2,2);}
  if(job==="mage"){
   l(ink,13,10,16,-17,3);l(wood,14,10,17,-17);
   o(ink,17,-18,5,5);o(gold,17,-18,4,4);gem(17,-18,a.castColor||aqua);
  }else if(job==="ranger"){
   const x=13+action;
   l(ink,x,-13,x+5,1,3);l(ink,x+5,1,x,15,3);
   l(gold,x+1,-12,x+6,1);l(gold,x+6,1,x+1,15);l(white,x,-11,x,14);
  }else{
   const y=3-action,reach=job==="shadow"?9:16;
   const u=14+action*2,v=y-reach+action*2;
   l(ink,10,y,u,v,5);l(steel,11,y,u+1,v+1,3);l(white,11,y,u+1,v+1);
   l(ink,8,y+1,16,y-1,3);l(gold,9,y+2,17,y);
   if(job==="shadow"){l(ink,-12,3,-19,-5,4);l("#cfb1ff",-11,4,-18,-4,2);}
  }
  if(gear.shield||a.blocking){
   const x=a.blocking?1:-10;
   s(ink,x-8,-5,x,-8,x+8,-5,x+7,6,x,12,x-7,6);
   s(gold,x-7,-4,x,-7,x+7,-4,x+6,5,x,11,x-6,5);
   s(mid,x-5,-3,x,-5,x+5,-3,x+4,4,x,9,x-4,4);
   gem(x,1,a.blocking?ice:edge);
  }
 });
}
