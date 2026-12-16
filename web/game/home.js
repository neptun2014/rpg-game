import {pay} from "./attributes.js";
import {ingredients,material} from "./alchemy.js?v=20261216-professions";
import {metals,findItem} from "./forge.js";
export const homestead={x:-17,z:-4,zone:0,kind:"home",id:"haven-home",color:"#fbcc89"};
export const atHome=g=>g.zoneIndex===0&&g.near(g.player,homestead,4.4);
const rooms=["גינה|Garden","נפחייה|Forge","מעבדה|Laboratory","כישוף|Enchantment","ספרייה|Library","מכלאה|Pet shelter","ארון תצוגה|Showcase","שטיח|Carpet","מזרקה|Fountain"].map(x=>x.split("|"));
const fees=[45,90,110,140,85,65,40,22,55];
export function crop(m,soil,boost){
 const duration=Math.round((55+30*m.rarity)*(soil===1?.7:1)*(boost?.55:1));
 return {duration,yield:soil===2?3:2,condition:m.rarity>=3?2:m.rarity===2?1:0};
}
export function homeAction(g,d,op,v){
 const s=g.save,w=s.workshop,h=w.home;
 if(!atHome(g))return false;
 if(!h){
   if(op!=="house"||!pay(s,145))return false;
   w.home={rooms:[],store:{},beds:[],variants:{}};return true;
 }
 if(op==="room"&&rooms[v]&&!h.rooms.includes(+v)&&pay(s,fees[v])){
   h.rooms.push(+v);if(+v===4)w.books=(w.books||0)+1;return true;
 }
 if(op==="theme"&&[7,8].includes(+v)&&h.rooms.includes(+v)){h.theme=+v;return true;}
 if(op==="display"&&h.rooms.includes(6)){
   const i=findItem(w,v);if(!i||i.id===w.equipped[i.slot])return false;i.stored=!i.stored;return true;
 }
 if(op==="deposit"&&pay(s,0,[v])){h.store[v]=(h.store[v]||0)+1;return true;}
 if(op==="withdraw"&&h.store[v]>0){h.store[v]--;g.addItem(v);return true;}
 if(!h.rooms.includes(0))return false;
 if(op==="garden"&&!h.expanded&&pay(s,95)){h.expanded=true;return true;}
 if(!Number.isInteger(+v)||+v<0||+v>=(h.expanded?5:2))return false;
 const bed=h.beds[v];
 if(op==="plant"&&!bed){
   const m=ingredients[d.seed||0],soil=d.soil||0,boost=d.boost||0;
   if(!m)return false;
   const spec=crop(m,soil,boost);
   if(soil<spec.condition||!pay(s,3+soil*3,["ingredient:"+m.id,...(boost?["shard"]:[])]))return false;
   h.beds[v]={...spec,id:m.id,ready:w.clock+spec.duration,boost};return true;
 }
 if(op==="reap"&&bed&&bed.ready<=w.clock){
   g.addItem("ingredient:"+bed.id,bed.yield);
   if(bed.boost)(s.alchemy.variants||={})[bed.id]=true;
   h.beds[v]=null;return true;
 }
 return false;
}
export function homeView({s,g,d,w,t,l,btn,select,esc}){
 const h=w.home,at=atHome(g);
 if(!at)return `<article>${t("גשו לדלת הבית בצפון מערב הכפר","Visit the northwest Haven doorway")} · <bdi>−17, −4</bdi></article>`;
 if(!h)return `<article>${t("בית הגפן · מחסן ומקום לסדנאות וגינה","Vine cottage · storage and room for workshops and a garden")} ${btn("house",t("רכישה","Buy")+" 145 ◈","",s.gold>=145)}</article>`;
 const m=ingredients[d.seed||0],soil=d.soil||0,b=d.boost||0,p=crop(m,soil,b);
 return `<article style="background:${h.theme===8?"#1a4547":h.theme===7?"#482931":"#252f29"}">
 <h3>${t("בית הגפן","Vine cottage")} · ${h.rooms.map(i=>rooms[i][l]).join(" / ")}</h3>
 ${rooms.map((r,i)=>h.rooms.includes(i)?i>=7?btn("theme",r[l],i):"":btn("room",r[l]+" "+fees[i]+" ◈",i,s.gold>=fees[i])).join("")}
 <small>${t("ספרייה פותחת דרגת לחשים. תחנות פועלות בבית. ארון שומר ציוד בנפרד.","Library unlocks a spell tier. Stations function here. Showcase stores gear separately.")}</small>
 ${h.rooms.includes(1)?btn("go","⚒ "+rooms[1][l],"forge"):""}
 ${h.rooms.includes(3)?btn("go","✧ "+rooms[3][l],"runes"):""}
 ${h.rooms.includes(2)?`<button class="compact-button" data-action="open-alchemy">⚗ ${rooms[2][l]}</button>`:""}
 ${h.rooms.includes(6)?w.items.filter(i=>w.equipped[i.slot]!==i.id).map(i=>btn("display",(i.stored?"↩ ":"◆ ")+i.name,i.id)).join(""):""}</article>
 <details><summary>${t("מחסן","Storage")}</summary>
 ${[...ingredients.map(x=>["ingredient:"+x.id,x.name[g.lang()]]),...metals.map(m=>[m.key,m.name[l]]),["shard","◆"]].filter(([k])=>s.inventory[k]||h.store[k]).map(([k,name])=>`<p>${name} · ${s.inventory[k]||0} → ${h.store[k]||0} ${btn("deposit","→",k,s.inventory[k]>0)} ${btn("withdraw","←",k,h.store[k]>0)}</p>`).join("")}</details>
 ${h.rooms.includes(0)?`<article><h3>${rooms[0][l]} ${h.expanded?"":btn("garden","+3 · 95 ◈")}</h3>
 ${select("seed",t("זרע · יחידת מרכיב","Seed · one ingredient"),ingredients.map((x,i)=>[i,x.name[g.lang()]+" ×"+(s.inventory["ingredient:"+x.id]||0)]),d.seed||0)}
 ${select("soil",t("אדמה","Soil"),[[0,t("טל","Dew")],[1,t("אור","Sun")],[2,t("כוכבים","Astral")]],soil)}
 ${select("boost",t("גביש צמיחה · זן מחוזק +5% במחקר","Growth shard · strain +5% in research"),[[0,"—"],[1,"1 ◆"]],b)}
 <p>★ ${m.rarity} · ${p.duration}s · ×${p.yield} · ${3+soil*3} ◈ · ${t("דרגת אדמה נדרשת","Min soil tier")} ${p.condition+1}</p>
 ${Array.from({length:h.expanded?5:2},(_,i)=>{const x=h.beds[i];return x?btn("reap",material(x.id).name[g.lang()]+" ×"+x.yield+" · "+Math.max(0,Math.ceil(x.ready-w.clock))+"s",i,x.ready<=w.clock):btn("plant","✧ "+(i+1),i,soil>=p.condition&&s.inventory["ingredient:"+m.id]>0);}).join("")}
 </article>`:""}`;
}
