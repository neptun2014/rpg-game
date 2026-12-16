import {pay} from "./attributes.js";
import {safeCamp} from "./paths.js?v=20261216-professions";
const climates=[
 ["clear","☀","בהיר · ללא שינוי","Clear · no modifiers"],
 ["drizzle","☂","גשם · צמחים +1, מים +15%","Rain · plants +1, water +15%"],
 ["mist","☁","ערפל · טווח גילוי רגיל 14","Mist · standard detection 14"],
 ["snow","❄","שלג · קרח +15%","Snow · ice +15%"],
 ["wind","≋","רוח · רוח +15%","Wind · wind +15%"],
 ["storm","ϟ","סערה קסומה · ברק +15%, גביש נוסף בכרייה","Arcane storm · lightning +15%, extra mining shard"]
];
export function sky(g){
 const clock=g.save.workshop.clock;
 const index=(Math.floor(clock/45)+g.zoneIndex*2)%6;
 const hour=(clock/240+.37)%1,night=hour<.22||hour>.78;
 return {climate:climates[index],hour,night,day:Math.floor(clock/240+.37)+1,boost:[-1,1,-1,2,4,3][index]};
}
export function updateSky(g){
 const {climate,hour,night,day}=sky(g);
 g.time=hour;g.weather=climate[0];g.night=night;
 const w=g.save.workshop;
 if(g.zoneIndex===0&&w.restored){
   const gardener=g.npcs.find(n=>n.id==="gardener");
   if(gardener)gardener.kind="shop";
 }
 if(g.routine!==night||g.routineZone!==g.zoneIndex){
   g.routine=night;g.routineZone=g.zoneIndex;
   for(const n of g.npcs)if(["elder","scout","miner","guide"].includes(n.id)){
     n.dayX??=n.x;n.x=n.dayX+(night?-2:0);
   }
 }
 if(g.zoneIndex>0&&night&&g.weather==="storm"&&w.rareDay!==day&&!g.enemies.some(e=>e.rare&&e.alive)){
   const base=g.enemies.find(e=>!e.boss&&!e.questEncounter&&!e.rare);
   if(base){
     w.rareDay=day;
     g.enemies.push({...base,alive:true,key:"rare-"+day,rare:true,name:{he:"רוח הסערה",en:"Tempest spirit"},color:"#cf91ff",x:-9,z:9,hp:base.maxHp*2,maxHp:base.maxHp*2,gold:65,telegraph:0});
   }
 }
}
export function skyAction(g,op){
 const w=g.save.workshop;
 if(!safeCamp(g))return false;
 if(op==="wait"){
   w.clock+=45;
   g.effects=g.effects.filter(e=>!e.hit&&e.kind!=="skillZone");
   for(const e of g.save.alchemy.activeEffects)e.remaining=Math.max(0,e.remaining-45);
   for(const k of ["hasteUntil","manaFlowUntil","empowerUntil","counterUntil","shieldUntil","snaredUntil"])g.player[k]=0;
   g.refreshTraders();g.routine=null;
 }else if(op==="restore"&&g.zoneIndex===0&&!w.restored&&pay(g.save,25,["herb","herb"])) {
   w.restored=true;g.save.reputation.apothecary=(g.save.reputation.apothecary||0)+1;
 }else return false;
 updateSky(g);return true;
}
export function skyView({w,g,t,l,btn}){
 const {climate,day,hour,night}=sky(g);
 return `<article><h3>${climate[1]} ${t("יום","Day")} ${day} · ${Math.floor(hour*24)}h · ${night?t("לילה","Night"):t("יום","Day")}</h3>
 <p>${climate[2+l]} · ${45-Math.floor(w.clock%45)}s</p>
 <p>${t("לילה סוער מזמן רוח נדירה מחוץ לכפר. בכל יום רביעי יש פסטיבל והנחת 5% עד לתקרה של 18%. המתנה מסיימת חיזוקים קצרים.","Stormy nights summon a rare spirit outside Haven. Every fourth day a festival grants a 5% discount up to the 18% cap. Waiting ends short buffs.")}</p>
 ${btn("wait",t("המתנה מחוץ לקרב","Wait outside combat")+" · 45s","",safeCamp(g))}
 </article>`;
}
export function nurseryView({g,w,t,btn}){
 return `<article><h3>${t("אורה הגננית","Ora the Gardener")}</h3>
 ${w.restored?t("הגינה שוקמה ואורה מוכרת שיקויים ליד ערוגות הכפר.","The garden has recovered. Ora sells tonics near the beds."):t("עזרו לאורה להקים את המשתלה כדי לפתוח חנות ולקבל נקודת מוניטין אצל הרוקחת.","Help Ora open a nursery shop and gain one apothecary reputation.")+btn("restore",t("שיקום · 2 עשבים","Restore · 2 herbs")+" + 25 ◈","",g.zoneIndex===0&&safeCamp(g))}
 </article>`;
}
