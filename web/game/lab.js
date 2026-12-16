import {material,products,schools,blend,knownTraits,potions,research,useBatch,ingredients} from "./alchemy.js?v=20261216-professions";
import {metals,score} from "./forge.js";
import {names,fmt,pay} from "./attributes.js";
export const labDefaults={ids:[],mode:0,product:0,control:.5,label:"",ingredient:"",effect:"",minimum:0,price:0};
export const effectLine=(e,l)=>names[e.effect][l]+" "+fmt(e.effect,e.power)+(e.duration?" · "+e.duration+"s":"");
const title=(b,l)=>b.name||products[b.product][l]+" · "+(potions.find(x=>x.id===b.effects[0]?.id)?.name[l]||"✧");
export function labAction(c,op,v){
 const {g,s,w,d}=c,a=s.alchemy;
 if(op==="batch")return research(g,d);
 if(op==="drink"||op==="trade")return useBatch(g,v,op==="trade");
 if(op==="school"&&g.nearAlchemyStation()&&schools[v]&&pay(s,a.school==null?0:45)){a.school=+v;return true;}
 if(op==="upgrade"&&g.nearAlchemyStation()&&a.stationTier<3&&pay(s,210+a.stationTier*120)){a.stationTier++;return true;}
 const b=w.journal.find(b=>b.id===+v);
 if(b&&op==="repeat"){Object.assign(d,{ids:[...b.ids],label:b.name,mode:b.mode,product:b.product,control:.5});return true;}
 return false;
}
export function labView(c){
 const {s,w,g,t,l,d,btn,select,input,esc}=c,a=s.alchemy;
 const b=blend(a,d.ids,d.mode,d.product,d.control);
 const station=g.nearAlchemyStation(),known=b&&b.ids.every(id=>knownTraits(a,material(id)).length===material(id).traits.length);
 const detail=x=>`<p>${x.ids.map(id=>material(id).name[g.lang()]).join(" + ")}</p>
 <small>${t("יציבות","Stability")} ${Math.round(x.stability*100)}% · ${t("איכות","Quality")} ${Math.round(x.quality*100)}% · ${t("שווי חומרים","Inputs")} ${x.value} ◈ · ${t("מכירה ליחידה","Sale each")} ${x.sale} ◈</small>
 ${[0,9].includes(x.product)?x.effects.map(e=>`<p>✧ ${effectLine(e,l)}</p>`).join("")||t("תערובת לא יציבה","Unstable mixture"):
 [null,t("בסיס לכישוף","Enchanting base"),t("תיקון הנשק השחוק ביותר","Repair most worn weapon")+" +"+Math.round(x.quality*55),t("זרז לכישוף","Enchanting catalyst"),t("לכישוף ציוד","For enchanting"),t("רסיס גביש +1","Crystal shard +1"),t("לחריטת רונה","For inscriptions"),t("פתיחת תיבה בטווח 14","Open chest within 14"),metals[Math.floor(x.quality*6)].name[l]+" +1"][x.product]}`;
 const rows=arr=>arr.map((v,i)=>[i,v[l]]);
 const filtered=w.journal.filter(x=>(!d.effect||x.effects.some(e=>e.effect===d.effect))&&(!d.ingredient||x.ids.includes(d.ingredient))&&x.quality>=d.minimum&&x.sale>=d.price);
 const researchPanel=station?`<p>${t("בחרו 2–5 מרכיבים בספר האלכימיה. תכונה כפולה מחזקת ב־8%. אש וקרח מבטלים זה את זה. שילוב נוסף דורש 55% יציבות.","Pick 2–5 ingredients in the codex. Repeated traits add 8%. Fire and ice cancel each other. Extra effects require 55% stability.")}</p>
 <button class="compact-button" data-action="open-alchemy">${t("בחירת מרכיבים","Choose ingredients")}</button>
 <div class="work-grid"><article>
 ${input("label",t("שם מתכון","Recipe name"),d.label)}
 ${select("product",t("תוצר","Product"),rows(products),d.product)}
 ${select("mode",t("דגש","Focus"),[[0,t("כוח","Power")+" +18%"],[1,t("משך","Duration")+" +45%"],[2,t("שילוב","Blend")+" ×"+(2+Number(a.stationTier>=2))],[3,t("כמות","Yield")+" ×"+(a.stationTier?2:1)]],d.mode)}
 <p>${d.ids.map(id=>material(id).name[g.lang()]).join(" + ")}</p>
 ${known?detail(b):t("תוצאה לא ידועה · ?","Unknown reaction · ?")}
 <p>${t("שליטה","Control")} ${Math.round(d.control*100)}% · ×${b?.count||0}</p>
 ${btn("trial",t("איזון אנרגיה","Balance energy"),"lab",station&&!!b)}
 ${btn("batch",t("הכנה","Brew"),"",station&&!!b&&b.ids.every(id=>s.inventory["ingredient:"+id]>0)&&(!(d.product>=4&&d.product<=8)||a.stationTier))}
 </article><article>
 <h3>${t("תחנה","Station")} ${a.stationTier}/3</h3>
 ${t("כל דרגה מוסיפה 6% יציבות. דרגה 1 פותחת חומרים והכנה כפולה בעוצמה חלקית, 2 השפעה שלישית ו־3 את כל התכונות.","Each tier adds 6% stability. Tier 1 unlocks materials and double yield at reduced strength, 2 a third effect, 3 all traits.")}
 ${a.stationTier<3?btn("upgrade",station?(210+a.stationTier*120)+" ◈":t("נדרשת תחנה","Station required"),"",station):""}
 <h3>${t("התמחות","Specialty")}</h3>
 ${schools.map((v,i)=>btn("school",(i===a.school?"✓ ":"")+v[l]+[" +12%"," +12%"," +12%"," +12 XP"," +12%"," −1 ◆"][i],i,i!==a.school)).join("")}
 <small>${t("בחירה ראשונה חינם, החלפה ב־45 זהב","First free, switching costs 45 gold")}</small></article></div>`:`<p>${t("לרקיחה ולמחקר גשו לנימה, לסרן או לתחנת אלכימיה.","Visit Nima, Seren or a still to brew and research.")}</p>`;
 return researchPanel+`<h3>${t("תוצרים","Batches")} · ${w.batches.length}/100</h3><div class="work-grid">
 ${w.batches.map(x=>`<article><h3>${esc(title(x,l))} ×${x.count}</h3>${products[x.product][l]} ${detail(x)}
 ${[0,2,5,7,8,9].includes(x.product)?btn("drink",t("שימוש","Use"),x.id,x.product!==0||!!x.effects.length):""}
 ${g.npcs.some(n=>n.kind==="shop"&&g.near(g.player,n,4.5))?btn("trade",t("מכירה אצל סוחר","Sell at shop"),x.id):""}</article>`).join("")}</div>
 <details open><summary>${t("יומן ניסויים","Research log")} · ${filtered.length}</summary>
 <div class="work-grid">${select("effect",t("השפעה","Effect"),[["","—"],...potions.map(p=>[p.effect,names[p.effect][l]])],d.effect)}
 ${select("ingredient",t("מרכיב","Ingredient"),[["","—"],...ingredients.map(i=>[i.id,i.name[g.lang()]])],d.ingredient)}
 ${select("minimum",t("איכות מזערית","Min quality"),[0,1,1.2,1.4].map(x=>[x,x*100+"%"]),d.minimum)}
 ${select("price",t("מחיר מזערי","Min price"),[0,10,25,50,75].map(x=>[x,x+" ◈"]),d.price)}</div>
 ${filtered.map(x=>`<details><summary>${esc(title(x,l))} · ${x.sale} ◈</summary>${detail(x)}${x.classic?t("ערבוב בסיסי","Classic mix"):""} ${station?btn("repeat",t("שחזור רכיבים","Recall ingredients"),x.id):""}</details>`).join("")}</details>`;
}
