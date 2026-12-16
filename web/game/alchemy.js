import {isWeapon} from "./gear-types.js";
export const ingredients = [
  { id: "moonleaf", name: { he: "עלה ירח", en: "Moonleaf" }, zone: 0, rarity: 1, value: 7, traits: ["heal", "cleanse"] },
  { id: "sunpetal", name: { he: "עלי כותרת שמש", en: "Sunpetal" }, zone: 0, rarity: 1, value: 8, traits: ["heal", "fire"] },
  { id: "dewcap", name: { he: "פטריית טל", en: "Dewcap" }, zone: 0, rarity: 1, value: 6, traits: ["mana", "regen"] },
  { id: "amberroot", name: { he: "שורש ענבר", en: "Amberroot" }, zone: 0, rarity: 2, value: 12, traits: ["strength", "fire"] },
  { id: "silvermoss", name: { he: "טחב כסף", en: "Silvermoss" }, zone: 0, rarity: 1, value: 7, traits: ["defense", "cleanse"] },
  { id: "glimmerdust", name: { he: "אבקת נצנוץ", en: "Glimmerdust" }, zone: 1, rarity: 1, value: 8, traits: ["mana", "vision"] },
  { id: "briarberry", name: { he: "גרגר קוצני", en: "Briarberry" }, zone: 1, rarity: 1, value: 7, traits: ["strength", "regen"] },
  { id: "faethread", name: { he: "חוט פיות", en: "Faethread" }, zone: 1, rarity: 2, value: 13, traits: ["speed", "arcane"] },
  { id: "mossheart", name: { he: "לב טחב", en: "Mossheart" }, zone: 1, rarity: 2, value: 12, traits: ["heal", "defense"] },
  { id: "sporeglow", name: { he: "נבג מאיר", en: "Glowspore" }, zone: 1, rarity: 1, value: 8, traits: ["vision", "slow"] },
  { id: "echopearl", name: { he: "פנינת הד", en: "Echo Pearl" }, zone: 2, rarity: 2, value: 14, traits: ["mana", "arcane"] },
  { id: "cavefungus", name: { he: "פטריית מערה", en: "Delve Fungus" }, zone: 2, rarity: 1, value: 8, traits: ["slow", "cleanse"] },
  { id: "shardbloom", name: { he: "פרח רסיס", en: "Shardbloom" }, zone: 2, rarity: 2, value: 15, traits: ["arcane", "defense"] },
  { id: "gloomdust", name: { he: "אבקת צל", en: "Gloomdust" }, zone: 2, rarity: 2, value: 16, traits: ["stealth", "slow"] },
  { id: "stonehusk", name: { he: "קליפת צור", en: "Flinthusk" }, zone: 2, rarity: 1, value: 9, traits: ["defense", "stamina"] },
  { id: "frostorchid", name: { he: "סחלב כפור", en: "Frost Orchid" }, zone: 3, rarity: 2, value: 14, traits: ["ice", "heal"] },
  { id: "windseed", name: { he: "זרע רוח", en: "Windseed" }, zone: 3, rarity: 1, value: 9, traits: ["speed", "stamina"] },
  { id: "skyglass", name: { he: "זכוכית שמים", en: "Skyglass" }, zone: 3, rarity: 2, value: 16, traits: ["lightning", "arcane"] },
  { id: "cloudberry", name: { he: "ענבת ענן", en: "Cloudberry" }, zone: 3, rarity: 1, value: 10, traits: ["mana", "speed"] },
  { id: "harpyplume", name: { he: "נוצת דורס", en: "Harrier Plume" }, zone: 3, rarity: 2, value: 15, traits: ["stamina", "vision"] },
  { id: "duskrose", name: { he: "ורד דמדומים", en: "Duskrose" }, zone: 4, rarity: 2, value: 16, traits: ["stealth", "cleanse"] },
  { id: "wraithash", name: { he: "אפר צל", en: "Wraith Ash" }, zone: 4, rarity: 2, value: 17, traits: ["stealth", "arcane"] },
  { id: "ironbark", name: { he: "קליפת ברזל", en: "Ironbark" }, zone: 4, rarity: 2, value: 15, traits: ["defense", "strength"] },
  { id: "royalink", name: { he: "דיו מלכותי", en: "Royal Ink" }, zone: 4, rarity: 3, value: 23, traits: ["arcane", "cleanse"] },
  { id: "ashpepper", name: { he: "פלפל אפר", en: "Ashpepper" }, zone: 4, rarity: 1, value: 10, traits: ["fire", "strength"] },
  { id: "templelotus", name: { he: "לוטוס מקדש", en: "Temple Lotus" }, zone: 5, rarity: 2, value: 18, traits: ["heal", "mana"] },
  { id: "starglass", name: { he: "זכוכית כוכבים", en: "Starglass" }, zone: 5, rarity: 3, value: 25, traits: ["arcane", "vision"] },
  { id: "oracleveil", name: { he: "צעיף הנביאה", en: "Oracle Veil" }, zone: 5, rarity: 3, value: 24, traits: ["lightning", "cleanse"] },
  { id: "soulfig", name: { he: "תאנת נשמה", en: "Soulfig" }, zone: 5, rarity: 2, value: 19, traits: ["heal", "stealth"] },
  { id: "embercore", name: { he: "ליבת גחלת", en: "Embercore" }, zone: 6, rarity: 3, value: 28, traits: ["fire", "strength", "arcane"] },
];

