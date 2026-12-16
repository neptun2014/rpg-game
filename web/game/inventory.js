import {itemNames,rarity,zones} from "./content.js?v=20261216-professions";
import {ingredients,potions,knownTraits,products,blend} from "./alchemy.js?v=20261216-professions";
import {kinds,metals,totals,qualities} from "./forge.js";
import {fmt,names} from "./attributes.js";
import {potionStats,describe} from "./details.js";
import {paintPortrait} from "./actors.js";
import {icon,ingredientArt} from "./item-art.js";

const esc=v=>String(v??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
const amount=n=>`<bdi>${+n.toFixed(2)}</bdi>`;
const text=(he,en)=>[he,en];
const potionColors=[0,1,2,0,5,4,0,1,6,3,5,1,6,2,7,3,0,5,1,4];
const standard={herb:["leaf",2],mote:["pearl",4],shard:["shard",5],potion:["tonic",0],sword:["sword"],cloak:["cloak"],relic:["relic",4],ore:["ore",3]};
const value={potion:8,sword:56,cloak:42,shard:9,ore:6,mote:4,relic:15,herb:3};
const productKeys=["potion","potion","potion","shard","shard","pearl","potion","relic","metal","potion"];

export function itemIcon(id){
 const key=id.replace(/^(ingredient|potion):/,""),index=ingredients.findIndex(x=>x.id===key),p=potions.findIndex(x=>x.id===key);
 if(index!==-1)return icon(ingredientArt(key),(index+2)%8);
 if(p!==-1)return icon("potion",potionColors[p]);
 if(key.startsWith("metal:"))return icon("metal",+key.slice(6));
 if(key==="alembic-upgrade")return icon("potion",5);
 return standard[key]?icon(...standard[key]):icon(key);
}
const traits=(s,m,l)=>{
 const known=knownTraits(s.alchemy,m);
 return m.traits.map(k=>known.includes(k)?names[k]?.[l]||k:"?").join(" · ");
};
function statList(stats,l,other){
 const keys=new Set([...Object.keys(stats),...Object.keys(other||{})]);
 return [...keys].map(key=>{
   const val=stats[key]||0,diff=val-(other?.[key]||0);
   return `<span class="pack-stat">${names[key]?.[l]||key}
     <bdi>${fmt(key,val)}${other&&diff?` <em class="${diff>0?"gain":"loss"}">${diff>0?"▲":"▼"} ${fmt(key,Math.abs(diff))}</em>`:""}</bdi></span>`;
 }).join("");
}
export function effectDetails(g,e,l){
 const d=e.duration||0,n=e.power;
 const t=(he,en)=>l?en:he;
 const head=esc(describe(g,e));
 const notes=[];
 if(e.effect==="regen")notes.push(t("בכל שנייה, עד","Per second, up to")+" "+amount(n*d)+" ♥");
 if(e.effect==="heal")notes.push(t("אחרי בונוס הריפוי, עד","With healing bonus, up to")+" "+amount(Math.round(n*(1+g.bonus("recovery"))))+" ♥");
 if(e.effect==="mana"||e.effect==="stamina")notes.push(t("תקרת המד","Gauge limit")+" "+amount(e.effect==="mana"?g.maxMp():100));
 if(e.effect==="lifesteal")notes.push(t("מתוך הנזק שנגרם בפגיעה","Of damage dealt on hit"));
 if(e.effect==="cooldown")notes.push(t("מקיצור זמן הטעינה הבסיסי של כל כוח בהמתנה","Of each recharging ability’s base cooldown"));
 if(e.effect==="slow")notes.push(t("האטת תנועת אויבים עד 75% במצטבר","Enemy movement slow caps at 75%"));
 if(e.effect==="defense"||/Resist$/.test(e.effect))notes.push(t("עד 80% הפחתה משיקויי הגנה ועמידות","Potion damage reduction caps at 80%"));
 if(d)notes.push(t("מכל השפעה חל הערך הגבוה בלבד","Only the strongest effect of each kind applies"));
 return `<bdi>${head}</bdi>${notes.map(v=>`<small>${v}</small>`).join("")}`;
}
function entries(g,l){
 const s=g.save,w=s.workshop,lang=g.lang(),inv=s.inventory,t=(he,en)=>l?en:he;
 const a=[];
 for(const [key,name] of Object.entries(itemNames)){
   const slot=key==="sword"?"weapon":key==="cloak"?"armor":null,legacy=slot&&g.legacy(slot);
   if(!inv[key]&&!legacy)continue;
   const stats=key==="sword"?{damage:12}:key==="cloak"?{hp:16}:null;
   const note={potion:t("מרפא עד 55 חיים","Restores up to 55 health"),herb:t("לשיקום המשתלה של אורה","Restore Ora’s nursery"),mote:t("למשימות ומסחר","Quests and trade"),shard:t("לחישול, גינון ושיפור מלווים","Crafting, gardening and companion gear"),ore:t("לחישול חרב גביש","For a crystal sword"),relic:t("למשימות ומסחר","Quests and trade")}[key];
   a.push({id:key,name:legacy?s.equipment[slot]:name[lang],slot,stats,note,art:itemIcon(key),count:inv[key]||1,price:value[key],
     worn:!!legacy,lock:!!slot&&!!s.equipment[slot]&&inv[key]<=1,rank:Math.max(0,rarity.findIndex(x=>x.id===inv["rarity:"+key]))});
 }
 for(const i of w.items.filter(i=>!i.stored)){
   a.push({id:"gear-"+i.id,gear:i,name:i.name+(i.rank?" \u2066+"+i.rank+"\u2069":""),slot:i.slot,worn:w.equipped[i.slot]===i.id,
     stats:totals(i),rank:i.rarity,lock:!i.life,art:icon(i.slot,i.rarity+1),price:i.sale,count:1,
     note:kinds[i.kind][l]+" · "+qualities[i.quality][l]+" · "+t("עמידות","Durability")+" "+i.life+"/"+i.max,
     sources:i.sources.map(x=>`<small>${metals[x.metal]?.name[l]||names[x.rune]?.[l]||esc(x.rune)}</small>${statList(x.stats,l)}`).join("")});
 }
 for(const p of potions){
   const id="potion:"+p.id;
   if(inv[id])a.push({id,art:itemIcon(id),name:p.name[lang],price:Math.floor(p.value*.4),count:inv[id],rank:1,
    effects:[{...p,...potionStats(g,p)}],note:t("איכות","Quality")+" "+Math.round(100*(inv["quality:"+id]||1))+"%"});
 }
 if(inv["potion:unstable-mixture"])a.push({id:"unstable",name:t("תערובת לא יציבה","Unstable mixture"),art:icon("potion",3),count:inv["potion:unstable-mixture"],price:2,rank:0,note:t("למכירה","Trade only")});
 for(const m of ingredients){
   const id="ingredient:"+m.id;
   if(inv[id])a.push({id,art:itemIcon(id),name:m.name[lang],note:traits(s,m,l),source:zones[m.zone].name[lang],price:Math.floor(m.value*.55),count:inv[id],rank:m.rarity-1});
 }
 for(const m of metals)if(inv[m.key])a.push({id:m.key,art:itemIcon(m.key),name:m.name[l],count:inv[m.key],rank:m.rarity,
   source:t("חומר נפחות","Forge material"),note:t("קשיחות","Hardness")+" "+m.hard+" · "+t("קיבולת","Capacity")+" "+m.capacity,buy:m.price});
 for(const b of w.batches)a.push({id:"batch-"+b.id,art:icon(productKeys[b.product],b.product+1),name:b.name||products[b.product][l],count:b.count,price:b.sale,
   effects:[0,9].includes(b.product)?b.effects:[],rank:1,source:t("מחקר אלכימי","Alchemy research"),note:products[b.product][l]+" · "+t("איכות","Quality")+" "+Math.round(b.quality*100)+"%"});
 return a;
}
function slot(x,i,l,compact=false){
 return `<button type="button" class="pack-cell tier-${x.rank}${x.worn?" is-worn":""}" data-pack="${i}" aria-label="${esc(x.name)}" aria-pressed="false">
 ${x.art}<span class="pack-name">${esc(x.name)}</span>
 ${x.rank>=2?'<span class="pack-star">✦</span>':""}
 ${x.lock?`<span class="pack-lock" aria-label="${l?"Locked":"נעול"}"></span>`:""}
 ${x.worn?'<span class="pack-tick">✓</span>':""}
 ${x.count>1&&!compact?`<bdi class="pack-qty">×${x.count}</bdi>`:""}</button>`;
}
function card(g,x,l,pinned,comparison){
 const t=(he,en)=>l?en:he;
 const tier=rarity[x.rank]?.[g.lang()]||t("מיתי","Mythic");
 const energy=x.gear?x.gear.sources.reduce((a,b)=>a+(b.load||0),0):0;
 return `<article class="pack-card tier-${x.rank}">
 <header>${x.art}<div><h4>${esc(x.name)}</h4><small>${tier}${x.worn?" · "+t("מצויד","Equipped"):""}${x.lock?" · "+(x.gear?t("דרוש תיקון","Broken"):t("שמור לדמות","Reserved")):""}</small></div></header>
 ${x.stats?statList(x.stats,l,comparison?.stats):""}
 ${(x.effects||[]).map(e=>`<p>${effectDetails(g,e,l)}</p>`).join("")}
 ${x.note?`<p>${esc(x.note)}</p>`:""}
 <details><summary>${t("פירוט השפעות","Effect details")}</summary>
 ${x.source?`<small>${t("מקור","Source")} · ${esc(x.source)}</small>`:""}
 ${x.gear?`<small>${t("קיבולת רונות","Rune load")} · <bdi>${energy}/${x.gear.capacity}</bdi></small>${x.sources}`:""}
 ${x.stats?`<small>${t("הבונוסים פעילים בלבישה, כל עוד הציוד תקין. ציוד מאותו סוג מחליף את הקודם.","Bonuses apply while equipped and intact. Matching gear types replace one another.")}</small>`:""}
 <small>${x.buy?t("מחיר קנייה","Buy price"):t("מחיר מכירה","Sale price")} · <bdi>${x.price??x.buy} ◈</bdi></small>
 </details><button type="button" class="compact-button" data-pin-compare>${pinned?t("ביטול הצמדה","Unpin"):t("הצמדה להשוואה","Pin to compare")}</button></article>`;
}
function showEntry(ui,index,pin=false){
 const state=ui.pack,root=ui.root.querySelector(".pack");
 if(!state||!root)return;
 const {rows,lang,game}=state;
 if(pin)state.pin=state.pin===index?null:index;
 else state.index=index;
 const a=rows[state.index],b=rows[state.pin];
 if(!a)return;
 for(const button of root.querySelectorAll("[data-pack]")){
   button.setAttribute("aria-pressed",String(+button.dataset.pack===state.index));
   button.classList.toggle("pinned",+button.dataset.pack===state.pin);
 }
 const panel=root.querySelector(".pack-readout");
 panel.innerHTML=(b&&a!==b?card(game,b,lang,true,null):"")+card(game,a,lang,a===b,b&&a!==b?b:null);
}
export function bindInventory(ui){
 const inspect=e=>{
   if(e.type==="pointerover"&&e.pointerType!=="mouse")return;
   const target=e.target.closest("[data-pack]");
   if(target&&+target.dataset.pack!==ui.pack?.index)showEntry(ui,+target.dataset.pack);
 };
 ui.root.addEventListener("pointerover",inspect);
 ui.root.addEventListener("focusin",inspect);
 ui.root.addEventListener("click",e=>{
   inspect(e);
   if(e.target.closest("[data-pin-compare]"))showEntry(ui,ui.pack.pin??ui.pack.index,true);
 });
}
export function inventory(ui,g){
 const s=g.save,l=g.lang()==="he"?0:1,t=(he,en)=>l?en:he;
 const rows=entries(g,l),equipped=rows.filter(a=>a.worn);
 const state=ui.pack={rows,lang:l,game:g,index:0,pin:null};
 const sockets=kinds.map((kind,i)=>{
   const worn=rows.find(x=>x.worn&&x.slot===kind[2]);
   return worn?slot(worn,rows.indexOf(worn),l,true):`<span class="pack-socket" title="${kind[l]}">${icon(kind[2],i)}</span>`;
 });
 requestAnimationFrame(()=>{
   const portrait=ui.root.querySelector(".pack canvas");
   if(!portrait||ui.pack!==state)return;
   paintPortrait(portrait,g);
   showEntry(ui,state.index);
 });
 const work=(tab,title)=>`<button class="compact-button" data-action="work" data-op="go" data-value="${tab}">${title}</button>`;
 const pause=(key,label)=>`<button class="compact-button" data-action="pause-action" data-value="${key}">${ui.tr(label)}</button>`;
 return ui.panelHeader(ui.tr("inventory"),`${s.gold} ◈ · ${ui.tr("crystalCount",{count:s.crystals.length})}`)+
 `<div class="pack"><section class="pack-person"><header><h3>${esc(s.name)}</h3>
 <span>${g.job.name[g.lang()]} · ${ui.tr("level")} ${s.level}</span></header>
 <div class="paperdoll"><div>${sockets.slice(0,4).join("")}</div>
 <div class="pack-avatar"><canvas aria-label="${esc(s.name)}" width="64" height="64"></canvas>${sockets[8]}</div><div>${sockets.slice(4,8).join("")}</div></div>
 <div class="pack-meta"><span>${ui.tr("equipment")} <bdi>${equipped.length}/9</bdi></span><span><bdi>${s.xp}/${g.levelNeed()}</bdi> XP</span></div>
 <div class="pack-actions">${work("gear",t("הציוד שלי","My gear"))}${work("sheet",t("תכונות הדמות","Character stats"))}</div></section>
 <section class="pack-bag"><div class="pack-grid">
 ${rows.map((x,i)=>slot(x,i,l)).join("")}${'<span class="pack-socket"></span>'.repeat(Math.max(0,15-rows.length))}
 </div><div class="pack-readout" aria-live="polite">${!rows.length?ui.tr("noItems"):""}</div></section>
 <footer class="pack-actions"><button class="compact-button" data-action="potion">${ui.tr("usePotion")} · ${s.inventory.potion||0}</button>
 <button class="compact-button" data-action="open-alchemy">${t("ספר האלכימיה","Alchemy book")}</button>
 <button class="compact-button" data-action="achievements">${ui.tr("achievementList")}</button>
 ${pause("save","saveNow")}${pause("export","exportSave")}</footer></div>`;
}
export function cauldron(g,selected){
 const s=g.save,l=g.lang()==="he"?0:1,t=(he,en)=>l?en:he;
 const chosen=ingredients.filter(x=>selected.has(x.id));
 const ready=chosen.length>=2&&chosen.every(m=>s.inventory["ingredient:"+m.id]>0);
 const mix=ready&&blend(s.alchemy,chosen.map(x=>x.id)),p=mix&&potions.find(x=>x.id===mix.effects[0]?.id);
 const revealed=ready&&(chosen.every(m=>knownTraits(s.alchemy,m).length===m.traits.length)||s.workshop.journal.some(b=>b.classic&&b.ids.join()===mix.ids.join()));
 const result=revealed?(p?.name[g.lang()]||t("תערובת לא יציבה","Unstable mixture")):t("תוצאה לא ידועה","Unknown mixture");
 return `<div class="brew-stage"><div class="brew-pot" aria-hidden="true"><i></i><i></i><i></i></div>
 <div><strong>${result}</strong><div class="brew-chosen">${Array.from({length:5},(_,i)=>chosen[i]?`<span title="${esc(chosen[i].name[g.lang()])}">${itemIcon(chosen[i].id)}</span>`:"<span>·</span>").join("")}
 <bdi>→</bdi><span>${revealed&&p?itemIcon(p.id):"?"}</span></div></div></div>`;
}
