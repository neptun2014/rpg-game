import {restoreGearSlots} from "./gear-types.js";
export const cap = (n, max = 1) => Math.min(max, Math.max(0, n));
export const names = {
  hp:["חיים","Health"],mp:["מאנה","Mana"],damage:["נזק בסיס","Base hit"],speed:["מהירות","Speed"],
  defense:["הפחתת נזק","Reduction"],rate:["קצב תקיפה","Attack rate"],crit:["קריטי","Critical"],
  spell:["נזק יכולת","Skill damage"],flow:["מאנה לשנייה","Mana/s"],recovery:["ריפוי","Healing"],
  resist:["עמידות ליסודות","Element ward"],slow:["האטה בפגיעה","Hit slow"],pulse:["נזק בחסימה","Block pulse"],
  guard:["מגן בחסימה","Guard shield"],strength:["כל הנזק","All damage"],regen:["חיים לשנייה","Health/s"],
  lifesteal:["גניבת חיים","Life steal"],fireResist:["עמידות אש","Fire ward"],iceResist:["עמידות קרח","Ice ward"],
  lightningResist:["עמידות ברק","Shock ward"],magicResist:["הגנה קסומה","Magical ward"],
  stamina:["סיבולת","Stamina"],heal:["ריפוי","Heal"],mana:["מאנה","Mana"],cleanse:["טיהור","Cleanse"],
  cooldown:["קיצור טעינה","Cooldown refund"],stealth:["הסתרה","Concealment"],vision:["ראיית לילה","Night sight"],
  focus:["מיקוד","Focus"],spellPower:["כוח קסם","Spell power"],frenzy:["זעם","Frenzy"],
  duration:["משך","Duration"],amplify:["הגברה","Amplify"],stability:["יציבות","Stability"],
  fire:["אש","Fire"],ice:["קרח","Ice"],lightning:["ברק","Lightning"],arcane:["קסם","Arcane"]
};
export const pct = key => ["defense","rate","crit","spell","recovery","resist","slow","strength","lifesteal","fireResist","iceResist","lightningResist","magicResist","cooldown","focus","spellPower","frenzy","speed"].includes(key);
export const fmt = (key,n) => pct(key) ? +(100*n).toFixed(2)+"%" : String(+n.toFixed(2));
export function migrate(save) {
  save.version = 6;
  const w = save.workshop ||= {};
  for (const key of ["equipped","training","harvest","notes"]) w[key] ||= {};
  for (const key of ["items","plans","journal","batches"]) if (!Array.isArray(w[key])) w[key] = [];
  for (const key of ["serial","xp","clock"]) if (!Number.isFinite(w[key])) w[key]=0;
  restoreGearSlots(w);
  return save;
}
export function strongest(save,key) {
  let result=0;
  for (const a of save.alchemy.activeEffects) if (a.effect===key && a.remaining>0) result=Math.max(result,a.power);
  return result;
}
export function equipment(save) {
  const sources=[], total={};
  for(const item of save.workshop.items) {
    if(save.workshop.equipped[item.slot]!==item.id || item.stored || item.life<=0) continue;
    for(const part of item.sources) {
      sources.push({item:item.name,...part});
      for(const [k,v] of Object.entries(part.stats)) total[k]=(total[k]||0)+v;
    }
  }
  for(const [k,max] of Object.entries({defense:.45,speed:.45,rate:.6,crit:.35,spell:.65,resist:.4,recovery:.5,slow:.45})) if(total[k]) total[k]=cap(total[k],max);
  return {sources,total};
}
export function protection(g,element) {
  const a=k=>strongest(g.save,k);
  const shield=g.player.shieldUntil>g.elapsed ? .42-g.perkBonus("spellknight-barrier") : 1;
  const base=g.job.id==="warrior"?.78:g.job.id==="spellknight"?.88:1;
  return shield*base*(g.save.workshop.path===1?.9:1)*(1-g.perkBonus("iron"))*(1-g.perkBonus("warrior-guard"))*
    (1-g.bonus("defense"))*(1-cap(a("defense")+a("magicResist"),.8))*
    (element ? (1-g.bonus("resist"))*(1-cap(a(element+"Resist"),.8)) : 1);
}
export function pay(save,gold,keys=[]) {
  const bill=new Map();
  for(const key of keys) bill.set(key,(bill.get(key)||0)+1);
  if(!Number.isSafeInteger(gold)||gold<0||!(save.gold>=gold)) return false;
  for(const [key,n] of bill) if(!Number.isSafeInteger(save.inventory[key])||save.inventory[key]<n) return false;
  for(const [key,n] of bill) save.inventory[key]-=n;
  save.gold-=gold;
  return true;
}
