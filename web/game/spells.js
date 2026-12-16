import {pay} from "./attributes.js";
const pairs=a=>a.map(x=>x.split("|"));
const elements=pairs(["אש|Fire","מים|Water","קרח|Ice","ברק|Lightning","רוח|Wind","אדמה|Earth","טבע|Nature","אור|Light","צל|Shadow","אנרגיה|Energy"]);
const colors=["#ff9766","#86baff","#95efff","#ffe69a","#caffee","#efa878","#9ae361","#fff5c3","#da9adb","#b39cff"];
const forms=pairs(["כדור|Orb","קרן|Ray","גל|Wave","מגן|Shield","טבעת|Ring","מערבולת|Vortex","אזור|Field"]);
const moves=pairs(["התבייתות|Seeking","פיצול|Split","שרשרת|Chain","מתמשך|Sustain","התרחבות|Expand","השהיה|Delay"]);
export const spellDefaults={element:0,form:0,move:0,force:24,reach:12,velocity:18,span:3,spellName:""};
const unlock=g=>Math.min(5,g.maxZone+Math.floor(g.save.questCompleted.length/3)+(g.save.workshop.books||0));
export function design(d){
 const {element,form,move,force,reach,velocity,span}=d;
 if(![element,form,move,force,reach,velocity,span].every(Number.isInteger)||!elements[element]||!forms[form]||!moves[move]||force<12||force>48||reach<6||reach>20||velocity<10||velocity>30||span<1||span>6)return null;
 const name=String(d.spellName||"").trim().slice(0,28);
 const weight=force*.34+reach*.24+velocity*.09+span*1.3+[0,2,3,5,2,5,4][form]+[0,4,4,6,3,1][move];
 return {element,form,move,force,reach,velocity,span,spellName:name,type:"custom",damage:force,range:reach,
   color:colors[element],glyph:["●","╱","≋","⬡","◎","✺","✧"][form],
   name:{he:name||forms[form][0]+" "+elements[element][0],en:name||elements[element][1]+" "+forms[form][1]},
   mana:Math.ceil(weight),cooldown:+(weight*.16).toFixed(2),radius:[1.6,.95,reach,3,reach*.55,3,4][form]};
}
export function savedSpells(save){
 const out={};
 for(const x of (Array.isArray(save.workshop?.spells)?save.workshop.spells:[]).slice(0,32)){
   if(!x||!Number.isSafeInteger(x.id))continue;
   const spec=design(x);if(spec)out["custom"+x.id]=spec;
 }
 return out;
}
export function spellAction(g,d,op,v){
 const s=g.save,w=s.workshop;
 if(op==="study"){
   if(unlock(g)>=5||!pay(s,80))return false;
   w.books=(w.books||0)+1;return true;
 }
 if(op==="equipSpell")return g.equipSkill(v,d.spellSlot||0);
 const p=design(d),tier=unlock(g);
 if(!p||p.element>tier+4||p.form>tier+2||p.move>tier+2||Object.keys(g.custom).length>=32||!pay(s,12))return false;
 (w.spells||=[]).push({...p,id:++w.serial});g.custom=savedSpells(s);return true;
}
export function spellView({g,t,l,d,w,btn,select,input,esc}){
 const tier=unlock(g),p=design(d);
 const options=(key,title,arr,max)=>select(key,title,arr.slice(0,max).map((x,i)=>[i,x[l]]),d[key]);
 const number=(key,title,list)=>select(key,title,list.map(n=>[n,n]),d[key]);
 const info=x=>`${elements[x.element][l]} · ${forms[x.form][l]} · ${moves[x.move][l]} · ⚔ ${x.force} · ↝ ${x.range} · ${x.velocity}/s · ◷ ${x.span}s · ◆ ${g.manaCost(x)} MP · ↻ ${+g.abilityCooldown(x).toFixed(2)}s`;
 return `<p>${t("פתחו רכיבים דרך אזורים חדשים, כל שלוש משימות או ספר לימוד. בובות אימון נמצאות ממערב לנקודת ההתחלה.","Unlock parts by exploring regions, every three quests or a tome. Training targets stand west of spawn.")} ${btn("study",t("ספר","Tome")+" "+tier+"/5 · 80 ◈","",tier<5)}</p>
 <div class="work-grid"><article>${input("spellName",t("שם","Name"),d.spellName)}
 ${options("element",t("יסוד","Element"),elements,5+tier)}
 ${options("form",t("צורה","Shape"),forms,3+tier)}
 ${options("move",t("התנהגות","Behavior"),moves,3+tier)}</article><article>
 ${number("force",t("עוצמה","Power"),[12,18,24,32,40,48])}
 ${number("reach",t("טווח","Range"),[6,9,12,15,20])}
 ${number("velocity",t("מהירות","Speed"),[10,14,18,24,30])}
 ${number("span",t("משך הסימון","Mark duration"),[1,2,3,4,5,6])}</article></div>
 <article><h3>${esc(p.name[g.lang()])}</h3>${info(p)}
 <p>${t("פיצול מוסיף שתי מטרות ב־55%, שרשרת שתי קפיצות ב־70%, מתמשך פוגע ב־45% פעם בשנייה, הרחבה ×1.6, השהיה 1.2 שניות ×1.4.","Split adds two hits at 55%, chain two jumps at 70%, sustain hits at 45% each second, expand ×1.6, delay 1.2s ×1.4.")}</p>
 ${btn("saveSpell",t("שמירה","Save")+" · 12 ◈","",g.save.gold>=12&&Object.keys(g.custom).length<32)}</article>
 ${select("spellSlot",t("מקש","Slot"),g.currentSkills().map((_,i)=>[i,(i+1)%10]),d.spellSlot||0)}
 ${Object.entries(g.custom).map(([key,x])=>`<article>${esc(x.name[g.lang()])} · ${info(x)} ${btn("equipSpell",t("ציוד","Equip"),key)}</article>`).join("")}`;
}
export function castDesign(g,id,s,damage){
 const {x,z,yaw}=g.player,fx=Math.sin(yaw),fz=Math.cos(yaw),zone=g.zoneIndex;
 const target=g.pickTarget(s.range,.68);
 const dir=g.aim?Math.min(s.range,Math.hypot(g.aim.x-x,g.aim.z-z)):s.range;
 const point=s.form===3||s.form===4?{x,z}:target?{x:target.x,z:target.z}:{x:x+fx*dir,z:z+fz*dir};
 const time=Math.max(.08,Math.hypot(point.x-x,point.z-z)/s.velocity)+(s.move===5?1.2:0);
 const radius=s.radius*(s.move===4?1.6:1);
 const impact=()=>{
   if(zone!==g.zoneIndex||g.defeated)return;
   if(s.move===0&&target?.alive&&g.near(target,{x,z},s.range+2)&&![3,4].includes(s.form))Object.assign(point,{x:target.x,z:target.z});
   const nearby=g.enemiesInRadius(point,radius);
   const touched=[1,2].includes(s.form)?g.enemiesInRadius({x,z},s.range).filter(e=>{
     const dx=e.x-x,dz=e.z-z,a=dx*fx+dz*fz;
     return a>0&&Math.abs(dx*fz-dz*fx)<(s.form===1?radius:a*.65*(s.move===4?1.6:1));
   }):nearby;
   if(s.form===3)g.player.shieldUntil=Math.max(g.player.shieldUntil,g.elapsed+s.span);
   if(s.form===5)for(const e of touched)if(!e.boss&&!e.dummy){e.x+=(point.x-e.x)*.4;e.z+=(point.z-e.z)*.4;}
   if(s.element===7){g.player.snaredUntil=0;g.save.stats.cursed=false;}
   const hit=(e,mult)=>{
     if(s.element===2)e.frozen=Math.max(e.frozen||0,s.span*(e.element===1&&e.until>g.elapsed?1.5:.5));
     e.element=s.element;e.until=g.elapsed+s.span;
     g.hitEnemy(e,damage*mult,"custom",id);
   };
   for(const e of touched.slice(0,6))hit(e,s.move===3?.45:s.move===5?1.4:1);
   if(s.move===1||s.move===2){
     let origin=point;
     for(let k=0;k<2;k++){
       const next=g.enemiesInRadius(origin,6).find(e=>!touched.includes(e));if(!next)break;
       touched.push(next);hit(next,s.move===1?.55:.7);
       if(s.move===2)origin=next;
     }
   }
   g.spawnRing(point.x,point.z,s.color);g.spawnBurst(point.x,point.z,s.color,10);
 };
 const shot={kind:"projectile",skillId:id,startX:x,startZ:z,x,z,targetX:point.x,targetZ:point.z,color:s.color,life:time,maxLife:time,hit:impact};
 g.effects.push(shot);
 if(s.move===3)for(let n=1;n<s.span;n++)g.effects.push({...shot,life:time+n,maxLife:time+n});
}
