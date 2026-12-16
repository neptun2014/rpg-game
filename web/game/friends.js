import {pay} from "./attributes.js";
import {safeCamp} from "./paths.js?v=20261216-professions";
const pets=["דרקון קטן|Drakeling","פינגווין קרח|Frost penguin","שועל אור|Dawn fox","חתול צל|Shade cat","ינשוף|Moon owl","גולם קטן|Pebble","רוח יער|Wisp","פרפר חלומות|Dream moth","אייל שמים|Sky stag","עורב שמש|Sun raven"];
const allies=[
 ["יערה · מרפאה|Yara · Healer","עזבתי את המרפאה לחפש את אחי. אספו איתי 8 צמחים ומינרלים.|I left the clinic to find my brother. Gather 8 resources with me."],
 ["נדב · שומר|Nadav · Guardian","נדרתי לשמור על הדרך. חסמו איתי 5 מתקפות.|I swore to protect the road. Block 5 strikes with me."],
 ["תיאה · מכשפה|Thea · Sorcerer","הגלו אותי בגלל מחקרי. בצעו איתי 3 שילובי יסודות.|Exiled for my research, I need 3 elemental combos with you."]
];
export const friends=[...pets,...allies.map(x=>x[0])].map((v,i)=>({id:"friend"+i,index:i,kind:"friend",zone:i<10?Math.floor(i/2):i-10,
 x:i<10?i%2?13:-8:6,z:i<10?i%2?-14:28:-9,name:v.split("|"),color:["#91f0ca","#bba5ff","#ff9966"][i%3],ally:i>=10}));
const orders=["מעקב|Follow","המתנה|Wait","הגנה|Guard","סיוע|Assist"];
export function recruit(g,f){
 if(!f||f.zone!==g.zoneIndex||!g.near(g.player,f,4.4))return false;
 const w=g.save.workshop,r=w.party||={};
 if(r[f.id])return false;
 r[f.id]={rank:1,gear:0,progress:0,order:3};
 w[f.ally?"ally":"pet"]=f.id;g.audioCue("reward");g.autosave();g.refreshInteraction();return true;
}
export function companionAction(g,d,op,v){
 const w=g.save.workshop,[id,mode]=v.split("|"),r=w.party?.[id],f=friends.find(x=>x.id===id);
 if(!r||!f)return false;
 const key=f.ally?"ally":"pet";
 if(op==="command"&&orders[mode]){r.order=+mode;return true;}
 if(!safeCamp(g))return false;
 if(op==="swap"){w[key]=w[key]===id?null:id;return true;}
 if(op==="rename"&&d.nickname?.trim()){r.name=d.nickname.trim().slice(0,20);return true;}
 if(op==="rank"&&r.rank<5&&pay(g.save,r.rank*50)){r.rank++;return true;}
 if(op==="outfit"&&f.ally&&r.gear<3&&pay(g.save,60,["shard"])){r.gear++;return true;}
 return false;
}
export function milestone(g,key){
 const w=g.save.workshop,r=w.party?.[w.ally];
 if(!r||r.order===1)return;
 const i=Number(w.ally.slice(6))-10,n=[8,5,3][i];
 if(key===["gather","block","combo"][i]&&r.progress<n&&++r.progress===n){
   g.save.skillPoints++;r.rank=Math.min(5,r.rank+1);g.toast("+1 ✦","reward");
 }
}
function strength(f,r,w){
 return 3+r.rank*2+r.gear*2+Number(!f.ally&&w.home?.rooms.includes(5));
}
export function updateFriends(g,dt){
 const w=g.save.workshop;
 g.followers||={};
 for(const key of ["pet","ally"]){
   const id=w[key],r=w.party?.[id],f=friends.find(x=>x.id===id);
   if(!r||!f){delete g.followers[key];continue;}
   let p=g.followers[key];
   if(!p||p.id!==id||p.zone!==g.zoneIndex)p=g.followers[key]={id,zone:g.zoneIndex,x:g.player.x,z:g.player.z,role:"marker",kind:"friend",ally:f.ally,index:f.index,color:f.color};
   if(r.order===1)continue;
   const x=g.player.x+(f.ally?-1.5:1.5),z=g.player.z+1.25;
   const valid=(x,z)=>!g.world.colliders.some(c=>Math.hypot(x-c.x,z-c.z)<c.radius+.42);
   const step=Math.min(1,dt*7);
   const nx=p.x+(x-p.x)*step,nz=p.z+(z-p.z)*step;
   if(valid(nx,nz)){p.x=nx;p.z=nz;}
   else if(valid(nx,p.z))p.x=nx;else if(valid(p.x,nz))p.z=nz;
   if(!g.near(p,g.player,5)){p.x=g.player.x;p.z=g.player.z;}
   if(r.order===0||w.clock<(r.ready||0))continue;
   const target=g.enemiesInRadius(g.player,8).find(e=>!e.dummy);
   if(!target)continue;
   const value=strength(f,r,w),type=r.order===2?1:(f.ally?f.index-10:f.index%3);
   r.ready=w.clock+5;
   if(type===0)g.healPlayer(value);
   if(type===1)g.player.shieldUntil=Math.max(g.player.shieldUntil,g.elapsed+value/10);
   if(type===2)g.hitEnemy(target,value,"friend");
   g.spawnBurst(p.x,p.z,p.color,6);
 }
}
export function partyView({g,w,d,t,l,btn,input,esc}){
 return `<p>${t("חפשו יצורים מוארים ונוסעים. סיוע מופעל כל 5 שניות כשאויב בטווח 8. שיפור דרגה או ציוד מוסיף 2 לעוצמה.","Find glowing creatures and travelers. Assist triggers every 5s with foes within 8. Each rank or equipment upgrade adds 2 power.")}</p>
 ${input("nickname",t("שם חדש","New name"),d.nickname||"")}<div class="work-grid">`+
 friends.filter(f=>w.party?.[f.id]).map(f=>{
  const r=w.party[f.id],value=strength(f,r,w),i=f.index-10,mode=r.order===2?1:f.ally?i:f.index%3;
  return `<article><h3>${w[f.ally?"ally":"pet"]===f.id?"✓ ":""}${esc(r.name||f.name[l])} · ${r.rank}/5</h3>
  ${f.ally?allies[i][1].split("|")[l]+" "+r.progress+"/"+[8,5,3][i]+" · +1 ✦":f.name[l]}
  <p>${[t("ריפוי","Heal")+" "+value,t("מגן","Shield")+" "+value/10+"s",t("נזק בסיס","Base damage")+" "+value][mode]}</p>
  ${btn("swap",t("צירוף או הסרה","Toggle"),f.id)}${btn("rename",t("שינוי שם","Rename"),f.id)}
  ${r.rank<5?btn("rank","↑ "+50*r.rank+" ◈",f.id):""}
  ${f.ally&&r.gear<3?btn("outfit","◆ + 60 ◈",f.id):""}
  <p>${orders.map((o,n)=>btn("command",o.split("|")[l],f.id+"|"+n,n!==r.order)).join("")}</p></article>`;
 }).join("")+"</div>";
}
