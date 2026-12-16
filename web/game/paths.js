import {milestone} from "./friends.js";
import {pay} from "./attributes.js";
import {track} from "./guilds.js?v=20261216-professions";
import {classUpgrades,skills,skillCosts,skillsByJob,perkValues} from "./content.js?v=20261216-professions";
import {metals} from "./forge.js";
export const safeCamp=g=>g.elapsed-g.lastConflictAt>=6&&!g.enemies.some(e=>e.alive&&!e.dummy&&g.isBossActive(e)&&g.near(e,g.player,9));
const schools={
 warrior:["שומר החומה|Rampart","שובר מצור|Siegebreaker"],mage:["אורג מגנים|Wardweaver","להבת כוכב|Starfire"],
 shadow:["צל חומק|Mistwalker","ניב לילי|Nightfang"],ranger:["סייר יער|Pathfinder","עין נץ|Hawkeye"],
 spellknight:["חותם אור|Light seal","להב סערה|Stormblade"]
};
const passives={
 warrior:[{hp:24},{damage:5}],mage:[{mp:20},{flow:1.2}],ranger:[{speed:.08},{rate:.14}],
 shadow:[{recovery:.16},{crit:.055}],spellknight:[{guard:1.5},{pulse:12}]
};
const noBonus={};
for(const [,offense] of Object.values(passives))offense.spell=.12;
export function pathBonus(s){return passives[s.job]?.[s.workshop.path-1]||noBonus;}
export function refund(g){
 const s=g.save;
 let sum=0;
 for(const key of Object.keys(perkValues)){
   const n=g.perkRank(key),base=classUpgrades[s.job].find(x=>x.id===key)?.cost??(key==="mastery"?2:1);
   sum+=n*base+n*(n-1)/2;
 }
 for(const key of new Set(s.learnedSkills))if(skills[key]&&!skillsByJob[s.job].includes(key))sum+=skills[key].cost??skillCosts[key]??1;
 return sum;
}
export function pathAction(g,op,v){
 const s=g.save,w=s.workshop;
 if(!safeCamp(g)||g.defeated)return false;
 if(op==="reset"){
   const points=refund(g);
   if(!points||!pay(s,50+s.level*5))return false;
   s.skillPoints+=points;s.perks=[];s.perkRanks={};s.learnedSkills=[];
   s.skillLoadout=s.skillLoadout.map(id=>g.custom[id]||skillsByJob[s.job].includes(id)?id:null);
 }else if(op==="path"){
   if(s.level<2||!["1","2"].includes(v)||w.path===+v||!pay(s,w.path?65:0))return false;
   w.path=+v;
 }else if(op==="storeSet"&&[0,1,2].includes(+v)){
   (w.sets||=[])[v]={equipped:{...w.equipped},bar:[...s.skillLoadout]};
 }else if(op==="loadSet"){
   const set=w.sets?.[v];if(!set)return false;
   w.equipped=Object.fromEntries(Object.entries(set.equipped).filter(([slot,id])=>w.items.some(x=>x.slot===slot&&x.id===id&&!x.stored&&x.life)));
   s.skillLoadout=Array.from({length:s.skillSlots},(_,i)=>{
     const id=set.bar[i];return g.custom[id]||s.learnedSkills.includes(id)||skillsByJob[s.job].includes(id)?id:null;
   });
 }else return false;
 g.cooldowns=g.currentSkills().map(id=>g.remainingCooldown(id));g.refreshGear();return true;
}
export function pathView({s,g,w,l,t,btn,esc,stats},setsOnly=false){
 const free=safeCamp(g);
 return `<p>${t("מחוץ לקרב בלבד · 6 שניות ללא פגיעה ומרחק 9 מאויבים","Outside combat · 6 seconds without hits and 9 units from enemies")}</p>
 <div class="work-grid">${setsOnly?"":`<article><h3>${g.job.name[g.lang()]} · ${t("מדרגה 2","Level 2+")}</h3>
 ${schools[s.job].map((name,i)=>`<p>${btn("path",(w.path===i+1?"✓ ":"")+name.split("|")[l]+" · "+(w.path?65:0)+" ◈",i+1,free&&s.level>=2&&w.path!==i+1)}
 ${stats(passives[s.job][i])} · ${i?t("פגיעת יכולת מאטה ב־20% לשתי שניות.","Skill hits slow by 20% for 2s."):t("נזק נכנס −10%. חסימה משיבה 8 מאנה.","Incoming damage −10%. Block restores 8 MP.")}</p>`).join("")}
 <details><summary>${t("איפוס מיומנויות וכוחות","Reset passives & powers")} · +${refund(g)} ✦</summary>
 ${btn("reset",t("אישור איפוס","Confirm reset")+" · "+(50+s.level*5)+" ◈","",free&&refund(g)>0)}</details></article>`}
 <article><h3>${t("ציוד ויכולות","Loadouts")}</h3>
 ${[0,1,2].map(i=>`<div>${i+1} ${btn("storeSet",t("שמירה","Store"),i,free)} ${btn("loadSet",t("טעינה","Load"),i,free&&w.sets?.[i])}
 <small>${(w.sets?.[i]?.bar||[]).map(id=>esc(g.skill(id)?.name[g.lang()]||"–")).join(" · ")}</small></div>`).join("")}</article></div>
 <p>${t("מים ואז ברק, רוח ואז אש או צל ואז אור תוך 4 שניות מוסיפים 35% נזק. סימון של לחש אישי נשמר למשך שנבחר.","Water → lightning, wind → fire or shadow → light within 4s add 35% damage. Custom marks last for the selected duration.")}</p>`;
}
const wards={delveguard:[5,3],gale:[3,5],knight:[8,7],oracle:[7,8],mordrak:[0,2],"ash-engine":[0,1]};
export function reaction(g,e,id){
 const skill=g.skill(id),el=skill?.element??({fireball:0,meteor:0,emberBurst:0,frost:2,lightning:3,shockwave:4,snare:6,shade:8})[id];
 if(el==null)return 1;
 const prior=e.until>g.elapsed?e.element:null;
 const combo=prior===1&&el===3||prior===4&&el===0||prior===8&&el===7;
 if(combo){g.audioCue("lightning");g.spawnRing(e.x,e.z,"#ffdf96");g.emitFloat("✦ +35%","crit",e);}
 if(combo){track(g,"combo");milestone(g,"combo");}
 if(prior===1&&el===2)e.frozen=Math.max(e.frozen||0,3.9);
 e.element=el;e.until=g.elapsed+(skill.span||4);
 const ward=e.boss&&wards[e.id];
 return (combo?1.35:1)*(ward?(ward[0]===el?.72:ward[1]===el?1.3:1):1);
}
export const orders=[
 ["blacksmith","מגן דרך · הגנה 5%","Road shield · 5% defense",115],
 ["apothecary","תערובת מרפא · איכות 90%","Healing blend · 90% quality",65],
 ["alchemist","גביש מועשר · איכות 110%","Prism · 110% quality",140],
 ["trader","שלוש יחידות עץ שחר","Three Dawnwood",48]
];
export function turnIn(g,index){
 const order=orders[index],s=g.save,w=s.workshop;
 if(!order||w.orders?.[index]||!g.npcs.some(x=>x.id===order[0]&&g.near(x,g.player,4.5)))return false;
 if(index===0){
   const i=w.items.find(i=>i.slot==="shield"&&!i.stored&&w.equipped.shield!==i.id&&i.sources.reduce((n,x)=>n+(x.stats.defense||0),0)>=.05);
   if(!i)return false;w.items.splice(w.items.indexOf(i),1);
 }else if(index===3){
   if(!pay(s,0,Array(3).fill(metals[1].key)))return false;
 }else{
   const b=w.batches.find(b=>b.count&&(index===1?b.product===0&&b.quality>=.9&&b.effects.some(x=>x.effect==="heal"):b.product===4&&b.quality>=1.1));
   if(!b)return false;if(!--b.count)w.batches.splice(w.batches.indexOf(b),1);
 }
 (w.orders||={})[index]=true;s.gold+=order[3];s.reputation[order[0]]=Math.min(5,(s.reputation[order[0]]||0)+1);
 g.autosave();g.emitHud();return true;
}
export function caravan(g){
 const day=Math.floor(g.save.workshop.clock/120),zone=day%(g.maxZone+1);
 return {id:"caravan",kind:"shop",zone,x:day%2?-6:6,z:10,color:"#edc879",name:{he:"סוחר נודד",en:"Wandering trader"},day};
}
export function offer(g){
 const npc=caravan(g),m=metals[Math.min(31,5*(g.maxZone+1)+npc.day%5)];
 return {m,price:Math.round(m.price*(1.6-g.merchantDiscount(npc.id))),key:"caravan:"+npc.day};
}
export function buyRare(g){
 const {m,price,key}=offer(g);
 if(!g.npcs.some(x=>x.id==="caravan"&&g.near(x,g.player,4.5))||g.save.merchantStock[key]||!pay(g.save,price))return false;
 g.save.merchantStock[key]=1;g.addItem(m.key);g.autosave();g.emitHud();return true;
}
