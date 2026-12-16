import {guilds} from "./guilds.js?v=20261216-professions";
import {altars} from "./runes.js";
import {deposits} from "./resources.js";
import {homestead} from "./home.js?v=20261216-professions";
import {services} from "./services.js";
import {zones,npcs} from "./content.js?v=20261216-professions";
import {chambers} from "./vaults.js";
import {roadPoints} from "./world.js?v=20261216-professions";
import {sideRoads} from "./ground.js";
import {emblem} from "./heraldry.js";
export function atlas(ui,g){
 const {markers,pins,tools}=mapControls(ui,g);
 const xy=(i,x,z)=>[32+x*.35,(i+(z+48)/96)*14];
 const trail=(i,p,w)=>`<polyline points="${p.map(([x,z])=>xy(i,x,z)).join(" ")}" stroke-width="${w}" fill="none" stroke="#805930"/>`;
 const bands=zones.map((zone,i)=>`<g opacity="${i>g.maxZone?.42:1}">
   <rect x="15" width="78" y="${14*i}" height="14" fill="${zone.ground[0]}" opacity=".23"/>
   <path d="M15 ${14*i}h78" stroke="#774a33" stroke-width=".2"/>
   ${trail(i,roadPoints(zone),.86)}${sideRoads(zone.biome).map(([w,p])=>trail(i,p,w*.14)).join("")}
   <text x="71" y="${14*i+8.2}" font-weight="bold" text-anchor="middle" fill="#412431" font-size="3.25">${zone.name[g.lang()]}</text></g>`).join("");
 function dot(a,c){
   if(!a)return "";
   const [u,v]=xy(g.zoneIndex,a.x,a.z);
   return `<circle cx="${u}" cy="${v}" r="1.65" fill="${c}" stroke="#37202a" stroke-width=".45" pointer-events="none"/>`;
 }
 const chart=`<div class="atlas"><span class="atlas-seal">${emblem()}</span><svg class="world-map" viewBox="10 -2 86 102" role="img" aria-label="${ui.tr("worldMap")}">${bands}${markers}${dot(g.objectivePosition(),"#ffc634")}${dot(g.player,"#fff")}${pins}</svg></div>`;
 return {chart,tools};
}
export const icons={
 event:["◆","#ffb74d","אירועים בעולם","World events"],
 spellcraft:["✦","#cfabff","יצירת לחשים","Spellcraft"],training:["✪","#ffa875","אימון והתמחות","Training"],tools:["⚙","#8fd9d2","כלי איסוף","Tools"],
 smith:["⚒","#efd27d","נפח","Smith"],market:["◈","#f6cc66","מסחר","Trade"],alchemy:["⚗","#91e6c8","אלכימיה","Alchemy"],
 enchant:["✧","#dca3ff","כישוף","Enchant"],resource:["⬡","#b4ed82","איסוף וכרייה","Gather & mine"],
 guild:["⚑","#ffd6a4","גילדות","Guilds"],home:["⌂","#fff2c4","בית","Home"],vault:["Ω","#df94ff","מבוכים","Vaults"],pin:["✦","#ff9077","סימונים","Pins"]
};
export function mapData(g,l){
 const w=g.save.workshop;
 const nodes=[
   ...g.events.sites().map(n=>({...n,type:"event",label:n.name[g.lang()]})),
   {...homestead,type:"home"},...guilds.map(p=>({...p,type:"guild",label:p.name[l]})),
   ...altars.map(p=>({...p,id:"enchant-"+p.zone,type:"enchant"})),...deposits.filter(p=>w.notes[p.id]!=null).map(p=>({...p,type:"resource"})),
   ...zones.flatMap((_,i)=>chambers(i)).filter(p=>w.seen?.["vault:"+p.index]&&p.room===(w.vaults?.[p.index]?.room||0)).map(p=>({...p,type:"vault",label:p.name[l]})),
   ...npcs.filter(n=>services[n.id]).map(n=>({...n,...g.npcs.find(actor=>actor.id===n.id),type:services[n.id].type,label:n.name[g.lang()]})),
   ...[[1,8,-3,"market"],[0,19,2,"alchemy"],[2,25,12,"alchemy"],[5,-20,17,"alchemy"]].map(([zone,x,z,type])=>({zone,x,z,type})),
   ...g.npcs.filter(n=>n.id==="caravan").map(n=>({...n,type:"market",zone:g.zoneIndex,label:n.name[g.lang()]}))
 ];
 return nodes.map(n=>({...n,label:n.label||icons[n.type][l+2]}));
}
export function mapControls(ui,g){
 const w=g.save.workshop,l=g.lang()==="he"?0:1,t=(he,en)=>l?en:he;
 const points=mapData(g,l),pins=w.pins||[];
 const shown=points.filter(n=>!ui.layer||ui.layer===n.type);
 // Fan out crowded markers, leaving their true locations and pin targets intact.
 const taken=[{x:32+g.player.x*.35,y:(g.zoneIndex+(g.player.z+48)/96)*14}];
 const objective=g.objectivePosition();
 if(objective)taken.push({x:32+objective.x*.35,y:(g.zoneIndex+(objective.z+48)/96)*14});
 const marker=(n,i)=>{
   const [icon,color]=icons[n.type],u=32+n.x*.35,v=(n.zone+(n.z+48)/96)*14;
   let x=u,y=v;
   for(let j=0;j<140 && i>=0;j++){
     if(y>=14*n.zone+1.8&&y<=14*n.zone+12.2&&x>=16&&x<=51&&taken.every(p=>Math.hypot(p.x-x,p.y-y)>4.15))break;
     const r=3.9+Math.floor(j/16)*1.5;
     x=u+r*Math.cos(j*Math.PI/8);y=v+r*Math.sin(j*Math.PI/8);
   }
   taken.push({x,y});
   return `<g transform="translate(${x},${y})" opacity="${n.zone>g.maxZone?.4:1}" data-map-id="${i}"><title>${n.label} · ${n.x}, ${n.z}</title><path d="M0 0L${u-x} ${v-y}" stroke="#594128" stroke-width=".22" pointer-events="none"/><circle r="1.9" fill="#132421" stroke="${color}" stroke-width=".36"/><text y="1" text-anchor="middle" fill="${color}" font-size="2.7">${icon}</text></g>`;
 };
 const list=shown.filter(n=>n.zone===g.zoneIndex);
 const pinName=(p,i)=>{
   const target=points.find(n=>n.zone===p.zone&&n.x===p.x&&n.z===p.z);
   return "× "+(i+1)+" · "+zones[p.zone].name[g.lang()]+(target?" · "+target.label:"");
 };
 const tag=(n,i)=>`<button class="compact-button" data-map-id="${i}">${n.label} · <bdi>${n.x}, ${n.z}</bdi></button>`;
 ui.mapNodes=shown;
 return {markers:shown.map(marker).join(""),pins:pins.map((p,i)=>marker({...p,type:"pin",label:"#"+(i+1)},-i-1)).join(""),tools:`<div class="work">
 <button class="compact-button" data-action="guide">? ${t("מדריך בעלי המקצוע","Profession guide")}</button>
 <label>${t("שכבת מפה","Layer")}<select data-map-filter><option value="">${t("הכול","All")}</option>${Object.entries(icons).map(([key,a])=>`<option value="${key}" ${ui.layer===key?"selected":""}>${a[0]} ${a[2+l]}</option>`).join("")}</select></label>
 <small>${t("לבן · דמות, זהב · משימה. לחצו על מפה או יעד לסימון עד שלושה מקומות. לחצו על סימון להסרה.","White · hero, gold · quest. Tap the map or a location to pin up to three. Tap a pin to remove.")}</small>
 ${pins.map((p,i)=>tag({...p,label:pinName(p,i)},-i-1)).join("")}
 <details open><summary>${zones[g.zoneIndex].name[g.lang()]}</summary>${list.map(n=>tag(n,shown.indexOf(n))).join("")}</details></div>`};
}
export function locateService(ui,id){
 const g=ui.cb.game,he=g.lang()==="he";
 const node=mapData(g,he?0:1).find(n=>n.id===id);
 if(!node)return;
 const {x,z,zone,type}=node,pins=g.save.workshop.pins||=[];
 ui.layer=type;
 if(!pins.some(p=>p.x===x&&p.z===z&&p.zone===zone)){
   if(pins.length<3){pins.push({x,z,zone});g.autosave();}
   else ui.toast(he?"כבר יש שלושה סימונים. הסירו אחד כדי להוסיף יעד.":"Three pins in use. Remove one to pin this location.","warning");
 }
 ui.openPanel("map");
}
export function bindMap(ui){
 ui.root.addEventListener("change",e=>{if(e.target.hasAttribute("data-map-filter")){ui.layer=e.target.value;ui.openPanel("map");}});
 ui.root.addEventListener("click",e=>{
   if(ui.currentPanel?.panel!=="map")return;
   const tag=e.target.closest("[data-map-id]"),svg=e.target.closest(".world-map");
   if(!tag&&!svg)return;
   const g=ui.cb.game,pins=g.save.workshop.pins||=[];
   if(tag&&+tag.dataset.mapId<0)pins.splice(-tag.dataset.mapId-1,1);
   else{
     let n;
     if(tag)n=ui.mapNodes[+tag.dataset.mapId];
     else{
       const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
       n={zone:Math.floor(p.y/14),x:Math.round((p.x-32)/.35),z:Math.round((p.y%14)*96/14-48)};
     }
     if(!n||Math.abs(n.x)>44||!zones[n.zone])return;
     const {x,z,zone}=n;
     if(pins.length>=3)pins.shift();pins.push({x,z,zone});
   }
   g.autosave();ui.openPanel("map");
 });
}

