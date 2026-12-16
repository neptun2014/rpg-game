import {enemies,npcs,skills,zones,skillsByJob} from "./content.js?v=20261216-professions";
import {ingredients,potions} from "./alchemy.js?v=20261216-professions";
import {metals,kinds} from "./forge.js";
import {friends} from "./friends.js";
import {guilds} from "./guilds.js?v=20261216-professions";
import {names} from "./attributes.js";
import {sigils} from "./runes.js";
import {vaults} from "./vaults.js";
export function record(g){
 const s=g.save,w=s.workshop,log=w.seen||={};
 log["place:"+g.zoneIndex]=1;
 for(const n of g.interactables)if(n.kind==="vault"&&g.canUseNode(n)&&g.near(n,g.player,10))log["vault:"+n.index]=1;
 for(const a of [...g.enemies,...g.npcs])if(!a.dummy&&g.near(a,g.player,15))log[a.id]=1;
 for(const it of w.items){
   log["gear:"+it.kind]=1;
   for(const src of it.sources)if(src.rune)log["rune:"+src.rune]=1;
 }
 for(const key of Object.keys(s.inventory))if(s.inventory[key]>0&&/^(metal|ingredient|potion):/.test(key))log[key]=1;
 for(const id of s.learnedSkills)log["skill:"+id]=1;
}
export function archiveView(c){
 const {g,s,w,l,t,d,select,esc,btn}=c,L=g.lang(),entries=[];
 record(g);
 const group=(name,arr,fn)=>arr.forEach((obj,i)=>{
   const [key,title,ok,desc]=fn(obj,i);
   entries.push({name,title,desc,ok:ok||w.seen[key]});
 });
 group(t("מקומות","Places"),zones,(x,i)=>["place:"+i,x.name[L],s.questCompleted.some(id=>g.campaign.quests.find(q=>q.id===id)?.zone===i),t("אזור","Region")+" "+(i+1)]);
 group(t("אויבים","Enemies"),enemies,x=>[x.id,x.name[L],s.dead.some(k=>k.includes(":"+x.id+":")),"♥ "+x.hp+" · ⚔ "+x.damage]);
 group(t("תושבים","People"),npcs,x=>[x.id,x.name[L],s.reputation[x.id],zones[x.zone].name[L]]);
 group(t("מרכיבים","Ingredients"),ingredients,x=>["ingredient:"+x.id,x.name[L],w.journal.some(b=>b.ids.includes(x.id)),zones[x.zone].name[L]+" · ★ "+x.rarity+" · "+x.value+" ◈"]);
 group(t("חומרים","Materials"),metals,x=>[x.key,x.name[l],w.plans.some(b=>b.parts.includes(x.id)),zones[x.zone].name[L]+" · "+x.price+" ◈"]);
 group(t("ציוד","Gear"),kinds,(x,i)=>["gear:"+i,x[l],w.plans.some(b=>b.kind===i),w.plans.filter(b=>b.kind===i).map(b=>b.name).join(" · ")]);
 group(t("שיקויים","Potions"),potions,x=>["potion:"+x.id,x.name[L],s.alchemy.recipes.includes(x.id),names[x.effect][l]]);
 group(t("לחשים","Spells"),Object.entries(skills).filter(([,x])=>!x.job||x.job===s.job),([id,x])=>["skill:"+id,x.name[L],skillsByJob[s.job].includes(id),g.manaCost(x)+" MP"]);
 group(t("רונות","Runes"),Object.keys(sigils),k=>["rune:"+k,names[k][l],false,"◆ 4 / 8 / 12"]);
 group(t("גילדות","Guilds"),guilds,x=>[x.id,x.name[l],w.guilds?.[x.index]!=null,x.leader[l]+" · "+x.story[l]]);
 group(t("מלווים","Party"),friends,x=>[x.id,x.name[l],w.party?.[x.id],w.party?.[x.id]?.name||zones[x.zone].name[L]]);
 group(t("סיפורים","Lore"),vaults,x=>[x.id,x.name[l],w.vaults?.[x.index]?.clears,[
   t("פחם הקבר היה פעם עין שמש. השומרת עדיין מחכה לזריחה.","The coal was once an eye of the sun. Its guardian still waits for sunrise."),
   t("המלך כלא את קול עמו בבאר והד השתיקה בלע אותו.","The king sealed his people's voices in the well and silence swallowed him."),
   t("אוכלת השמש מחזירה את זיכרונות הנופלים בצורת מתכת.","The sun eater returns memories of the fallen as metal.")
 ][x.index]]);
 const tabs=[...new Set(entries.map(e=>e.name))],seen=entries.filter(e=>e.ok),filter=d.catalog||0;
 return `<article><h3>${seen.length}/${entries.length} · ${Math.floor(seen.length*100/entries.length)}%</h3>
 ${select("catalog",t("קטגוריה","Category"),[[0,"✦"],...tabs.map((x,i)=>[i+1,x])],filter)}
 <input type="search" data-search placeholder="${t("חיפוש בתגליות","Search discoveries")}">
 ${btn("sort",d.sorted?"A → Z":"↕")}
 ${s.campaignSwitchUnlocked?`<p>${t("חפשו את חדר הליקוי במערב הכפר. הביסו את אוכלת השמש פעמיים והגיעו לדרגה 5 בגילדה כדי לקבל חומרי יצירה מיתיים.","Seek the eclipse west of Haven. Defeat the Sun Eater twice and reach rank 5 in any guild for mythic materials.")}</p>${w.legacy?"✓":btn("legacy","+4 ◆ · +3 ✦","",eligible(w))}`:""}</article>
 <div class="work-grid">${seen.filter(x=>!filter||x.name===tabs[filter-1]).sort((a,b)=>d.sorted?a.title.localeCompare(b.title,L):0).map(x=>`<details data-entry><summary>${esc(x.title)}</summary>${esc(x.desc)}</details>`).join("")}</div>`;
}
const eligible=w=>w.vaults?.[2]?.clears>=2&&Object.values(w.guilds||{}).includes(5);
export function legacy(g){
 const w=g.save.workshop;
 if(w.legacy||!g.save.campaignSwitchUnlocked||!eligible(w))return false;
 w.legacy=true;g.addItem("metal:31",4);g.save.skillPoints+=3;return true;
}