export const potions = [
  { id: "healing-draught", name: { he: "שיקוי מרפא", en: "Healing Draught" }, traits: ["heal", "regen"], effect: "heal", power: 48, duration: 0, value: 30 },
  { id: "mana-tide", name: { he: "גל מאנה", en: "Mana Tide" }, traits: ["mana", "regen"], effect: "mana", power: 52, duration: 0, value: 34 },
  { id: "wildheart", name: { he: "לב הפרא", en: "Wildheart Tonic" }, traits: ["heal", "defense"], effect: "regen", power: 4, duration: 18, value: 44 },
  { id: "ogre-blood", name: { he: "דם ענקים", en: "Ogreblood Elixir" }, traits: ["strength", "fire"], effect: "strength", power: .28, duration: 22, value: 52 },
  { id: "swiftwind", name: { he: "רוח מהירה", en: "Swiftwind Elixir" }, traits: ["speed", "stamina"], effect: "speed", power: .32, duration: 20, value: 48 },
  { id: "bastion-brew", name: { he: "שיכר מבצר", en: "Bastion Brew" }, traits: ["defense", "stamina"], effect: "defense", power: .3, duration: 24, value: 50 },
  { id: "cinder-ward", name: { he: "מגן גחלת", en: "Cinder Ward" }, traits: ["fire", "defense"], effect: "fireResist", power: .55, duration: 25, value: 54 },
  { id: "frost-ward", name: { he: "מגן כפור", en: "Frost Ward" }, traits: ["ice", "heal"], effect: "iceResist", power: .55, duration: 25, value: 54 },
  { id: "storm-ward", name: { he: "מגן סערה", en: "Storm Ward" }, traits: ["lightning", "arcane"], effect: "lightningResist", power: .55, duration: 25, value: 58 },
  { id: "veil-step", name: { he: "צעד הצעיף", en: "Veilstep" }, traits: ["stealth", "speed"], effect: "stealth", power: 1, duration: 12, value: 62 },
  { id: "night-sight", name: { he: "ראיית לילה", en: "Nightsight" }, traits: ["vision", "mana"], effect: "vision", power: 1, duration: 35, value: 40 },
  { id: "winter-snare", name: { he: "מלכודת חורף", en: "Winter Snare" }, traits: ["ice", "slow"], effect: "slow", power: .3, duration: 9, value: 58 },
  { id: "arcane-oil", name: { he: "שמן קשת", en: "Arcane Oil" }, traits: ["arcane", "cleanse"], effect: "spellPower", power: .3, duration: 22, value: 60 },
  { id: "curse-breaker", name: { he: "שובר קללה", en: "Cursebreaker" }, traits: ["cleanse", "heal"], effect: "cleanse", power: 1, duration: 0, value: 38 },
  { id: "stamina-tonic", name: { he: "משקה סיבולת", en: "Stamina Tonic" }, traits: ["stamina", "vision"], effect: "stamina", power: 70, duration: 0, value: 35 },
  { id: "prism-skin", name: { he: "עור המנסרה", en: "Prism Skin" }, traits: ["arcane", "defense"], effect: "magicResist", power: .42, duration: 24, value: 64 },
  { id: "blood-root", name: { he: "שורש הדם", en: "Bloodroot" }, traits: ["strength", "heal"], effect: "lifesteal", power: .18, duration: 20, value: 60 },
  { id: "clear-mind", name: { he: "תודעה צלולה", en: "Clear Mind" }, traits: ["cleanse", "mana"], effect: "cooldown", power: .35, duration: 0, value: 42 },
  { id: "star-focus", name: { he: "מיקוד כוכבים", en: "Starfocus" }, traits: ["vision", "arcane"], effect: "focus", power: .25, duration: 25, value: 62 },
  { id: "ember-frenzy", name: { he: "טירוף גחלת", en: "Emberfrenzy" }, traits: ["strength", "arcane"], effect: "frenzy", power: .42, duration: 13, value: 72 },
];

