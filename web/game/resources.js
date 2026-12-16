import {milestone} from "./friends.js";
import {metals} from "./forge.js";
import {ingredients} from "./alchemy.js?v=20261216-professions";
import {pay} from "./attributes.js";
export const deposits=Array.from({length:7},(_,zone)=>{
 const stock=metals.filter(x=>x.zone===zone),plants=ingredients.filter(m=>m.zone===zone);
 return [[-13,24],[16,32],[-24,13],[27,-13],[-15,-29],[11,-32],[-27,-9]].map(([x,z],i)=>({
   id:"deposit-"+zone+"-"+i,zone,x,z,kind:"resource",color:i<5?["#e7bb88","#dbb977","#8bcfff","#e8a6ff","#ade5ec"][i]:"#8ce985",
   metal:i<5?stock[i%stock.length].id:null,plants:i<5?null:plants.filter((_,k)=>k%2===i%2).map(m=>m.id)
 }));
}).flat();
export const gatherLevel=w=>Math.min(10,1+Math.floor((w.gathered||0)/6));
export const toolCost=w=>45+65*(w.tool||0);
export function gather(g,node){
 const w=g.save.workshop;
 if(!node||g.defeated||g.zoneIndex!==node.zone||!g.near(node,g.player,4.4)||(w.harvest[node.id]||0)>w.clock)return false;
 const n=w.notes[node.id]||0;
 const key=node.plants?"ingredient:"+node.plants[n%node.plants.length]:metals[node.metal].key;
 const count=1+Number((n+1)%Math.max(2,6-(w.tool||0)-Math.floor(gatherLevel(w)/4))===0);
 w.harvest[node.id]=w.clock+45+node.zone*8;w.notes[node.id]=n+1;
 g.addItem(key,count+(node.plants&&g.weather==="drizzle"?1:0));
 if(!node.plants&&g.weather==="storm")g.addItem("shard");
 if(gatherLevel(w)>=3&&(w.tool||0)>0&&n%3===2)g.addItem(metals[Math.min(31,5*(node.zone+1))].key);
 milestone(g,"gather");w.gathered=(w.gathered||0)+1;
 const title=node.plants?ingredients.find(x=>"ingredient:"+x.id===key).name[g.lang()]:metals[node.metal].name[g.lang()==="he"?0:1];
 g.toast(title+" ×"+count,"reward");g.spawnBurst(node.x,node.z,node.color,12);g.audioCue("pickup");g.refreshInteraction();g.autosave();return true;
}
export function upgradeTool(g){
 const w=g.save.workshop;
 if((w.tool||0)>=3||!pay(g.save,toolCost(w)))return false;
 w.tool=(w.tool||0)+1;return true;
}
export function gathering({g,w,s,t,l,btn}){
 const interval=Math.max(2,6-(w.tool||0)-Math.floor(gatherLevel(w)/4));
 return `<article><h3>${t("איסוף","Gathering")} · ${gatherLevel(w)}/10 · ${w.gathered||0} ✦</h3>
 ${t("אספו ליד סלעים נוצצים וצמחים. דרגה בכל 6 איסופים. יבול כפול מאותו מקור כל","Gather at glowing rocks and plants. Level every 6 gathers. Double yield per node every")} ${interval}
 · ${t("מדרגה 3 עם כלי משופר מתקבל חומר מתקדם כל איסוף שלישי במקור.","At level 3 with an upgraded tool, every third harvest per node grants an advanced material.")}
 <p>${t("כלי","Tool")} +${w.tool||0} ${(w.tool||0)<3?btn("tool",t("שיפור","Improve")+" "+toolCost(w)+" ◈ → ×2 / "+Math.max(2,interval-1),"",s.gold>=toolCost(w)):""}</p>
 ${deposits.filter(x=>x.zone===g.zoneIndex&&w.notes[x.id]!=null).map(x=>`<small>${x.plants?t("צמח","Plant"):metals[x.metal].name[l]} · <bdi>${x.x}, ${x.z}</bdi> · ${Math.max(0,Math.ceil((w.harvest[x.id]||0)-w.clock))}s</small>`).join("")}
 </article><div class="work-grid">${metals.filter(m=>s.inventory[m.key]).map(m=>`<div>${m.name[l]} ×${s.inventory[m.key]}</div>`).join("")}</div>`;
}
