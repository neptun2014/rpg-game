import {pay,cap} from "./attributes.js";

const labels = [
 "ברזל|Iron","עץ שחר|Dawnwood","צור|Flint","קוורץ אור|Light quartz","פלדה|Steel",
 "כסף קסום|Spell silver","אלון רוחות|Gale oak","אבן קדומה|Ancient stone","זכוכית טל|Dewglass","שרף חלומות|Dream resin",
 "מתכת כוכבים|Star metal","גביש אש|Fire prism","שיש הד|Echo marble","בדולח קרח|Ice crystal","ארז ירח|Moon cedar",
 "מתכת דרקונים|Dragon metal","גביש ברק|Storm gem","סלע עננים|Cloudstone","אשור כפור|Frost beech","נחושת שמים|Sky copper",
 "מתכת צללים|Shade metal","אובסידיאן|Obsidian","אפר רפאים|Ghost ash","אבן תהום|Abyss stone","ערבה שחורה|Black willow",
 "מתכת אור|Light metal","ענבר נצחי|Eternal amber","ליבת שמש|Solar core","אבק נבואה|Oracle dust","אבן בריאה|Genesis stone",
 "פלדת נצח|Eon steel","לב שביט|Comet heart"
];
export const metals=labels.map((name,i)=>{
 const rarity=Math.min(5,Math.floor(i/5)), hard=3+(i*7)%9+rarity, weight=2+(i*5+3)%9,
 flex=2+(i*4)%9, magic=2+(i*11)%13+rarity;
 return {id:i,key:"metal:"+i,name:name.split("|"),rarity,zone:Math.floor(i/5),hard,weight,flex,magic,
 life:28+hard*4+flex*2,rate:(flex-weight+5)/250,damage:(hard+weight+rarity)/4,
 defense:(hard+weight+rarity*2)/950,capacity:Math.ceil((magic+flex)/5),price:5+i%5+rarity**2*3};
});
export const kinds=[
 ["חרב","Sword","weapon",1,0,0],["מגן","Shield","shield",.18,1,.25],["מטה","Staff","weapon",.55,0,1],
 ["קשת","Bow","weapon",.85,0,.35],["שריון","Armor","armor",0,1.2,.1],["מגפיים","Boots","boots",0,.4,.15],
 ["קסדה","Helm","helm",0,.6,.25],["טבעת","Ring","ring",.15,.1,.55],["קמע","Amulet","amulet",0,.2,.6]
];
export const qualities=["פגומה|Flawed","בסיסית|Basic","טובה|Fine","מעולה|Excellent","יצירת מופת|Masterwork"].map(s=>s.split("|"));
export const branches=["נשקים|Weapons","מיגון|Armor","ציוד קסום|Mystic","חומרים נדירים|Rare materials","שדרוגים|Refining"].map(s=>s.split("|"));
export const forgeLevel=w=>Math.min(20,1+Math.floor(Math.sqrt(w.xp/25)));
export const smith=g=>g.zoneIndex===0&&g.near(g.player,{x:-17,z:-4},4.4)&&g.save.workshop.home?.rooms.includes(1)||g.npcs.some(n=>n.id==="blacksmith"&&g.near(n,g.player,4.5));
export const findItem=(w,id)=>w.items.find(i=>i.id===Number(id));
export const signature=d=>[d.kind,...d.parts].join("-");
export const totals=i=>{
 const result={};
 for(const src of i?.sources||[]) for(const [key,v] of Object.entries(src.stats)) result[key]=(result[key]||0)+v;
 return result;
};
export function preview(g,d,q=1,old=null) {
 const w=g.save.workshop, type=kinds[d.kind], parts=d.parts.map(id=>metals[id]);
 if(!type||parts.length!==4||parts.some(m=>!m)||!qualities[q]) return null;
 const [,,slot,attack,armor,arcane]=type;
 const rank=old?.rank||0,rarity=Math.max(...parts.map(m=>m.rarity));
 const spec=slot==="weapon"?0:arcane>=.5?2:1;
 const mastery=old?.mastery??((w.training[spec]||0)+(rarity>=2?w.training[3]||0:0));
 const factor=(.7+q*.15)*(1+rank*.09+mastery*.05);
 const sources=parts.map((m,i)=>{
   const k=factor*[1.5,1,.85,.65][i];
   const stats={damage:m.damage*k*attack,defense:m.defense*k*armor,spell:m.magic*k*arcane/270,
     hp:Math.round(m.hard*k*armor*.6),mp:Math.round(m.magic*k*arcane*.5),
     rate:slot==="weapon"?m.rate*factor*(i===1?2:.5):0,
     speed:slot==="boots"?(m.flex+12-m.weight)*k/460:0,crit:i===3?m.magic*k/650:0};
   return {metal:m.id,stats:Object.fromEntries(Object.entries(stats).filter(([,v])=>v))};
 });
 const max=Math.round(parts.reduce((v,m)=>v+m.life,0)*factor/2);
 const capacity=parts.reduce((v,m,i)=>v+m.capacity*(i===2?2:1),0)+rank;
 const cost=8+rarity*4, value=cost+parts.reduce((v,m)=>v+m.price,0);
 return {kind:d.kind,slot,parts:[...d.parts],name:String(d.name||"").trim().slice(0,30)||type[g.lang()==="he"?0:1],
   sources:[...sources,...(old?.sources.filter(s=>s.rune)||[])],quality:q,rarity,rank,mastery,capacity,max,life:max,cost,value,
   sale:Math.floor(value*(.28+.06*q)),id:old?.id};
}
export function train(w,branch) {
 if(!branches[branch]||forgeLevel(w)<=branches.reduce((n,_,i)=>n+(w.training[i]||0),0)||(w.training[branch]||0)>=3)return false;
 w.training[branch]=(w.training[branch]||0)+1;return true;
}
export function forge(g,d,quality,quick=false){
 const s=g.save,w=s.workshop,plan=w.plans.find(p=>signature(p)===signature(d));
 if(!smith(g)||s.hp<=0||w.items.length>=80||quick&&!plan)return false;
 const item=preview(g,d,quick?Math.min(2,plan.quality):quality);
 if(!item||!pay(s,item.cost,item.parts.map(i=>metals[i].key)))return false;
 item.id=++w.serial; w.items.push(item);w.xp+=quick?12:25+5*item.quality;
 if(plan)plan.quality=Math.max(plan.quality,item.quality);
 else w.plans.push({kind:d.kind,parts:[...d.parts],name:item.name,quality:item.quality});
 return item;
}
export const refineCost=(w,i)=>Math.round((24+i.rank*22)*(1-.1*(w.training[4]||0)));
export const repairCost=i=>Math.ceil((1-i.life/i.max)*i.cost);
export function changeGear(g,action,id,d) {
 const s=g.save,w=s.workshop,i=findItem(w,id);
 if(!i||i.stored||g.defeated)return false;
 const equipped=w.equipped[i.slot]===i.id;
 if(action==="wear"){
   if(equipped)delete w.equipped[i.slot];else if(i.life)w.equipped[i.slot]=i.id;else return false;
 }else if(!smith(g))return false;
 else if(action==="repair"&&i.life<i.max&&pay(s,repairCost(i)))i.life=i.max;
 else if(action==="refine"&&i.rank<5&&pay(s,refineCost(w,i))){
   Object.assign(i,preview(g,i,i.quality,{...i,rank:i.rank+1}));
 }else if(action==="replace"){
   const p=preview(g,{...i,parts:d.parts},i.quality,i);
   const bill=d.parts.flatMap((v,j)=>v===i.parts[j]?[]:[metals[v]?.key]);
   if(!p||!bill.length||p.capacity<p.sources.reduce((n,x)=>n+(x.load||0),0)||!pay(s,p.cost,bill))return false;
   Object.assign(i,p);
 }else if(!equipped&&["salvage","sell"].includes(action)){
   if(action==="sell")s.gold+=i.sale;else for(const index of i.parts.slice(0,2))g.addItem(metals[index].key);
   w.items.splice(w.items.indexOf(i),1);
 }else return false;
 g.refreshGear();return true;
}
export function wear(g,slot){
 const w=g.save.workshop,id=w.equipped[slot];
 if(!id)return;
 const item=findItem(w,id);
 if(item?.life>0&&!--item.life){g.refreshGear();g.toast(item.name+" · 0/"+item.max,"warning");}
}
export function score(hits,energy,assist=0) {
 const mean=hits.reduce((a,b)=>a+b,0)/hits.length;
 const drift=Math.max(...hits)-Math.min(...hits);
 return cap(1-Math.abs(mean-.5)-drift*.35-Math.abs(energy-50)/120+assist);
}