export function matchPotion(traits, seed = "") {
  const set = new Set(traits);
  const matches = potions.filter(potion => potion.traits.every(trait => set.has(trait)));
  if (!matches.length) return null;
  const hash = [...seed].reduce((value, character) => (value * 31 + character.charCodeAt(0)) >>> 0, 7);
  return matches[hash % matches.length];
}

const flora = [
 "פרח פעמון|Bellstar","נוצת אור|Sunwisp","טל רקיע|Skydew","חוט הילה|Halofloss","אזוב חלום|Dreamoss",
 "סחלב לילה|Duskorchid","דבש פיות|Faenectar","גרעין זוהר|Glowpip","שרך שירה|Songfern","אבק קליפה|Barkdust",
 "פרח מערה|Cavestar","פנינת צל|Shadepearl","רסיס שחר|Dawnchip","נבג ירח|Moonspark","אבן נושמת|Breathstone",
 "לב קרח|Iceheart","עלה סערה|Stormleaf","שביב ברק|Boltmote","שושן שלג|Snowbell","זרע פסגה|Peakseed",
 "פרח דיו|Inkblossom","קוץ דממה|Hushthorn","טל חצות|Nightdew","נר רוחות|Spiritwick","קוץ זכוכית|Glassthorn",
 "ליבת מזמור|Hymnheart","שושן נבואה|Sightlily","עלה כוכב|Starleaf","אבק זיכרון|Memorydust","פרי הילה|Halofruit",
 "פנינת תהום|Voidpearl","ניצן להבה|Flamebud","עלי נצח|Eonleaf","שושן אפר|Ashlily","דם שביט|Cometdew"
];
flora.forEach((label,i)=>{
 const [he,en]=label.split("|"),zone=Math.floor(i/5),rarity=1+Math.floor(zone/3);
 ingredients.push({id:"bloom"+i,name:{he,en},zone,rarity,value:7+zone*3+i%5,
   traits:[...potions[(i*7)%potions.length].traits,["stability","duration","amplify"][i%3]]});
});
export const products=["שיקוי|Potion","תמצית|Essence","שמן ציוד|Gear oil","זרז|Catalyst","גביש מועשר|Prism","אבקה|Powder","דיו רונות|Rune ink","מפתח|Key","סגסוגת|Alloy","תמצית טיהור|Purifier"].map(s=>s.split("|"));
export const schools=["ריפוי|Healing","הגנה|Defense","חיזוק|Power","מחקר|Research","תמציות|Essences","כישוף|Enchanting"].map(s=>s.split("|"));
export function knownTraits(a,m){
 return m.traits.filter((trait,i)=>!i||a.level>=5||a.stationTier>=3||a.knownTraits.includes(trait)||a.school===3&&i===1);
}
export const material=id=>ingredients.find(x=>x.id===id);
export function blend(a,ids,mode=0,product=0,control=.5){
 if(ids.length<2||ids.length>5||new Set(ids).size!==ids.length||!products[product]||![0,1,2,3].includes(mode))return null;
 const list=[...ids].sort().map(material);
 if(list.some(x=>!x))return null;
 const raw=list.flatMap(m=>m.traits), clash=raw.includes("ice")&&raw.includes("fire");
 const traits=raw.filter(k=>!clash||!["fire","ice"].includes(k));
 const main=matchPotion(traits,list.map(x=>x.id).join("|"));
 const matches=potions.filter(p=>p!==main&&p.traits.every(t=>traits.includes(t)));
 const stability=Math.min(1,Math.max(.15,.35+control*.45+a.stationTier*.06+(raw.includes("stability")?.14:0)-(clash?.2:0)));
 const quality=Math.min(1.65,.55+stability*.55+(a.level-1)*.035+list.reduce((n,x)=>n+x.rarity-1,0)*.025+(a.school===4&&product?.12:0));
 const count=mode===3&&a.stationTier>=1?2:1;
 const boost=(list.some(m=>a.variants?.[m.id])?1.05:1)*(mode===0?1.18:1)*(raw.includes("amplify")?1.12:1)*(traits.length>new Set(traits).size?1.08:1)/(count===2?1.45:1);
 const length=(mode===1?1.45:1)*(raw.includes("duration")?1.2:1);
 const chosen=product===9?[potions[13]]:main?[main,...matches.slice(0,mode===2&&stability>=.55?1+Number(a.stationTier>=2):0)]:[];
 const effects=chosen.map((p,i)=>{
   const school=["heal","regen","lifesteal"].includes(p.effect)?0:/Resist|defense/.test(p.effect)?1:2;
   const factor=quality*boost*(i?.55:1)*(a.school===school?1.12:1);
   return {id:p.id,effect:p.effect,power:["stealth","vision","cleanse"].includes(p.effect)?1:Math.min(p.power>1?200:.75,+(p.power*factor).toFixed(3)),duration:Math.round(p.duration*length*quality)};
 });
 const value=list.reduce((n,m)=>n+m.value,0),sale=Math.floor(value*(effects.length||product?.55+quality*.32:.18)/count);
 return {ids:list.map(x=>x.id),effects,product,mode,quality,stability,clash,count,sale,value,control};
}
export function research(g,d){
 const s=g.save,w=s.workshop,a=s.alchemy;
 const b=blend(a,d.ids,d.mode,d.product,d.control);
 if(!b||g.defeated||!g.nearAlchemyStation()||w.batches.length>=100||b.product>=4&&b.product<=8&&!a.stationTier)return false;
 if(b.ids.some(id=>!(s.inventory["ingredient:"+id]>=1)))return false;
 for(const id of b.ids)s.inventory["ingredient:"+id]--;
 b.name=String(d.label||"").trim().slice(0,30);
 b.id=++w.serial;
 w.batches.unshift(b);w.journal.unshift(structuredClone(b));
 for(const id of b.ids)for(const trait of material(id).traits)if(!a.knownTraits.includes(trait))a.knownTraits.push(trait);
 let discoveries=0;
 for(const e of b.effects){
   if(!a.recipes.includes(e.id)){a.recipes.push(e.id);discoveries++;}
   g.progressSide("brew",e.id);
 }
 g.gainAlchemyXp(20+discoveries*26+(a.school===3?12:0));
 g.spawnBurst(g.player.x,g.player.z,"#8de4cb",14);
 return b;
}
export function useBatch(g,id,sell=false){
 const s=g.save,w=s.workshop,b=w.batches.find(x=>x.id===+id);
 if(!b||b.count<1||g.defeated)return false;
 if(sell){
   if(!g.npcs.some(n=>n.kind==="shop"&&g.near(g.player,n,4.5)))return false;
   s.gold+=b.sale;
 }else if([0,9].includes(b.product)){
   if(!b.effects.length)return false;
   for(const e of b.effects)g.applyElixir(e,b.name||e.id);
 }else if(b.product===2){
   const i=w.items.filter(i=>isWeapon(i.slot)&&w.equipped[i.slot]===i.id&&i.life<i.max)
     .sort((a,b)=>a.life/a.max-b.life/b.max)[0];
   if(!i)return false;
   i.life=Math.min(i.max,i.life+Math.round(b.quality*55));g.refreshGear();
 }else if(b.product===7){
   if(!g.chest||g.chest.opened||!g.near(g.chest,g.player,14))return false;
   g.openChest();
 }else if(b.product===8)g.addItem("metal:"+Math.min(15,Math.floor(b.quality*6)));
 else if(b.product===5)g.addItem("shard");
 else return false;
 if(!--b.count)w.batches.splice(w.batches.indexOf(b),1);
 return true;
}
