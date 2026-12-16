import {services,serviceLabels,nearService} from "./services.js";
import {record} from "./archive.js";
import {vaultOpen,clearVault} from "./vaults.js";
import {milestone,recruit,updateFriends} from "./friends.js";
import {atHome} from "./home.js?v=20261216-professions";
import {sky,updateSky} from "./sky.js?v=20261216-professions";
import {reaction,caravan,pathBonus} from "./paths.js?v=20261216-professions";
import {track} from "./guilds.js?v=20261216-professions";
import {castDesign,savedSpells} from "./spells.js";
import {gather} from "./resources.js";
import { wear } from "./forge.js";
import {weaponSlots} from "./gear-types.js";
import { migrate, equipment, strongest, protection } from "./attributes.js";
import {WorldEvents} from "./world-events.js";
import { baseSkillSlots, campaignById, campaignConversations, classUpgrades, enemies, extraSlotCosts, fortressRoute, jobs, maxPerkRank, perkRank, perkValues, questFieldwork, rarity, sideQuests, skills, skillsByJob, skillCosts, skillSlotLimit, waterwheel, zones, itemNames } from "./content.js?v=20261216-professions";
import { terrainHeight, createWorld, regionLength, regionHalf } from "./world.js?v=20261216-professions";
import { GameAudio } from "./audio.js?v=20261216-professions";
import { ingredients, potions, blend } from "./alchemy.js?v=20261216-professions";

const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const freshInventory = () => ({ herb: 2, mote: 0, shard: 0, potion: 2, sword: 0, cloak: 0, relic: 0, ore: 0, crystals: [] });
const dodgeDuration = 0.32;
const isRangedSkill = (id, skill) => ["projectile", "pierce"].includes(skill?.type) || ["volley", "hawkeye", "scatterShot", "thornRain"].includes(id);
const enemyAttackPatterns = {
  mossling: ["strike", "cleave"], briar: ["snare", "strike"], fae: ["bolt", "dive"], goblin: ["strike", "cleave"],
  skeleton: ["strike", "cleave"], wisp: ["bolt", "burst"], golem: ["slam", "strike"], delveguard: ["slam", "burst"],
  gale: ["bolt", "gust"], harpy: ["dive", "bolt"], wraith: ["bolt", "cleave"], knight: ["cleave", "strike"],
  mage: ["bolt", "burst"], oracle: ["bolt", "burst"], sentinel: ["slam", "cleave"], drake: ["flame", "burst"], mordrak: ["bolt", "flame"],
  "ash-engine": ["slam", "flame", "bolt"],
};
const bossPhaseAttacks = { delveguard: ["burst", "slam"], gale: ["gust", "bolt"], knight: ["burst", "cleave"], oracle: ["burst", "bolt"], mordrak: ["burst", "flame"], "ash-engine": ["gust", "flame", "burst"] };
const enemyMoves = {
  strike: { range: 3.7, halfAngle: 1.18, damage: 1 },
  cleave: { range: 5, halfAngle: 1.12, damage: 1.1 },
  slam: { range: 4.7, damage: 1.25 },
  burst: { range: 6.8, damage: 1.15 },
  gust: { range: 5.8, damage: 1.1, push: 2.4 },
  snare: { range: 3.8, damage: .8, snare: 1.5 },
  flame: { range: 7.5, halfAngle: .82, damage: 1.25 },
  dive: { range: 6.5, halfAngle: .75, damage: 1.1, push: 1.5 },
  bolt: { range: 11, damage: 1, radius: 1.55 },
};

export function newSave(name, jobId, slot = 0, appearance = "dawn", campaignId = "realm") {
  const job = jobs.find((entry) => entry.id === jobId) || jobs[0];
  const campaign = campaignById(campaignId);
  return {
    version: 6, slot, name: String(name || "Wayfarer").trim().slice(0, 18), job: job.id, appearance,
    campaign: campaign.id, level: campaign.level, xp: 0, skillPoints: campaign.points,
    gold: campaign.gold, hp: job.stats.hp + (campaign.level - 1) * 10, mp: job.stats.mp + (campaign.level - 1) * 5,
    stamina: 100, zone: campaign.zone, x: 0, z: campaign.z, yaw: Math.PI, questIndex: 0,
    questCompleted: [], kills: 0, crystals: [], choice: null, stats: { distance: 0, attacked: false, cast: false, dodged: false, training: { distance: 0, attacked: false, cast: false, dodged: false }, wildlife: 0, runes: [], altars: [], inscription: false, bossKills: [] },
    side: {}, inventory: { ...freshInventory(), potion: campaign.tonics }, alchemy: { level: 1, xp: 0, recipes: [], knownTraits: [], activeEffects: [], stationTier: 0 }, reputation: {}, merchantStock: {}, equipment: { weapon: campaign.id === "siege" ? "Archive steel" : null, armor: null }, perks: [], learnedSkills: [], skillLoadout: [...(skillsByJob[job.id] || skillsByJob.warrior)], openedChests: [], dead: [], achievements: [], settings: { lang: "he", quality: "high", sensitivity: 0.8, shake: true, sound: true },
    createdAt: Date.now(), savedAt: Date.now(), seed: 7429,
    skillSlots: baseSkillSlots, perkRanks: {}, campaignProgress: {}, campaignSwitchUnlocked: false,
  };
}

const storyFields = ["zone", "x", "z", "yaw", "questIndex", "questCompleted", "crystals", "choice", "stats", "side", "openedChests", "dead"];

function storySnapshot(save) {
  const fields = Object.fromEntries(storyFields.map(key => [key, save[key]]));
  const localInventory = Object.fromEntries(Object.entries(save.inventory).filter(([key]) => key === "crystals" || key.startsWith("found:")));
  return structuredClone({ fields, localInventory });
}

export function switchCampaignSave(save, id) {
  const campaign = campaignById(id);
  const current = campaignById(save.campaign);
  const completed = current.quests.every(quest => save.questCompleted.includes(quest.id));
  if (campaign.id !== id || id === current.id || (!completed && !save.campaignSwitchUnlocked) || save.hp <= 0) return null;
  const progress = { ...save.campaignProgress, [current.id]: storySnapshot(save) };
  const start = newSave(save.name, save.job, save.slot, save.appearance, id);
  const next = structuredClone(progress[id] || storySnapshot(start));
  delete progress[id];
  const sharedInventory = Object.fromEntries(Object.entries(save.inventory).filter(([key]) => key !== "crystals" && !key.startsWith("found:")));
  const levelGain = Math.max(0, start.level - save.level);
  return {
    ...save, ...next.fields, campaign: id, campaignProgress: progress, campaignSwitchUnlocked: true,
    inventory: { ...sharedInventory, crystals: [], ...next.localInventory },
    level: save.level + levelGain, hp: save.hp + levelGain * 10, mp: save.mp + levelGain * 5,
    equipment: { ...save.equipment, weapon: save.equipment.weapon || start.equipment.weapon },
  };
}

export function restoreSkillLoadout(save) {
  const starter = skillsByJob[save.job] || skillsByJob.warrior;
  const known = new Set([...starter, ...(save.learnedSkills || []),...Object.keys(savedSpells(save))]);
  const requested = Array.isArray(save.skillLoadout) ? save.skillLoadout : starter;
  const used = new Set();
  return Array.from({ length: skillSlotLimit(save) }, (_, index) => {
    const id = requested[index];
    if (id === null) return null;
    if (known.has(id) && !used.has(id)) {
      used.add(id);
      return id;
    }
    const fallback = index < baseSkillSlots ? starter.find(skill => !used.has(skill)) : null;
    if (fallback) used.add(fallback);
    return fallback || null;
  });
}

export class RPGGame {
  constructor(renderer, save, emit = () => {}) {
    this.renderer = renderer; this.save = migrate(save); this.gear = equipment(save); this.emit = emit;
    this.events = new WorldEvents(this);
    this.campaign = campaignById(save.campaign);
    this.save.campaign = this.campaign.id;
    this.save.learnedSkills = Array.isArray(this.save.learnedSkills) ? this.save.learnedSkills : [];
    this.save.alchemy = { level: 1, xp: 0, recipes: [], knownTraits: [], activeEffects: [], stationTier: 0, ...(save.alchemy || {}) };
    this.save.alchemy.recipes = Array.isArray(this.save.alchemy.recipes) ? this.save.alchemy.recipes : [];
    this.save.alchemy.knownTraits = Array.isArray(this.save.alchemy.knownTraits) ? this.save.alchemy.knownTraits : [];
    this.save.alchemy.activeEffects = Array.isArray(this.save.alchemy.activeEffects) ? this.save.alchemy.activeEffects : [];
    this.save.reputation = { ...(save.reputation || {}) };
    this.save.merchantStock = { ...(save.merchantStock || {}) };
    this.save.skillSlots = skillSlotLimit(save);
    this.custom=savedSpells(save); this.save.skillLoadout = restoreSkillLoadout(save);
    this.save.perkRanks = { ...save.perkRanks };
    this.save.stats.training ||= this.save.questIndex === 1 ? { distance: this.save.stats.distance || 0, attacked: !!this.save.stats.attacked, cast: !!this.save.stats.cast, dodged: !!this.save.stats.dodged } : { distance: 0, attacked: false, cast: false, dodged: false };
    this.aim = null;
    this.save.stats.fieldwork = Array.isArray(this.save.stats.fieldwork) ? this.save.stats.fieldwork : [];
    this.activeDodge = null;
    this.defeated = save.hp <= 0;
    this.fieldEncounter = null;
    this.infiltration = { carrying: false, exposure: 0 };
    this.skillReadyAt = new Map();
    this.job = jobs.find((entry) => entry.id === save.job) || jobs[0];
    this.keys = { forward: "KeyW", backward: "KeyS", left: "KeyA", right: "KeyD", jump: "Space", sprint: "ShiftLeft", dodge: "KeyQ", interact: "KeyE", inventory: "KeyI", map: "KeyM", journal: "KeyJ", skills: "KeyK", pause: "Escape", lock: "KeyR", ...(save.settings.keymap || {}) };
    this.cooldowns = Array(this.save.skillSlots).fill(0); this.effects = []; this.floaters = []; this.shake = 0; this.zoom = 1; this.time = 0.37; this.elapsed = 0; this.uiTimer = 0; this.gateWarned = false;
    this.player = { x: save.x || 0, z: Number.isFinite(save.z) ? save.z : 34, y: 0, vy: 0, yaw: save.yaw || 0, speed: 0, blocking: false, invuln: 0, shieldUntil: 0, snaredUntil: 0, attack: 0, attackCooldown: 0, dodgeCooldown: 0, jumpAge: 0 };
    this.world = createWorld(renderer, save.zone || 0, this.campaign.id); this.zoneIndex = save.zone || 0; this.maxZone = this.getMaxZone();
    this.worlds = new Map([[this.zoneIndex, this.world]]);
    this.enemies = this.world.enemyActors.map((enemy, index) => ({ ...enemy, key: `${this.zoneIndex}:${enemy.id}:${index}` }));
    for (const actor of this.enemies) if (save.dead.includes(actor.key)) actor.alive = false;
    this.interactables = this.world.interactables.map((node) => ({ ...node, used: save.stats.runes.includes(node.id) || save.stats.altars.includes(node.id) || (node.id === "inscription" && save.stats.inscription) || (node.kind === "crystal" && save.stats.crystalZones?.includes(this.zoneIndex)) }));
    this.refreshTraders();
    this.events.enter();
    this.closest = null; this.dialogue = false; this.won = save.questIndex >= this.campaign.quests.length; this.journalTab = "main";
    if (this.won) this.save.campaignSwitchUnlocked = true;
    if (this.inFortressMission() && this.player.z > fortressRoute.entrance.z) Object.assign(this.player, fortressRoute.entrance);
    this.audio = null; this.lastConflictAt = -Infinity; this.nextFootstepAt = 0; this.lastHeal = 0; this.lastCamera = null; this.weather = "clear"; this.weatherTimer = 32 + (save.seed % 18);
    this.restorePosition();
    this.createWorldPickups();updateSky(this);
  }

  restorePosition() {
    this.player.x = clamp(this.player.x, -44, 44); this.player.z = clamp(this.player.z, -regionHalf, regionHalf);
    this.player.y = terrainHeight(this.world.zone, this.player.x, this.player.z) + 0.9;
  }

  zoomBy(deltaY) {
    if (!Number.isFinite(deltaY)) return;
    this.zoom = clamp(this.zoom * Math.exp(-deltaY * .0018), .78, 5.8);
  }

  getMaxZone() {
    return Math.max(this.currentQuest()?.zone ?? 0, ...this.campaign.quests.filter(quest => this.save.questCompleted.includes(quest.id)).map(quest => quest.zone));
  }

  refreshTraders(){
    const trader=caravan(this);
    this.marketDay=trader.day;
    this.npcs=[...this.world.npcActors,...this.events.sites(this.zoneIndex)];
    if(trader.zone===this.zoneIndex)this.npcs.push(trader);
  }
  createWorldPickups() {
    if(this.zoneIndex===0)for(const [i,z] of [13,17,21].entries()){
      this.enemies.push({id:"golem",dummy:true,name:{he:"בובת אימון",en:"Practice dummy"},key:"dummy"+i,x:-11,z,hp:1000,maxHp:1000,alive:true,color:"#af894d",yaw:0,frozen:0,level:1});
    }
    const points = [[-23, 7], [23, 16], [-26, -17], [24, -21], [0, 26]];
    this.pickups = points.map(([x, z], i) => {
      const kind = i % 4 === 0 ? "herb" : i % 4 === 1 ? "mote" : i % 4 === 2 ? "shard" : "ore";
      return { id: `${this.zoneIndex}-${kind}-${i}`, kind, x, z, bob: i * 1.6, collected: this.save.inventory[`found:${this.zoneIndex}-${kind}-${i}`] === 1 };
    }).filter((item) => !item.collected);
    const ingredientSpots = [[-26, -8], [26, -7], [-28, 20], [27, 28], [-18, 34], [7, 12], [-8, 17], [12, -24], [-12, -21], [7, 32]];
    for (const ingredient of ingredients.filter(item => item.zone === this.zoneIndex)) {
      const index = ingredients.filter(item => item.zone === this.zoneIndex).indexOf(ingredient);
      const id = `ingredient-${ingredient.id}`;
      if (this.save.inventory[`found:${this.zoneIndex}-${id}`]) continue;
      const [x, z] = ingredientSpots[index % ingredientSpots.length];
      const tint = ["#8fd69b", "#b68de0", "#77d5dc", "#efd078"][ingredient.rarity - 1] || "#efd078";
      this.pickups.push({ id: `${this.zoneIndex}-${id}`, kind: "ingredient", ingredientId: ingredient.id, name: ingredient.name, color: tint, x, z, bob: index * 1.2, collected: false });
    }
    const chestPos = [[20, 26], [-24, -30], [23, -25]][this.zoneIndex % 3];
    this.chest = { id: `chest-${this.zoneIndex}`, x: chestPos[0], z: chestPos[1], opened: this.save.openedChests.includes(this.zoneIndex) };
  }

  worldAt(index) {
    if (!this.worlds.has(index)) this.worlds.set(index, createWorld(this.renderer, index, this.campaign.id));
    return this.worlds.get(index);
  }

  setZone(index, z, walking = false) {
    this.fieldEncounter = null;
    this.infiltration = { carrying: false, exposure: 0 };
    const oldGround = terrainHeight(this.world.zone, this.player.x, this.player.z) + .9;
    const aboveGround = Math.max(0, this.player.y - oldGround);
    this.zoneIndex = clamp(index, 0, zones.length - 1); this.save.zone = this.zoneIndex;
    this.world = this.worldAt(this.zoneIndex);
    this.enemies = this.world.enemyActors.map((enemy, i) => ({ ...enemy, key: `${this.zoneIndex}:${enemy.id}:${i}` }));
    for (const actor of this.enemies) if (this.save.dead.includes(actor.key)) actor.alive = false;
    this.interactables = this.world.interactables.map((node) => ({ ...node, used: this.save.stats.runes.includes(node.id) || this.save.stats.altars.includes(node.id) || (node.id === "inscription" && this.save.stats.inscription) || (node.kind === "crystal" && this.save.stats.crystalZones?.includes(this.zoneIndex)) }));
    this.refreshTraders();
    this.events.enter();
    if (!walking) {
      this.activeDodge = null;
      this.player.x = 0;
      this.player.vy = 0;
    }
    this.player.z = z;
    this.restorePosition();
    if (walking) this.player.y += aboveGround;
    this.save.x = this.player.x;
    this.save.z = this.player.z;
    this.createWorldPickups(); this.followers={}; updateSky(this); this.effects = []; this.lastConflictAt = -Infinity; this.retuneMusic(); this.emit({ type: "zone", zone: this.zoneIndex, name: zones[this.zoneIndex].name });
    this.emitHud(); this.autosave();
  }

  currentQuest() { return this.campaign.quests[this.save.questIndex] || null; }
  aimAt(x, z) {
    if (!Number.isFinite(x) || !Number.isFinite(z)) return;
    this.aim = { x, z };
    const dx = x - this.player.x, dz = z - this.player.z;
    if (Math.hypot(dx, dz) > 0.12) this.player.yaw = Math.atan2(dx, dz);
  }
  levelNeed(level = this.save.level) { return Math.floor(90 + level * 52 + Math.pow(level, 1.7) * 12); }
  expFraction() { return clamp(this.save.xp / this.levelNeed(), 0, 1); }
  near(a, b, range = 4) { return Math.hypot(a.x - b.x, a.z - b.z) <= range; }
  nextFieldwork(questId) {
    const stats = this.save.stats;
    if ((questId === "merchant" && stats.merchant) || (questId === "mountain" && stats.bossKills.includes("gale")) ||
        (questId === "final" && stats.bossKills.includes("mordrak"))) return null;
    return questFieldwork[questId]?.find(step => !stats.fieldwork.includes(step.id)) || null;
  }

