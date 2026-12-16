import {pathBonus} from "./paths.js?v=20261216-professions";
import {names,fmt,protection} from "./attributes.js";
import {skills,perkValues,classUpgrades} from "./content.js?v=20261216-professions";
import {material,potions} from "./alchemy.js?v=20261216-professions";
export function potionStats(g,p){
 const q=g.save.inventory["quality:potion:"+p.id]||1;
 return {power:p.power*q*(1+Math.min(.5,(g.save.alchemy.level-1)*.025)),duration:p.duration*q};
}
export function describe(g,e){
 const l=g.lang()==="he"?0:1,k=e.effect,n=e.power;
 return (names[k]?.[l]||k)+" · "+({
   stealth:["טווח גילוי 8 · חשיפה ×0.48","Aggro 8 · exposure ×0.48"],
   vision:["ביטול החשכה","Full daylight"],cleanse:["ביטול האטה, רעל וקללה","Clear snare, poison and curse"]
 }[k]?.[l]||fmt(k,n))+" · "+(e.duration||e.remaining?+(e.duration||e.remaining).toFixed(1)+"s":l?"Instant":"מיידי");
}
export function itemDetails(g,id){
 const l=g.lang()==="he"?0:1;
 const p=potions.find(p=>"potion:"+p.id===id);
 if(p)return describe(g,{...p,...potionStats(g,p)})+" · "+Math.floor(p.value*.4)+" ◈";
 const m=material(id.slice(11));
 if(m)return (l?"Region ":"אזור ")+(m.zone+1)+" · "+Math.floor(m.value*.55)+" ◈";
 return {potion:"+55 ♥ · 8 ◈",sword:"+12 "+names.damage[l]+" · 56 ◈",cloak:"+16 ♥ · 42 ◈",
   shard:"2 ◆ + 1 ⬡ · 9 ◈",ore:"1 ⬡ + 2 ◆ · 6 ◈",mote:"4 ◈",relic:"15 ◈",herb:"3 ◈"}[id]||"";
}
export function ability(g,id){
 const s=g.skill(id),he=g.lang()==="he",out=[];
 const add=(label,en,n)=>{if(n)out.push((he?label:en)+" "+n);};
 add("מאנה","MP",g.manaCost(s));add("טעינה","Cooldown",+g.abilityCooldown(s).toFixed(2)+"s");
 add("נזק בסיס","Base",s.damage);add("טווח","Range",s.range&&g.skillRange(id,s));
 add("רדיוס","Radius",s.radius);add("השהיה","Delay",s.delay);add("מלכודת","Trap",s.trap);
 add("הקפאה","Freeze",(s.freeze||s.type==="frost")?((s.freeze??2.6)+g.perkBonus("mage-permafrost"))+"s":0);
 add("ריפוי","Heal",(s.heal||s.type==="heal")?Math.round((s.heal??45+g.save.level*3)*(1+g.bonus("recovery"))):0);
 add("מגן","Shield",(s.shield||s.type==="shield")?fmt("defense",.58+g.perkBonus("spellknight-barrier"))+" · "+((s.shield||7)+g.perkBonus("spellknight-ward"))+"s":0);
 add("קפיצות","Bounces",s.type==="lightning"?((s.bounces??2)+g.perkBonus("mage-chain"))+" ×46% · r5":0);
 add("פיצוץ","Splash",s.splash&&s.splash+" ×65%");add("מטרות","Targets",s.type==="aoe"?8:0);
 add("שיתוק","Stun",s.stun&&s.stun+"s");add("חסינות","Invulnerable",s.evade&&s.evade+"s");
 add("סיבולת","Stamina",s.stamina);add("שחזור מאנה","MP restored",s.restoreMana);
 add("האצה","Haste",s.haste&&"+35% · "+s.haste+"s");add("נזק","Damage",s.empower&&"+25% · "+s.empower+"s");
 add("סימון","Mark",(s.mark||s.type==="mark")?"+25% · "+(s.mark||6)+"s":0);
 add("זרימה","Flow",s.manaFlow&&"+6/s · "+s.manaFlow+"s");add("גניבת חיים","Leech",s.steal&&fmt("lifesteal",s.steal));
 add("מתחת ל־30% חיים","Below 30% HP",s.execute&&"×"+s.execute);
 if(s.type==="blink")out.push("↝ 6.6 · 0.25s");
 if(s.discharge)out.push(he?"צריכת מגן ×2":"Consume shield ×2");
 if(s.cleanse)out.push(he?"ביטול האטה":"Clear snare");
 return out.join(" · ");
}
export function active(g){
 const l=g.lang()==="he"?0:1,p=g.player;
 const effects=g.save.alchemy.activeEffects.filter(e=>e.remaining>0).map(e=>({
   text:describe(g,e),note:potions.find(a=>a.id===e.source)?.name[g.lang()]||e.source||"⚗",
   muted:e.power<g.alchemyPower(e.effect)
 }));
 for(const [timer,key,n] of [["shieldUntil","defense",.58+g.perkBonus("spellknight-barrier")],["manaFlowUntil","flow",6],["hasteUntil","speed",.35],["snaredUntil","speed",-.5],["empowerUntil","strength",.25],["counterUntil","damage",fmt("strength",g.perkBonus("warrior-counter"))]]){
   if(p[timer]>g.elapsed)effects.push({text:names[key][l]+" "+(typeof n==="string"?n:fmt(key,n))+" · "+Math.ceil(p[timer]-g.elapsed)+"s",note:"✧"});
 }
 return effects;
}
export function sheet(c,ui){
 const {s,g,stats,esc,t,l}=c,j=g.job.stats;
 const passive=Object.keys(perkValues).filter(k=>g.perkRank(k)).map(k=>`<p>${classUpgrades[s.job].find(v=>v.id===k)?.name[g.lang()]||ui.tr(k)} · ${ui.perkRankValue(g,k,g.perkRank(k))}</p>`).join("");
 return `<div class="work-grid"><article><h3>${esc(s.name)} · ${g.job.name[g.lang()]} ${s.level}</h3>
 <p>♥ ${Math.ceil(s.hp)}/${g.maxHp()} = ${j.hp} + ${10*(s.level-1)} + ${g.perkBonus("vitality")} + ${g.bonus("hp")+(g.legacy("armor")?16:0)}</p>
 <p>◆ ${Math.ceil(s.mp)}/${g.maxMp()} = ${j.mp} + ${5*(s.level-1)} + ${g.perkBonus("focus")} + ${g.bonus("mp")} · +${g.manaFlow()}/s</p>
 <p>⚡ ${Math.floor(s.stamina)}/100 · +21/s · ${t("חסימה","Block")} −17/s</p>
 <small>${t("בסיס + רמות + מיומנות + ציוד","Base + levels + passive + equipment")}</small>
 <p>${t("מכה בסיסית","Basic hit")} ${g.baseHit()} <bdi>(24 + ${+(1.35*s.level).toFixed(2)} + ${+(g.bonus("damage")+(g.legacy("weapon")?12:0)).toFixed(2)}) × ${j.damage} × ${1+g.perkBonus("mastery")}</bdi></p>
 <p>${stats({crit:g.criticalChance(),defense:1-protection(g),fireResist:1-protection(g,"fire"),iceResist:1-protection(g,"ice"),lightningResist:1-protection(g,"lightning")})} · ×1.6 ✦</p>
 <p>${t("הליכה","Walk")} ${+((j.speed+g.perkBonus("agility"))*(1+g.bonus("speed")+g.alchemyPower("speed"))).toFixed(2)}/s · ${t("מכות","Hits")} ${+((1+g.bonus("rate"))/.58).toFixed(2)}/s</p>
 ${passive}<p>${t("התמחות","Path")} · ${stats(pathBonus(s))||"—"}</p></article>
 <article><h3>${t("השפעות","Effects")}</h3>
 ${active(g).map(e=>`<p>${esc(e.note)} · ${esc(e.text)} ${e.muted?"↓":""}</p>`).join("")}
 <small>${t("באותה השפעה פועל הערך הגבוה בלבד. ערך חלש יותר ממתין עד שהחזק פג. הגנת שיקויים מוגבלת ל־80%.","Only the strongest of a kind applies. Weaker effects resume if still active. Potion defense caps at 80%.")}</small>
 <h3>${t("מקורות ציוד","Equipment sources")}</h3>${g.gear.sources.map(x=>`<small>${esc(x.item)} · ${stats(x.stats)}</small>`).join("")}
 <p>Σ ${stats(g.gear.total)}</p></article></div>
 ${g.currentSkills().filter(id=>g.skill(id)).map(id=>`<details><summary>${esc(g.skill(id).name[g.lang()])}</summary>${ability(g,id)}</details>`).join("")}`;
}
