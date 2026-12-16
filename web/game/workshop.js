import {isWeapon} from "./gear-types.js";
import {professionGuide} from "./navigation.js?v=20261216-professions";
import {nearService} from "./services.js";
import {archiveView,legacy} from "./archive.js";
import {vaultView,vaultAction} from "./vaults.js";
import {partyView,companionAction} from "./friends.js";
import {homeView,homeAction} from "./home.js?v=20261216-professions";
import {skyAction,skyView,nurseryView} from "./sky.js?v=20261216-professions";
import {guildAction,guildView} from "./guilds.js?v=20261216-professions";
import {pathAction,pathView} from "./paths.js?v=20261216-professions";
import {spellAction,spellView,spellDefaults} from "./spells.js";
import {gathering,upgradeTool} from "./resources.js";
import {runeView,inscribe} from "./runes.js";
import {sheet} from "./details.js";
import {labDefaults,labAction,labView} from "./lab.js?v=20261216-professions";
import {pay,names,fmt} from "./attributes.js";
import {metals,kinds,qualities,branches,smith,findItem,signature,totals,preview,train,forge,changeGear,refineCost,repairCost,score,forgeLevel} from "./forge.js";
const esc=v=>String(v??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
const tiers=["רגיל|Common","לא נפוץ|Uncommon","נדיר|Rare","אפי|Epic","אגדי|Legendary","מיתי|Mythic"].map(s=>s.split("|"));
export function context(g){
 const l=g.lang()==="he"?0:1,t=(he,en)=>l?en:he,s=g.save,w=s.workshop;
 const d=g.draft??={...labDefaults,...spellDefaults,kind:null,parts:[0,1,3,2],q:2,name:""};
 const btn=(a,label,v="",ok=true)=>`<button class="compact-button" data-action="work" data-op="${a}" data-value="${esc(v)}" ${ok?"":"disabled"}>${esc(label)}</button>`;
 const select=(key,title,rows,current)=>`<label>${esc(title)}<select data-field="${key}">${rows.map(([v,label])=>`<option value="${esc(v)}" ${String(current)===String(v)?"selected":""}>${esc(label)}</option>`).join("")}</select></label>`;
 const input=(key,title,value)=>`<label>${title}<input maxlength="30" data-text="${key}" value="${esc(value)}"></label>`;
 const stats=obj=>Object.entries(obj).map(([k,v])=>`${names[k]?.[l]||k} ${fmt(k,v)}`).join(" · ");
 const delta=(a,b)=>[...new Set([...Object.keys(a),...Object.keys(b)])].map(k=>{
   const n=(a[k]||0)-(b[k]||0);
   return Math.abs(n)<.00001?"":`<span class="${n>0?"gain":"loss"}">${names[k][l]} <bdi>${n>0?"▲ +":"▼ "}${fmt(k,n)}</bdi></span> `;
 }).join("");
 return {g,s,w,d,l,t,btn,select,input,stats,delta,esc};
}
export function startTrial(g,mode) {
 const design=mode==="forge"?signature(g.draft):null;
 g.trial={mode,design,start:performance.now(),energy:50,hits:[]};
}
export function trialView({g,t,btn,d,l}){
 const a=g.trial;
 return `<article><h3>${a.mode==="forge"?t("חישול","Forging")+" · "+kinds[d.kind][l]:t("איזון קסום","Arcane balance")} · ${a.hits.length}/3</h3>
 <p>${t("כוונו למרכז שלוש פעמים בקצב אחיד. כל פעימה מזיזה את האנרגיה. החזירו אותה ל־50 לפני הסיום.","Hit the center three times consistently. Each pulse shifts energy. Restore it to 50 before finishing.")}</p>
 <div class="beat"><i></i></div><p dir="ltr">${a.hits.map(n=>Math.round(n*100)+"%").join(" · ")}</p>
 ${btn("tap",t("פעימה","Pulse"),"",a.hits.length<3)}
 ${btn("energy","−10",-10)} <bdi>⚡ ${a.energy} / 50</bdi> ${btn("energy","+10",10)}
 ${btn("finish",t("הצגת התוצאה","See result"),"",a.hits.length===3)} ${btn("cancel",t("ביטול","Cancel"))}</article>`;
}
function comparisonBase(g,slot,current){
 if(current)return current.life?totals(current):{};
 if(isWeapon(slot)&&g.legacy("weapon"))return {damage:12};
 if(slot==="armor"&&g.legacy("armor"))return {hp:16};
 return {};
}
function forgeView(c){
 const {s,g,d,w,l,t,btn,select,input,stats,delta}=c;
 const old=findItem(w,d.edit);
 const chooser=old?"":`<fieldset class="forge-kinds"><legend>${t("מה לחשל?","What would you like to forge?")}</legend>
 ${kinds.map((kind,i)=>`<button class="compact-button" data-action="work" data-op="kind" data-value="${i}" aria-pressed="${d.kind===i}">${d.kind===i?"✓ ":""}${kind[l]}</button>`).join("")}</fieldset>`;
 if(!kinds[d.kind])return chooser+`<p>${t("בחרו סוג ציוד כדי לבחור חומרים ולראות את המחיר.","Select a type to choose materials and see the price.")}</p>`;
 const p=preview(g,d,old?.quality??d.q,old),type=kinds[d.kind][l];
 const equipped=findItem(w,w.equipped[p.slot]);
 const base=comparisonBase(g,p.slot,equipped);
 const plan=w.plans.find(v=>signature(v)===signature(d));
 const bill=d.parts.filter((v,i)=>v!==old?.parts[i]);
 const needs=[...new Set(bill)].map(v=>[metals[v],bill.filter(k=>k===v).length]);
 const ready=smith(g)&&bill.length&&s.gold>=p.cost&&needs.every(([m,n])=>s.inventory[m.key]>=n);
 const parts=[isWeapon(p.slot)?t("גוף הנשק","Body"):t("ליבה","Core"),t("מסגרת או ידית","Frame or grip"),t("גביש","Crystal"),t("רונה","Rune")];
 const plans=w.plans.map((x,i)=>x.kind===d.kind?btn("plan",type+" · "+x.name,i):"").join("");
 return `${chooser}<p>${t("בחרו ארבעה חומרים. לחצו על ＋ לקניית חומר חסר.","Choose four materials. Press ＋ to buy missing supplies.")}</p>
 <div class="work-grid"><article>
 ${old?`<h3>${esc(old.name)}</h3>${btn("new",t("חזרה ליצירה","New design"))}`:input("name",t("שם אישי","Custom name"),d.name)}
 ${d.parts.map((id,i)=>{
   const m=metals[id];
   return select("part"+i,parts[i],metals.map(x=>[x.id,`${x.name[l]} ×${s.inventory[x.key]||0} · ${x.price}◈`]),id)+
   `<small>${stats(p.sources[i].stats)} · ◆ ${m.capacity*(i===2?2:1)}</small>
   <details><summary>${tiers[m.rarity][l]} · ${t("תכונות חומר","Material stats")}</summary>${t("קשיחות","Hardness")} ${m.hard} · ${t("משקל","Weight")} ${m.weight} · ${t("גמישות","Flexibility")} ${m.flex} · ${t("מוליכות","Conductivity")} ${m.magic} · ${t("עמידות","Durability")} ${m.life} · ${stats({damage:m.damage,defense:m.defense,rate:m.rate})} · ◆ ${m.capacity}</details>`;
 }).join("")}</article><article>
 <h3>${type}${p.name===type?"":" · "+esc(p.name)} · ${tiers[p.rarity][l]}</h3>
 ${old?qualities[p.quality][l]:select("q",t("הדמיית איכות","Preview quality"),qualities.map((a,i)=>[i,a[l]]),d.q)}
 <p>${stats(totals(p))}</p>
 <p>${t("עמידות","Durability")} ${p.max} · ${t("קיבולת","Capacity")} ◆ ${p.capacity}</p>
 <div>${t("מול הציוד הנוכחי","Compared with worn gear")}<br>${delta(totals(p),base)||"="}</div>
 <p>${t("עבודה","Fee")} ${p.cost} ◈ · ${t("שווי","Value")} ${p.value} ◈ · ${t("מכירה","Sale")} ${p.sale} ◈</p>
 ${needs.map(([m,n])=>`<div>${m.name[l]} ${s.inventory[m.key]||0}/${n} ${m.zone<=g.maxZone?btn("stock","＋ "+m.price+" ◈",m.id,smith(g)&&s.gold>=m.price):t("אזור","Region")+" "+(m.zone+1)}</div>`).join("")}
 ${old?btn("replace",t("החלפה ללא החזר","Replace without salvage"),old.id,ready):btn("trial",t("נפחות בתזמון","Timed forge")+" · "+type,"forge",ready)+
 (d.earned!=null?btn("make",t("יצירה","Craft")+" · "+type+" · "+qualities[d.earned][l],signature(d),ready):"")+
 (plan?btn("quick",t("יצירה מהירה","Quick craft")+" · "+type+" · "+qualities[Math.min(plan.quality,2)][l],signature(d),ready):"")}
 ${!old&&plans?`<details><summary>${t("תבניות שמורות","Saved plans")} · ${type}</summary>${plans}</details>`:""}</article></div>
 <article><h3>${t("נפחות","Smithing")} · ${forgeLevel(w)} · ${w.xp} XP</h3>
 ${branches.map((b,i)=>btn("train",b[l]+" "+(w.training[i]||0)+"/3 · "+(i===4?"−10%":"+5%"),i,(w.training[i]||0)<3&&forgeLevel(w)>branches.reduce((n,_,j)=>n+(w.training[j]||0),0))).join("")}
 <p>${t("נקודה בכל רמה. שלושת הענפים הראשונים מחזקים את הסוג המתאים, חומרים נדירים מוסיפים בונוס מדרגת נדיר ושדרוגים מוזילים חיזוק.","One point per level. First three improve matching gear, rare training adds power from Rare onward and refining cuts upgrade cost.")}</p></article>`;
}
function gearView(c){
 const {g,w,t,l,btn,stats,delta}=c;
 const wornItems=w.items.filter(i=>!i.stored&&w.equipped[i.slot]===i.id);
 return `<aside><strong>${t("ציוד שלבשתם","Equipped gear")} · <bdi>${wornItems.length}/${kinds.length}</bdi></strong>
 <div class="worn-list">${wornItems.map(i=>`<span>${kinds[i.kind][l]} · ${esc(i.name)} ${i.life?"✓":t("דרוש תיקון","Broken")}</span>`).join("")}</div>
 ${t("אפשר ללבוש פריט אחד מכל סוג, כולל חרב, קשת ומטה יחד. רק פריט מאותו סוג יוחלף.","Equip one of each type, including a sword, bow and staff together. Only a matching type is replaced.")}</aside>
 <div class="work-grid">`+
 w.items.filter(i=>!i.stored).reverse().map(i=>{
  const worn=w.equipped[i.slot]===i.id,up=preview(g,i,i.quality,{...i,rank:i.rank+1}),at=smith(g);
  const current=findItem(w,w.equipped[i.slot]);
  return `<article><h3>${worn?"✓ ":""}${esc(i.name)} +${i.rank}</h3>${kinds[i.kind][l]} · ${tiers[i.rarity][l]} · ${qualities[i.quality][l]} · ${i.life}/${i.max} · ◆ ${i.sources.reduce((n,x)=>n+(x.load||0),0)}/${i.capacity}
  <p>${stats(totals(i))}</p>${worn?"":delta(totals(i),comparisonBase(g,i.slot,current))}
  <details><summary>${t("מקורות","Sources")}</summary>${i.sources.map(x=>`<p>${metals[x.metal]?.name[l]||x.rune} · ${stats(x.stats)}</p>`).join("")}</details>
  ${btn("wear",worn?t("הסרה","Unequip"):current?t("החלפת ","Replace ")+current.name:t("לבישה","Equip"),i.id,worn||i.life>0)}
  ${at?`${btn("edit",t("רכיבים","Parts"),i.id)}
  ${i.life<i.max?btn("repair",t("תיקון","Repair")+" "+repairCost(i)+" ◈",i.id,at):""}
  ${i.rank<5?`<details><summary>${t("שיפור","Upgrade")} +${i.rank+1}</summary>${delta(totals(up),totals(i))} · ◆ +1 · ♥ ${up.max} ${btn("refine",refineCost(w,i)+" ◈",i.id,at)}</details>`:""}
  ${worn?"":`<details><summary>${t("מכירה ופירוק","Sale & salvage")}</summary>${btn("sell",i.sale+" ◈",i.id,at)}${btn("salvage",i.parts.slice(0,2).map(v=>metals[v].name[l]).join(" + "),i.id,at)}</details>`}`:""}</article>`;
 }).join("")+"</div>";
}
export function workshop(ui,g,tab="forge"){
 const c=context(g),{t,btn,s}=c;
 const tabs={nursery:t("המשתלה","Nursery"),sets:t("שילובי ציוד וכוחות","Loadouts"),archive:t("אנציקלופדיה","Codex"),party:t("מלווים","Party"),home:t("בית","Home"),sky:t("עולם","World"),guilds:t("גילדות","Guilds"),paths:t("התמחות","Paths"),spells:t("לחשים","Spells"),gather:t("איסוף","Gather"),runes:t("כישוף","Enchant"),sheet:t("תכונות","Stats"),lab:t("מחקר","Research"),forge:t("נפחות","Forge"),gear:t("ציוד","Gear")};
 const screens={nursery:nurseryView,sets:ctx=>pathView(ctx,true),archive:archiveView,vault:vaultView,party:partyView,home:homeView,sky:skyView,guilds:guildView,paths:ctx=>pathView(ctx),spells:spellView,gather:gathering,runes:runeView,sheet,lab:labView,gear:gearView,forge:forgeView};
 if((["spells","paths","gather","nursery"].includes(tab)&&!nearService(g,tab))||(tab==="forge"&&!smith(g)))return professionGuide(ui,g);
 if(tab==="lab"&&!g.nearAlchemyStation())tabs.lab=t("תוצרים ויומן","Batches & log");
 const body=g.trial?trialView(c):screens[tab](c,ui);
 const help={
  forge:t("בחרו סוג ציוד ואז ארבעה חומרים. בסיום החישול אשרו את סוג הפריט והאיכות.","Pick a gear type and four materials. Confirm the type and quality after forging."),
  spells:t("בחרו יסוד, צורה והתנהגות. אחרי השמירה בחרו מקש ולחצו על ציוד.","Choose an element, shape and behavior. Save, select a slot and equip."),
  paths:t("ההתמחות הראשונה בחינם מרמה 2. אפשר לשמור שילובי ציוד וכוחות גם במסך הכוחות.","Your first path is free at level 2. Save loadouts from Skills at any time outside combat."),
  runes:t("הכינו תמצית במעבדה ובחרו פריט שחישלתם. לכל רונה דרושה קיבולת פנויה.","Make an essence at a lab and choose forged gear. Each rune needs free capacity."),
  party:t("התקרבו למלווה ליד הכפר ולחצו על פעולה כדי לצרף אותו.","Approach a companion in Haven and interact to recruit."),
  guilds:t("גשו לדגל והצטרפו. אפשר להיות חברים בכמה גילדות.","Approach a banner and join. Multiple memberships are allowed."),
  gear:t("לחצו על לבישה כדי להפעיל את הבונוסים של ציוד שיצרתם.","Equip crafted items to activate their bonuses.")
 };
 const seen=c.w.guides||={};
 const related=tab==="forge"?btn("go",t("תיקון ושיפור ציוד","Repair & upgrade gear"),"gear"):
   tab==="gear"&&smith(g)?btn("go",t("חישול ציוד חדש","Forge new gear"),"forge"):"";
 const links=g.trial?"":related+`<button class="compact-button" data-action="guide">? ${t("מדריך בעלי המקצוע","Profession guide")}</button>`;
 return ui.panelHeader(tabs[tab]||t("כספת","Vault"),s.gold+" ◈")+`<section class="work">${links}${!g.trial&&help[tab]&&!seen[tab]?`<aside>${help[tab]} ${btn("guide",t("הבנתי","Got it"))}</aside>`:""}${body}</section>`;
}
export function workAction(ui,op,v){
 const g=ui.cb.game,c=context(g),{d,s,w,t}=c;
 let tab=ui.currentPanel?.tab||"forge",ok=true;
 if((tab==="spells"&&!nearService(g,"spells"))||(tab==="paths"&&!nearService(g,"paths"))||
    (op==="tool"&&!nearService(g,"gather"))||(["edit","train","plan","new"].includes(op)&&!smith(g)))return;
 if(op==="go"){g.trial=null;tab=v;if(v==="lab"){d.ids=[...ui.alchemySelection];d.control=.5;}}
 else if(op==="guide")w.guides[tab]=true;
 else if(op==="kind"&&tab==="forge"){
   if(!kinds[v]||findItem(w,d.edit))return;
   if(d.kind===+v)return;
   Object.assign(d,{kind:+v,name:"",edit:null,earned:null,earnedDesign:null});
 }
 else if(op==="trial")startTrial(g,v);
 else if(op==="cancel")g.trial=null;
 else if(op==="energy"&&g.trial)g.trial.energy=Math.min(100,Math.max(0,g.trial.energy+Number(v)));
 else if(op==="tap"&&g.trial&&g.trial.hits.length<3){
   const pos=1-Math.abs(((performance.now()-g.trial.start)%2200)/1100-1);
   g.trial.hits.push(pos);g.trial.energy+=pos<.5?-10:10;g.sound(250+pos*380);
 }else if(op==="finish"&&g.trial?.hits.length===3){
   const a=g.trial;
   if(a.mode==="lab")d.control=score(a.hits,a.energy,s.alchemy.stationTier*.035);
   else if(a.design===signature(d)){
     d.earnedDesign=a.design;
     d.q=d.earned=Math.min(4,Math.floor(score(a.hits,a.energy)*5));
   }else ok=false;
   g.trial=null;
 }else if(op==="sort")d.sorted=!d.sorted;
 else if(op==="legacy")ok=legacy(g);
 else if(tab==="vault"){ok=vaultAction(g,op,v);if(ok==="fight"){ui.closePanel();return;}}
 else if(tab==="party")ok=companionAction(g,d,op,v);
 else if(tab==="home")ok=homeAction(g,d,op,v);
 else if(tab==="sky")ok=op==="wait"&&skyAction(g,op);
 else if(tab==="nursery")ok=op==="restore"&&nearService(g,"nursery")&&skyAction(g,op);
 else if(tab==="guilds")ok=guildAction(g,v);
 else if(tab==="paths"||tab==="sets")ok=(tab==="paths"||["storeSet","loadSet"].includes(op))&&pathAction(g,op,v);
 else if(tab==="spells")ok=spellAction(g,d,op,v);
 else if(op==="tool")ok=upgradeTool(g);
 else if(tab==="runes"){
   const [id,key,remove]=v.split("|");ok=inscribe(g,id,key,remove,op==="erase");
 }else if(tab==="lab"){
   ok=labAction(c,op,v);
   if(op==="repeat")ui.alchemySelection=[...d.ids];
   if(ok&&op==="batch")d.control=.5;
 }else if(op==="train")ok=train(w,+v);
 else if(op==="stock"){
   const m=metals[v];ok=smith(g)&&m?.zone<=g.maxZone&&pay(s,m.price);
   if(ok)g.addItem(m.key);
 }else if(op==="plan"||op==="edit"||op==="new"){
   const p=op==="plan"?w.plans[v]:op==="edit"?findItem(w,v):null;
   if(op==="plan"&&p?.kind!==d.kind)return;
   g.draft=p?{...labDefaults,...spellDefaults,kind:p.kind,name:p.name,parts:[...p.parts],q:p.quality,edit:p.id}:null;tab="forge";
 }else if(op==="quick"||op==="make"){
   const quick=op==="quick";
   const matches=tab==="forge"&&v===signature(d)&&(quick||d.earnedDesign===v&&d.earned!=null);
   const item=matches&&forge(g,d,d.earned,quick);
   ok=!!item;
   if(item){
     tab="gear";
     ui.toast(t("החישול הושלם","Crafted")+" · "+kinds[item.kind][c.l],"reward");
     Object.assign(d,{kind:null,name:"",earned:null,earnedDesign:null});
   }
 }else {ok=changeGear(g,op,v,d);if(ok&&op==="replace"){tab="gear";g.draft=null;}}
 if(!ok)ui.toast(t("אין מספיק משאבים או שהפעולה אינה זמינה","Missing resources or action unavailable"),"warning");
 else if(!["go","kind","tap","energy","cancel","trial"].includes(op)){g.autosave();g.emitHud();g.audioCue(({quick:"forge",make:"forge",refine:"forge",batch:"distill",inscribe:"inscribe",saveSpell:"compose"})[op]||"reward");}
 const panel=document.querySelector("#overlay-content"),top=panel.scrollTop;
 const preserve=ui.currentPanel?.tab===tab&&!["trial","finish","cancel","edit","plan"].includes(op);
 ui.openPanel("work",{tab});panel.scrollTop=preserve?top:0;
 const cursor=panel.querySelector(".beat i");
 if(cursor&&g.trial)cursor.style.animationDelay=-(performance.now()-g.trial.start)+"ms";
}
export function bindWork(ui){
 ui.root.addEventListener("input",e=>{
  if(e.target.hasAttribute("data-search"))for(const row of ui.root.querySelectorAll("[data-entry]"))row.hidden=!row.textContent.toLowerCase().includes(e.target.value.toLowerCase());
  const key=e.target.dataset.text;
  if(key)context(ui.cb.game).d[key]=e.target.value.slice(0,30);
 });
 ui.root.addEventListener("change",e=>{
  const key=e.target.dataset.field;if(!key)return;
  const d=context(ui.cb.game).d;
  if(key.startsWith("part"))d.parts[+key.at(-1)]=+e.target.value;else d[key]=["ingredient","effect"].includes(key)?e.target.value:+e.target.value;
  if(key!=="q")d.earned=null;
  const panel=document.querySelector("#overlay-content"),top=panel.scrollTop;
  ui.openPanel("work",{tab:ui.currentPanel.tab});panel.scrollTop=top;
 });
}
