import {enemies} from "./content.js?v=20261216-professions";
import {pay} from "./attributes.js";
export const vaults=[
 ["קבר הגחלים|Cinder tomb","שומרת הפיח|Soot warden",1],
 ["באר ההדים|Echo well","מלך הדממה|King of hush",2],
 ["חדר הליקוי|Eclipse vault","אוכלת השמש|Sun eater",0]
].map(([name,boss,zone],index)=>({name:name.split("|"),boss:boss.split("|"),zone,index,x:-32,z:18,kind:"vault",id:"vault"+index,color:"#e8a0ff"}));
const symbols=["☀","☾","ϟ"];
const available=(g,v)=>v&&v.zone===g.zoneIndex&&(v.index!==2||g.save.campaignSwitchUnlocked);
export function vaultOpen(g,node){
 const r=g.save.workshop.vaults?.[node.index];
 return available(g,node)&&(node.room||0)===(r?.room||0);
}
export function chambers(zone){
 return vaults.filter(v=>v.zone===zone).flatMap(v=>[0,1,2].map(room=>({...v,id:v.id+"-"+room,room,z:18-15*room})));
}
export function vaultState(g){
 const v=vaults.find(x=>available(g,x));if(!v)return null;
 const w=g.save.workshop,r=(w.vaults||={})[v.index]||={room:0,clears:0,dials:[0,0,0]};
 const node=chambers(g.zoneIndex).find(n=>n.room===r.room);
 const code=[0,1,2].map(i=>(i+v.index+r.clears+1)%3);
 return {v,r,node,code};
}
export function vaultAction(g,op,value){
 const state=vaultState(g);if(!state)return false;
 const {v,r,node,code}=state,s=g.save;
 if(!g.near(node,g.player,4.4)||g.defeated)return false;
 if(!r.room){
   if(op==="dial"&&symbols[value]){r.dials[value]=(r.dials[value]+1)%3;return true;}
   if(op==="key"){
     const b=s.workshop.batches.find(x=>x.product===7&&x.count);if(!b)return false;
     if(!--b.count)s.workshop.batches.splice(s.workshop.batches.indexOf(b),1);
   }else if(op!=="unlock"||!code.every((x,i)=>x===r.dials[i]))return false;
   r.room=1;
 }else if(r.room===1){
   if(!["mercy","loot"].includes(op))return false;
   if(op==="mercy"&&!pay(s,0,["herb"]))return false;
   r.decision=op;r.room=2;
 }else{
   if(op!=="fight"||g.enemies.some(e=>e.vault&&e.alive))return false;
   const base=enemies.find(e=>e.id===["golem","wraith","drake"][v.index]);
   const hp=(185+180*v.index+Math.min(10,r.clears)*55)*(r.decision==="mercy"?.8:1);
   g.enemies.push({...base,x:-31,z:-18,homeX:-31,homeZ:-18,boss:true,vault:true,zone:v.zone,hp,maxHp:hp,
     key:"vault-"+v.index,name:{he:v.boss[0],en:v.boss[1]},alive:true,phase:1,frozen:0,patrol:0,cooldown:1,damage:10+4*v.index});
   return "fight";
 }
 g.refreshInteraction();return true;
}
export function clearVault(g,e){
 const state=vaultState(g);
 if(!state||!e.alive||!e.vault||state.r.room!==2)return;
 const {r,v}=state;
 e.alive=false;r.room=0;r.clears++;r.dials=[0,0,0];
 const gold=35+v.index*30+(r.decision==="loot"?30:0);
 g.save.gold+=gold;g.addItem("metal:"+(v.index===2?30+r.clears%2:7+5*v.index+r.clears%4));
 if(r.decision==="mercy"){
   g.save.reputation.trader=Math.min(5,(g.save.reputation.trader||0)+1);
   g.addItem("ingredient:moonleaf",2);
 }
 g.toast("✦ +"+gold+" ◈","reward");g.audioCue("reward");g.autosave();g.emitHud();
}
export function vaultView({g,l,t,btn}){
 const state=vaultState(g);if(!state)return "";
 const {v,r,node,code}=state;
 return `<article><h3>${v.name[l]} · ${r.room+1}/3 · ✦ ${r.clears}</h3>
 <p>${t("שביל הכספת המערבי · החדר הבא","Western vault trail · next chamber")} <bdi>−32, ${node.z}</bdi></p>
 ${!g.near(node,g.player,4.4)?"":r.room===0?`<p>${t("סובבו את הסמלים לפי כתובת הדלת","Match the door inscription")} <bdi>${code.map(i=>symbols[i]).join(" ")}</bdi></p>
 <div dir="ltr">${r.dials.map((n,i)=>btn("dial",symbols[n],i)).join("")}</div>
 ${btn("unlock",t("פתיחה","Unlock"),"",code.every((n,i)=>n===r.dials[i]))}
 ${btn("key",t("מפתח אלכימי","Alchemical key"),"",g.save.workshop.batches.some(b=>b.product===7))}`:
 r.room===1?`<p>${r.decision==="mercy"?t("הרוח מזהה את מי שהציל אותה.","The spirit remembers your mercy."):t("רוח כבולה שומרת על אוצר סודי.","A bound spirit guards a secret hoard.")}</p>
 ${btn("mercy",t("שחרור תמורת עשב · בוס −20% חיים ומוניטין +1 בניצחון","Free for a herb · boss −20% HP, +1 reputation on win"),"",g.save.inventory.herb>0)}
 ${btn("loot",t("לקיחת האוצר · 30 זהב נוספים בניצחון","Take treasure · 30 extra gold on win"))}`:
 btn("fight",v.boss[l]+" · "+Math.round((185+180*v.index+Math.min(10,r.clears)*55)*(r.decision==="mercy"?.8:1))+" ♥","",!g.enemies.some(e=>e.vault&&e.alive))}
 </article>`;
}