  canUseNode(node) {
    if(node.kind==="vault")return vaultOpen(this,node);
    if(node.kind==="friend")return !this.save.workshop.party?.[node.id];
    if (node.used) return false;
    if(node.kind==="resource")return !(this.save.workshop.harvest[node.id]>this.save.workshop.clock);
    if (node.kind === "waterwheel") return this.currentQuest()?.id === "waterwheel";
    return node.kind !== "fieldwork" || (node.quest === this.currentQuest()?.id && node.id === this.nextFieldwork(node.quest)?.id);
  }

  questObjectives() {
    const quest = this.currentQuest();
    if (!quest) {
      const patrol = this.patrolTarget();
      if (!patrol) return [];
      const remaining = this.enemies.filter(enemy => enemy.alive && enemy.questEncounter === patrol.id).length;
      const he = this.lang() === "he";
      const label = this.fieldEncounter ? (he ? `סיירת הדרך · אויבים שנותרו: ${remaining}` : `Road patrol · Foes left: ${remaining}`) :
        (he ? `הגיעו לסיור ב${zones[patrol.zone].name.he}` : `Reach the patrol in ${zones[patrol.zone].name.en}`);
      return [{ id: patrol.id, label, count: 0, total: 1, done: false }];
    }
    const stats = this.save.stats, lang = this.lang();
    const task = (id, he, en, count = 0, total = 1) => ({ id, label: lang === "he" ? he : en, count: clamp(count, 0, total), total, done: count >= total });
    if (quest.zone > this.zoneIndex) return [task("travel", `לכו דרומה בשביל אל ${zones[quest.zone].name.he}`, `Follow the road south to ${zones[quest.zone].name.en}`)];
    if (quest.zone < this.zoneIndex) return [task("travel", `לכו צפונה בשביל אל ${zones[quest.zone].name.he}`, `Follow the road north to ${zones[quest.zone].name.en}`)];
    const training = stats.training || { distance: stats.distance, attacked: stats.attacked, cast: stats.cast, dodged: stats.dodged };
    const pendingFieldwork = this.nextFieldwork(quest.id);
    const fieldTasks = (questFieldwork[quest.id] || []).map(step => task(step.id, step.he, step.en, Number(!pendingFieldwork || stats.fieldwork.includes(step.id))));
    if (this.fieldEncounter) {
      const { node, wave, held } = this.fieldEncounter;
      const remaining = this.enemies.filter(enemy => enemy.alive && enemy.questEncounter === node.id).length;
      const waveText = node.waves.length > 1 ? (lang === "he" ? `גל ${wave + 1}/${node.waves.length} · ` : `Wave ${wave + 1}/${node.waves.length} · `) : "";
      const timer = node.hold ? (this.lang() === "he" ? ` · הגנה ${Math.floor(held)}/${node.hold} שנ׳` : ` · Hold ${Math.floor(held)}/${node.hold}s`) : "";
      const step = fieldTasks.find(entry => entry.id === node.id);
      if (step) step.label = this.lang() === "he" ?
        `${waveText}אויבים שנותרו: ${remaining}${timer}` :
        `${waveText}Foes left: ${remaining}${timer}`;
    }
    if (quest.kind === "campaign-talk") return [...fieldTasks, task("campaign-speaker", quest.objective.he, quest.objective.en)];
    if (quest.kind === "campaign-field") return fieldTasks;
    if (quest.kind === "campaign-boss") return [...fieldTasks, task("campaign-boss", "הביסו את גולם המצור", "Defeat the Ash War Engine")];
    switch (quest.id) {
      case "arrival": return [task("elder", "דברו עם מיראל, ראשת הכפר", "Speak with Mirael, the village elder", Number(stats.arrival))];
      case "training": return [
        task("walk", this.touchMode ? "לכו 12 מטרים בעזרת הג׳ויסטיק" : "לכו 12 מטרים · WASD", this.touchMode ? "Walk 12 metres with the joystick" : "Walk 12 metres · WASD", Math.floor((training.distance || 0) / 12), 1),
        task("attack", this.touchMode ? "לחצו על תקיפה" : "בצעו התקפה · לחיצה שמאלית", this.touchMode ? "Tap Attack" : "Land an attack · left click", Number(training.attacked)),
        task("cast", this.touchMode ? "הקישו על כוח בסרגל" : "הטילו יכולת · מקש 1–5", this.touchMode ? "Tap a power in the hotbar" : "Cast an ability · key 1–5", Number(training.cast)),
        task("dodge", this.touchMode ? "לחצו על התחמקות" : "בצעו התחמקות · Q", this.touchMode ? "Tap Dodge" : "Dodge once · Q", Number(training.dodged)),
      ];
      case "waterwheel": return [task("waterwheel", "התאימו את החוגות לסימנים והפעילו את גלגל המים", "Match the dials to the marks and start the wheel", Number(!!stats.waterwheel))];
      case "wildwood": return [
        task("wildwood-kills", "הביסו יצורי יער", "Defeat woodland creatures", stats.wildlife, 3),
        task("wildwood-crystal", "געו בגביש בקרחת היער", "Touch the crystal in the glade", Number(stats.crystalZones?.includes(1))),
      ];
      case "merchant": return [...fieldTasks, task("trader", "החזירו את התיק לטובן", "Return the satchel to Tovan", Number(stats.merchant))];
      case "cavern": return [
        task("runes", "הפעילו את שלוש הרונות", "Awaken the three runes", stats.runes.filter((id) => id.startsWith("rune-")).length, 3),
        task("delveguard", "הביסו את שומר המעמקים", "Defeat the Delve Guardian", Number(stats.bossKills.includes("delve"))),
      ];
      case "mountain": return [...fieldTasks, task("gale", "הביסו את זקיף הרוחות", "Defeat the Gale Sentinel", Number(stats.bossKills.includes("gale")))];
      case "castle": return [
        task("inscription", "בחרו איך להחליש את האביר ליד הכתובת", "Choose how to weaken the knight at the inscription", Number(stats.inscription)),
        task("knight", "הביסו את אביר הצללים", "Defeat the Umbral Knight", Number(stats.bossKills.includes("warden"))),
      ];
      case "temple": return [
        task("altars", "הדליקו את שלושת המזבחות", "Kindle all three sanctums", stats.altars.filter((id) => id.startsWith("altar-")).length, 3),
        task("oracle", "הביסו את הנביאה העתיקה", "Defeat the Echo Oracle", Number(stats.bossKills.includes("oracle"))),
        task("temple-crystal", "געו בגביש האחרון", "Touch the final crystal", Number(stats.crystalZones?.includes(5))),
      ];
      case "truth": return [task("spirit", "דברו עם שומרת הזיכרון ובחרו תשובה", "Speak with the Keeper of Memory and choose a response", Number(stats.truth))];
      case "infiltration": {
        const alarm = Math.floor(this.infiltration.exposure * 100);
        const hint = alarm ? ` · ${lang === "he" ? "חשיפה" : "Detection"} ${alarm}%` : "";
        return [
          task("plans", "התגנבו אל שולחן המפות" + hint, "Reach the map table" + hint, Number(this.infiltration.carrying)),
          task("escape", "חזרו לנקודת המילוט עם המפה" + hint, "Return to the escape point with the plans" + hint, Number(!!stats.infiltration)),
        ];
      }
      case "final": return [...fieldTasks, task("mordrak", "הביסו את מורדראק", "Defeat Mordrak", Number(stats.bossKills.includes("mordrak")))];
      default: return [task("objective", quest.objective.he, quest.objective.en)];
    }
  }

  hudState() {
    const quest = this.currentQuest(), objectives = this.questObjectives();
    const progress = { value: objectives.length ? objectives.reduce((sum, step) => sum + (step.done ? 1 : step.count / step.total), 0) : 1, total: Math.max(1, objectives.length) };
    const target = this.currentTarget();
    return { zone: zones[this.zoneIndex], zoneIndex: this.zoneIndex, quest, objectives, progress, objective: this.objectivePosition(), levelNeed: this.levelNeed(), target, hero: this.save, maxHp: this.maxHp(), maxMp: this.maxMp(), skills: this.currentSkills(), cooldowns: this.cooldowns, player: this.player, time: this.time, day: sky(this).day, weather: this.weather || "clear" };
  }

  objectivePosition() {
    const tracked=this.events.goal();
    if(tracked)return tracked;
    const quest = this.currentQuest();
    if (!quest) {
      const patrol = this.patrolTarget();
      if (!patrol) return null;
      if (this.zoneIndex === patrol.zone) return patrol;
      return { x: 0, z: patrol.zone > this.zoneIndex ? regionHalf : -regionHalf };
    }
    if (quest.zone !== this.zoneIndex) return { x: 0, z: quest.zone > this.zoneIndex ? regionHalf : -regionHalf };
    const npc = (id) => { const actor = this.npcs.find((entry) => entry.id === id); return actor ? { x: actor.x, z: actor.z } : null; };
    const marker = (id) => { const node = this.interactables.find((entry) => entry.id === id && !entry.used); return node ? { x: node.x, z: node.z } : null; };
    const boss = (id) => { const target = this.enemies.find((entry) => entry.id === id && entry.alive && this.isBossActive(entry)); return target ? { x: target.x, z: target.z } : null; };
    const next = this.questObjectives().find((step) => !step.done);
    if (!next) return null;
    if (next.id === "waterwheel") return waterwheel;
    if (next.id === "plans") return fortressRoute.plans;
    if (next.id === "escape") return fortressRoute.entrance;
    if (next.id === this.nextFieldwork(quest.id)?.id) return marker(next.id);
    if (next.id === "campaign-speaker") return npc(quest.target);
    if (next.id === "campaign-boss") return boss(quest.boss);
    if (next.id === "elder") return npc("elder");
    if (next.id === "trader") return npc("trader");
    if (next.id === "spirit") return npc("spirit");
    if (next.id === "wildwood-kills") return this.enemies.filter((enemy) => enemy.alive && !enemy.boss).sort((a, b) => distance(a, this.player) - distance(b, this.player))[0] || null;
    if (next.id === "wildwood-crystal" || next.id === "temple-crystal") return marker("crystal");
    if (next.id === "runes") return marker("rune-0") || marker("rune-1") || marker("rune-2");
    if (next.id === "delveguard") return boss("delveguard");
    if (next.id === "gale") return boss("gale");
    if (next.id === "inscription") return marker("inscription");
    if (next.id === "knight") return boss("knight");
    if (next.id === "altars") return marker("altar-0") || marker("altar-1") || marker("altar-2");
    if (next.id === "oracle") return boss("oracle");
    if (next.id === "mordrak") return boss("mordrak");
    return null;
  }

  skill(id) {return this.custom?.[id]||skills[id];}
  currentSkills() { return this.save.skillLoadout || skillsByJob[this.save.job] || skillsByJob.warrior; }

  skillSlotCost() { return extraSlotCosts[this.save.skillSlots - baseSkillSlots] ?? null; }

  buySkillSlot() {
    const cost = this.skillSlotCost();
    if (cost === null || this.save.skillPoints < cost) return false;
    this.save.skillPoints -= cost;
    this.save.skillSlots++;
    this.save.skillLoadout.push(null);
    this.cooldowns.push(0);
    this.emitHud();
    this.autosave();
    return true;
  }
  isBossActive(actor) {
    if(actor.vault)return true;
    if (this.inFortressMission()) return false;
    if (!actor.boss) return true;
    const quest = this.currentQuest()?.id;
    if (actor.id === "ash-engine") return quest === "siege-engine" && !this.nextFieldwork(quest);
    if (actor.id === "delveguard") return quest === "cavern" && this.save.stats.runes.filter((x) => x.startsWith("rune-")).length >= 3;
    if (actor.id === "gale") return quest === "mountain" && !this.nextFieldwork("mountain");
    if (actor.id === "knight") return quest === "castle" && this.save.stats.inscription;
    if (actor.id === "oracle") return quest === "temple" && this.save.stats.altars.filter((x) => x.startsWith("altar-")).length >= 3;
    if (actor.id === "mordrak") return quest === "final" && !this.nextFieldwork("final");
    return Boolean(quest);
  }

  currentTarget() {
    const foes = this.enemies.filter((enemy) => enemy.alive && (!enemy.dummy||this.near(enemy,this.player,5)) && this.isBossActive(enemy));
    if (!foes.length) return null;
    const lock = this.lockedEnemy && foes.find((e) => e.key === this.lockedEnemy);
    const candidate = lock || foes.reduce((best, item) => distance(item, this.player) < distance(best, this.player) ? item : best, foes[0]);
    return distance(candidate, this.player) < 18 ? candidate : null;
  }

  emitHud() { this.emit({ type: "hud", state: this.hudState() }); }
  toast(text, kind = "normal") { this.emit({ type: "toast", text, kind }); }
  addShake(amount = 0.2) { if (this.save.settings.shake !== false) this.shake = clamp(this.shake + amount, 0, 1); }
  sound(frequency = 320, duration = 0.12, shape = "sine") {
    this.audio?.playTone(frequency, duration, shape);
  }

  audioCue(name) { this.audio?.cue(name); }