export function professionGuide(ui,g){
 const l=g.lang()==="he"?0:1,t=(he,en)=>l?en:he;
 const nodes=mapData(g,l);
 const card=(id,topic,tip)=>{
   const n=nodes.find(point=>point.id===id);
   if(!n)return "";
   const [symbol,color]=icons[n.type];
   return `<article style="--accent:${color}"><h3>${symbol} ${topic}</h3>
   <strong>${n.label} · ${zones[n.zone].name[g.lang()]}</strong>
   <p>${tip}</p>
   <button class="compact-button" data-action="guide-pin" data-value="${id}">${t("סימון במפה","Pin on map")} · <bdi>${n.x}, ${n.z}</bdi></button></article>`;
 };
 const key=String(g.keys.interact).replace(/^Key/,"").replace(/[^a-zA-Z0-9]/g,"");
 const intro=t("בחרו יעד וסמנו אותו במפה. חפשו את הכוכב הכתום במפה, התקרבו ולחצו על "+key+" או על כפתור הפעולה בטלפון.",
   "Pin a destination on the map. Walk to the orange star on the map and press "+key+" or tap the interaction button on your phone.");
 const subjects={
   blacksmith:t("יצירה, תיקון ושיפור ציוד","Forge, repair & upgrade gear"),
   apothecary:t("שיקויים ומחקר","Potions & research"),
   scribe:t("יצירת לחשים","Spellcraft"),
   trainer:t("התמחות ואיפוס מיומנויות","Training & skill reset"),
   toolmaker:t("שדרוג כלי איסוף","Gathering tools"),
   gardener:t("שיקום המשתלה","Nursery restoration"),
   miner:t("כרייה וכלים","Mining & tools"),alchemist:t("מעבדת המערה","Cave laboratory")
 };
 const person=id=>card(id,subjects[id],services[id].tip[l]);
 const village=Object.keys(subjects).filter(id=>nodes.some(n=>n.id===id&&n.zone===0));
 const more=Object.keys(subjects).filter(id=>!village.includes(id));
 return ui.panelHeader(t("מדריך בעלי המקצוע","Profession guide"),t("מי עושה מה ואיפה מוצאים אותו","What each specialist does and where to find them"))+
 `<section class="work profession-guide"><aside>${intro}</aside>
 <details><summary>${t("מה אפשר לעשות בדרך?","What can I do on the road?")}</summary>
 <p>${t("בתיק אפשר ללבוש ציוד, לבדוק תכונות ולשתות שיקויים דרך ספר האלכימיה. במסך הכוחות אפשר לצייד לחשים ולשמור שלושה שילובי ציוד וכוחות מחוץ לקרב.",
 "Equip gear, check stats and use potions from the alchemy book in your bag. In Skills, equip spells and save three loadouts outside combat.")}</p>
 <p>${t("ביומן המשימות נמצאת האנציקלופדיה. בהשהיה אפשר לנהל מלווים ולבדוק את השעה ומזג האוויר. כדי לצרף מלווה, התקרבו אליו ולחצו על פעולה.",
 "Find the codex in your quest journal. Pause to manage companions or check the time and weather. Approach a companion and interact to recruit them.")}</p></details>
 <div class="work-grid">${village.map(person).join("")}
 ${card("enchant-0",t("חריטת רונות","Inscribing runes"),t("הכינו תמצית במחקר. גשו לאובליסק הסגול, בחרו פריט שחישלתם ובדקו שיש בו מקום לרונה.","Brew an essence in Research. Visit the purple obelisk, choose forged gear and check its capacity for a rune."))}
 ${card("guild0",t("הצטרפות לגילדה","Joining a guild"),t("גשו לדגל הזהוב והצטרפו. השלימו את המשימה וחזרו לאותו דגל לקבלת הפרס. במפה מופיעים דגלים של גילדות נוספות.","Join at the gold banner. Complete the task and return there for your reward. Look for other banners on the map."))}
 ${card("haven-home",t("בית הגפן","Vine cottage"),t("גשו לדלת כדי לרכוש בית. אפשר לאחסן חומרים, לטפח גינה ולהתקין נפחייה, מעבדה וחדר כישוף משלכם.","Buy the cottage at its door. Store materials, grow a garden and install your own forge, laboratory and enchanting room."))}
 </div><details><summary>${t("בעלי מקצוע במערה","Specialists in the cave")}</summary><div class="work-grid">${more.map(person).join("")}</div></details></section>`;
}
