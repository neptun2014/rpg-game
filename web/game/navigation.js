import {guilds} from "./guilds.js";
import {altars} from "./runes.js";
import {deposits} from "./resources.js";
import {homestead} from "./home.js";
import {zones} from "./content.js?v=20261216-workshop";
import {chambers} from "./vaults.js";
export const icons={
 smith:["⚒","#efd27d","נפח","Smith"],market:["◈","#f6cc66","מסחר","Trade"],alchemy:["⚗","#91e6c8","אלכימיה","Alchemy"],
 enchant:["✧","#dca3ff","כישוף","Enchant"],resource:["⬡","#b4ed82","איסוף וכרייה","Gather & mine"],
 guild:["⚑","#ffd6a4","גילדות","Guilds"],home:["⌂","#fff2c4","בית","Home"],vault:["Ω","#df94ff","מבוכים","Vaults"],pin:["✦","#ff9077","סימונים","Pins"]
};
export function mapData(g,l){
 const w=g.save.workshop;
 const nodes=[
   {...homestead,type:"home"},...guilds.map(p=>({...p,type:"guild",label:p.name[l]})),
   ...altars.map(p=>({...p,type:"enchant"})),...deposits.filter(p=>w.notes[p.id]!=null).map(p=>({...p,type:"resource"})),
   ...zones.flatMap((_,i)=>chambers(i)).filter(p=>w.seen?.["vault:"+p.index]&&p.room===(w.vaults?.[p.index]?.room||0)).map(p=>({...p,type:"vault",label:p.name[l]})),
   ...[[0,10,4,"smith"],[0,13,0,"market"],[1,8,-3,"market"],[2,14,-5,"market"],[0,19,2,"alchemy"],[2,25,12,"alchemy"],[5,-20,17,"alchemy"]].map(([zone,x,z,type])=>({zone,x,z,type})),
   ...g.npcs.filter(n=>["gardener","caravan"].includes(n.id)).map(n=>({...n,type:"market",zone:g.zoneIndex,label:n.name[g.lang()]}))
 ];
 return nodes.map(n=>({...n,label:n.label||icons[n.type][l+2]}));
}
export function mapControls(ui,g){
 const w=g.save.workshop,l=g.lang()==="he"?0:1,t=(he,en)=>l?en:he;
 const points=mapData(g,l),pins=w.pins||[];
 const shown=points.filter(n=>!ui.layer||ui.layer===n.type);
 const marker=(n,i)=>{
   const [icon,color]=icons[n.type],x=32+n.x*.35,y=(n.zone+(n.z+48)/96)*14;
   return `<g transform="translate(${x},${y})" opacity="${n.zone>g.maxZone?.4:1}" data-map-id="${i}"><title>${n.label} · ${n.x}, ${n.z}</title><circle r="1.9" fill="#132421" stroke="${color}" stroke-width=".36"/><text y="1" text-anchor="middle" fill="${color}" font-size="2.7">${icon}</text></g>`;
 };
 const list=shown.filter(n=>n.zone===g.zoneIndex);
 const tag=(n,i)=>`<button class="compact-button" data-map-id="${i}">${n.label} · <bdi>${n.x}, ${n.z}</bdi></button>`;
 ui.mapNodes=shown;
 return {markers:shown.map(marker).join(""),pins:pins.map((p,i)=>marker({...p,type:"pin",label:"#"+(i+1)},-i-1)).join(""),tools:`<div class="work">
 <label>${t("שכבת מפה","Layer")}<select data-map-filter><option value="">${t("הכול","All")}</option>${Object.entries(icons).map(([key,a])=>`<option value="${key}" ${ui.layer===key?"selected":""}>${a[0]} ${a[2+l]}</option>`).join("")}</select></label>
 <small>${t("לבן · דמות, זהב · משימה. לחצו על מפה או יעד לסימון עד שלושה מקומות. לחצו על סימון להסרה.","White · hero, gold · quest. Tap the map or a location to pin up to three. Tap a pin to remove.")}</small>
 ${pins.map((p,i)=>tag({...p,label:"× "+(i+1)+" · "+zones[p.zone].name[g.lang()]},-i-1)).join("")}
 <details open><summary>${zones[g.zoneIndex].name[g.lang()]}</summary>${list.map(n=>tag(n,shown.indexOf(n))).join("")}</details></div>`};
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
