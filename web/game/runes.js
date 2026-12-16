import {findItem} from "./forge.js";
import {products} from "./alchemy.js?v=20261216-professions";
import {names,pay} from "./attributes.js";
export const altars=[{zone:0,x:19,z:-5},{zone:2,x:23,z:4},{zone:5,x:-11,z:15}];
export const sigils={spell:.065,flow:1.25,speed:.055,resist:.08,guard:1.5,recovery:.09,slow:.1,crit:.035,pulse:9};
const nearby=g=>g.zoneIndex===0&&g.near(g.player,{x:-17,z:-4},4.4)&&g.save.workshop.home?.rooms.includes(3)||altars.some(p=>p.zone===g.zoneIndex&&g.near(g.player,p,4.4));
export function inscription(g,item,rune,remove){
 if(!item||!Object.hasOwn(sigils,rune))return null;
 const old=item.sources.find(x=>x.rune===rune),rank=(old?.rank||0)+1;
 const sources=item.sources.filter(x=>!x.rune||x.rune!==remove&&x.rune!==rune);
 const load=4*rank-Number(g.save.alchemy.school===5);
 const total=load+sources.reduce((n,x)=>n+(x.load||0),0);
 const product=[1,6,4][rank-1],cost=rank*22;
 const src={rune,rank,load,stats:{[rune]:sigils[rune]*rank}};
 return {sources:[...sources,src],total,src,rank,product,cost,valid:rank<=3&&total<=item.capacity};
}
export function inscribe(g,id,rune,remove,erase=false){
 const s=g.save,w=s.workshop,i=findItem(w,id);
 if(!nearby(g)||!i||g.defeated)return false;
 if(erase){
   if(!i.sources.some(x=>x.rune===rune))return false;
   i.sources=i.sources.filter(x=>x.rune!==rune);
 }else{
   const p=inscription(g,i,rune,remove);
   if(!p?.valid)return false;
   const b=w.batches.find(b=>b.product===p.product&&b.count>0)||w.batches.find(b=>b.product===3&&b.count>0);
   if(!b||!pay(s,p.cost))return false;
   if(!--b.count)w.batches.splice(w.batches.indexOf(b),1);
   i.sources=p.sources;
 }
 g.refreshGear();g.audioCue("magic");g.spawnRing(g.player.x,g.player.z,"#d6a2ff");return true;
}
export function runeView({s,g,d,w,btn,t,l,select,stats,esc}){
 if(!w.items.length)return t("צרו חפץ בנפחות תחילה.","Forge equipment first.");
 const i=findItem(w,d.target)||w.items[0],rows=i.sources.filter(x=>x.rune);
 const rune=Object.keys(sigils)[d.glyph||0],remove=rows[d.erase-1]?.rune;
 const p=inscription(g,i,rune,remove);
 return `<p>${t("גשו לאובליסק הסגול מצפון לתחנת הכפר. לכל דרגה נדרש תוצר מחקר אחד או זרז. הסרה אינה מחזירה חומרים.","Visit the violet obelisk north of the village still. Each rank uses one research product or catalyst. Removal does not refund materials.")}</p>
 <div class="work-grid"><article>${select("target",t("ציוד","Gear"),w.items.map(x=>[x.id,x.name]),i.id)}
 ${rows.map(x=>`<p>${stats(x.stats)} · ◆ ${x.load} ${btn("erase",t("הסרה","Remove"),i.id+"|"+x.rune,nearby(g))}</p>`).join("")}
 ${select("erase",t("החלפת כישוף","Replace"),[[0,"—"],...rows.map((x,j)=>[j+1,names[x.rune][l]])],d.erase||0)}
 </article><article>${select("glyph",t("כישוף","Enchant"),Object.keys(sigils).map((k,j)=>[j,names[k][l]]),d.glyph||0)}
 ${p.rank>3?t("דרגה מרבית","Max rank"):`<h3>${stats(p.src.stats)} · ◆ ${p.total}/${i.capacity}</h3>
 <p>${t("האטה נמשכת 2 שניות. דופק ומגן מופעלים בחסימה מוצלחת. יתר התכונות קבועות בלבישה.","Slow lasts 2s on hit. Pulse and shield trigger on block. Other stats apply while worn.")}</p>
 <p>${[p.product,3].map(k=>products[k][l]+" ×"+w.batches.reduce((n,b)=>n+(b.product===k?b.count:0),0)).join(" / ")}</p>
 ${btn("inscribe",t("חריטה","Inscribe")+" "+p.cost+" ◈",i.id+"|"+rune+"|"+(remove||""),nearby(g)&&p.valid&&s.gold>=p.cost&&w.batches.some(b=>[p.product,3].includes(b.product))) }`}</article></div>`;
}