  startMusic() {
    if (this.save.settings.sound === false) return;
    const WebAudio = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!WebAudio) return;
    try {
      this.audio ||= new GameAudio(new WebAudio(), this.save.settings);
      this.audio.updateSettings(this.save.settings);
      this.retuneMusic();
      this.audio.start();
    } catch { /* Continue when the browser does not support audio. */ }
  }

  retuneMusic() {
    this.audio?.setScene(zones[this.zoneIndex].id, !this.defeated && this.elapsed - this.lastConflictAt < 4);
  }

  setSound() {
    this.audio?.updateSettings(this.save.settings);
    if (this.save.settings.sound !== false) this.startMusic();
  }

  stopAudio() {
    this.audio?.dispose();
    this.audio = null;
  }

  update(dt, input = {}) {
    if (this.defeated) return;
    dt = Math.min(dt, 0.05); this.elapsed += dt; this.save.workshop.clock+=dt; this.time = (this.time + dt / 240) % 1;
    const alchemy = this.save.alchemy;
    alchemy.activeEffects = (alchemy.activeEffects || []).filter(effect => effect.remaining > 0);
    for (const effect of alchemy.activeEffects) { effect.remaining = Math.max(0, effect.remaining - dt);  }
    if(alchemy.activeEffects.length)this.save.hp=Math.min(this.maxHp(),this.save.hp+this.alchemyPower("regen")*dt);
    if(Math.floor(this.elapsed)!==Math.floor(this.elapsed-dt))record(this);
    if(this.marketDay!==Math.floor(this.save.workshop.clock/120))this.refreshTraders();
    updateSky(this);
    this.cooldowns = this.currentSkills().map(id => this.remainingCooldown(id));
    this.player.attackCooldown = Math.max(0, this.player.attackCooldown - dt); this.player.dodgeCooldown = Math.max(0, this.player.dodgeCooldown - dt); this.player.invuln = Math.max(0, this.player.invuln - dt); this.player.attack = Math.max(0, this.player.attack - dt);
    this.player.blocking = !!input.block && this.save.stamina > 1;
    const dx = input.move?.x ?? (Number(Boolean(input.right)) - Number(Boolean(input.left)));
    const dz = input.move?.z ?? (Number(Boolean(input.backward)) - Number(Boolean(input.forward)));
    const movement = Math.hypot(dx, dz);
    const sprinting = !this.player.blocking && !input.dodge && !this.activeDodge && input.sprint && this.save.stamina > 1 && movement > 0;
    this.player.running = sprinting;
    const staminaPerSecond = this.player.blocking ? -17 : sprinting ? -8 + this.perkBonus("ranger-run") : 21;
    this.save.stamina = clamp(this.save.stamina + staminaPerSecond * dt, 0, 100);
    const manaRegen = this.manaFlow();
    this.save.mp = clamp(this.save.mp + manaRegen * dt, 0, this.maxMp());
    this.aim = input.aim && Number.isFinite(input.aim.x) && Number.isFinite(input.aim.z) ? { x: input.aim.x, z: input.aim.z } : null;
    const aimX = this.aim ? this.aim.x - this.player.x : 0, aimZ = this.aim ? this.aim.z - this.player.z : 0;
    const mouseAiming = !!this.aim && Math.hypot(aimX, aimZ) > 0.12;
    if (mouseAiming) this.player.yaw = Math.atan2(aimX, aimZ);
    if (input.dodge) this.dodge(dx, dz);
    const activeDodge = this.activeDodge;
    if (activeDodge && dt > 0) {
      const stepTime = Math.min(dt, activeDodge.remaining);
      const speed = 8 + 8 * (activeDodge.remaining - stepTime / 2) / dodgeDuration;
      const beforeX = this.player.x, beforeZ = this.player.z;
      this.movePlayer(activeDodge.x * speed * stepTime, activeDodge.z * speed * stepTime);
      this.player.speed = Math.hypot(this.player.x - beforeX, this.player.z - beforeZ) / stepTime;
      activeDodge.remaining -= stepTime;
      if (activeDodge.remaining <= 0) {
        this.activeDodge = null;
        activeDodge.onFinish?.();
      }
    } else if (movement) {
      const wx = dx / movement, wz = dz / movement;
      const snared = this.player.snaredUntil > this.elapsed;
      const haste = this.player.hasteUntil > this.elapsed ? 1.35 : 1;
      const speedBoost = this.alchemyPower("speed")+this.bonus("speed");
      const speed = (this.job.stats.speed + this.perkBonus("agility")) * Math.min(1, movement) * (sprinting ? 1.47 : 1) * (snared ? .5 : 1) * haste * (1 + speedBoost);
      this.player.speed = speed; if (!mouseAiming) this.player.yaw = Math.atan2(wx, wz);
      const step = speed * dt, beforeX = this.player.x, beforeZ = this.player.z;
      this.movePlayer(wx * step, wz * step);
      const traveled = Math.hypot(this.player.x - beforeX, this.player.z - beforeZ);
      this.player.stride = ((this.player.stride || 0) + traveled * 2.9) % (Math.PI * 2);
      if (traveled > .003 && this.player.vy === 0 && this.elapsed >= this.nextFootstepAt) {
        this.audioCue("foot");
        this.nextFootstepAt = this.elapsed + (sprinting ? .24 : .37);
      }
      this.save.stats.distance += traveled;
      if (this.save.questIndex === 1) this.save.stats.training.distance += traveled;
      this.save.x = this.player.x; this.save.z = this.player.z; this.save.yaw = this.player.yaw;
    } else this.player.speed = 0;
    if (!activeDodge && input.jump && this.player.y <= terrainHeight(this.world.zone, this.player.x, this.player.z) + 1.0) { this.player.vy = 6.8; this.player.jumpAge = 0; this.sound(390, 0.08); }
    if (this.player.vy || this.player.y > terrainHeight(this.world.zone, this.player.x, this.player.z) + 0.92) {
      this.player.jumpAge += dt; this.player.vy -= 18 * dt; this.player.y += this.player.vy * dt;
      const ground = terrainHeight(this.world.zone, this.player.x, this.player.z) + 0.9;
      if (this.player.y <= ground) { this.player.y = ground; this.player.vy = 0; }
    }
    this.crossRegionBoundary();
    this.moveEnemies(dt);if(!this.defeated)updateFriends(this,dt);
    if (this.defeated) return;
    this.moveEffects(dt);
    if (this.defeated) return;
    this.updateFieldwork(dt);
    this.updateInfiltration(dt, sprinting);
    this.retuneMusic();
    this.collectPickups(); this.refreshInteraction(); this.checkQuest();
    this.shake = Math.max(0, this.shake - dt * 2.2);
    this.save.x = this.player.x; this.save.z = this.player.z; this.save.yaw = this.player.yaw;
    if(this.events.scenes.size && !this.dialogue) this.events.update(dt);
    this.uiTimer += dt;
    if (this.uiTimer >= 0.12) { this.uiTimer = 0; this.emitHud(); }
  }

  movePlayer(dx, dz) {
    const tryAt = (x, z) => {
      if (Math.abs(x) > 44 || Math.abs(z) > regionHalf + 1) return false;
      for (const collider of this.world.colliders) if (Math.hypot(x - collider.x, z - collider.z) < collider.radius + 0.5) return false;
      for (const actor of this.npcs) if (Math.hypot(x - actor.x, z - actor.z) < 1.25) return false;
      return true;
    };
    if (tryAt(this.player.x + dx, this.player.z + dz)) { this.player.x += dx; this.player.z += dz; }
    else { if (tryAt(this.player.x + dx, this.player.z)) this.player.x += dx; if (tryAt(this.player.x, this.player.z + dz)) this.player.z += dz; }
    this.player.y = Math.max(this.player.y, terrainHeight(this.world.zone, this.player.x, this.player.z) + 0.9);
  }

  crossRegionBoundary() {
    if (this.player.z > regionHalf) {
      const next = this.zoneIndex + 1;
      if (next <= this.getMaxZone()) this.setZone(next, this.player.z - regionLength, true);
      else {
        this.player.z = regionHalf;
        if (zones[next] && !this.gateWarned) this.toast(this.t("gateLocked", { area: zones[next].name[this.lang()] }), "warning");
        this.gateWarned = true;
      }
    } else if (this.player.z < -regionHalf) {
      if (this.zoneIndex > 0) this.setZone(this.zoneIndex - 1, this.player.z + regionLength, true);
      else this.player.z = -regionHalf;
    }
    if (Math.abs(this.player.z) < 43) this.gateWarned = false;
  }

  lang() { return this.save.settings.lang === "en" ? "en" : "he"; }
  t(key, vars = {}) {
    const dict = {
      gateLocked: { he: "הדרך ל{area} עודנה נעולה", en: "The path to {area} is still sealed" },
      collect: { he: "נאסף: {item}", en: "Collected: {item}" }, reward: { he: "+{xp} ניסיון · +{gold} מטבעות · נקודת מיומנות", en: "+{xp} XP · +{gold} coins · +1 skill point" },
      level: { he: "עלית לרמה {level}! נקודת מיומנות חדשה", en: "Level {level}! A new skill point awaits" },
      hit: { he: "פגיעה: {name} · {damage}", en: "Hit: {name} · {damage}" },
      needMana: { he: "אין מספיק מאנה", en: "Not enough mana" }, cooldown: { he: "היכולת עדיין בטעינה", en: "That skill is still recovering" },
      locked: { he: "השער הזה טרם נפתח", en: "This gate remains sealed" }, interact: { he: "לדבר עם {name}", en: "Talk to {name}" },
    };
    return (dict[key]?.[this.lang()] || key).replace(/\{(\w+)\}/g, (_, name) => vars[name] ?? "");
  }

  moveEnemies(dt) {
    const hero = this.player;
    for (const enemy of this.enemies) {
      if (enemy.dummy || !enemy.alive || !this.isBossActive(enemy)) continue;
      enemy.hitFlash = Math.max(0, (enemy.hitFlash || 0) - dt);
      enemy.frozen = Math.max(0, enemy.frozen - dt);
      enemy.cooldown -= dt;
      if (enemy.boss) this.updateBossPhase(enemy);
      if (enemy.stunned > 0) {
        enemy.stunned = Math.max(0, enemy.stunned - dt);
        continue;
      }
      if (enemy.telegraph > 0) {
        enemy.telegraph = Math.max(0, enemy.telegraph - dt);
        if (enemy.telegraph === 0) this.resolveEnemyAttack(enemy);
        if (this.defeated) return;
        continue;
      }
      const pattern = enemy.boss && enemy.phase > 1 ? bossPhaseAttacks[enemy.id] || ["burst","bolt","slam"] : enemyAttackPatterns[enemy.id];
      const attacks = enemy.attackPattern || pattern || ["strike", "cleave"];
      const attackCount = enemy.attackCount || 0;
      const style = attacks[attackCount % attacks.length];
      const move = enemyMoves[style];
      const d = distance(enemy, hero), aggro = this.alchemyPower("stealth") ? 8 : enemy.boss ? 33 : this.weather==="mist"?14:21;
      if (d < aggro) {
        const dx = hero.x - enemy.x, dz = hero.z - enemy.z;
        enemy.yaw = Math.atan2(dx, dz);
        const range = move.range * .82;
        const retreat = style === "bolt" && d < 5 && enemy.cooldown > 0;
        if ((d > range || retreat) && enemy.frozen <= 0) {
          const side = this.world.colliders.find((c) => Math.hypot(enemy.x - c.x, enemy.z - c.z) < c.radius + 1.2);
          const steer = side ? (side.x - enemy.x) * dz - (side.z - enemy.z) * dx > 0 ? -1 : 1 : 0;
          const speed = enemy.speed * (enemy.boss && enemy.phase > 1 ? 1.42 : 1.18) * (1-Math.min(.75,this.alchemyPower("slow")+(enemy.pathSlow>this.elapsed?.2:0)+(enemy.chilled>this.elapsed?this.bonus("slow"):0)));
          const direction = retreat ? -.6 : 1;
          const tx = (direction * dx + steer * -dz * .7) / (d || 1) * speed * dt;
          const tz = (direction * dz + steer * dx * .7) / (d || 1) * speed * dt;
          const nx = enemy.x + tx, nz = enemy.z + tz;
          if (Math.abs(nx) < 43 && Math.abs(nz) < 44 && !this.world.colliders.some((c) => Math.hypot(nx - c.x, nz - c.z) < c.radius + 0.8)) { enemy.x = nx; enemy.z = nz; }
        }
        if (d <= range + .25 && enemy.cooldown <= 0 && enemy.frozen <= 0) {
          enemy.attackStyle = style;
          enemy.attackCount = attackCount + 1;
          enemy.attackYaw = enemy.yaw;
          enemy.attackTarget = { x: hero.x, z: hero.z };
          this.lastConflictAt = this.elapsed;
          if (enemy.boss) this.audioCue("danger");
          enemy.telegraph = enemy.boss ? .83 : .58;
          enemy.cooldown = enemy.telegraph + (enemy.boss ? (enemy.phase === 3 ? .72 : 1.2) : .85 + Math.random() * .3);
          this.effects.push({ kind: "enemyTelegraph", source: enemy, style, ...move, x: enemy.x, z: enemy.z, targetX: hero.x, targetZ: hero.z, yaw: enemy.attackYaw, life: enemy.telegraph, maxLife: enemy.telegraph, color: "#ff766e" });
          this.emit({ type: "telegraph", enemy, time: enemy.telegraph });
        }
      } else {
        enemy.patrol += dt * 0.25; const px = Math.cos(enemy.patrol) * 0.35 * dt, pz = Math.sin(enemy.patrol) * 0.35 * dt;
        if (!this.world.colliders.some((c) => Math.hypot(enemy.x + px - c.x, enemy.z + pz - c.z) < c.radius + 0.8)) { enemy.x += px; enemy.z += pz; }
      }
    }
  }

  updateBossPhase(enemy) {
    const health = enemy.hp / enemy.maxHp;
    const phase = health <= .27 ? 3 : health <= .63 ? 2 : 1;
    if (phase <= enemy.phase) return;
    enemy.phase = phase;
    if(enemy.id==="gale")enemy.cooldown=.15;
    if(enemy.id==="oracle")enemy.hp=Math.min(enemy.maxHp,enemy.hp+Math.round(enemy.maxHp*.035));
    if(enemy.id==="mordrak")enemy.speed*=1.12;
    if(enemy.id==="delveguard")enemy.frozen=0;
    this.spawnRing(enemy.x,enemy.z,enemy.color);this.audioCue("danger");
    this.toast(this.lang() === "he" ? `${enemy.name.he} · שלב ${phase}` : `${enemy.name.en} · Phase ${phase}`, "warning");
    this.addShake(.35);
  }

  resolveEnemyAttack(enemy) {
    const style = enemy.attackStyle, move = enemyMoves[style];
    enemy.attackStyle = null;
    if (!move) return;
    if (style === "bolt") {
      const target = enemy.attackTarget;
      const travelTime = clamp(distance(enemy, target) / 24, .24, .52);
      this.effects.push({ kind: "enemyBolt", x: enemy.x, z: enemy.z, startX: enemy.x, startZ: enemy.z, targetX: target.x, targetZ: target.z, radius: move.radius, life: travelTime, maxLife: travelTime, color: enemy.color, source: enemy, hit: () => {
        if (distance(this.player, target) <= move.radius) this.applyEnemyHit(enemy, move.damage);
      } });
      this.emit({ type: "effect", kind: "enemyBolt", at: { x: enemy.x, z: enemy.z } });
      return;
    }
    const dx = this.player.x - enemy.x, dz = this.player.z - enemy.z, d = Math.hypot(dx, dz);
    const facing = d ? (dx * Math.sin(enemy.attackYaw) + dz * Math.cos(enemy.attackYaw)) / d : 1;
    if (d > move.range || (move.halfAngle && facing < Math.cos(move.halfAngle))) return;
    if (!this.applyEnemyHit(enemy, move.damage) || this.defeated) return;
    this.effects.push({ kind: "enemyImpact", style, x: this.player.x, z: this.player.z, life: .3, maxLife: .3, color: enemy.color });
    if (move.push && d) this.movePlayer(dx / d * move.push, dz / d * move.push);
    if (move.snare) this.player.snaredUntil = this.elapsed + move.snare;
  }

  applyEnemyHit(enemy, multiplier = 1) {
    if (this.defeated || this.player.invuln > 0) return false;
    const guardCost = 20 - this.perkBonus("warrior-block");
    if (this.player.blocking && this.save.stamina >= guardCost && this.inFront(enemy, .05)) {
      this.save.stamina -= guardCost;
      track(this,"block");milestone(this,"block");
      if(this.bonus("guard"))this.player.shieldUntil=Math.max(this.player.shieldUntil,this.elapsed+this.bonus("guard"));
      if(this.bonus("pulse"))this.hitEnemy(enemy,this.bonus("pulse"),"pulse");
      if (this.hasPerk("warrior-counter")) this.player.counterUntil = this.elapsed + 4;
      this.save.mp = Math.min(this.maxMp(), this.save.mp + (this.save.workshop.path===1?8:0) + this.perkBonus("spellknight-mana"));
      this.toast(this.lang() === "he" ? "חסימה מוצלחת" : "Perfect guard", "reward");
      this.audioCue("block"); this.emitHud();
      return false;
    }
    const pressure = this.campaign.id === "lantern" ? .95 : enemy.boss ? 1.75 + (enemy.phase - 1) * .18 : 1.85;
    const weakenedBlade = enemy.id === "knight" && this.save.stats.knightBinding === "blade" ? .72 : 1;
    const ward = enemy.id === "ash-engine" && this.save.choice === "ward-pact" ? .75 : 1;
    this.damagePlayer(Math.round(enemy.damage * multiplier * pressure * weakenedBlade * ward), enemy);
    return true;
  }

  damagePlayer(amount, source = null) {
    if (this.defeated) return;
    const element = ["drake","mordrak","ash-engine"].includes(source?.id) ? "fire" : ["harpy","gale"].includes(source?.id) ? "ice" : ["wisp","oracle"].includes(source?.id) ? "lightning" : null;
    amount *= protection(this,element);
    if (source?.id==="gale") amount *= 1-Math.min(.8,this.alchemyPower("lightningResist"));
    this.lastConflictAt = this.elapsed;
    this.save.hp = Math.max(0, this.save.hp - Math.round(amount)); wear(this,"armor"); this.addShake(0.22); this.audioCue("hurt");
    this.emitFloat(`-${Math.round(amount)}`, "damage"); this.emitHud();
    if (this.save.hp <= 0) this.knockout();
  }

  knockout() {
    if (this.defeated) return;
    this.defeated = true;
    this.audioCue("defeat");
    this.retuneMusic();
    this.activeDodge = null;
    this.save.stats.deaths = (this.save.stats.deaths || 0) + 1;
    this.save.stats.lastDefeatGold = Math.min(this.save.gold, Math.max(5, Math.floor(this.save.gold * .1)));
    this.save.gold -= this.save.stats.lastDefeatGold;
    this.save.x = this.player.x;
    this.save.z = this.player.z;
    this.autosave();
    this.emit({ type: "defeat", goldLost: this.save.stats.lastDefeatGold });
  }

  retry() {
    if (!this.defeated) return false;
    this.defeated = false;
    this.save.hp = this.maxHp();
    this.save.mp = this.maxMp();
    this.save.stamina = 100;
    Object.assign(this.player, { invuln: 1.5, shieldUntil: 0, snaredUntil: 0, counterUntil: 0, hasteUntil: 0, empowerUntil: 0, manaFlowUntil: 0, dodgeCooldown: 0, attackCooldown: 0 });
    this.skillReadyAt.clear();
    this.cooldowns.fill(0);
    this.setZone(this.zoneIndex, this.zoneIndex ? -43 : 34);
    this.refreshInteraction();
    return true;
  }

  moveEffects(dt) {
    for (const effect of [...this.effects]) {
      // The attack and its warning share one clock, including the first frame.
      if (effect.kind === "enemyTelegraph") effect.life = effect.source.alive ? effect.source.telegraph : 0;
      else effect.life -= dt;
      if (effect.kind === "projectile" || effect.kind === "enemyBolt") {
        const total = effect.maxLife || 0.38, raw = clamp(1 - effect.life / total, 0, 1), p = 1 - (1 - raw) * (1 - raw);
        effect.x = effect.startX + (effect.targetX - effect.startX) * p; effect.z = effect.startZ + (effect.targetZ - effect.startZ) * p;
        if (effect.life <= 0 && effect.hit) effect.hit();
      }
      if (effect.kind === "spark") { effect.x += (effect.vx || 0) * dt; effect.z += (effect.vz || 0) * dt; effect.vx *= Math.max(0, 1 - dt * 2.8); effect.vz *= Math.max(0, 1 - dt * 2.8); }
      if (effect.kind === "skillZone") this.updateSkillZone(effect);
      const index = this.effects.indexOf(effect);
      if (effect.life <= 0 && index >= 0) this.effects.splice(index, 1);
      if (this.defeated) return;
    }
  }

  updateFieldwork(dt) {
    const quest = this.currentQuest();
    const step = this.nextFieldwork(quest?.id);
    const patrol = this.patrolTarget();
    const node = patrol?.zone === this.zoneIndex ? patrol : this.interactables.find(item => item.kind === "fieldwork" && item.id === step?.id);
    if (!node) return;
    const distanceToNode = distance(this.player, node);
    if (!this.fieldEncounter) {
      if (distanceToNode > 4.2) return;
      if (!node.waves) {
        this.completeFieldwork(node);
        return;
      }
      this.fieldEncounter = { node, wave: 0, held: 0, gap: 0 };
      this.spawnFieldWave();
      return;
    }
    if (distanceToNode > 24) {
      this.enemies = this.enemies.filter(enemy => enemy.questEncounter !== node.id);
      this.fieldEncounter = null;
      this.toast(this.lang() === "he" ? "עזבתם את אזור הקרב. חזרו כדי לנסות שוב." : "You left the encounter. Return to try again.", "warning");
      return;
    }
    const fight = this.fieldEncounter;
    if (node.hold && distanceToNode <= 8) fight.held = Math.min(node.hold, fight.held + dt);
    if (this.enemies.some(enemy => enemy.alive && enemy.questEncounter === node.id)) return;
    if (fight.wave + 1 < node.waves.length) {
      fight.gap += dt;
      if (fight.gap >= 1.3) {
        fight.wave++;
        fight.gap = 0;
        this.spawnFieldWave();
      }
    } else if (fight.held >= (node.hold || 0)) {
      this.enemies = this.enemies.filter(enemy => enemy.questEncounter !== node.id);
      this.fieldEncounter = null;
      this.completeFieldwork(node);
    }
  }

  spawnFieldWave() {
    const { node, wave } = this.fieldEncounter;
    const templates = node.waves[wave];
    const occupied = [...this.enemies.filter(enemy => enemy.alive), ...this.npcs, this.player];
    const candidates = [7.5, 10, 5.5].flatMap(radius => Array.from({ length: 16 }, (_, i) => {
      const angle = i * Math.PI / 8 + wave * .45;
      return { x: node.x + Math.cos(angle) * radius, z: node.z + Math.sin(angle) * radius };
    })).filter(point => Math.abs(point.x) < 39 && Math.abs(point.z) < 41 &&
      this.world.colliders.every(collider => distance(point, collider) > collider.radius + 1));
    for (const [index, id] of templates.entries()) {
      const template = enemies.find(enemy => enemy.id === id);
      const spot = candidates.find(point => occupied.every(actor => distance(actor, point) > 2.5)) || { x: node.x + index * 2, z: node.z + 4 };
      occupied.push(spot);
      const hp = Math.round(template.hp * (this.campaign.id === "lantern" ? .95 : this.zoneIndex === 6 ? 1.65 : 1.2));
      this.enemies.push({ ...template, ...spot, hp, maxHp: hp, zone: this.zoneIndex, alive: true, questEncounter: node.id,
        key: `encounter:${node.id}:${wave}:${index}`, cooldown: .85 + index * .4, phase: 1, frozen: 0, patrol: 0 });
      this.spawnBurst(spot.x, spot.z, node.color, 12);
    }
    const he = this.lang() === "he";
    const warning = this.campaign.id === "lantern" ? (he ? "יצורי יער מתקרבים לפנס" : "Woodland creatures are approaching the lantern") :
      (he ? `התקפת אויבים · גל ${wave + 1}/${node.waves.length}` : `Enemies incoming · Wave ${wave + 1}/${node.waves.length}`);
    this.toast(warning, "warning");
    this.sound(158, .28, "triangle");
    this.emitHud();
  }

  completeFieldwork(node) {
    if (node.id === "road-patrol") {
      const record = this.save.side.roadPatrol;
      record.accepted = false;
      record.completed++;
      this.save.skillPoints += 2;
      this.save.xp += 140;
      this.save.gold += 55;
      this.levelUpIfReady();
      this.toast(this.lang() === "he" ? "הסיור הושלם · 2 נקודות מיומנות" : "Patrol complete · +2 skill points", "reward");
      this.autosave();
      this.emitHud();
      return;
    }
    this.save.stats.fieldwork.push(node.id);
    this.spawnBurst(node.x, node.z, node.color, 20);
    this.sound(600, .22, "sine");
    const messages = {
      tracks: ["עקבות העגלה מובילות לתיק של טובן", "The wagon tracks lead to Tovan's satchel"],
      satchel: ["המארב הסתיים. החזירו את התיק לטובן", "Ambush defeated. Return the satchel to Tovan"],
      beacon: ["המשואה הודלקה. האור חושף את הדרך לזקיף", "Beacon lit. Its light reveals the way to the sentinel"],
      seal: ["חותם הצל נשבר", "Shadow seal broken"],
    };
    const he = this.lang() === "he";
    const campaignMessage = {
      "lantern-road": he ? "הפנס דולק. המשפחות יכולות לראות את השביל." : "The lantern is lit. The families can see the trail.",
      "siege-lines": he ? "נקודת האספקה נפלה. ללגיון יש פחות ציוד." : "The supply position has fallen. The Legion is running out of equipment.",
      "siege-engine": he ? "מצבר האפר הושבת." : "The ash battery is disabled.",
    };
    this.toast(campaignMessage[node.quest] ?? messages[node.model]?.[he ? 0 : 1] ?? (he ? "היעד הושלם" : "Objective completed"), "reward");
    this.checkQuest();
    this.autosave();
    this.emitHud();
  }

  patrolLocation() {
    const zone = this.campaign.id === "lantern" ? 1 : 6;
    return {
      id: "road-patrol", model: "beacon", role: "marker", kind: "fieldwork", zone,
      x: -3, z: -13, color: "#edc184",
      waves: zone === 1 ? [["mossling", "fae"], ["briar", "mossling"]] : [["wraith", "mage"], ["drake", "sentinel"]],
    };
  }

  patrolTarget() { return this.won && this.save.side.roadPatrol?.accepted ? this.patrolLocation() : null; }

  acceptPatrol() {
    if (!this.won || this.patrolTarget()) return false;
    const completed = this.save.side.roadPatrol?.completed || 0;
    this.save.side.roadPatrol = { accepted: true, completed };
    this.emitHud();
    this.autosave();
    return true;
  }

  inFortressMission() {
    return this.zoneIndex === 6 && this.currentQuest()?.id === "infiltration";
  }

  fortressSentries() {
    return fortressRoute.sentries.map(({ from, to, period, offset }) => {
      const cycle = (this.elapsed / period + offset) % 1;
      const direction = cycle < .5 ? 1 : -1;
      const fraction = 1 - Math.abs(2 * cycle - 1);
      const dx = to[0] - from[0], dz = to[1] - from[1];
      return {
        x: from[0] + dx * fraction,
        z: from[1] + dz * fraction,
        yaw: Math.atan2(dx * direction, dz * direction),
        role: "sentry", range: 10, angle: .65, speed: 3,
      };
    });
  }

  sentrySeesPlayer(sentry) {
    const dx = this.player.x - sentry.x, dz = this.player.z - sentry.z;
    const d = Math.hypot(dx, dz);
    if (d < 1.3) return true;
    if (d > sentry.range || dx * Math.sin(sentry.yaw) + dz * Math.cos(sentry.yaw) < Math.cos(sentry.angle) * d) return false;
    return !this.world.colliders.some(collider => {
      const fraction = ((collider.x - sentry.x) * dx + (collider.z - sentry.z) * dz) / (d * d);
      return fraction > 0 && fraction < 1 &&
        Math.hypot(collider.x - sentry.x - fraction * dx, collider.z - sentry.z - fraction * dz) < collider.radius;
    });
  }

  updateInfiltration(dt, sprinting) {
    if (!this.inFortressMission()) return;
    const trial = this.infiltration;
    const seen = this.fortressSentries().some(sentry => this.sentrySeesPlayer(sentry));
    const concealment = this.alchemyPower("stealth") ? .48 : 1;
    trial.exposure = clamp(trial.exposure + dt * (seen ? (sprinting ? 1.7 : .86) * concealment : -.75), 0, 1);
    const he = this.lang() === "he";
    if (trial.exposure === 1) {
      Object.assign(this.player, fortressRoute.entrance, { vy: 0, speed: 0 });
      this.restorePosition();
      this.activeDodge = null;
      trial.carrying = false;
      trial.exposure = 0;
      this.toast(he ? "הזקיפים תפסו אותך. נסו שוב משביל המילוט." : "The sentries caught you. Try again from the escape trail.", "warning");
      this.emitHud();
      return;
    }
    if (!trial.carrying && this.near(this.player, fortressRoute.plans, 1.8)) {
      trial.carrying = true;
      this.toast(he ? "המפה בידך. חזרו לנקודת המילוט." : "You have the plans. Return to the escape trail.", "reward");
    } else if (trial.carrying && this.near(this.player, fortressRoute.entrance, 3)) {
      this.save.stats.infiltration = true;
      this.checkQuest();
    }
  }

  waterwheelDials() {
    const dials = this.save.stats.wheelDials;
    if (Array.isArray(dials) && dials.length === 3 && dials.every(value => Number.isInteger(value) && value >= 0 && value < 3)) return dials;
    return this.save.stats.wheelDials = [...waterwheel.start];
  }

  openWaterwheel() {
    const he = this.lang() === "he";
    const dials = this.waterwheelDials();
    const show = values => values.map(value => waterwheel.symbols[value]).join("  ");
    this.dialogue = true;
    this.emit({
      type: "dialog",
      speaker: he ? "גלגל המים" : "Village waterwheel",
      body: he ? `הסדר החרוט, משמאל לימין: ${show(waterwheel.target)}. סובבו את החוגות כדי להתאים.` :
        `The engraving reads left to right: ${show(waterwheel.target)}. Turn the dials to match it.`,
      choices: [
        ...dials.map((value, index) => ({ action: `wheel-${index}`, label: `${he ? "חוגה" : "Dial"} ${index + 1} · ${waterwheel.symbols[value]}` })),
        { action: "wheel-start", label: he ? "להפעיל את הגלגל" : "Start the wheel" },
        { action: "close", label: he ? "לצאת" : "Leave" },
      ],
    });
  }

  chooseWaterwheel(action) {
    if (this.currentQuest()?.id !== "waterwheel" || this.zoneIndex !== 0 || !this.near(this.player, waterwheel, 4.4)) return;
    const dials = this.waterwheelDials();
    const index = ["wheel-0", "wheel-1", "wheel-2"].indexOf(action);
    if (index >= 0) {
      dials[index] = (dials[index] + 1) % waterwheel.symbols.length;
      this.autosave();
    } else if (action === "wheel-start" && dials.every((value, i) => value === waterwheel.target[i])) {
      this.save.stats.waterwheel = true;
      this.spawnBurst(waterwheel.x, waterwheel.z, "#abe8dd", 20);
      this.checkQuest();
      return;
    } else if (action === "wheel-start") {
      this.toast(this.lang() === "he" ? "הגלגל תקוע. בדקו שוב את סדר הסימנים." : "The wheel is jammed. Check the order of the marks.", "warning");
    }
    this.openWaterwheel();
  }

  refreshInteraction() {
    let best = null, bestD = 99;
    for(const node of this.interactables)if(node.kind==="resource"&&this.near(node,this.player,9))this.save.workshop.notes[node.id]??=0;
    for (const npc of this.npcs) { const d = distance(npc, this.player); if (d < 4.2 && d < bestD) { best = { type: "npc", value: npc, d }; bestD = d; } }
    for (const item of this.interactables) if (item.kind !== "fieldwork" && this.canUseNode(item)) { const d = distance(item, this.player); if (d < 4.4 && d < bestD) { best = { type: "item", value: item, d }; bestD = d; } }
    if (this.chest && !this.chest.opened) { const d = distance(this.chest, this.player); if (d < 3.5 && d < bestD) { best = { type: "chest", value: this.chest, d }; bestD = d; } }
    this.closest = best;
    this.emit({ type: "nearby", value: best ? this.interactionLabel(best) : null });
  }

  interactionLabel(entry) {
    const lang = this.lang();
    if (entry.type === "npc") return entry.value.name[lang];
    if (entry.type === "chest") return lang === "he" ? "תיבת אוצר" : "Treasure cache";
    if(entry.value.kind==="resource")return lang==="he"?"איסוף משאבים":"Gather resources";
    if(entry.value.kind==="vault")return entry.value.name[lang==="he"?0:1];
    if(entry.value.kind==="friend")return (lang==="he"?"צירוף · ":"Recruit · ")+entry.value.name[lang==="he"?0:1];
    if(entry.value.kind==="home")return lang==="he"?"בית הגפן":"Vine cottage";
    if(entry.value.kind==="guild")return entry.value.name[lang==="he"?0:1];
    if(entry.value.kind==="enchant")return lang==="he"?"כישוף ציוד":"Enchant gear";
    if (entry.value.kind === "waterwheel") return lang === "he" ? "לכוון את חוגות גלגל המים" : "Adjust the waterwheel dials";
    if (entry.value.kind === "alchemy-lab") return lang === "he" ? "להשתמש בתחנת האלכימיה" : "Use the alchemy still";
    const labels = {
      rune: { he: "להפעיל רונת הד", en: "Awaken echo rune" }, altar: { he: "להדליק מזבח", en: "Kindle the sanctum" },
      crystal: { he: "לגעת בגביש", en: "Touch the crystal" }, inscription: { he: "לקרוא כתובת עתיקה", en: "Read the old inscription" },
    };
    return labels[entry.value.kind]?.[lang] || (lang === "he" ? "לחקור" : "Explore");
  }

  interact() {
    if (this.defeated) return false;
    const entry = this.closest;
    if (!entry) return false;
    if (entry.type === "npc") { this.talk(entry.value); return true; }
    if (entry.type === "chest") { this.openChest(); return true; }
    this.activate(entry.value); return true;
  }

  talk(npc) {
    if(npc.eventId)return this.events.talk(npc);
    const lang = this.lang(), q = this.currentQuest();
    this.progressSide("talk", npc.id);
    const lines = npc.dialog?.[lang] || this.npcLine(npc.id, lang);
    let body = lines?.[0] || (lang === "he" ? "הדרכים ארוכות, אבל הממלכה עוד זוכרת טוב לב." : "The roads are long, but the realm still remembers kindness.");
    let choices = [{ label: lang === "he" ? "להמשיך" : "Continue", action: "close" }];
    const service=services[npc.id],l=lang==="he"?0:1;
    const actions=(service?.tabs||[]).map(tab=>({label:serviceLabels[tab][l],action:`service:${npc.id}:${tab}`}));
    const conversation = q?.target === npc.id && campaignConversations[q?.id];
    if (conversation) {
      if (this.nextFieldwork(q.id)) {
        body = lang === "he" ? "אחכה כאן. קודם צריך להשלים את מה שסימנתי על המפה." : "I'll wait here. Finish the work marked on your map first.";
      } else {
        body = conversation.body[lang];
        choices = conversation.choices.map(choice => ({ label: choice[lang], action: `campaign:${choice.id}` }));
      }
      choices.push(...actions);
      this.dialogue = true;
      this.emit({ type: "dialog", speaker: npc.name[lang], body, choices, npc });
      return;
    }
    if (npc.id === "elder" && q?.id === "arrival") { choices = [{ label: lang === "he" ? "אקח את הציוד ואצא לדרך" : "I'll take the kit and begin", action: "quest" }, { label: lang === "he" ? "מה קרה לממלכה?" : "What happened to the realm?", action: "more" }, { label: lang === "he" ? "לסגור" : "Leave", action: "close" }]; }
    if (npc.id === "spirit" && q?.id === "truth") { choices = [{ label: lang === "he" ? "אספר למורדראק את האמת" : "I will tell Mordrak the truth", action: "mercy" }, { label: lang === "he" ? "הוא חייב להיעצר בכל מחיר" : "He must be stopped at any cost", action: "judgment" }]; body = lines[0]; }
    if (npc.kind === "board") { choices = [{ label: lang === "he" ? "לבדוק חוזים" : "Browse requests", action: "board" }, { label: lang === "he" ? "מאוחר יותר" : "Later", action: "close" }]; }
    if (npc.kind === "shop") { choices = [{ label: lang === "he" ? "להציג סחורה" : "Show me your wares", action: `shop:${npc.id}` }, { label: lang === "he" ? "לסגור" : "Leave", action: "close" }]; }
    if (npc.id === "trader" && q?.id === "merchant") {
      if (this.nextFieldwork("merchant")) body = lang === "he" ? "התיק שלי נפל ליד השביל. חפשו את עקבות העגלה." : "I lost my satchel near the road. Look for the wagon tracks.";
      else choices.unshift({ label: lang === "he" ? "מצאתי את התיק שלך" : "I found your satchel", action: "quest" });
    }
    if (["scout", "miner", "guide", "archivist"].includes(npc.id)) choices = [{ label: lang === "he" ? "איך אוכל לעזור?" : "How can I help?", action: "sideboard" }, { label: lang === "he" ? "להתראות" : "Farewell", action: "close" }];
    if(npc.id==="gardener"&&this.save.workshop.restored){
      body=lang==="he"?"השתילים כבר פורחים! הכנתי מהם שיקויים לדרך.":"The seedlings are blooming! I made tonics for the road.";
    }else if(service){
      body=service.tip[l];
      choices.splice(choices.length-1,0,...actions);
    }
    const greeting=this.events.greeting(npc);
    if(greeting&&q?.target!==npc.id)body=greeting+" "+body;
    this.dialogue = true; this.emit({ type: "dialog", speaker: npc.name[lang], body, choices, npc });
  }

  npcLine(id, lang) {
    const text = {
      blacksmith: ["המתכת הישנה נושאת זיכרון. הביאי לי עפרת כוכב ואוכל לחשל לך דבר יפה.", "Old metal holds memory. Bring me star ore and I'll forge you something fine."],
      apothecary: ["עשבי הירח צומחים היכן שהאור פוגע באבן. אל תשכחי לשתות כשאת פצועה.", "Moonleaf grows where light touches stone. Remember to drink when you're hurt."],
      board: ["הממלכה קטנה, אבל ידיים חרוצות תמיד נחוצות.", "The realm may be small, but there's always work for a willing hand."],
      scout: ["האור הירוק ביער מושך יצורים מן הסבך. נקה את השביל, ואספר לך על המערה.", "The green light draws creatures from the brush. Clear the path, and I'll tell you about the cave."],
      miner: ["צללים למטה מחקים כל תנועה. אל תעקבי אחרי ההדים שלך.", "Shadows below copy every move. Don't follow your own echoes."],
      guide: ["הסערה נרגעת רק כשהרוח שומעת את שמה.", "The storm eases only when the wind hears its own name."],
      archivist: ["הטירה לא נטושה. היא פשוט מחכה שמישהו יקרא בשמות הנכונים.", "The keep is not empty. It is waiting for someone to say the right names."],
    }[id]; return text ? { he: text[0], en: text[1] } : null;
  }

  choose(action) {
    this.dialogue = false; this.emit({ type: "dialogClose" });
    if(action.startsWith("event:"))return this.events.choose(action);
    if (action.startsWith("service:")) {
      const [,id,tab]=action.split(":");
      if(nearService(this,tab,id)) this.emit({type:"panel",panel:tab==="alchemy"?"alchemy":"work",tab});
      return;
    }
    if (action.startsWith("wheel-")) { this.chooseWaterwheel(action); return; }
    if (action.startsWith("campaign:")) {
      const quest = this.currentQuest(), id = action.slice(9);
      const npc = this.npcs.find(actor => actor.id === quest?.target);
      if (npc && quest.zone === this.zoneIndex && this.near(npc, this.player, 4.2) && !this.nextFieldwork(quest.id) &&
          campaignConversations[quest.id]?.choices.some(choice => choice.id === id)) {
        if (this.campaign.endings?.[id]) this.save.choice = id;
        this.completeQuest(quest);
      }
      return;
    }
    if (action === "more") { this.emit({ type: "dialog", speaker: this.lang() === "he" ? "מיראל" : "Mirael", body: this.npcs.find((n) => n.id === "elder")?.dialog?.[this.lang()][1], choices: [{ label: this.lang() === "he" ? "אני יוצאת לדרך" : "I will begin", action: "quest" }, { label: this.lang() === "he" ? "לסגור" : "Leave", action: "close" }] }); this.dialogue = true; return; }
    if (action === "quest" && ["arrival", "merchant"].includes(this.currentQuest()?.id)) {
      if (this.currentQuest().id === "arrival") { this.save.stats.arrival = true; this.save.inventory.potion += 2; this.save.inventory.sword += 1; this.save.inventory.cloak += 1; this.save.equipment.weapon = "Dawnwood blade"; this.save.equipment.armor = "Wayfarer's mantle"; }
      if (this.currentQuest().id === "merchant" && !this.nextFieldwork("merchant")) this.save.stats.merchant = true;
      this.checkQuest();
    }
    if (action === "mercy" || action === "judgment") { this.save.choice = action; this.save.stats.truth = true; this.checkQuest(); }
    if ((action === "bind-blade" || action === "bind-armor") && this.currentQuest()?.id === "castle" && !this.save.stats.inscription) {
      const stone = this.interactables.find(item => item.kind === "inscription");
      if (stone && this.near(this.player, stone, 4.4)) {
        const blade = action === "bind-blade";
        this.save.stats.knightBinding = blade ? "blade" : "armor";
        this.save.stats.inscription = true;
        stone.used = true;
        this.spawnBurst(stone.x, stone.z, stone.color, 20);
        this.autosave();
      }
    }
    if (action.startsWith("shop:")) this.emit({ type: "panel", panel: "shop", npc: action.slice(5) });
    if (action === "board" || action === "sideboard") this.emit({ type: "panel", panel: "quests", tab: "side" });
    this.emitHud();
  }

  activate(item) {
    if(item.kind==="resource")return gather(this,item);
    if(item.kind==="vault"){this.trial=null;this.emit({type:"panel",panel:"work",tab:"vault"});return;}
    if(item.kind==="friend"){if(recruit(this,item)){this.trial=null;this.emit({type:"panel",panel:"work",tab:"party"});}return;}
    if(item.kind==="home"){this.trial=null;this.emit({type:"panel",panel:"work",tab:"home"});return;}
    if(item.kind==="guild"){this.trial=null;this.emit({type:"panel",panel:"work",tab:"guilds"});return;}
    if(item.kind==="enchant"){this.trial=null;this.emit({type:"panel",panel:"work",tab:"runes"});return;}
    if (item.kind === "alchemy-lab") { this.emit({ type: "panel", panel: "alchemy", station: item.id }); return; }
    if (item.kind === "fieldwork") return;
    if (item.kind === "waterwheel") { this.openWaterwheel(); return; }
    if (item.kind === "rune") {
      if (this.currentQuest()?.id !== "cavern") { this.toast(this.lang() === "he" ? "הרונות אינן מגיבות עדיין" : "The runes are quiet for now"); return; }
      if (!this.save.stats.runes.includes(item.id)) { this.save.stats.runes.push(item.id); item.used = true; this.toast(this.lang() === "he" ? "רונת ההד התעוררה" : "An echo rune awakens", "reward"); this.sound(600, .22, "sine"); this.spawnBurst(item.x, item.z, "#9eecf1"); }
    }
    if (item.kind === "inscription") {
      if (this.currentQuest()?.id !== "castle") { this.toast(this.lang() === "he" ? "הכתב מחכה לרגעו" : "The inscription waits for its moment"); return; }
      const he = this.lang() === "he";
      this.dialogue = true;
      this.emit({
        type: "dialog", speaker: he ? "הכתובת המלכותית" : "Royal inscription",
        body: he ? "הכתובת קוראת לאביר בשמו הישן, אוריאן. אפשר לשבור רונה אחת לפני שהוא מתעורר." :
          "The inscription names the knight Orian. You can break one rune before he awakens.",
        choices: [
          { action: "bind-armor", label: he ? "לשבור את רונת השריון · האביר יספוג יותר נזק" : "Break the armor rune · the knight takes more damage" },
          { action: "bind-blade", label: he ? "לשבור את רונת החרב · האביר יפגע פחות חזק" : "Break the blade rune · the knight deals less damage" },
          { action: "close", label: he ? "להחליט אחר כך" : "Decide later" },
        ],
      });
      return;
    }
    if (item.kind === "altar") {
      if (this.currentQuest()?.id !== "temple") { this.toast(this.lang() === "he" ? "המזבח ממתין לחמשת הגבישים" : "The sanctum awaits the five crystals"); return; }
      if (!this.save.stats.altars.includes(item.id)) { this.save.stats.altars.push(item.id); item.used = true; this.spawnBurst(item.x, item.z, "#ffdf9c"); this.sound(500, .18, "triangle"); this.toast(this.lang() === "he" ? `מזבח נדלק · ${this.save.stats.altars.length}/3` : `Sanctum kindled · ${this.save.stats.altars.length}/3`, "reward"); }
    }
    if (item.kind === "crystal") {
      const requiredQuest = this.zoneIndex === 1 ? "wildwood" : "temple";
      if (this.currentQuest()?.id !== requiredQuest) { this.toast(this.lang() === "he" ? "אור הגביש אינו שלך עדיין" : "The crystal's light is not yours yet"); return; }
      this.save.stats.crystalZones ||= [];
      if (!this.save.stats.crystalZones.includes(this.zoneIndex)) { this.save.stats.crystalZones.push(this.zoneIndex); this.save.inventory.crystals.push(this.zoneIndex); item.used = true; this.spawnBurst(item.x, item.z, item.color); this.addShake(.26); this.sound(740, .36, "sine"); this.toast(this.lang() === "he" ? "גביש קסם הושב!" : "A magic crystal is restored!", "reward"); }
    }
    this.checkQuest(); this.autosave(); this.emitHud();
  }

  openChest() {
    if (!this.chest || this.chest.opened) return;
    this.chest.opened = true; this.save.openedChests.push(this.zoneIndex);
    const reward = 24 + (this.zoneIndex + 1) * 12; this.save.gold += reward;
    const loot = this.zoneIndex > 1 ? this.pickRarity() : null;
    if (loot) this.addItem(this.zoneIndex % 2 ? "shard" : "relic", 1, loot.id);
    this.spawnBurst(this.chest.x, this.chest.z, "#f0cf79"); this.sound(650, .23); this.toast(this.lang() === "he" ? `אוצר נמצא · +${reward} מטבעות${loot ? ` · ${loot.he}` : ""}` : `Cache found · +${reward} coins${loot ? ` · ${loot.en}` : ""}`, "reward"); this.emitHud(); this.autosave();
  }

  collectPickups() {
    for (const pickup of [...this.pickups]) {
      pickup.bob += 0.05;
      if (distance(this.player, pickup) < 1.55) {
        pickup.collected = true; this.pickups.splice(this.pickups.indexOf(pickup), 1);
        if (pickup.ingredientId) this.addItem(`ingredient:${pickup.ingredientId}`, 1);
        else { this.save.inventory[pickup.kind] = (this.save.inventory[pickup.kind] || 0) + 1; this.progressSide("collect", pickup.kind); }
        this.save.inventory[`found:${pickup.id}`] = 1;
        const itemName = pickup.name?.[this.lang()] || itemNames[pickup.kind]?.[this.lang()] || pickup.kind;
        this.toast(this.t("collect", { item: itemName }), "reward"); this.emitHud(); this.audioCue("pickup"); this.autosave();
      }
    }
  }

  progressSide(kind, target, amount = 1) {
    let changed = false;
    for (const [id, active] of Object.entries(this.save.side)) {
      if (!active || active.done) continue;
      const side = sideQuests.find((q) => q.id === id); if (!side || side.kind !== kind || (side.zone !== this.zoneIndex && kind !== "brew") || side.target !== target) continue;
      active.progress = Math.min(side.count, (active.progress || 0) + amount);
      changed = true;
      if (active.progress >= side.count) {
        active.done = true;
        this.save.xp += side.xp;
        this.save.gold += side.gold;
        this.save.skillPoints++;
        this.toast(this.lang() === "he" ? `משימת צד הושלמה · +${side.xp} ניסיון · נקודת מיומנות` : `Side request complete · +${side.xp} XP · +1 skill point`, "reward");
        this.levelUpIfReady();
      }
    }
    if (changed) { this.checkAchievements(); this.emitHud(); this.autosave(); }
  }

  acceptSide(id) {
    const side = sideQuests.find((q) => q.id === id); if (!side || this.save.side[id]?.accepted || side.zone > this.maxZone) return false;
    this.save.side[id] = { accepted: true, progress: 0, done: false }; this.toast(this.lang() === "he" ? `התקבלה משימה: ${side.title.he}` : `Accepted: ${side.title.en}`); this.emitHud(); this.autosave(); return true;
  }

  attack() {
    if (this.defeated) return;
    if (this.player.attackCooldown > 0) return;
    this.player.attackCooldown = .58/(1+this.bonus("rate")); this.player.attack = 0.28; this.save.stats.attacked = true;
    this.player.castColor = null;
    if (this.save.questIndex === 1) this.save.stats.training.attacked = true;
    const target = this.pickTarget(4.7, 0.48);
    if (target) {
      const damage = this.baseHit();
      this.hitEnemy(target, damage, "melee");
      if(!target.dummy)for(const slot of weaponSlots)wear(this,slot);
    }
    else { this.audioCue("swing"); this.spawnSlash(); }
    this.checkQuest(); this.emitHud();
  }

  startDodgeMotion(dx, dz, onFinish) {
    const length = Math.hypot(dx, dz);
    this.activeDodge = {
      x: length ? dx / length : -Math.sin(this.player.yaw),
      z: length ? dz / length : -Math.cos(this.player.yaw),
      remaining: dodgeDuration,
      onFinish,
    };
  }

  dodge(dx, dz) {
    if (this.defeated) return;
    const rank = this.perkRank("shadow-footwork"), staminaCost = 18 - this.perkBonus("shadow-footwork");
    if (this.player.dodgeCooldown > 0 || this.save.stamina < staminaCost) return;
    this.startDodgeMotion(dx, dz);
    this.player.dodgeCooldown = rank > 0 ? 1.2 - (rank - 1) * .15 : 1.6;
    this.save.stamina -= staminaCost;
    this.player.invuln = Math.max(this.player.invuln, dodgeDuration);
    this.save.stats.dodged = true;
    if (this.save.questIndex === 1) this.save.stats.training.dodged = true;
    this.audioCue("dodge");
    this.emitHud();
  }

  cast(index) {
    if (this.defeated) return;
    const skillId = this.currentSkills()[index], skill = this.skill(skillId); if (!skill) return;
    if (this.cooldowns[index] > 0) { this.toast(this.t("cooldown")); return; }
    const manaCost = this.manaCost(skill);
    if (this.save.mp < manaCost) { this.toast(this.t("needMana"), "warning"); return; }
    this.save.mp -= manaCost; this.cooldowns[index] = this.abilityCooldown(skill); this.save.stats.cast = true; this.player.attack = .18;
    this.player.castColor = skill.color;
    this.skillReadyAt.set(skillId, this.elapsed + this.cooldowns[index]);
    track(this,"cast");
    if (this.save.questIndex === 1) this.save.stats.training.cast = true;
    const ranged = isRangedSkill(skillId, skill);
    const rangedBonus = ranged ? 1 + this.perkBonus("ranger-focus") : 1;
    const range = this.skillRange(skillId,skill);
    let abilityBase = Math.round((skill.damage || 0) * (1 + (this.save.level - 1) * .045) * this.job.stats.damage * (1 + this.perkBonus("mastery")) * rangedBonus);
    if(skill.type==="custom")castDesign(this,skillId,skill,abilityBase);
    if (skill.discharge && this.player.shieldUntil > this.elapsed) {
      abilityBase *= 2;
      this.player.shieldUntil = this.elapsed;
    }
    if (skill.type === "heal" || skill.heal) {
      this.healPlayer(skill.heal ?? 45 + this.save.level * 3);
      this.spawnBurst(this.player.x, this.player.z, skill.color, 14);
      this.effects.push({ kind: "healing", x: this.player.x, z: this.player.z, life: .72, maxLife: .72, color: skill.color });
    }
    if (skill.stamina) this.save.stamina = Math.min(100, this.save.stamina + skill.stamina);
    if (skill.cleanse) this.player.snaredUntil = 0;
    if (skill.restoreMana) this.save.mp = Math.min(this.maxMp(), this.save.mp + skill.restoreMana);
    if (skill.haste) this.player.hasteUntil = Math.max(this.player.hasteUntil || 0, this.elapsed + skill.haste);
    if (skill.manaFlow) this.player.manaFlowUntil = Math.max(this.player.manaFlowUntil || 0, this.elapsed + skill.manaFlow);
    if (skill.empower) this.player.empowerUntil = Math.max(this.player.empowerUntil || 0, this.elapsed + skill.empower);
    if (skill.type === "movement") {
      const dir = skill.retreat ? -1 : 1;
      const impact = skill.radius ? () => {
        this.spawnRing(this.player.x, this.player.z, skill.color, skillId);
        for (const enemy of this.enemiesInRadius(this.player, skill.radius)) this.applyAbilityHit(enemy, abilityBase, skillId);
      } : undefined;
      this.startDodgeMotion(dir * Math.sin(this.player.yaw), dir * Math.cos(this.player.yaw), impact);
      this.spawnRing(this.player.x, this.player.z, skill.color);
    }
    if (skill.type === "shield" || skill.shield) {
      const duration = (skill.shield || 7) + this.perkBonus("spellknight-ward");
      this.player.shieldUntil = Math.max(this.player.shieldUntil, this.elapsed + duration);
      this.spawnRing(this.player.x, this.player.z, skill.color, skillId);
    }
    if (skill.evade) this.player.invuln = Math.max(this.player.invuln, skill.evade);
    if (skill.type === "blink") { const fromX = this.player.x, fromZ = this.player.z, fx = Math.sin(this.player.yaw), fz = Math.cos(this.player.yaw); for (let i = 0; i < 12; i++) { const d = 0.55; const tx = this.player.x + fx * d, tz = this.player.z + fz * d; if (Math.abs(tx) < 43 && Math.abs(tz) < 46 && !this.world.colliders.some((c) => Math.hypot(tx - c.x, tz - c.z) < c.radius + .5)) { this.player.x = tx; this.player.z = tz; } } this.player.invuln = .25; this.effects.push({ kind: "blink", x: fromX, z: fromZ, life: .34, maxLife: .34, color: skill.color }); this.effects.push({ kind: "blink", x: this.player.x, z: this.player.z, life: .34, maxLife: .34, color: skill.color }); this.spawnBurst(this.player.x, this.player.z, skill.color, 12); }
    if (skill.type === "melee" || skill.type === "aoe") {
      const directional = skill.type === "melee" || skill.cone;
      const targets = this.enemies.filter(enemy => enemy.alive && this.isBossActive(enemy) && distance(enemy, this.player) <= range && (!directional || this.inFront(enemy, .58)))
        .sort((a, b) => distance(a, this.player) - distance(b, this.player));
      const hitTargets = targets.slice(0, skill.type === "aoe" ? 8 : 1);
      hitTargets.forEach((enemy) => {
        this.applyAbilityHit(enemy, abilityBase, skillId);
        if (skillId === "volley" || skillId === "hawkeye") this.effects.push({ kind: "volley", x: enemy.x, z: enemy.z, life: .5, maxLife: .5, color: skill.color });
      });
      if (skillId === "shockwave") this.effects.push({ kind: "shockwave", x: this.player.x, z: this.player.z, life: .48, maxLife: .48, color: skill.color });
      else if (skill.type === "melee") this.spawnSlash(skill.color, skillId);
      else this.spawnRing(this.player.x, this.player.z, skill.color, skillId);
    }
    if (skill.type === "projectile" || skill.type === "frost") {
      const target = this.pickTarget(range, .72);
      const startX = this.player.x + Math.sin(this.player.yaw) * .8, startZ = this.player.z + Math.cos(this.player.yaw) * .8;
      const direction = { x: Math.sin(this.player.yaw), z: Math.cos(this.player.yaw) };
      const endX = target ? target.x : startX + direction.x * range, endZ = target ? target.z : startZ + direction.z * range;
      this.launchAbilityProjectile(skillId, startX, startZ, endX, endZ, () => {
        const point = { x: endX, z: endZ };
        if (target?.alive && distance(target, point) < 4) this.applyAbilityHit(target, abilityBase, skillId);
        if (skill.splash) {
          this.spawnRing(endX, endZ, skill.color);
          for (const enemy of this.enemiesInRadius(point, skill.splash)) {
            if (enemy !== target || distance(target, point) >= 4) this.applyAbilityHit(enemy, Math.round(abilityBase * .65), skillId);
          }
        }
      });
    }
    if (skill.type === "pierce") {
      const { x, z, yaw } = this.player, fx = Math.sin(yaw), fz = Math.cos(yaw);
      this.launchAbilityProjectile(skillId, x, z, x + fx * range, z + fz * range, () => {
        for (const enemy of this.enemiesInRadius({ x, z }, range + 1)) {
          const dx = enemy.x - x, dz = enemy.z - z;
          const along = dx * fx + dz * fz;
          if (along > 0 && along <= range && Math.abs(dx * fz - dz * fx) < 1.35) this.applyAbilityHit(enemy, abilityBase, skillId);
        }
      });
    }
    if (skill.type === "lightning") {
      const target = this.pickTarget(range, .82);
      if (target) {
        this.applyAbilityHit(target, abilityBase, skillId);
        const bounces = (skill.bounces ?? 2) + this.perkBonus("mage-chain");
        for (const other of this.enemiesInRadius(target, 5).filter(enemy => enemy !== target).slice(0, bounces)) {
          this.applyAbilityHit(other, Math.round(abilityBase * .46), skillId);
        }
      }
      this.spawnBurst(target?.x ?? this.player.x, target?.z ?? this.player.z + 3, skill.color, 12);
    }
    if (skill.type === "mark") {
      const target = this.pickTarget(range, .75);
      if (target) this.applyAbilityHit(target, abilityBase, skillId);
    }
    if (skill.type === "ground") {
      const { x, z, yaw } = this.player;
      const dx = this.aim ? this.aim.x - x : Math.sin(yaw) * range;
      const dz = this.aim ? this.aim.z - z : Math.cos(yaw) * range;
      const scale = Math.min(1, range / (Math.hypot(dx, dz) || 1));
      const life = skill.delay + (skill.trap || 0);
      this.effects.push({ kind: "skillZone", skillId, x: x + dx * scale, z: z + dz * scale, life, maxLife: life, damage: abilityBase, color: skill.color, radius: skill.radius });
    }
    if (skill.type === "buff") this.spawnRing(this.player.x, this.player.z, skill.color);
    const spellSound = skill.type === "heal" ? "heal" : skill.type === "shield" ? "shield" :
      skill.type === "lightning" ? "lightning" : skill.type === "frost" || skill.freeze ? "ice" :
      ["fireball", "emberBurst", "meteor"].includes(skillId) ? "fire" : isRangedSkill(skillId, skill) && this.job.id === "ranger" ? "arrow" :
      skill.type === "melee" ? "swing" : "magic";
    this.audioCue(spellSound); this.checkQuest(); this.emitHud();
  }

  skillRange(id,skill) { return (skill.range||0)+(isRangedSkill(id,skill)?this.perkBonus("ranger-range"):0); }
  manaCost(skill) { return Math.round(skill.mana * (1 - this.perkBonus("mage-economy"))); }
  abilityCooldown(skill) { return skill.cooldown * (1 - this.perkBonus("spellknight-haste")); }
  remainingCooldown(id) { return Math.max(0, (this.skillReadyAt.get(id) || 0) - this.elapsed); }
  hasPerk(id) { return this.perkRank(id) > 0; }
  perkRank(id) { return perkRank(this.save, id); }
  perkBonus(id, rank = this.perkRank(id)) {
    const values = perkValues[id];
    return rank && values ? values[0] + (rank - 1) * values[1] : 0;
  }

  healPlayer(amount) {
    const healed = Math.max(0, Math.min(this.maxHp() - this.save.hp, Math.round(amount*(1+this.bonus("recovery")))));
    this.save.hp += healed;
    if (healed) this.emitFloat(`+${healed}`, "heal");
  }

  enemiesInRadius(point, radius) {
    return this.enemies.filter(enemy => enemy.alive && this.isBossActive(enemy) && distance(enemy, point) <= radius);
  }

  launchAbilityProjectile(skillId, x, z, targetX, targetZ, hit) {
    const skill = skills[skillId];
    const shape = skill.freeze || skill.type === "frost" ? "ice" :
      skill.type === "pierce" || skill.job === "ranger" || skillId === "arrow" ? "arrow" :
      ["fireball", "emberBurst"].includes(skillId) ? "fire" : "orb";
    this.effects.push({ kind: "projectile", skillId, shape, x, z, startX: x, startZ: z, targetX, targetZ, life: .42, maxLife: .42, color: skill.color, hit });
  }

  updateSkillZone(effect) {
    const skill = skills[effect.skillId];
    if (effect.life > (skill.trap || 0)) return;
    const targets = this.enemiesInRadius(effect, effect.radius);
    if (skill.trap && (effect.life <= 0 || targets.length === 0)) return;
    effect.life = 0;
    this.effects.push({ kind: "zoneBurst", skillId: effect.skillId, x: effect.x, z: effect.z, color: skill.color, radius: effect.radius, life: .36, maxLife: .36 });
    this.spawnBurst(effect.x, effect.z, skill.color, 18);
    for (const enemy of targets) this.applyAbilityHit(enemy, effect.damage, effect.skillId);
  }

  applyAbilityHit(enemy, damage, id) {
    if (!enemy.alive || !this.isBossActive(enemy)) return;
    const skill = skills[id];
    if (skill.execute && enemy.hp / enemy.maxHp < .3) damage *= skill.execute;
    if (damage) this.hitEnemy(enemy, damage, skill.type, id);
    if (!enemy.alive) return;
    const freeze = skill.freeze ?? (skill.type === "frost" ? 2.6 : 0);
    if (freeze) enemy.frozen = Math.max(enemy.frozen, freeze + this.perkBonus("mage-permafrost"));
    if (skill.stun) {
      enemy.stunned = Math.max(enemy.stunned || 0, skill.stun);
      enemy.telegraph = 0;
      enemy.attackStyle = null;
      this.effects = this.effects.filter(effect => effect.kind !== "enemyTelegraph" || effect.source !== enemy);
    }
    const markDuration = skill.mark ?? (skill.type === "mark" ? 6 : 0);
    if (markDuration) {
      enemy.markedUntil = this.elapsed + markDuration;
      this.spawnRing(enemy.x, enemy.z, skill.color, id);
    }
  }

  inFront(enemy, threshold) {
    const dx = enemy.x - this.player.x, dz = enemy.z - this.player.z, len = Math.hypot(dx, dz) || 1;
    return (dx * Math.sin(this.player.yaw) + dz * Math.cos(this.player.yaw)) / len > threshold;
  }

  pickTarget(range, front = 0.25) {
    return this.enemies.filter((e) => e.alive && this.isBossActive(e) && distance(e, this.player) < range && this.inFront(e, front)).sort((a, b) => distance(a, this.player) - distance(b, this.player))[0] || null;
  }

  hitEnemy(enemy, damage, kind, skillId = null) {
    if (!enemy || !enemy.alive || !this.isBossActive(enemy)) return;
    if(!enemy.dummy)this.lastConflictAt = this.elapsed;
    if (enemy.id === "knight" && this.save.stats.knightBinding === "blade") damage *= .8;
    if (enemy.id === "ash-engine" && this.save.choice === "forge-pact") damage *= 1.25;
    damage*=reaction(this,enemy,skillId);
    if(skillId&&enemy.element===sky(this).boost)damage*=1.15;
    if(skillId&&this.save.workshop.path===2)enemy.pathSlow=this.elapsed+2;
    if (kind === "melee") damage *= 1 + this.perkBonus("warrior-blade");
    damage *= 1 + this.alchemyPower("strength") + this.alchemyPower("frenzy") + (skillId ? this.bonus("spell") + this.alchemyPower("spellPower") + this.alchemyPower("focus") : 0);
    if (this.player.counterUntil > this.elapsed) {
      damage *= 1 + this.perkBonus("warrior-counter");
      this.player.counterUntil = 0;
    }
    if (enemy.markedUntil > this.elapsed) damage *= 1.25;
    if (this.player.empowerUntil > this.elapsed) damage *= 1.25;
    if (enemy.hp / enemy.maxHp < .3) damage *= 1 + this.perkBonus("shadow-finish");
    const critChance = this.criticalChance();
    const critical = Math.random() < critChance;
    damage = Math.round(damage * (critical ? 1.6 : 1));
    if(this.bonus("slow"))enemy.chilled=this.elapsed+2;
    if(enemy.dummy){this.emitFloat(String(damage),"damage",enemy);this.spawnBurst(enemy.x,enemy.z,this.skill(skillId)?.color||enemy.color);return;}
    const damageDealt = Math.min(enemy.hp, damage);
    if (this.alchemyPower("lifesteal")) this.healPlayer(damageDealt * this.alchemyPower("lifesteal"));
    const steal = (skills[skillId]?.steal || 0) + (critical ? this.perkBonus("shadow-leech") : 0);
    if (steal) this.healPlayer(damageDealt * steal);
    if (isRangedSkill(skillId, skills[skillId])) this.save.stamina = Math.min(100, this.save.stamina + this.perkBonus("ranger-breath"));
    enemy.hp = Math.max(0, enemy.hp - damage); enemy.hitFlash = .18; this.emitFloat(`${critical ? "✦ " : ""}${damage}`, critical ? "crit" : "damage", enemy);
    const hitColor = skillId && skills[skillId]?.color ? skills[skillId].color : kind === "frost" ? "#99ebff" : enemy.color;
    this.spawnBurst(enemy.x, enemy.z, hitColor, skillId === "lightning" ? 6 : 9);
    if (skillId === "lightning") this.effects.push({ kind: "lightning", x: enemy.x, z: enemy.z, life: .28, maxLife: .28, color: hitColor, seed: Math.random() * 6 });
    if (skillId === "snare") { enemy.frozen = 2.6; this.effects.push({ kind: "snareBurst", x: enemy.x, z: enemy.z, life: .4, maxLife: .4, color: hitColor }); }
    this.addShake(enemy.boss ? .2 : .1); this.audioCue(kind === "melee" ? "strike" : "spell-hit");
    if (enemy.hp <= 0) this.killEnemy(enemy);
  }

  killEnemy(enemy) {
    if(enemy.eventId)return this.events.kill(enemy);
    if(enemy.vault)return clearVault(this,enemy);
    if (enemy.questEncounter) {
      enemy.alive = false;
      this.spawnBurst(enemy.x, enemy.z, enemy.color, 16);
      this.addShake(.2);
      this.emitHud();
      return;
    }
    enemy.alive = false; this.save.kills++; this.save.dead.push(enemy.key); this.save.xp += enemy.xp; this.save.gold += enemy.gold;
    const bossKey = ({ delveguard: "delve", gale: "gale", knight: "warden", oracle: "oracle", mordrak: "mordrak", "ash-engine": "ash-engine" })[enemy.id];
    if (bossKey) this.save.stats.bossKills.push(bossKey);
    if (enemy.zone === 1 && !enemy.boss) this.save.stats.wildlife++;
    const drop = enemy.boss ? "shard" : Math.random() < .2 ? "herb" : Math.random() < .5 ? "mote" : "shard";
    this.save.inventory[drop] = (this.save.inventory[drop] || 0) + 1; this.progressSide("collect", drop);
    const regionalIngredients = ingredients.filter(item => item.zone === this.zoneIndex);
    if (regionalIngredients.length && Math.random() < (enemy.boss ? .9 : .34)) {
      const material = regionalIngredients[Math.floor(Math.random() * regionalIngredients.length)];
      this.addItem(`ingredient:${material.id}`, 1);
      this.toast(this.lang() === "he" ? `מרכיב אלכימי · ${material.name.he}` : `Alchemy ingredient · ${material.name.en}`, "reward");
    }
    this.progressSide("kill", enemy.id);
    this.toast(this.lang() === "he" ? `${enemy.name.he} הובס · +${enemy.xp} ניסיון · +${enemy.gold} מטבעות` : `${enemy.name.en} defeated · +${enemy.xp} XP · +${enemy.gold} coins`, "reward");
    this.spawnBurst(enemy.x, enemy.z, enemy.color, 16); this.addShake(enemy.boss ? .6 : .22); this.levelUpIfReady(); this.checkAchievements(); this.checkQuest();
    this.autosave(); this.emitHud();
  }

  checkQuest() {
    const quest = this.currentQuest(); if (!quest) return;
    const stats = this.save.stats;
    let done = false;
    if (quest.id === "arrival") done = !!stats.arrival;
    if (quest.id === "training") { const training = stats.training || stats; done = training.distance >= 12 && training.attacked && training.cast && training.dodged; }
    if (quest.id === "waterwheel") done = Boolean(stats.waterwheel);
    if (quest.id === "wildwood") done = stats.wildlife >= 3 && stats.crystalZones?.includes(1);
    if (quest.id === "merchant") done = !!stats.merchant;
    if (quest.id === "cavern") done = stats.runes.filter((v) => v.startsWith("rune-")).length >= 3 && stats.bossKills.includes("delve");
    if (quest.id === "mountain") done = stats.bossKills.includes("gale");
    if (quest.id === "castle") done = !!stats.inscription && stats.bossKills.includes("warden");
    if (quest.id === "temple") done = stats.altars.filter((v) => v.startsWith("altar-")).length >= 3 && stats.crystalZones?.includes(5) && stats.bossKills.includes("oracle");
    if (quest.id === "truth") done = !!stats.truth;
    if (quest.id === "infiltration") done = Boolean(stats.infiltration);
    if (quest.id === "final") done = stats.bossKills.includes("mordrak");
    if (quest.kind === "campaign-field") done = !this.nextFieldwork(quest.id);
    if (quest.kind === "campaign-boss") done = stats.bossKills.includes(quest.boss);
    if (done) this.completeQuest(quest);
  }

  completeQuest(quest) {
    if (this.save.questCompleted.includes(quest.id)) return;
    this.save.questCompleted.push(quest.id); this.save.xp += quest.xp; this.save.gold += quest.gold;
    for (const merchant of ["blacksmith", "apothecary", "alchemist"]) this.save.reputation[merchant] = Math.min(5, (this.save.reputation[merchant] || 0) + 1);
    if (quest.id === "merchant") this.save.reputation.trader = Math.min(5, (this.save.reputation.trader || 0) + 2);
    this.save.skillPoints++;
    if (quest.crystal !== undefined && !this.save.crystals.includes(quest.crystal)) this.save.crystals.push(quest.crystal);
    const next = this.campaign.quests.findIndex(entry => !this.save.questCompleted.includes(entry.id));
    this.save.questIndex = next < 0 ? this.campaign.quests.length : next;
    this.maxZone = this.getMaxZone();
    this.toast(this.lang() === "he" ? `הושלמה: ${quest.title.he}` : `Chapter complete: ${quest.title.en}`, "reward");
    this.toast(this.t("reward", { xp: quest.xp, gold: quest.gold }), "reward"); this.levelUpIfReady(); this.checkAchievements(); if (next >= 0) this.audioCue("reward"); this.addShake(.13); this.autosave(); this.emitHud();
    if (next < 0) this.finishCampaign();
  }

  levelUpIfReady() {
    while (this.save.level < 50 && this.save.xp >= this.levelNeed()) {
      this.save.xp -= this.levelNeed(); this.save.level++; this.save.skillPoints++;
      const jobStats = this.job.stats;
      this.save.hp = Math.min(this.maxHp(), this.save.hp + 22); this.save.mp = Math.min(this.maxMp(), this.save.mp + 18);
      this.toast(this.t("level", { level: this.save.level }), "reward"); this.sound(690, .35, "triangle");
    }
  }

  checkAchievements() {
    const achievements = [
      ["first_blood", this.save.kills >= 1], ["wanderer", this.save.zone >= 4], ["five_crystals", this.save.crystals.length >= 5],
      ["kind_hand", Object.values(this.save.side).filter((x) => x.done).length >= 3], ["realm_saved", this.campaign.id === "realm" && this.save.questIndex >= this.campaign.quests.length],
    ];
    for (const [id, ok] of achievements) if (ok && !this.save.achievements.includes(id)) { this.save.achievements.push(id); this.toast(this.lang() === "he" ? `הישג נפתח · ${id.replaceAll("_", " ")}` : `Achievement unlocked · ${id.replaceAll("_", " ")}`, "reward"); }
  }

  finishCampaign() {
    this.won = true;
    this.audioCue("victory");
    this.lastConflictAt = -Infinity;
    this.retuneMusic();
    this.save.campaignSwitchUnlocked = true;
    this.save.hp = this.maxHp(); this.emit({ type: "victory", choice: this.save.choice, campaign: this.campaign.id }); this.autosave();
  }

  emitFloat(text, type, actor = null) { this.emit({ type: "float", text, style: type, x: actor?.x ?? this.player.x, z: actor?.z ?? this.player.z, source: actor ? "enemy" : "player" }); }

  spawnBurst(x, z, color, count = 8) { if(this.save.settings.quality==="low")count=Math.ceil(count*.45); for (let i = 0; i < count; i++) { const angle = Math.random() * Math.PI * 2, speed = .7 + Math.random() * 2; this.effects.push({ kind: "spark", x, z, vx: Math.cos(angle) * speed, vz: Math.sin(angle) * speed, life: .35 + Math.random() * .35, maxLife: .7, color }); } }
  spawnRing(x, z, color, skillId = null) { this.effects.push({ kind: "ring", skillId, x, z, life: .48, maxLife: .48, color }); }
  spawnSlash(color = this.job.color, skillId = null) { this.effects.push({ kind: "slash", skillId, x: this.player.x + Math.sin(this.player.yaw) * 1.05, z: this.player.z + Math.cos(this.player.yaw) * 1.05, yaw: this.player.yaw, life: .24, maxLife: .24, color }); }

  maxHp() { return this.job.stats.hp + (this.save.level - 1) * 10 + (this.legacy("armor") ? 16 : 0) + this.bonus("hp") + this.perkBonus("vitality"); }
  maxMp() { return this.job.stats.mp + (this.save.level - 1) * 5 + this.bonus("mp") + this.perkBonus("focus"); }

  xpName() { return Math.max(0, this.save.xp); }
  savePerk(id) {
    const cost = this.perkCost(id);
    if (cost === null || this.save.skillPoints < cost) return false;
    const rank = this.perkRank(id) + 1;
    const beforeHp = this.maxHp(), beforeMp = this.maxMp();
    this.save.skillPoints -= cost;
    if (rank === 1) this.save.perks.push(id);
    this.save.perkRanks[id] = rank;
    this.save.hp += this.maxHp() - beforeHp;
    this.save.mp += this.maxMp() - beforeMp;
    this.toast(this.lang() === "he" ? `שדרוג קבוע · דרגה ${rank}` : `Permanent upgrade · Rank ${rank}`, "reward");
    this.emitHud();
    this.autosave();
    return true;
  }

  perkCost(id) {
    const classPerk = classUpgrades[this.save.job]?.find(upgrade => upgrade.id === id);
    const rank = this.perkRank(id);
    if (rank >= maxPerkRank || (!classPerk && !["vitality", "focus", "agility", "iron", "mastery"].includes(id))) return null;
    return (classPerk?.cost ?? (id === "mastery" ? 2 : 1)) + rank;
  }

  learnSkill(id) {
    const skill = skills[id], starter = skillsByJob[this.save.job] || skillsByJob.warrior;
    const cost = skill?.cost ?? skillCosts[id] ?? 1;
    if (!skill || (skill.job && skill.job !== this.save.job) || starter.includes(id) || this.save.learnedSkills.includes(id) || this.save.skillPoints < cost) return false;
    this.save.skillPoints -= cost;
    this.save.learnedSkills.push(id);
    this.emitHud(); this.autosave();
    return true;
  }

  equipSkill(id, slot) {
    const starter = skillsByJob[this.save.job] || skillsByJob.warrior;
    const skill = this.skill(id);
    if (!Number.isInteger(slot) || slot < 0 || slot >= this.save.skillSlots) return false;
    if (id && (!skill || (skill.job && skill.job !== this.save.job) || (!this.custom[id] && !starter.includes(id) && !this.save.learnedSkills.includes(id)))) return false;
    const loadout = [...this.currentSkills()];
    const previous = loadout[slot], existing = id ? loadout.indexOf(id) : -1;
    loadout[slot] = id || null;
    if (existing >= 0 && existing !== slot) loadout[existing] = previous;
    this.save.skillLoadout = loadout;
    this.cooldowns = loadout.map(skillId => this.remainingCooldown(skillId));
    this.emitHud(); this.autosave();
    return true;
  }

  purchase(item, cost, amount = 1) {
    if (!Number.isSafeInteger(cost)||cost<1||![1,3].includes(amount)||!["tonic","blade","mantle","craft"].includes(item)||this.save.gold < cost) return false;
    this.save.gold -= cost;
    if (item === "tonic") this.save.inventory.potion += amount;
    else if (item === "blade") { this.save.inventory.sword += 1; this.save.equipment.weapon = "Sunforged blade"; }
    else if (item === "mantle") { this.save.inventory.cloak += 1; this.save.equipment.armor = "Aurora mantle"; }
    else if (item === "craft") { if (this.save.inventory.shard < 2 || this.save.inventory.ore < 1) { this.save.gold += cost; return false; } this.save.inventory.shard -= 2; this.save.inventory.ore--; this.save.inventory.sword++; this.save.equipment.weapon = "Starshard edge"; }
    this.emitHud(); this.autosave(); return true;
  }

  usePotion() {
    if (this.defeated) return false;
    if (this.save.inventory.potion <= 0 || this.save.hp >= this.maxHp()) { this.toast(this.lang() === "he" ? "אין צורך בשיקוי כרגע" : "You do not need a tonic right now"); return; }
    this.save.inventory.potion--; const heal = Math.min(this.maxHp() - this.save.hp, 55); this.save.hp += heal; this.emitFloat(`+${heal}`, "heal"); this.spawnBurst(this.player.x, this.player.z, "#83e6a8"); this.emitHud(); this.autosave(); this.audioCue("heal");
  }

  pickRarity() {
    const roll = Math.random(); return roll > .97 ? rarity[4] : roll > .85 ? rarity[3] : roll > .59 ? rarity[2] : roll > .27 ? rarity[1] : rarity[0];
  }

  addItem(key, amount = 1, rarityId) { this.save.inventory[key] = (this.save.inventory[key] || 0) + amount; if (rarityId) this.save.inventory[`rarity:${key}`] = rarityId; }

  alchemyPower(effect) { return strongest(this.save,effect); }
  bonus(key) { return (this.gear.total[key]||0)+(pathBonus(this.save)[key]||0); }
  refreshGear() {
    this.gear = equipment(this.save);
    this.save.hp=Math.min(this.save.hp,this.maxHp());
    this.save.mp=Math.min(this.save.mp,this.maxMp());
  }
  legacy(slot) {
    const equipped=this.save.workshop.equipped;
    return this.save.equipment[slot] && (slot==="weapon"?!weaponSlots.some(key=>equipped[key]):!equipped[slot]);
  }
  baseHit() { return Math.round((24+this.save.level*1.35+(this.legacy("weapon")?12:0)+this.bonus("damage"))*this.job.stats.damage*(1+this.perkBonus("mastery"))); }
  criticalChance() { return Math.min(.85,.11+(this.job.id==="shadow"?.12:0)+this.perkBonus("shadow-edge")+this.bonus("crit")); }
  manaFlow() { return 2.5+this.perkBonus("mage-flow")+this.bonus("flow")+(this.player.manaFlowUntil>this.elapsed?6:0); }
  nearAlchemyStation() { return nearService(this,"alchemy")||atHome(this)&&this.save.workshop.home?.rooms.includes(2)||this.interactables.some(item => item.kind === "alchemy-lab" && distance(item, this.player) < 4.4); }
  alchemyLevelNeed(level = this.save.alchemy.level) { return 45 + level * 38; }
  gainAlchemyXp(amount) {
    const state = this.save.alchemy; state.xp += amount;
    while (state.level < 10 && state.xp >= this.alchemyLevelNeed()) { state.xp -= this.alchemyLevelNeed(); state.level++; this.toast(this.lang() === "he" ? `רמת אלכימיה ${state.level} · תכונות נוספות נחשפו` : `Alchemy ${state.level} · more traits revealed`, "reward"); }
  }
  brewPotion(ids) {
    if (this.defeated || !this.nearAlchemyStation() || !Array.isArray(ids) || ids.length < 2 || ids.length > 5 || new Set(ids).size !== ids.length) return null;
    const state = this.save.alchemy, found = ids.map(id => ingredients.find(item => item.id === id));
    if (found.some(item => !item || (this.save.inventory[`ingredient:${item.id}`] || 0) < 1)) return null;
    for (const item of found) this.save.inventory[`ingredient:${item.id}`]--;
    const properties = [...new Set(found.flatMap(item => item.traits))];
    for (const trait of properties) if (!state.knownTraits.includes(trait)) state.knownTraits.push(trait);
    const result=blend(state,ids);
    const recipe=potions.find(p=>p.id===result.effects[0]?.id);
    const log={...result,id:++this.save.workshop.serial,name:recipe?.name[this.lang()]||"",classic:true};
    this.save.workshop.journal.unshift(log);
    if (!recipe) {
      log.sale=2;
      const fallback = "unstable-mixture"; this.addItem(`potion:${fallback}`, 1);
      this.gainAlchemyXp(12); this.toast(this.lang() === "he" ? "הניסוי יצר תערובת לא יציבה · אפשר למכור אותה" : "The experiment made an unstable mixture · it can be sold", "warning");
      this.autosave(); this.emitHud(); return fallback;
    }
    this.addItem(`potion:${recipe.id}`, 1);
    const newDiscovery = !state.recipes.includes(recipe.id);
    if (newDiscovery) state.recipes.push(recipe.id);
    const quality = Math.min(1.6, 1 + Math.max(0, state.level - 1) * .035 + state.stationTier * .08 + Math.max(0, found.reduce((sum, item) => sum + item.rarity, 0) - found.length) * .06);
    Object.assign(log,{quality,sale:Math.floor(recipe.value*.4),effects:[{id:recipe.id,effect:recipe.effect,power:recipe.power*quality*(1+(state.level-1)*.025),duration:recipe.duration*quality}]});
    this.save.inventory[`quality:potion:${recipe.id}`] = Math.max(this.save.inventory[`quality:potion:${recipe.id}`] || 1, quality);
    if (state.level >= 4 && ids.length>=3 && state.xp % 5 === 0) this.addItem(`ingredient:${[...found].sort((a,b)=>a.value-b.value)[0].id}`, 1);
    this.gainAlchemyXp(24 + (newDiscovery ? 26 : 0));
    this.progressSide("brew", recipe.id);
    this.toast(this.lang() === "he" ? `${newDiscovery ? "מתכון חדש התגלה" : "השיקוי הוכן"} · ${recipe.name.he} · איכות ${Math.round(quality * 100)}%` : `${newDiscovery ? "New recipe discovered" : "Potion brewed"} · ${recipe.name.en} · ${Math.round(quality * 100)}%`, "reward");
    this.spawnBurst(this.player.x, this.player.z, "#91dfc2", 14); this.audioCue("reward"); this.autosave(); this.emitHud(); return recipe.id;
  }
  useAlchemyPotion(id) {
    const recipe = potions.find(item => item.id === id), key = `potion:${id}`;
    if (!recipe || (this.save.inventory[key] || 0) < 1 || this.defeated) return false;
    this.save.inventory[key]--;
    const qualityKey = `quality:potion:${id}`, quality = this.save.inventory[qualityKey] || 1;
    const scale = quality * (1 + Math.min(.5, (this.save.alchemy.level - 1) * .025));
    const power = recipe.power * scale;
    this.applyElixir({effect:recipe.effect,power,duration:recipe.duration*quality},id);
    if ((this.save.inventory[key] || 0) <= 0) delete this.save.inventory[qualityKey];
    if(recipe.effect!=="heal")this.emitFloat("✦","reward");
    this.toast(this.lang() === "he" ? `השתמשת ב${recipe.name.he}` : `Used ${recipe.name.en}`, "reward"); this.emitHud(); this.autosave(); return true;
  }
  applyElixir({effect,power,duration},source) {
    if(effect==="heal")this.healPlayer(power);
    else if(effect==="mana")this.save.mp=Math.min(this.maxMp(),this.save.mp+power);
    else if(effect==="stamina")this.save.stamina=Math.min(100,this.save.stamina+power);
    else if(effect==="cleanse"){this.player.snaredUntil=0;this.save.stats.cursed=false;this.save.stats.poisoned=false;}
    else if(effect==="cooldown"){
      for(const [id,time] of this.skillReadyAt)this.skillReadyAt.set(id,Math.max(this.elapsed,time-(this.skill(id)?.cooldown||0)*power));
    }else{
      const a=this.save.alchemy;
      a.activeEffects=a.activeEffects.filter(x=>x.effect!==effect||x.power>power||x.remaining>duration);
      a.activeEffects.push({effect,power,remaining:duration,source});
    }
  }
  buyAlchemyGood(itemId, npcId) {
    const stock = ({ apothecary: { moonleaf: 4, dewcap: 3, sunpetal: 2, "healing-draught": 3 }, trader: { glimmerdust: 3, briarberry: 2, "mana-tide": 2 }, blacksmith: { stonehusk: 3, "bastion-brew": 1 }, "alchemist": { echopearl: 2, shardbloom: 2, "arcane-oil": 1, "recipe-scroll": 1, "alembic-upgrade": 1 } })[npcId] || {};
    const item = ingredients.find(entry => entry.id === itemId), potion = potions.find(entry => entry.id === itemId);
    if (!stock[itemId]) return false;
    const stockCount = this.save.merchantStock[`${npcId}:${itemId}`] ?? stock[itemId];
    if (itemId==="recipe-scroll"&&potions.every(p=>this.save.alchemy.recipes.includes(p.id)))return false;
    if (!stockCount || (!item && !potion && itemId !== "recipe-scroll" && itemId !== "alembic-upgrade") || itemId === "alembic-upgrade" && this.save.alchemy.stationTier >= 3) return false;
    const baseCost = item ? item.value * 3 : potion ? potion.value * 2 : itemId === "alembic-upgrade" ? 210 + this.save.alchemy.stationTier * 120 : 220;
    const discount = this.merchantDiscount(npcId);
    const cost = Math.max(1, Math.round(baseCost * (1 - discount)));
    if (this.save.gold < cost) return false;
    this.save.gold -= cost; this.save.merchantStock[`${npcId}:${itemId}`] = stockCount - 1;
    if (item) this.addItem(`ingredient:${item.id}`, 1);
    else if (potion) this.addItem(`potion:${potion.id}`, 1);
    else if (itemId === "alembic-upgrade") this.save.alchemy.stationTier++;
    else { const unknown = potions.filter(entry => !this.save.alchemy.recipes.includes(entry.id)); const discovery = unknown[Math.floor(Math.random() * unknown.length)]; if (discovery) this.save.alchemy.recipes.push(discovery.id); }
    this.autosave(); this.emitHud(); return true;
  }
  merchantDiscount(npcId) { return this.events.discount(npcId) + Math.min(.18,(sky(this).day%4===0?.05:0)+ (this.save.questCompleted.some(id=>this.campaign.quests.find(q=>q.id===id)?.zone===this.zoneIndex)?.03:0)+ ((this.save.reputation[npcId] || 0) + (this.save.questCompleted.length >= 3 ? 1 : 0)) * .03); }
  sellItem(itemId) {
    const key = itemId.startsWith("ingredient:") || itemId.startsWith("potion:") ? itemId : itemId;
    const count = this.save.inventory[key] || 0;
    if (!count || key === "potion" && count < 1) return false;
    if (key === "sword" && count <= 1 && this.save.equipment.weapon || key === "cloak" && count <= 1 && this.save.equipment.armor) return false;
    const ingredient = key.startsWith("ingredient:") && ingredients.find(entry => entry.id === key.slice(11));
    const potion = key.startsWith("potion:") && potions.find(entry => entry.id === key.slice(7));
    const base = ingredient?.value ? Math.floor(ingredient.value * .55) : potion ? Math.floor(potion.value * .4) : (key === "potion:unstable-mixture" ? 2 : ({ herb: 3, mote: 4, shard: 9, ore: 6, relic: 15, potion: 8, sword: 56, cloak: 42 }[key] || 0));
    if (!base) return false;
    this.save.inventory[key]--; this.save.gold += Math.max(1, base);
    track(this,"trade");
    if (key.startsWith("potion:") && this.save.inventory[key] <= 0) delete this.save.inventory[`quality:${key}`];
    this.emitHud(); this.autosave(); return true;
  }

  toggleLock() {
    const target = this.pickTarget(18, -0.2);
    this.lockedEnemy = target?.key === this.lockedEnemy ? null : target?.key || null;
    if (target) this.toast(this.lang() === "he" ? `נעילה: ${target.name.he}` : `Locked on: ${target.name.en}`);
    this.emitHud();
  }

  autosave() { record(this); this.save.savedAt = Date.now(); this.emit({ type: "save", save: this.save }); }

  getDrawables() {
    const out = [...this.world.drawables], m = this.renderer.meshes, p = this.player, t = this.elapsed;
    const ground = terrainHeight(this.world.zone, p.x, p.z);
    const add = (mesh, x, z, sx = 1, sy = 1, sz = sx, y = 0, rotation = 0) => { if (mesh) out.push({ mesh, position: [x, terrainHeight(this.world.zone, x, z) + y, z], scale: [sx, sy, sz], rotation }); };
    const heroStart = out.length;
    // Hero silhouette: layered tunic, face, cloak, boots, and a glowing class sigil.
    add(m.sphere("#172326", 6, 8), p.x, p.z, 0.53, 0.14, 0.39, 0.08, p.yaw);
    const wobble = Math.sin(t * (p.speed > 0 ? 11 : 2)) * (p.speed > 0 ? .08 : .018);
    const bodyColor = this.job.id === "mage" ? "#485580" : this.job.id === "ranger" ? "#536749" : this.job.id === "shadow" ? "#443b54" : this.job.id === "spellknight" ? "#3e6771" : "#8a5141";
    add(m.sphere(bodyColor, 8, 10), p.x, p.z, 0.82, 1.05, 0.57, 1.42 + wobble, p.yaw);
    const skin = ({ dawn: "#d2a779", olive: "#b9865e", ember: "#865a49", moon: "#e2c1a7" })[this.save.appearance] || "#d2a779";
    add(m.sphere(skin, 8, 10), p.x + Math.sin(p.yaw) * .03, p.z + Math.cos(p.yaw) * .03, .41, .43, .4, 2.23 + wobble, p.yaw);
    add(m.sphere(this.job.color, 6, 8), p.x - Math.sin(p.yaw) * .48, p.z - Math.cos(p.yaw) * .48, .69, .86, .34, 1.32 + wobble, p.yaw);
    const forward = [Math.sin(p.yaw), Math.cos(p.yaw)];
    const armMotion = p.attack > 0 ? Math.sin((.28 - p.attack) / .28 * Math.PI) * 0.65 : Math.sin(t * 11) * (p.speed > 0 ? .13 : .025);
    add(m.sphere(skin, 6, 8), p.x + Math.cos(p.yaw) * (.55 + armMotion), p.z - Math.sin(p.yaw) * (.55 + armMotion), .2, .52, .2, 1.45 + wobble, p.yaw);
    add(m.cylinder(this.save.equipment.weapon ? "#cfc18f" : "#92714c", .08, .1, 6), p.x + forward[0] * .9 + Math.cos(p.yaw) * armMotion, p.z + forward[1] * .9 - Math.sin(p.yaw) * armMotion, .09, .95, .09, 1.57 + wobble, p.yaw + .14);
    add(m.sphere("#292c2d", 6, 8), p.x + Math.cos(p.yaw) * .2, p.z - Math.sin(p.yaw) * .2, .25, .27, .25, .46 + Math.max(0, wobble), p.yaw);
    add(m.sphere("#292c2d", 6, 8), p.x - Math.cos(p.yaw) * .2, p.z + Math.sin(p.yaw) * .2, .25, .27, .25, .46 - Math.max(0, wobble), p.yaw);
    add(m.sphere(this.job.color, 5, 7), p.x, p.z, .1, .1, .1, 2.27, 0);
    if (p.shieldUntil > this.elapsed) add(m.sphere("#72d8e2", 8, 12), p.x, p.z, 1.15, 1.7, .88, 1.15 + Math.sin(t * 4) * .06, p.yaw);
    if (this.zoneIndex === 0) {
      const ripple = .15 * Math.sin(t * 1.3);
      add(m.torus("#a5d9c7", .72, 1, 18), 10, 21, 1.65 + ripple, .05, 1.65 + ripple, .08, t * .05);
      add(m.torus("#71aaa0", .72, 1, 18), 10, 21, 2.8 - ripple, .035, 2.8 - ripple, .09, -t * .04);
    }
    const jumpOffset = p.y - terrainHeight(this.world.zone, p.x, p.z) - .9;
    if (jumpOffset > 0) for (let i = heroStart; i < out.length; i++) out[i].position[1] += jumpOffset;

    for (const npc of this.npcs) this.drawActor(out, npc, false, m);
    for (const enemy of this.enemies) if (enemy.alive && this.isBossActive(enemy)) this.drawActor(out, enemy, true, m);
    for (const node of this.interactables) if (!node.used) {
      const y = terrainHeight(this.world.zone, node.x, node.z), pulse = .07 * Math.sin(t * 3 + node.x);
      add(m.torus(node.color, .75, 1, 12), node.x, node.z, 1.3 + pulse, .12, 1.3 + pulse, .18);
    }
    if (this.chest && !this.chest.opened) {
      add(m.sphere("#775139", 7, 8), this.chest.x, this.chest.z, 1.25, .65, .9, .48, .2);
      add(m.torus("#efcf7f", .65, 1, 10), this.chest.x, this.chest.z, 1.05, .16, .72, .96);
      add(m.sphere("#f0d77c", 5, 7), this.chest.x, this.chest.z, .32, .38, .32, 1.25 + Math.sin(t * 2) * .08);
    }
    for (const pickup of this.pickups) add(m.sphere(pickup.color || ({ herb: "#86d89b", mote: "#d594ec", shard: "#86d7ec", ore: "#e4bd70" })[pickup.kind] || "#8de4cb", 6, 8), pickup.x, pickup.z, pickup.ingredientId ? .33 : .27, pickup.ingredientId ? .42 : .36, pickup.ingredientId ? .33 : .27, .75 + Math.sin(pickup.bob) * .15);

    if (this.weather === "drizzle" || this.weather === "mist") {
      for (let i = 0; i < 26; i++) {
        const x = p.x + Math.sin(i * 41.7 + t * .7) * (8 + i % 7), z = p.z + Math.cos(i * 22.3 + t * .9) * (8 + i % 9);
        if (this.weather === "drizzle") add(m.cylinder("#8ebbc9", .008, .012, 4), x, z, .018, 1.2, .018, 8 + (i % 5) * .5, .12);
        else add(m.sphere("#ccd8d3", 4, 5), x, z, .12, .12, .12, 1.8 + Math.sin(t + i) * 1.6);
      }
    }

    for (const effect of this.effects) {
      const fade = clamp(effect.life / (effect.maxLife || .4), 0, 1);
      if (effect.kind === "spark") { effect.x += (effect.vx || 0) * .025; effect.z += (effect.vz || 0) * .025; add(m.sphere(effect.color, 5, 6), effect.x, effect.z, .075 * fade, .075 * fade, .075 * fade, .55 + (1 - fade) * 1.1); }
      if (effect.kind === "projectile" || effect.kind === "enemyBolt") add(m.sphere(effect.color, 6, 8), effect.x, effect.z, .24, .24, .24, effect.y || 1.4);
      if (effect.kind === "ring") add(m.torus(effect.color, .55, 1, 14), effect.x, effect.z, 2.4 * (1 - fade) + .3, .12, 2.4 * (1 - fade) + .3, .25);
      if (effect.kind === "trail") add(m.torus(effect.color, .7, 1, 12), effect.x, effect.z, 1.5 * fade, .12, 1.5 * fade, .2);
      if (effect.kind === "slash") add(m.torus(effect.color, .7, 1, 12), effect.x, effect.z, .95, .14, .48, 1.6, effect.yaw);
    }
    // A few ambient motes drift slowly, with a stable field tied to the save seed.
    for (let i = 0; i < 18; i++) {
      const angle = i * 2.4 + t * (.22 + (i % 3) * .05), radius = 7 + (i * 13 % 14);
      const x = p.x + Math.cos(angle) * radius, z = p.z + Math.sin(angle) * radius;
      const color = this.zoneIndex === 6 ? "#bb81d4" : this.zoneIndex === 2 ? "#72d3d8" : "#d9cf9a";
      add(m.sphere(color, 4, 5), x, z, .07, .07, .07, 1.3 + Math.sin(t * 1.8 + i) * .8);
    }
    return out;
  }

  drawActor(out, actor, hostile, meshes) {
    const m = meshes, x = actor.x, z = actor.z, zone = this.world.zone, y = terrainHeight(zone, x, z), time = this.elapsed;
    const color = hostile && actor.hitFlash > 0 ? "#fff3df" : actor.color || "#d6b78c";
    actor.hitFlash = Math.max(0, (actor.hitFlash || 0) - .025);
    const add = (mesh, px, pz, sx, sy, sz, yy, rot = 0) => out.push({ mesh, position: [px, terrainHeight(zone, px, pz) + yy, pz], scale: [sx, sy, sz], rotation: rot });
    add(m.sphere("#17201d", 5, 7), x, z, actor.boss ? 1.15 : .55, .13, actor.boss ? .88 : .42, .08);
    const bob = Math.sin(time * (hostile ? 4 : 2) + x) * (actor.boss ? .08 : .04);
    if (actor.kind === "wisp" || actor.kind === "fae") {
      add(m.sphere(color, 8, 10), x, z, actor.boss ? 1.0 : .44, actor.boss ? 1.3 : .6, actor.boss ? .82 : .44, actor.boss ? 2.0 + bob : 1.25 + bob);
      add(m.torus(color, .67, 1, 14), x, z, actor.boss ? 1.25 : .6, .1, actor.boss ? 1.25 : .6, actor.boss ? 1.8 : 1.3, time * .4);
    } else if (actor.kind === "golem") {
      add(m.sphere(color, 7, 9), x, z, actor.boss ? 1.4 : .9, actor.boss ? 2.1 : 1.35, actor.boss ? 1.1 : .82, actor.boss ? 1.8 : 1.25 + bob);
      add(m.sphere("#f3d88a", 5, 6), x - .28, z + .42, .12, .13, .12, actor.boss ? 1.65 : 1.45);
      add(m.sphere("#f3d88a", 5, 6), x + .28, z + .42, .12, .13, .12, actor.boss ? 1.65 : 1.45);
    } else if (actor.kind === "plant") {
      add(m.cylinder(color, .28, .42, 7), x, z, .62, 1.4, .58, 1.1 + bob, actor.yaw || 0);
      add(m.cone("#8db971", 6), x, z, .65, .85, .65, 1.85 + bob, Math.PI);
      add(m.sphere("#f0d67b", 4, 5), x, z, .13, .12, .13, 1.52 + bob);
    } else if (actor.kind === "drake") {
      add(m.sphere(color, 8, 10), x, z, 1.6, 1.15, 2.1, 1.15 + bob, actor.yaw || 0);
      add(m.sphere(color, 7, 9), x + Math.sin(actor.yaw || 0) * 1.35, z + Math.cos(actor.yaw || 0) * 1.35, .62, .65, .68, 1.48 + bob, actor.yaw || 0);
      add(m.cone("#efbb84", 5), x + Math.sin(actor.yaw || 0) * 1.8, z + Math.cos(actor.yaw || 0) * 1.8, .25, .8, .25, 1.7, Math.PI);
      add(m.cone(color, 5), x - 1.1, z, .98, .42, .65, 1.55 + Math.sin(time * 5) * .08, .3);
      add(m.cone(color, 5), x + 1.1, z, .98, .42, .65, 1.55 - Math.sin(time * 5) * .08, -.3);
    } else {
      const tall = actor.boss ? 1.25 : actor.kind === "goblin" ? .75 : 1;
      add(m.sphere(color, 8, 10), x, z, actor.boss ? 1.2 : .68, actor.boss ? 1.75 : 1.0 * tall, actor.boss ? .83 : .55, actor.boss ? 1.95 + bob : 1.35 + bob, actor.yaw || 0);
      add(m.sphere(actor.kind === "skeleton" ? "#ddd7c2" : color, 7, 8), x, z, actor.boss ? .7 : .48, actor.boss ? .72 : .48, actor.boss ? .62 : .45, actor.boss ? 3.08 + bob : 2.03 + bob, actor.yaw || 0);
      if (actor.kind === "goblin") {
        add(m.cone(color, 5), x - .48, z + .08, .27, .52, .25, 2.08 + bob, Math.PI * .5);
        add(m.cone(color, 5), x + .48, z + .08, .27, .52, .25, 2.08 + bob, -Math.PI * .5);
      }
      if (actor.boss || actor.kind === "wizard") {
        add(m.cone(actor.boss ? "#42374c" : "#55465c", 8), x, z, .85, .55, .7, actor.boss ? 3.82 + bob : 2.8 + bob, 0);
        if (actor.boss) { add(m.cone(color, 5), x - .43, z, .2, .63, .2, 3.65 + bob); add(m.cone(color, 5), x + .43, z, .2, .63, .2, 3.65 + bob); }
      }
      add(m.cylinder(actor.kind === "skeleton" ? "#d9d4c4" : color, .11, .14, 5), x - .34, z, .13, .85 * tall, .13, .64 + bob);
      add(m.cylinder(actor.kind === "skeleton" ? "#d9d4c4" : color, .11, .14, 5), x + .34, z, .13, .85 * tall, .13, .64 - bob);
      add(m.sphere("#f6db8c", 5, 6), x - .14, z + .39, .075, .085, .075, actor.boss ? 3.08 : 2.08);
      add(m.sphere("#f6db8c", 5, 6), x + .14, z + .39, .075, .085, .075, actor.boss ? 3.08 : 2.08);
    }
    if (!hostile) add(m.sphere("#f8de9c", 5, 6), x, z, .13, .13, .13, 2.7 + bob);
    if (hostile && actor.boss && actor.telegraph > 0) add(m.torus("#ed8377", .68, 1, 14), x, z, 2.2 + Math.sin(time * 16) * .13, .12, 2.2 + Math.sin(time * 16) * .13, .18);
    if (hostile && this.lockedEnemy === actor.key) add(m.torus("#f2d588", .78, 1, 14), x, z, .96, .12, .96, .12);
    if (hostile && actor.boss) add(m.torus(actor.color, .66, 1, 14), x, z, 1.38, .1, 1.38, .08);
  }

  camera() {
    const p = this.player, shake = this.shake * this.shake;
    const yaw = p.yaw, dist = 10.4, pitch = .49;
    const desired = [p.x - Math.sin(yaw) * dist * Math.cos(pitch), p.y + dist * Math.sin(pitch) + 1.3, p.z - Math.cos(yaw) * dist * Math.cos(pitch)];
    if (!this.lastCamera) this.lastCamera = desired;
    const alpha = .14;
    this.lastCamera = this.lastCamera.map((value, i) => value + (desired[i] - value) * alpha);
    const offset = [Math.sin(this.elapsed * 26) * shake * .19, Math.sin(this.elapsed * 31) * shake * .12, 0];
    return { eye: this.lastCamera.map((v, i) => v + offset[i]), target: [p.x, p.y + .9, p.z], shake };
  }

  render() {
    const scene = this.world.zone, camera = this.camera();
    const objective = this.objectivePosition();
    const markers = this.interactables.filter(node => {
      if (["waterwheel","rune","altar"].includes(node.kind)) return true;
      if (node.kind !== "fieldwork") return this.canUseNode(node);
      return node.model !== "satchel" || !this.save.stats.fieldwork.includes(node.id);
    }).map(node => ({
      role: "marker", ...node,
      complete: node.kind === "waterwheel" ? Boolean(this.save.stats.waterwheel) : node.used || node.kind === "fieldwork" && this.save.stats.fieldwork.includes(node.id),
      defending: this.fieldEncounter?.node.id === node.id && Boolean(node.hold),
      active: this.canUseNode(node),
    }));
    const people = this.npcs.map((npc) => ({ ...npc, role: "npc", interactable: this.closest?.type === "npc" && this.closest.value.id === npc.id }));
    const foes = this.enemies.filter((enemy) => enemy.alive && this.isBossActive(enemy)).map((enemy) => ({ ...enemy, role: "enemy", interactable: this.lockedEnemy === enemy.key }));
    for(const scene of this.events.scenes.values()) foes.push(...scene.actors);
    const player = { role: "player", x: this.player.x, z: this.player.z, yaw: this.player.yaw, speed: this.player.speed, attack: this.player.attack, shielded: this.player.shieldUntil > this.elapsed, color: this.job.color, job: this.job.id, jobColor: this.job.id === "mage" ? "#6256a5" : this.job.id === "ranger" ? "#547a50" : this.job.id === "shadow" ? "#64415f" : this.job.id === "spellknight" ? "#3d7a84" : "#a25d48", skin: ({ dawn: "#d2a779", olive: "#b9865e", ember: "#865a49", moon: "#e2c1a7" })[this.save.appearance] || "#d2a779", equipped: {...this.save.equipment,...this.save.workshop.equipped} };
    player.empowered = this.player.empowerUntil > this.elapsed;
    player.stride = this.player.stride;
    player.running = this.player.running;
    player.dodging = Boolean(this.activeDodge);
    player.blocking = this.player.blocking;
    player.castColor = player.attack > 0 ? this.player.castColor : null;
    player.defeated = this.defeated;
    const drops = this.pickups.map((item) => ({ ...item, role: "pickup", color: item.color || ({ herb: "#91d995", mote: "#d794ee", shard: "#88dded", ore: "#e3bd72" })[item.kind] || "#8de4cb" }));
    const sentries = this.inFortressMission() ? this.fortressSentries() : [];
    const patrol = this.patrolTarget();
    if (patrol?.zone === this.zoneIndex) markers.push(patrol);
    if (sentries.length) {
      if (!this.infiltration.carrying) markers.push({ ...fortressRoute.plans, role: "marker", kind: "plans" });
      markers.push({ ...fortressRoute.entrance, role: "marker", kind: "escapeTrail" });
    }
    const chest = this.chest && !this.chest.opened ? [{ role: "chest", x: this.chest.x, z: this.chest.z }] : [];
    const terrainBands = [{ zone: scene, offset: 0, world: this.world }];
    for (const direction of [-1, 1]) {
      const index = this.zoneIndex + direction;
      if (!zones[index] || direction * this.player.z < 12) continue;
      const neighbor = this.worldAt(index);
      const offset = direction * regionLength;
      terrainBands.push({ zone: neighbor.zone, offset, world: neighbor });
    }
    this.renderer.render({ camera, zone: scene, terrainBands, worldEvents:this.events.states, restored: this.save.crystals.length, sprites: [...markers,...(this.save.workshop.pins||[]).filter(p=>p.zone===this.zoneIndex).map(p=>({...p,kind:"pin",role:"marker",color:"#ff9471"})),...Object.values(this.followers||{}), ...people, ...foes, ...sentries, ...drops, ...chest, player], effects: this.effects, objective, aim: this.aim, zoom: this.zoom, timeOfDay: this.alchemyPower("vision") ? .5 : this.time, elapsed: this.elapsed, weather: this.weather, exposure: this.inFortressMission() ? this.infiltration.exposure : 0 });
  }

  minimap(ctx, width, height, objective = null) {
    const cx = width / 2, cy = height / 2, radius = Math.min(width, height) * .44;
    ctx.clearRect(0, 0, width, height); ctx.save(); ctx.translate(cx, cy); ctx.beginPath(); ctx.arc(0, 0, radius, 0, Math.PI * 2); ctx.clip();
    const colors = ["#5a7654", "#315440", "#414c4a", "#7e9094", "#4c4753", "#867a5c", "#47384d"];
    ctx.fillStyle = colors[this.zoneIndex]; ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
    ctx.strokeStyle = "rgba(229,215,171,.28)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -radius); ctx.lineTo(0, radius); ctx.stroke();
    for (const npc of this.npcs) { ctx.fillStyle = "#dfc385"; ctx.beginPath(); ctx.arc(npc.x / 100 * width, npc.z / 100 * height, 2.6, 0, 7); ctx.fill(); }
    for (const enemy of this.enemies) if (enemy.alive && this.isBossActive(enemy)) { ctx.fillStyle = enemy.boss ? "#e87778" : "#d18478"; ctx.beginPath(); ctx.arc(enemy.x / 100 * width, enemy.z / 100 * height, enemy.boss ? 3.3 : 2, 0, 7); ctx.fill(); }
    for(const scene of this.events.scenes.values()) for(const actor of scene.actors) {
      ctx.fillStyle="#ffb74d"; ctx.beginPath(); ctx.arc(actor.x/100*width,actor.z/100*height,2,0,7); ctx.fill();
    }
    for (const item of this.interactables) if (this.canUseNode(item)) { ctx.fillStyle = item.color; ctx.beginPath(); ctx.arc(item.x / 100 * width, item.z / 100 * height, 2.8, 0, 7); ctx.fill(); }
    objective ||= this.objectivePosition();
    if (objective) { ctx.fillStyle = "#f5d481"; ctx.beginPath(); ctx.arc(objective.x / 100 * width, objective.z / 100 * height, 3.2, 0, 7); ctx.fill(); }
    ctx.restore(); ctx.save(); ctx.translate(cx, cy); ctx.rotate(Math.PI - this.player.yaw); ctx.fillStyle = "#f5e5b5"; ctx.beginPath(); ctx.moveTo(0, -7); ctx.lineTo(-5, 5); ctx.lineTo(0, 2); ctx.lineTo(5, 5); ctx.closePath(); ctx.fill(); ctx.restore();
  }
}

function saveFlag(stats, quest) {
  if (quest.id === "arrival") return stats.arrival;
  if (quest.id === "merchant") return stats.merchant;
  if (quest.id === "truth") return stats.truth;
  return false;
}
