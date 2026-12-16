import {pay} from "./attributes.js";
import {metals} from "./forge.js";
const pair=s=>s.split("|");
export const guilds=[
 [0,-14,8,"שומרי האור|Lightkeepers","אליה|Elia","החומה איבדה את אורה|The wall lost its glow",[
 ["block",2,"מבחן השער|Gate watch"],["kill",3,"סיור ראשון|First patrol"],["shield",1,"המגן השבור|Broken shield"],["block",6,"משמר הלילה|Night watch"],["boss",1,"שחר חדש|New dawn"]]],
 [2,8,9,"מועצת הקוסמים|Mage council","אורן|Oren","ספר הרעם התפזר בין העולמות|The thunder tome shattered",[
 ["spell",1,"כתב הסערה|Storm script"],["cast",8,"הדים בין הסלעים|Rock echoes"],["prism",1,"עין הבדולח|Crystal eye"],["combo",2,"מיזוג זרמים|Cross currents"],["spell",3,"העמוד האחרון|Last page"]]],
 [0,24,6,"אחוות האלכימאים|Alchemists","ליה|Lia","הבאר איבדה את קסמה|The well is fading",[
 ["gather",3,"דגימות|Samples"],["recipe",2,"הטעם הנשכח|Forgotten taste"],["brew",3,"צבע הטל|Dew pigment"],["clean",1,"טיהור הבאר|Well cleansing"],["recipe",6,"מי חיים|Living water"]]],
 [1,-16,10,"גילדת הנפחים|Smiths","קדר|Kedar","הסדן העתיק נסדק|The old anvil cracked",[
 ["ore",2,"שברי סדן|Anvil shards"],["gear",1,"חותם ברזל|Iron seal"],["tool",1,"כלים חדשים|New tools"],["refine",1,"חישול כפול|Double temper"],["rune",1,"הסדן שר|Singing anvil"]]],
 [1,16,16,"מגלי הממלכה|Explorers","תמר|Tamar","שלושה שבילים נעלמו מהמפה|Three trails vanished",[
 ["discover",4,"עקבות הנהר|River tracks"],["chest",2,"אוצר הדרך|Trail cache"],["region",3,"מעבר ההר|High pass"],["discover",14,"שביל האזוב|Moss path"],["boss",2,"מפת הכוכבים|Astral atlas"]]],
 [0,-20,23,"איגוד הסוחרים|Merchants","גל|Gal","השיירה האחרונה לא חזרה|The missing caravan",[
 ["wood",2,"תיקון העגלה|Wagon repair"],["order",1,"משלוח ראשון|First delivery"],["trade",3,"דוכן בשוק|Market stall"],["caravan",1,"סוחר בדרכים|Road trader"],["order",3,"חידוש הנתיב|Route restored"]]]
].map(([zone,x,z,name,leader,story,tasks],i)=>({id:"guild"+i,index:i,kind:"guild",zone,x,z,color:"#ffcb78",name:pair(name),leader:pair(leader),story:pair(story),tasks}));
const goals={
 block:"חסימות|Blocks",kill:"אויבים שהובסו|Kills",shield:"מגנים בתיק|Owned shields",boss:"בוסים|Bosses",spell:"לחשים אישיים|Custom spells",cast:"הטלות|Casts",prism:"מסירת גביש מועשר|Deliver prism",combo:"שילובי יסודות|Element combos",gather:"איסופים|Harvests",recipe:"מתכונים|Recipes",brew:"ניסויי מחקר|Experiments",clean:"מסירת תמצית טיהור|Deliver purifier",ore:"מסירת עפרה|Deliver ore",gear:"ציוד שיצרת|Forged items",tool:"דרגת כלי|Tool rank",refine:"דרגת שיפור ציוד|Gear rank",rune:"כישופים על פריט|Runes on an item",discover:"מקורות שהתגלו|Nodes discovered",chest:"תיבות|Caches",region:"מספר אזור פתוח|Unlocked region",wood:"מסירת עץ שחר|Deliver Dawnwood",order:"הזמנות|Orders",trade:"מכירות רגילות|Standard sales",caravan:"רכישות משיירה|Caravan purchases"
};
export function track(g,key){
 const w=g.save.workshop;
 (w.counts||={})[key]=(w.counts[key]||0)+1;
}
function progress(g,key){
 const s=g.save,w=s.workshop;
 return ({kill:s.kills,shield:w.items.filter(i=>i.slot==="shield").length,boss:s.stats.bossKills.length,
  spell:Object.keys(g.custom).length,prism:w.batches.filter(x=>x.product===4).length,gather:w.gathered,recipe:s.alchemy.recipes.length,
  brew:w.journal.length,clean:w.batches.filter(x=>x.product===9).length,ore:s.inventory.ore,gear:w.items.length,tool:w.tool,
  refine:Math.max(0,...w.items.map(x=>x.rank)),rune:Math.max(0,...w.items.map(x=>x.sources.filter(y=>y.rune).length)),
  discover:Object.keys(w.notes).length,chest:s.openedChests.length,region:g.maxZone+1,wood:s.inventory["metal:1"],
  order:Object.keys(w.orders||{}).length,caravan:Object.keys(s.merchantStock).filter(k=>k.startsWith("caravan:")).length
 })[key]||w.counts?.[key]||0;
}
const level=(w,i)=>w.guilds?.[i]??-1;
export function guildAction(g,v){
 const guild=guilds[v],w=g.save.workshop,r=level(w,v);
 if(!guild||g.zoneIndex!==guild.zone||!g.near(g.player,guild,4.4)||r>=5)return false;
 if(r>=0){
   const [key,n]=guild.tasks[r];
   if(progress(g,key)<n)return false;
   if(["wood","ore"].includes(key)&&!pay(g.save,0,Array(n).fill(key==="ore"?"ore":"metal:1")))return false;
   if(["prism","clean"].includes(key)){
     const b=w.batches.find(x=>x.product===(key==="prism"?4:9));if(!b)return false;
     if(!--b.count)w.batches.splice(w.batches.indexOf(b),1);
   }
   g.save.gold+=25+r*18;g.addItem(metals[5*r+guild.index+2].key);
   if(r===4)g.save.skillPoints+=2;
 }
 (w.guilds||={})[v]=r+1;g.save.reputation[guild.id]=r+1;
 return true;
}
export function guildLog(g){
 const l=g.lang()==="he"?0:1,w=g.save.workshop;
 const rows=guilds.filter(x=>level(w,x.index)>=0).map(x=>{
   const r=level(w,x.index),task=x.tasks[r];
   const target=task?pair(task[2])[l]+" · "+pair(goals[task[0]])[l]+" "+progress(g,task[0])+"/"+task[1]:"✓";
   return `<p>${x.name[l]} · ${r}/5 · ${target}
   <button class="compact-button" data-action="guide-pin" data-value="${x.id}">⚑ ${l?"Pin banner":"סימון הדגל"}</button></p>`;
 });
 return rows.length?`<section class="work"><details><summary>${l?"My guilds":"הגילדות שלי"}</summary>${rows.join("")}</details></section>`:"";
}
export function guildView({t,l,w,g,btn}){
 return `<p>${t("גשו לדגל הזהוב באזור הרשום להצטרפות ולדיווח. כל משימה מוסיפה 1 מוניטין. דרגה 5 מעניקה שתי נקודות מיומנות.","Visit the region’s gold banner to join and report. Each task grants 1 reputation. Rank 5 grants two skill points.")}</p><div class="work-grid">`+
 guilds.filter(x=>x.zone===g.zoneIndex&&g.near(g.player,x,4.4)).map(x=>{
  const r=level(w,x.index),[key,n,title]=x.tasks[Math.max(0,r)]||[],at=x.zone===g.zoneIndex&&g.near(g.player,x,4.4);
  return `<article><h3>${x.name[l]} · ${Math.max(0,r)}/5</h3>${x.leader[l]} · ${t("אזור","Region")} ${x.zone+1} · <bdi>${x.x}, ${x.z}</bdi>
  <p>${x.story[l]}</p>${r===5?"✦ ✓":r<0?btn("guild",t("הצטרפות","Join"),x.index,at):`<strong>${pair(title)[l]}</strong>
  <p>${pair(goals[key])[l]} · ${progress(g,key)}/${n}</p>${btn("guild",metals[5*r+x.index+2].name[l]+" +"+(25+r*18)+" ◈",x.index,at&&progress(g,key)>=n)}`}</article>`;
 }).join("")+"</div>";
}
