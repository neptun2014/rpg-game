import {kinds} from "./gear-types.js";
import {guildLog} from "./guilds.js?v=20261216-professions";
import {mapControls,bindMap,professionGuide,locateService} from "./navigation.js?v=20261216-professions";
import {sky} from "./sky.js?v=20261216-professions";
import {turnIn,orders,offer,buyRare} from "./paths.js?v=20261216-professions";
import {ability,active,itemDetails,describe,potionStats} from "./details.js";
import {knownTraits} from "./alchemy.js?v=20261216-professions";
import {names} from "./attributes.js";
import { workshop, workAction, bindWork } from "./workshop.js?v=20261216-professions";
import { campaignById, campaigns, classUpgrades, enemies, jobs, itemNames, maxPerkRank, rarity, saveSlotCount, sideQuests, skillKeys, skills, skillsByJob, skillCosts, zones } from "./content.js?v=20261216-professions";
import { regionHalf, regionLength } from "./world.js?v=20261216-professions";
import { audioDefaults } from "./audio.js?v=20261216-professions";
import { ingredients, potions } from "./alchemy.js?v=20261216-professions";

const $ = (selector, root = document) => root.querySelector(selector);
const langTable = {
  he: {
    loading: "הקסם מתעורר…", eyebrow: "אגדות הממלכה הנשכחת", subtitle: "חמישה גבישים. ממלכה אחת. אור אחרון.", journey: "המסע שלך מתחיל כאן", newGame: "התחלת מסע חדש", continue: "המשך מסע", loadGame: "משבצות שמירה", settings: "הגדרות", language: "שפה", localSave: "נשמר במכשיר שלך · אין צורך בחיבור קבוע", createHero: "יצירת דמות", choosePath: "בחרי את דרכך", heroName: "שם ההרפתקנית", profession: "מקצוע", beginJourney: "אל תוך האגדה", saveSlots: "משבצות שמירה", chooseSave: "בחרי מסע", exportSave: "ייצוא קובץ שמירה", importSave: "ייבוא קובץ שמירה", tuneJourney: "התאמת המסע", quality: "איכות גרפית", high: "גבוהה", medium: "בינונית", low: "חסכונית", mouseSense: "רגישות העכבר", screenShake: "רעידת מצלמה", sound: "צליל ואווירה", controls: "שליטה ומקשים", chapter: "פרק {num} · המסע המרכזי", mainQuest: "משימה ראשית", sideQuest: "משימות צד", complete: "הושלם", active: "בתהליך", locked: "נעול", accept: "קבלת משימה", accepted: "התקבלה", completed: "הושלמה", main: "ראשיות", side: "צד", worldMap: "מפת הממלכה", inventory: "תיק הציוד", skillTree: "עץ מיומנויות", pause: "המסע נעצר לרגע", resume: "להמשיך במסע", journal: "יומן משימות", map: "מפת העולם", saveNow: "שמירה כעת", returnTitle: "חזרה למסך הפתיחה", close: "סגירה", equipment: "ציוד", weapon: "נשק", armor: "שריון", coins: "מטבעות", crystals: "גבישים עתיקים", usePotion: "שימוש בשיקוי", craftBlade: "חרב גביש · מתכון קבוע", healTonic: "שיקוי ריפוי", buy: "קנייה", cost: "מחיר", blacksmith: "הנפחייה של אילן", apothecary: "בית המרקחת של נימה", shop: "חנות", noItems: "התיק שלך עדיין כמעט ריק. חקירה וקרבות יביאו אוצרות חדשים.", points: "נקודות מיומנות", unlock: "פתיחה", unlocked: "פתוח", skillDesc: "פתחי יכולות קבועות באמצעות נקודות מיומנות.", qualityWarning: "גרפיקה תלת־ממדית רצה מקומית בדפדפן.", controlsHint: "WASD תנועה · עכבר כיוון · גלגלת זום · Space קפיצה · Shift ריצה · קליק שמאלי תקיפה · קליק ימני חסימה · Q התחמקות · E אינטראקציה · 1–5 יכולות · R נעילה · I תיק · M מפה · J משימות · Esc תפריט", day: "יום {num}", weatherClear: "בהיר", weatherRain: "טפטוף", weatherFog: "ערפל", newSave: "מסע חדש", emptySlot: "משבצת פנויה", saved: "נשמר", saveError: "לא ניתן לקרוא את קובץ השמירה הזה.", noSave: "אין מסע שמור עדיין.", noSide: "אין חוזים זמינים כרגע.", victory: "האור שב הביתה", victoryText: "חמשת הגבישים חזרו למקומם. הממלכה זוכרת כעת גם את שומרה הראשון, והכפר הקטן פותח שוב את שעריו.", mercyEnding: "בחרת להשיב למורדראק את שמו. בין ההריסות צמח סיכוי לסליחה.", judgmentEnding: "בחרת להגן על הממלכה בכל מחיר. אור השחר בקע מן המצודה, אך השקט נשא עמו גם צער.", startOver: "להתחיל מסע חדש", exitDialog: "להמשיך", rewards: "תגמול", merchant: "סוחר", soundOn: "צליל מופעל", saveTitle: "מסע שמור", noData: "אין שמירה במשבצת הזו", continueSlot: "המשך כאן", loaded: "המסע נטען", autosaved: "המסע נשמר אוטומטית", returnConfirm: "ההתקדמות נשמרה. לחזור למסך הפתיחה?", visit: "ביקור", current: "כאן ועכשיו", treasure: "תיבה", xp: "ניסיון", class: "מקצוע", rarity: "נדירות", cancel: "ביטול", sale: "סחורה", notEnough: "אין מספיק מטבעות או חומרים", master: "שליטה בקרב", vitality: "לב איתן", focus: "מקור מאנה", agility: "צעד הרוח", iron: "עור פלדה", masteryText: "התקפות ולחשים גורמים 20% יותר נזק", vitalityText: "25 נקודות חיים מרביות נוספות", focusText: "25 נקודות מאנה מרביות נוספות", agilityText: "מהירות תנועה גבוהה יותר", ironText: "מקבלים 10% פחות נזק", completedCampaign: "סיימת את הקמפיין", reward: "תגמול", mapObjective: "סמן הזהב מצביע על יעד המשימה הנוכחית", defeated: "הובס", slotted: "משבצת", use: "שימוש", available: "זמין", xpShort: "נ״ס", level: "רמה", noQuests: "התחילי לדבר עם דמויות ולחקור את השבילים.", chooseSlot: "בחרי משבצת לשמירה החדשה", overwrite: "המשבצת תוחלף", exportDone: "קובץ השמירה מוכן", importDone: "השמירה יובאה בהצלחה", tabs: ["עלילה", "מסעות"], confirmation: "ההתקדמות נשמרת אוטומטית", mapLegend: "מקרא", playerMarker: "את", questMarker: "יעד", danger: "אויבים", crystal: "גביש קסם", slotDate: "נשמר לאחרונה", hp: "חיים", mana: "מאנה", stamina: "סיבולת", finalChoice: "בחירתך עוד תשפיע על סיום המסע.", shopBlurb: "ציוד, תרופות וחומרים למסע.", sideTitle: "חוזים מאנשי הממלכה", availableAt: "נפתח לאחר ביקור ב{zone}", requestReward: "+{xp} ניסיון · {gold} מטבעות", newCampaignPrompt: "המסע הזה יחליף את השמירה שבחרת.", appearance: "מראה", randomize: "בחירה מקרית", noCredits: "אין מספיק מטבעות", buySuccess: "הפריט נוסף לציוד", craftingNeed: "נדרשים 2 רסיסי גביש ועפרת כוכב אחת", tutorialsTitle: "לומדים את הדרך", sideProgress: "{done}/{total}", hide: "הסתר", blocker: "נדרשת תמיכה ב-WebGL 2 כדי להציג את העולם התלת־ממדי.", confirmImport: "להחליף את השמירה במשבצת?", fileType: "קובץ JSON", bossPhase: "שלב", hiddenLore: "זיכרונות מן העבר", explore: "לחקור", sacrifice: "הקרבה", useSkill: "שימוש", energy: "אנרגיה", specials: "יכולות", pressAny: "לחצי על מקש חדש…", rebind: "שינוי", resetKeys: "איפוס מקשים", allSkills: "יכולות פתוחות", storyStart: "לפני מאות שנים, שומר בשם מורדראק קשר את כאבו לחמישה גבישי קסם. עכשיו הגבישים נשברו, ורק את יכולה להשיב לממלכה את זכרונותיה.", thankYou: "המסע שלך נחרט באגדות הממלכה.", loadingError: "לא הצלחנו לפתוח את עולם המשחק.", finish: "לסיים", donate: "תרומה", success: "הצליח", settingsSaved: "ההגדרות נשמרו", return: "חזרה", warrior: "לוחמת", mage: "קוסמת", ranger: "קשת", shadow: "מתנקשת צללים", spellknight: "אביר קסום", questLine: "מסע ראשי", unknown: "הרפתקנית", savedAt: "נשמר", name: "שם", progress: "התקדמות", itemMoonleaf: "עשב אור ירח", itemMote: "אבקת פיות", itemShard: "רסיס גביש", itemPotion: "שיקוי חיים", itemSword: "להב", itemCloak: "גלימה", itemRelic: "שריד", itemOre: "עפרת כוכב", notAvailable: "טרם נפתח", equip: "מצויד", noSkillPoints: "אין נקודות מיומנות פנויות", finishQuest: "סיימי את המשימה הנוכחית כדי להמשיך", start: "יציאה למסע", returnVillage: "חזרה לכפר", townSave: "שמירה", consequence: "הבחירה נשמרת ותשפיע על העימות האחרון.", rebindTitle: "שינוי מקשים", camera: "מצלמה", collect: "איסוף", defeat: "הבסת אויב", talk: "שיחה", goTo: "הגעה אל", needLevel: "עוד לא מספיק ניסיון", inventoryFull: "התיק אינו מוגבל", healthPotion: "שיקוי חיים", smallPotion: "שיקוי", crystalCount: "{count}/5", percentage: "{n}%", otherSlot: "משבצת {n}", noActiveSide: "לא התקבלה עדיין משימת צד", merchantMissing: "הסוחר עדיין לא חזר", closeMenu: "להמשיך לשחק"
  },
  en: {
    loading: "The old magic is waking…", eyebrow: "Tales of a forgotten realm", subtitle: "Five crystals. One realm. A final light.", journey: "Your journey begins here", newGame: "Begin a new journey", continue: "Continue journey", loadGame: "Save slots", settings: "Settings", language: "Language", localSave: "Saved on this device · no permanent connection needed", createHero: "Character creation", choosePath: "Choose your path", heroName: "Adventurer name", profession: "Calling", beginJourney: "Step into the legend", saveSlots: "Save slots", chooseSave: "Choose a journey", exportSave: "Export save file", importSave: "Import save file", tuneJourney: "Tune your journey", quality: "Graphics quality", high: "High", medium: "Medium", low: "Low", mouseSense: "Mouse sensitivity", screenShake: "Camera shake", sound: "Sound & ambience", controls: "Controls", chapter: "Chapter {num} · main story", mainQuest: "Main quest", sideQuest: "Side requests", complete: "Complete", active: "In progress", locked: "Sealed", accept: "Accept request", accepted: "Accepted", completed: "Complete", main: "Story", side: "Requests", worldMap: "Realm map", inventory: "Inventory", skillTree: "Skill paths", pause: "A moment to rest", resume: "Resume journey", journal: "Quest journal", map: "World map", saveNow: "Save now", returnTitle: "Return to title", close: "Close", equipment: "Equipment", weapon: "Weapon", armor: "Armor", coins: "Coins", crystals: "Ancient crystals", usePotion: "Use tonic", craftBlade: "Crystal sword · fixed recipe", healTonic: "Health tonic", buy: "Trade", cost: "Cost", blacksmith: "Ilan's Forge", apothecary: "Nima's Remedies", shop: "Shop", noItems: "Your pack is light for now. Exploring and fighting will uncover new treasures.", points: "Skill points", unlock: "Unlock", unlocked: "Learned", skillDesc: "Spend skill points to unlock lasting improvements.", qualityWarning: "The three-dimensional world runs locally in your browser.", controlsHint: "WASD move · Mouse aim · wheel zoom · Space jump · Shift sprint · Left click attack · Right click guard · Q dodge · E interact · 1–5 abilities · R lock target · I inventory · M map · J journal · Esc pause", day: "DAY {num}", weatherClear: "Clear", weatherRain: "Drizzle", weatherFog: "Mist", chapter: "Chapter {num} · main story", victory: "The light returns", victoryText: "The five crystals are home again. The realm remembers its first guardian, and the little village opens its gates once more.", mercyEnding: "You returned Mordrak's name to him. Among the ruins, the possibility of forgiveness took root.", judgmentEnding: "You chose to protect the realm at any cost. Dawn broke over the bastion, but the quiet carried its own grief.", startOver: "Begin a new journey", exitDialog: "Continue", rewards: "Reward", merchant: "Merchant", soundOn: "Sound enabled", saveTitle: "Saved journey", noSave: "No saved journey yet.", noSide: "No requests available just now.", victory: "The light returns", victoryText: "The five crystals are home again. The realm remembers its first guardian, and the little village opens its gates once more.", startOver: "Begin a new journey", exitDialog: "Continue", rewards: "Reward", merchant: "Merchant", noData: "No save in this slot", continueSlot: "Continue here", loaded: "Journey loaded", autosaved: "Journey saved automatically", returnConfirm: "Your progress is saved. Return to the title screen?", visit: "Visit", current: "You are here", treasure: "Cache", xp: "Experience", class: "Calling", rarity: "Rarity", cancel: "Cancel", sale: "Wares", notEnough: "Not enough coins or materials", master: "Combat mastery", vitality: "Steadfast heart", focus: "Deep well", agility: "Windstep", iron: "Iron skin", masteryText: "Attacks and spells deal 20% more damage", vitalityText: "+25 maximum health", focusText: "+25 maximum mana", agilityText: "Move more quickly", ironText: "Take 10% less damage", completedCampaign: "Campaign complete", reward: "Reward", mapObjective: "The gold marker shows your current story objective", day: "DAY {num}", defeated: "Defeated", slotted: "Slot", use: "Use", available: "Available", xpShort: "XP", level: "Level", noQuests: "Speak with the villagers and explore the paths.", chooseSlot: "Choose a slot for your new save", overwrite: "This slot will be replaced", exportDone: "Save file ready", importDone: "Save imported successfully", tabs: ["Story", "Requests"], confirmation: "Progress saves automatically", mapLegend: "Legend", playerMarker: "You", questMarker: "Objective", danger: "Foes", crystal: "Magic crystal", slotDate: "Last saved", hp: "Health", mana: "Mana", stamina: "Stamina", finalChoice: "Your choice will still shape the ending.", shopBlurb: "Gear, remedies and supplies for the road.", sideTitle: "Requests from across the realm", availableAt: "Opens after visiting {zone}", requestReward: "+{xp} XP · {gold} coins", newCampaignPrompt: "This will replace the save in your chosen slot.", appearance: "Appearance", randomize: "Randomize", noCredits: "Not enough coins", buySuccess: "Added to your pack", craftingNeed: "Requires 2 crystal shards and 1 star ore", tutorialTitle: "Learning the way", sideProgress: "{done}/{total}", hide: "Hide", blocker: "WebGL 2 support is required to show the 3D world.", confirmImport: "Replace the save in this slot?", fileType: "JSON file", bossPhase: "Phase", hiddenLore: "Memories of the past", explore: "Explore", sacrifice: "Sacrifice", useSkill: "Cast", energy: "Energy", specials: "Abilities", pressAny: "Press a new key…", rebind: "Rebind", resetKeys: "Reset keys", allSkills: "Abilities learned", storyStart: "Centuries ago, a guardian named Mordrak bound his grief to five magic crystals. Now the crystals are fading, and only you can return the realm's memories.", thankYou: "Your journey is written into the realm's legends.", loadingError: "The game world could not be opened.", finish: "Finish", donate: "Offer", success: "Success", settingsSaved: "Settings saved", return: "Back", warrior: "Warrior", mage: "Mage", ranger: "Ranger", shadow: "Shadow dancer", spellknight: "Spellknight", questLine: "Main story", unknown: "Wayfarer", savedAt: "Saved", name: "Name", progress: "Progress", itemMoonleaf: "Moonleaf", itemMote: "Glimmer dust", itemShard: "Crystal shard", itemPotion: "Health tonic", itemSword: "Blade", itemCloak: "Mantle", itemRelic: "Relic", itemOre: "Star ore", notAvailable: "Not unlocked yet", equip: "Equipped", noSkillPoints: "No available skill points", finishQuest: "Complete the current quest first", start: "Begin journey", returnVillage: "Return to village", townSave: "Save", consequence: "Your choice is saved and will shape the final encounter.", rebindTitle: "Rebind controls", camera: "Camera", collect: "Collect", defeat: "Defeat foes", talk: "Talk", goTo: "Reach", needLevel: "You need more experience", inventoryFull: "Pack space is generous", healthPotion: "Health tonic", smallPotion: "Tonic", crystalCount: "{count}/5", percentage: "{n}%", otherSlot: "Slot {n}", noActiveSide: "No side request accepted yet", merchantMissing: "The merchant has not returned", closeMenu: "Return to the game"
  }
};
langTable.he.achievementList = "הישגים";
langTable.en.achievementList = "Achievements";
langTable.he.deleteSaveConfirm = "למחוק את המסע השמור הזה? אי אפשר לבטל את המחיקה.";
langTable.en.deleteSaveConfirm = "Delete this saved journey? This cannot be undone.";
langTable.he.deleteSave = "מחיקת שמירה";
langTable.en.deleteSave = "Delete save";
langTable.he.saveDeleted = "השמירה נמחקה.";
langTable.en.saveDeleted = "Save deleted.";
langTable.he.qualityWarning = "המשחק הדו־ממדי רץ מקומית בדפדפן.";
langTable.en.qualityWarning = "The 2D game runs locally in your browser.";
langTable.he.blocker = "נדרשת תמיכה ב-Canvas 2D כדי להציג את עולם המשחק.";
langTable.en.blocker = "Canvas 2D support is required to display the game world.";
langTable.he.controlsHint = "WASD תנועה · עכבר לכיוון התקפה · Space קפיצה · Shift ריצה · קליק שמאלי תקיפה · קליק ימני חסימה · Q התחמקות · E אינטראקציה · מקשי מספרים לכוחות · R נעילת מטרה · I תיק · M מפה · J משימות · Esc תפריט";
langTable.en.controlsHint = "WASD move · mouse aim · Space jump · Shift sprint · left click attack · right click guard · Q dodge · E interact · number keys for powers · R lock target · I inventory · M map · J journal · Esc pause";
langTable.he.musicVolume = "עוצמת מוזיקה";
langTable.en.musicVolume = "Music volume";
langTable.he.effectsVolume = "עוצמת אפקטים";
langTable.en.effectsVolume = "Effects volume";
Object.assign(langTable.he, {
  touchControls: "בקרת מגע", touchMove: "ג׳ויסטיק תנועה", touchJump: "קפיצה", touchBlock: "חסימה", touchInteract: "פעולה",
  touchDodge: "התחמקות", touchAttack: "תקיפה", touchZoom: "זום", touchZoomIn: "קירוב", touchZoomOut: "הרחקה",
});
Object.assign(langTable.en, {
  touchControls: "Touch controls", touchMove: "Movement joystick", touchJump: "Jump", touchBlock: "Guard", touchInteract: "Interact",
  touchDodge: "Dodge", touchAttack: "Attack", touchZoom: "Zoom", touchZoomIn: "Zoom in", touchZoomOut: "Zoom out",
});

const replace = (value, vars = {}) => String(value).replace(/\{(\w+)\}/g, (_, key) => vars[key] ?? "");
const safe = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

export class GameUI {
  constructor(save, callbacks) {
    this.save = save; this.cb = callbacks; this.lang = save?.settings?.lang || "he"; this.currentPanel = null; this.panelStack = [];
    this.alchemySelection = [];
    this.root = $("#game-root"); this.title = $("#title-screen"); this.hud = $("#hud"); this.overlay = $("#overlay"); this.dialog = $("#dialog");
    bindMap(this);bindWork(this); this.bindStatic(); this.applyLanguage(); this.buildJobs(); this.showTitle();
  }

  tr(key, vars = {}) { return replace(langTable[this.lang][key] || langTable.he[key] || key, vars); }
  localized(value) { return typeof value === "string" ? value : value?.[this.lang] || value?.en || ""; }
  applyLanguage() {
    const html = document.documentElement; html.lang = this.lang; html.dir = this.lang === "he" ? "rtl" : "ltr";
    for (const node of document.querySelectorAll("[data-i18n]")) { const value = langTable[this.lang][node.dataset.i18n]; if (value) node.textContent = value; }
    for (const node of document.querySelectorAll("[data-i18n-label]")) node.setAttribute("aria-label", this.tr(node.dataset.i18nLabel));
    $("#hero-name").placeholder = this.lang === "he" ? "שם ההרפתקנית" : "Adventurer name";
    $("#language-toggle").setAttribute("aria-label", this.lang === "he" ? "Switch to English" : "עברית");
    this.buildJobs();
    this.buildCampaignPicker();
  }

  bindStatic() {
    $("#new-game").addEventListener("click", () => { this.pendingSlot = null; this.showCreation(); });
    $("#continue-game").addEventListener("click", () => this.cb.continue());
    $("#load-slots").addEventListener("click", () => this.showSaveSlots());
    $("#open-settings").addEventListener("click", () => this.showSettings());
    $("#language-toggle").addEventListener("click", () => { this.lang = this.lang === "he" ? "en" : "he"; this.save.settings.lang = this.lang; this.applyLanguage(); this.cb.settings(this.save.settings); });
    $("#back-title").addEventListener("click", () => this.showTitle());
    $("#back-saves").addEventListener("click", () => this.showTitle());
    $("#back-settings").addEventListener("click", () => this.showTitle());
    $("#begin-game").addEventListener("click", () => this.cb.newGame($("#hero-name").value.trim() || (this.lang === "he" ? "אורית" : "Wayfarer"), this.selectedJob || "warrior", $("#hero-appearance").value, this.pendingSlot, $("#hero-campaign").value));
    $("#hero-campaign").addEventListener("change", () => this.showCampaignDescription());
    $("#continue-game").classList.add("hidden");
    $("#quality").addEventListener("change", (event) => { this.save.settings.quality = event.target.value; this.cb.settings(this.save.settings); });
    $("#shake-toggle").addEventListener("change", (event) => { this.save.settings.shake = event.target.checked; this.cb.settings(this.save.settings); });
    $("#sound-toggle").addEventListener("change", (event) => { this.save.settings.sound = event.target.checked; this.cb.settings(this.save.settings); });
    $("#show-controls").addEventListener("click", () => $("#controls-list").classList.toggle("hidden"));
    $("#controls-list").addEventListener("click", (event) => {
      const button = event.target.closest("[data-rebind]"); if (!button) return;
      this.pendingRebind = button.dataset.rebind; button.textContent = this.tr("pressAny"); button.focus();
    });
    $("#map-button").addEventListener("click", () => this.openPanel("map"));
    $("#journal-button").addEventListener("click", () => this.openPanel("quests"));
    $("#side-hud-journal").addEventListener("click", () => this.openPanel("quests", { tab: "side" }));
    $("#inventory-button").addEventListener("click", () => this.openPanel("inventory"));
    $("#skills-button").addEventListener("click", () => this.openPanel("skills"));
    $("#pause-button").addEventListener("click", () => this.openPanel("pause"));
    $("#export-save").addEventListener("click", () => this.cb.export());
    $("#import-save").addEventListener("click", () => $("#import-file").click());
    $("#import-file").addEventListener("change", (event) => this.cb.import(event.target.files?.[0]));
    this.overlay.addEventListener("click", (event) => { if (event.target === this.overlay) this.closePanel(); });
    this.root.addEventListener("click", (event) => {
      const action = event.target.closest("[data-action]"); if (!action || action.disabled) return;
      const type = action.dataset.action, value = action.dataset.value;
      if(type==="contract"||type==="rare"){
        const ok=type==="rare"?buyRare(this.cb.game):turnIn(this.cb.game,+value);
        this.toast(ok?this.tr("buySuccess"):(this.lang==="he"?"בדקו את דרישות ההזמנה והזהב":"Check order requirements and funds"),ok?"reward":"warning");
        this.openPanel("shop",{npc:this.currentPanel.npc});
      }
      else if (type === "guide") this.openPanel("guide");
      else if (type === "guide-pin") locateService(this,value);
      else if (type === "work") workAction(this,action.dataset.op,value);
      else if (type === "close") this.closePanel();
      else if (type === "tab") this.openPanel(this.currentPanel?.panel || "quests", { ...this.currentPanel, tab: value });
      else if (type === "accept-side") { this.cb.game?.acceptSide(value); this.openPanel("quests", { tab: "side" }); }
      else if (type === "potion") { this.cb.game?.usePotion(); this.openPanel("inventory"); }
      else if (type === "open-alchemy") this.openPanel("alchemy");
      else if (type === "alchemy-select") { this.alchemySelection = this.alchemySelection.includes(value) ? this.alchemySelection.filter(id => id !== value) : [...this.alchemySelection.slice(-4), value]; this.openPanel("alchemy"); }
      else if (type === "brew") { const result = this.cb.game?.brewPotion(this.alchemySelection); this.alchemySelection = []; this.toast(result ? (this.lang === "he" ? "הניסוי הושלם" : "Experiment complete") : (this.lang === "he" ? "צריך תחנה ושניים עד חמישה מרכיבים זמינים" : "A station and two to five available ingredients are required"), result ? "reward" : "warning"); this.openPanel("alchemy"); }
      else if (type === "use-alchemy") { this.cb.game?.useAlchemyPotion(value); this.openPanel("alchemy"); }
      else if (type === "buy-good") { const [npc, item] = value.split("|"); const ok = this.cb.game?.buyAlchemyGood(item, npc); this.toast(ok ? this.tr("buySuccess") : this.tr("notEnough"), ok ? "reward" : "warning"); this.openPanel("shop", { npc, tab: "buy" }); }
      else if (type === "sell-item") { const [npc, item] = value.split("|"); const ok = this.cb.game?.sellItem(item); this.toast(ok ? (this.lang === "he" ? "נמכר לסוחר" : "Sold to merchant") : this.tr("noItems"), ok ? "reward" : "warning"); this.openPanel("shop", { npc, tab: "sell" }); }
      else if (type === "buy") { const [item, qty, cost] = value.split(":"); const ok = this.cb.game?.purchase(item, Number(cost ?? qty), Number(cost ? qty : 1)); this.toast(ok ? this.tr("buySuccess") : this.tr("notEnough"), ok ? "reward" : "warning"); this.openPanel("shop", { npc: this.currentPanel.npc }); }
      else if (type === "craft") this.openPanel("work",{tab:"forge"});
      else if (type === "perk") { this.cb.game?.savePerk(value); this.refreshSkillBook(); }
      else if (type === "buy-skill-slot") { this.cb.game?.buySkillSlot(); this.refreshSkillBook(); }
      else if (type === "accept-patrol") { this.cb.game?.acceptPatrol(); this.openPanel("quests", { tab: "side" }); }
      else if (type === "learn-skill") {
        const ok = this.cb.game?.learnSkill(value);
        this.toast(ok ? (this.lang === "he" ? "הקסם נלמד" : "Spell learned") : (this.lang === "he" ? "אין מספיק נקודות מיומנות" : "Not enough skill points"), ok ? "reward" : "warning");
        this.refreshSkillBook();
      }
      else if (type === "achievements") this.openPanel("achievements");
      else if (type === "pause-action") this.handlePause(value);
      else if (type === "load-slot") this.cb.load(Number(value));
      else if (type === "save-slot") this.cb.slot(Number(value));
      else if (type === "new-slot") { this.pendingSlot = Number(value); this.showCreation(); }
      else if (type === "delete-slot") {
        if (window.confirm(this.tr("deleteSaveConfirm"))) {
          this.cb.deleteSlot(Number(value));
          this.showSaveSlots(this.cb.saves?.() || [], this.saveMode);
        }
      }
      else if (type === "victory-side") this.openPanel("quests", { tab: "side" });
      else if (type === "open-campaigns") this.openPanel("campaigns");
      else if (type === "zoom") this.cb.game?.zoomBy(value === "in" ? -155 : 155);
      else if (type === "campaign-switch") this.cb.switchCampaign?.(value);
      else if (type === "defeat-retry" && this.cb.game?.retry()) this.closePanel();
    });
    this.root.addEventListener("change", (event) => {
      const setting = event.target.dataset?.audioSetting;
      if (setting === "sound" || Object.hasOwn(audioDefaults, setting)) {
        const value = setting === "sound" ? event.target.checked : Number(event.target.value) / 100;
        this.save.settings[setting] = value;
        this.cb.settings(this.save.settings);
        return;
      }
      const select = event.target.closest?.("[data-skill-slot]");
      if (!select) return;
      const ok = this.cb.game?.equipSkill(select.value, Number(select.dataset.skillSlot));
      this.toast(ok ? (this.lang === "he" ? "הקסם הוחלף בסרגל היכולות" : "Hotbar spell replaced") : (this.lang === "he" ? "אי אפשר לצייד את הקסם הזה" : "That spell cannot be equipped"), ok ? "reward" : "warning");
      this.refreshSkillBook();
    });
    this.dialog.addEventListener("click", (event) => { const button = event.target.closest("[data-choice]"); if (button) this.cb.game?.choose(button.dataset.choice); });
    document.addEventListener("keydown", (event) => {
      if (this.pendingRebind) {
        if (["Escape", "Tab", "Shift", "Control", "Alt"].includes(event.key)) return;
        event.preventDefault(); this.cb.rebind(this.pendingRebind, event.code); this.pendingRebind = null; this.renderControlRows(); this.toast(this.tr("settingsSaved"), "reward"); return;
      }
      if (event.key === "Escape" && !this.title.classList.contains("hidden")) { if (!this.dialog.classList.contains("hidden")) this.cb.game?.choose("close"); }
    });
  }

  buildJobs() {
    const host = $("#job-list"); if (!host) return;
    host.innerHTML = jobs.map((job, index) => `<button class="job-option ${this.selectedJob === job.id || (!this.selectedJob && index === 0) ? "selected" : ""}" style="--job-color:${job.color}" role="radio" aria-checked="${this.selectedJob === job.id || (!this.selectedJob && index === 0)}" data-job="${job.id}"><span class="job-glyph">${["⚔", "✧", "➶", "◈", "✥"][index]}</span><span><strong>${safe(this.localized(job.name))}</strong><small>${safe(this.localized(job.desc))}</small></span></button>`).join("");
    host.querySelectorAll("[data-job]").forEach((button) => button.addEventListener("click", () => { this.selectedJob = button.dataset.job; this.buildJobs(); }));
  }

  buildCampaignPicker() {
    const picker = $("#hero-campaign");
    const selected = campaignById(picker.value).id;
    $("#campaign-label").textContent = this.lang === "he" ? "עלילה" : "Campaign";
    picker.innerHTML = Object.values(campaigns).map(campaign => `<option value="${campaign.id}">${safe(this.localized(campaign.name))}</option>`).join("");
    picker.value = selected;
    this.showCampaignDescription();
  }

  showCampaignDescription() {
    $("#campaign-description").textContent = this.localized(campaignById($("#hero-campaign").value).description);
  }

  showTitle(hasSave = false) {
    this.title.classList.remove("hidden"); this.hud.classList.add("hidden"); this.dialog.classList.add("hidden"); this.overlay.classList.add("hidden");
    this.panelStack = []; this.currentPanel = null;
    for (const id of ["menu-main", "character-creation", "save-screen", "settings-screen"]) $(`#${id}`).classList.add("hidden");
    $("#menu-main").classList.remove("hidden"); $("#continue-game").classList.toggle("hidden", !hasSave);
  }
  showGame() {
    this.currentPanel = null;
    this.alchemySelection = [];
    const w=this.cb.game?.save.workshop;
    if(w && !w.guides?.professions){
      (w.guides??={}).professions=true;
      this.toast(this.lang==="he"?"מחפשים בעל מקצוע? פתחו את המדריך במפה או בתפריט ההשהיה.":"Find the profession guide on the map or in the pause menu.");
    }
    this.title.classList.add("hidden");
    this.hud.classList.remove("hidden");
    this.closeDialog();
    this.overlay.classList.add("hidden");
    this.overlay.setAttribute("aria-hidden", "true");
  }
  showCreation() { $("#menu-main").classList.add("hidden"); $("#save-screen").classList.add("hidden"); $("#settings-screen").classList.add("hidden"); $("#character-creation").classList.remove("hidden"); this.selectedJob = "warrior"; this.buildJobs(); $("#hero-name").focus(); }

  showSettings() {
    $("#menu-main").classList.add("hidden"); $("#character-creation").classList.add("hidden"); $("#save-screen").classList.add("hidden"); $("#settings-screen").classList.remove("hidden");
    $("#quality").value = this.save.settings.quality || "high"; $("#shake-toggle").checked = this.save.settings.shake !== false; $("#sound-toggle").checked = this.save.settings.sound !== false;
    $("#music-volume").value = this.audioVolume("musicVolume");
    $("#effects-volume").value = this.audioVolume("effectsVolume");
    this.renderControlRows();
  }

  renderControlRows() {
    const defaults = { forward: "KeyW", backward: "KeyS", left: "KeyA", right: "KeyD", jump: "Space", sprint: "ShiftLeft", dodge: "KeyQ", interact: "KeyE", inventory: "KeyI", map: "KeyM", journal: "KeyJ", lock: "KeyR" };
    const rows = [["forward", "Move"], ["backward", "Move"], ["left", "Move"], ["right", "Move"], ["jump", "Jump"], ["sprint", "Sprint"], ["dodge", "Dodge"], ["interact", "Interact"], ["inventory", "Pack / Map / Journal"], ["map", "Pack / Map / Journal"], ["journal", "Pack / Map / Journal"], ["lock", "Target lock"]];
    const labelHe = { Move: "תנועה", Jump: "קפיצה", Sprint: "ריצה", Dodge: "התחמקות", Interact: "אינטראקציה", "Pack / Map / Journal": "תיק / מפה / יומן", "Target lock": "נעילת מטרה" };
    const showKey = (code) => code?.replace("Key", "").replace("Digit", "").replace("Left", "").replace("Right", "").replace("Arrow", "") || "—";
    const keys = { ...defaults, ...(this.save.settings.keymap || {}) };
    const touch = document.documentElement.classList.contains("phone-ui");
    const pointerHelp = touch
      ? (this.lang === "he" ? "גררו את הג׳ויסטיק כדי לזוז. הקישו בזירה כדי לכוון, או לחצו על תקיפה כדי לכוון אוטומטית לאויב קרוב." : "Drag the stick to move. Tap the world to aim, or press Attack to aim at a nearby foe.")
      : (this.lang === "he" ? "הזיזו את העכבר כדי לכוון" : "Move the mouse to aim");
    $("#controls-list").innerHTML = `<div class="controls-note">⌖ ${pointerHelp}</div>${rows.map(([action, label]) => `<div><span>${this.lang === "he" ? labelHe[label] : label}</span><button class="control-rebind" data-rebind="${action}"><kbd>${showKey(keys[action])}</kbd> ${this.tr("rebind")}</button></div>`).join("")}`;
  }

  showSaveSlots(saves = this.cb.saves?.() || [], mode = "load") {
    this.saveMode = mode;
    $("#menu-main").classList.add("hidden"); $("#character-creation").classList.add("hidden"); $("#settings-screen").classList.add("hidden"); $("#save-screen").classList.remove("hidden");
    $("#save-list").innerHTML = Array.from({ length: saveSlotCount }, (_, i) => {
      const save = saves[i];
      const title = save ? `${safe(save.name)} · ${this.localized(jobs.find((job) => job.id === save.job)?.name || "")}` : this.tr("otherSlot", { n: i + 1 });
      const subtitle = save ? `${safe(this.localized(campaignById(save.campaign).name))} · ${this.tr("level")} ${save.level} · ${this.localized(zones[save.zone]?.name)} · ${new Date(save.savedAt || save.createdAt).toLocaleDateString(this.lang === "he" ? "he-IL" : "en-US")}` : this.tr("emptySlot");
      const action = mode === "new" ? "save-slot" : save ? "load-slot" : "new-slot";
      const note = mode === "new" && save ? ` · ${this.tr("overwrite")}` : "";
      const remove = save ? `<button class="save-delete" data-action="delete-slot" data-value="${i}" title="${this.tr("deleteSave")}" aria-label="${this.tr("deleteSave")}">×</button>` : "";
      return `<div class="save-slot-row"><button class="save-slot" data-action="${action}" data-value="${i}"><span><strong>${title}</strong><small>${subtitle}${note}</small></span><span class="${save ? "" : "slot-empty"}">${mode === "new" ? "↻" : save ? "↗" : "+"}</span></button>${remove}</div>`;
    }).join("");
    const any = saves.some(Boolean); $("#export-save").classList.toggle("hidden", !any); $("#export-save").disabled = !any;
  }

  showHud(state) {
    if (!state) return;
    const lang = this.lang, hero = state.hero, quest = state.quest, job = jobs.find((entry) => entry.id === hero.job) || jobs[0];
    $("#hero-name-hud").textContent = hero.name; $("#hero-level").textContent = `${this.tr("level")} ${hero.level}`; $("#hero-emblem").style.color = job.color; $("#hero-emblem").textContent = ["⚔", "✧", "➶", "◈", "✥"][jobs.indexOf(job)];
    const strip=$("#status-effects");
    if(strip&&this.cb.game){
      const text=active(this.cb.game).filter(e=>!e.muted).map(e=>"✧ "+e.text).join("   ");
      if(strip.textContent!==text)strip.textContent=text;
      strip.hidden=!text;strip.title=text;
    }
    $("#gold-count").textContent = `${hero.gold} ◈`;
    this.root.classList.toggle("night-vision", Boolean(hero.alchemy?.activeEffects?.some(effect => effect.effect === "vision")));
    $("#health-fill").style.width = `${Math.round(hero.hp / state.maxHp * 100)}%`;
    $("#mana-fill").style.width = `${Math.round(hero.mp / state.maxMp * 100)}%`;
    $("#stamina-fill").style.width = `${Math.round(hero.stamina)}%`;
    $("#quest-label").textContent = quest ? this.tr("chapter", { num: String(hero.questIndex + 1).padStart(2, "0") }) : this.tr("completedCampaign");
    $("#quest-title").textContent = quest ? this.localized(quest.title) : this.tr("completedCampaign");
    const objectives = state.objectives || [], activeObjective = objectives.find((step) => !step.done);
    const objectiveText = activeObjective ? `${activeObjective.label}${activeObjective.total > 1 ? ` · ${activeObjective.count}/${activeObjective.total}` : ""}` : this.tr("thankYou");
    $("#quest-objective").textContent = objectiveText;
    $("#quest-step-count").textContent = objectives.length ? `${objectives.filter((step) => step.done).length}/${objectives.length}` : "✓";
    $("#quest-progress-fill").style.width = `${Math.round(state.progress.value / state.progress.total * 100)}%`;
    this.updateSideHud(state);
    $("#zone-name").textContent = this.localized(state.zone.name); $("#chapter-label").textContent = this.tr("chapter", { num: String(Math.min(hero.questIndex + 1, campaignById(hero.campaign).quests.length)).padStart(2, "0") });
    const hours = Math.floor(state.time * 24), minutes = Math.floor(state.time * 1440) % 60;
    $("#time-label").textContent = `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`; $("#day-label").textContent = this.tr("day", { num: String(state.day).padStart(2, "0") });
    if(this.cb.game)$("#weather-label").textContent=sky(this.cb.game).climate[1];
    const hotbar = $("#hotbar"), skillIds = state.skills || this.cb.game?.currentSkills() || skillsByJob[hero.job] || skillsByJob.warrior;
    const loadoutKey = JSON.stringify([this.lang,hero.slot,hero.createdAt, ...skillIds]);
    if (hotbar.dataset.loadout !== loadoutKey) {
      hotbar.dataset.job = hero.job; hotbar.dataset.loadout = loadoutKey;
      hotbar.classList.toggle("expanded", skillIds.length > 5);
      hotbar.innerHTML = skillIds.map((id, index) => {
        const skill = this.cb.game?.skill(id)||skills[id];
        const name = skill ? safe(this.localized(skill.name)) : (this.lang === "he" ? "מקום פנוי" : "Empty slot");
        return `<button class="skill-slot ${skill ? "" : "empty"}" style="--skill-color:${skill?.color || "#9f9a86"}" ${skill ? `data-skill="${index}"` : "disabled"} title="${name}"><span class="key">${skillKeys[index]}</span><span class="glyph">${skill?.glyph || "+"}</span><span class="cooldown"></span><span class="skill-name">${name}</span></button>`;
      }).join("");
      hotbar.querySelectorAll("[data-skill]").forEach((button) => button.addEventListener("click", () => this.cb.cast(Number(button.dataset.skill))));
    }
    state.cooldowns.forEach((value, index) => { const button = hotbar.querySelector(`[data-skill="${index}"]`); if (button) { const duration = this.cb.game?.abilityCooldown(this.cb.game.skill(skillIds[index])) ?? skills[skillIds[index]].cooldown; button.classList.toggle("cooling", value > 0); button.querySelector(".cooldown").style.height = value > 0 ? `${Math.min(96, value / duration * 96)}%` : "0"; } });
    const target = state.target, targetCard = $("#target-card"); targetCard.classList.toggle("hidden", !target);
    if (target) { $("#target-name").textContent = this.localized(target.name); $("#target-level").textContent = target.boss ? this.tr("bossPhase") + ` ${target.phase}` : `${this.tr("level")} ${Math.max(1, Math.ceil(target.hp / 18))}`; $("#target-health-fill").style.width = `${target.hp / target.maxHp * 100}%`; }
    const ctx = $("#minimap").getContext("2d"); this.cb.game?.minimap(ctx, 180, 180, state.objective);
  }

  updateSideHud(state) {
    const link = $("#side-hud-journal");
    link.title = this.tr("sideQuest");
    link.setAttribute("aria-label", link.title);
    const activeCount = Object.values(state.hero.side || {}).filter(quest => quest?.accepted && !quest.done).length;
    link.dataset.activeCount = activeCount ? String(activeCount) : "";
    const content = $("#side-hud-content");
    const markup = this.renderSideHud(state);
    if (this.sideHudMarkup !== markup) {
      content.innerHTML = markup;
      this.sideHudMarkup = markup;
    }
  }

  renderSideHud({ hero, zoneIndex, objectives }) {
    const states = hero.side || {};
    const he = this.lang === "he";
    const open = this.cb.game?.maxZone ?? zoneIndex;
    const hereFirst = (a, b) => Number(b.zone === zoneIndex) - Number(a.zone === zoneIndex);
    const available = sideQuests.filter(quest => quest.zone <= open && !states[quest.id]?.accepted && !states[quest.id]?.done).sort(hereFirst);
    const active = sideQuests.filter(quest => states[quest.id]?.accepted && !states[quest.id]?.done).sort(hereFirst);
    const rows = active.map(quest => ({
      title: this.localized(quest.title),
      status: `${states[quest.id].progress || 0}/${quest.count}`,
      area: quest.zone === zoneIndex ? "" : this.localized(zones[quest.zone].name),
    }));
    if (states.roadPatrol?.accepted) {
      rows.unshift({ title: he ? "סיור חוזר בשביל" : "Road patrol",
        area: objectives?.find(step => step.id === "road-patrol")?.label || "", status: this.tr("active") });
    }
    if (!rows.length) {
      const quests = available.map(quest => ({
        title: this.localized(quest.title), status: this.tr("available"), area: this.localized(zones[quest.zone].name),
      }));
      if (hero.campaignSwitchUnlocked && hero.questIndex >= campaignById(hero.campaign).quests.length) {
        quests.unshift({ title: he ? "סיור חוזר בשביל" : "Road patrol", status: this.tr("available"), area: "" });
      }
      if (!quests.length) return `<p class="side-hud-empty">${he ? "משימות צד ייפתחו בהמשך המסע." : "Side quests unlock as the story progresses."}</p>`;
      rows.push(...quests);
    }
    const list = rows.slice(0, 3).map(row =>
      `<li><div><strong>${safe(row.title)}</strong>${row.area ? `<small>${safe(row.area)}</small>` : ""}</div><span class="side-hud-status">${safe(row.status)}</span></li>`).join("");
    const extra = rows.length - 3;
    return `<ul class="side-hud-list">${list}</ul>${extra > 0 ? `<p class="side-hud-empty">${he ? `ועוד ${extra} ביומן` : `${extra} more in the journal`}</p>` : ""}`;
  }

  showNearby(label) {
    const show = Boolean(label && this.title.classList.contains("hidden") && !this.currentPanel && this.dialog.classList.contains("hidden"));
    $("#interact-hint").classList.toggle("hidden", !show);
    $("#interact-label").textContent = label ? `${this.lang === "he" ? "אינטראקציה" : "Interact"} · ${label}` : "";
    const touchButton = document.querySelector('[data-touch-action="interact"]');
    touchButton.disabled = !show;
    touchButton.classList.toggle("no-target", !show);
  }

  showDialog({ speaker, body, choices }) {
    $("#dialog-speaker").textContent = speaker; $("#dialog-text").textContent = body; $("#dialog-choices").innerHTML = choices.map((choice) => `<button class="dialog-choice" data-choice="${safe(choice.action)}">${safe(choice.label)}</button>`).join("");
    this.dialog.setAttribute("aria-hidden", "false"); this.dialog.classList.remove("hidden"); this.showNearby(null);
    $("#dialog-choices button")?.focus();
  }
  closeDialog() { this.dialog.classList.add("hidden"); this.dialog.setAttribute("aria-hidden", "true"); }

  toast(message, kind = "normal") {
    const node = document.createElement("div"); node.className = `toast ${kind}`; node.textContent = message; $("#toast-stack").append(node);
    setTimeout(() => { node.style.opacity = "0"; node.style.transform = "translateY(-5px)"; setTimeout(() => node.remove(), 220); }, 3400);
  }

  floating({ text, style, x, z, source }) {
    const node = document.createElement("span"); node.className = `damage-number ${style === "heal" ? "heal" : style === "crit" ? "crit" : ""}`; node.textContent = text;
    const game = this.cb.game, p = game?.player, d = Math.hypot(x - (p?.x || 0), z - (p?.z || 0)), side = ((x - (p?.x || 0)) * Math.cos(p?.yaw || 0) - (z - (p?.z || 0)) * Math.sin(p?.yaw || 0));
    node.style.left = `${Math.max(18, Math.min(82, 50 + side * 3.5))}%`; node.style.top = `${Math.max(28, Math.min(74, source === "player" ? 58 : 42 + d * .6))}%`; $("#floating-layer").append(node); setTimeout(() => node.remove(), 850);
  }

  showVictory(choice, campaignId = "realm") {
    const campaign = campaignById(campaignId);
    const original = campaign.id === "realm";
    const title = original ? this.tr("victory") : this.localized(campaign.name);
    const story = original ? this.tr("victoryText") : this.localized(campaign.endings[choice] || Object.values(campaign.endings)[0]);
    const ending = original ? (choice === "mercy" ? this.tr("mercyEnding") : this.tr("judgmentEnding")) : "";
    this.currentPanel = { panel: "victory" }; this.overlay.classList.remove("hidden");
    this.overlay.setAttribute("aria-hidden", "false");
    const he = this.lang === "he";
    $("#overlay-content").innerHTML = `<div class="victory"><div class="victory-sigil">✦</div><p class="eyebrow">${this.tr("completedCampaign")}</p><h2>${safe(title)}</h2><p>${safe(story)}</p>${ending ? `<p class="choice-note">${safe(ending)}</p>` : ""}<div class="pause-actions"><button class="button button-primary" data-action="open-campaigns">${he ? "לבחור עלילה אחרת" : "Choose another campaign"}</button><button class="button button-ghost" data-action="victory-side">${he ? "להמשיך למשימות צד" : "Continue to side quests"}</button><button class="button button-ghost" data-action="close">${this.tr("closeMenu")}</button></div></div>`;
  }

  showDefeat(goldLost) {
    this.closeDialog();
    this.showNearby(null);
    const he = this.lang === "he";
    const title = he ? "נפלת בקרב" : "Fallen in battle";
    const message = he ? `איבדת ${goldLost} מטבעות. אפשר לחזור לתחילת האזור ולנסות שוב.` :
      `You lost ${goldLost} coins. Retry from the start of this region.`;
    this.currentPanel = { panel: "defeat" };
    this.overlay.classList.remove("hidden");
    this.overlay.setAttribute("aria-hidden", "false");
    const content = $("#overlay-content");
    content.innerHTML = `<div class="defeat"><h2>${title}</h2><p>${message}</p><button class="button button-primary" data-action="defeat-retry">${he ? "לנסות שוב" : "Retry"}</button></div>`;
    content.querySelector("button")?.focus();
  }

  openPanel(panel, options = {}) {
    if (this.cb.game?.defeated) return;
    this.closeDialog(); this.currentPanel = { panel, ...options }; this.overlay.classList.remove("hidden"); this.overlay.setAttribute("aria-hidden", "false");
    const content = $("#overlay-content"), game = this.cb.game;
    if (!game && panel !== "pause") return;
    if(game && (panel!=="work"||game.trial?.mode!==options.tab)) game.trial=null;
    if(game?.draft?.edit!=null && options.tab!=="forge") game.draft=null;
    if (panel === "guide") content.innerHTML = professionGuide(this,game);
    else if (panel === "work") content.innerHTML = workshop(this,game,options.tab);
    else if (panel === "quests") content.innerHTML = this.renderQuests(options.tab || "main", game);
    else if (panel === "map") content.innerHTML = this.renderMap(game);
    else if (panel === "inventory") content.innerHTML = this.renderInventory(game);
    else if (panel === "skills") content.innerHTML = this.renderSkillBook(game, options.tab || "powers");
    else if (panel === "campaigns") content.innerHTML = this.renderCampaigns(game);
    else if (panel === "achievements") content.innerHTML = this.renderAchievements(game);
    else if (panel === "pause") content.innerHTML = this.renderPause() + this.renderAudioControls();
    else if (panel === "shop") content.innerHTML = this.renderShop(options.npc, game, options.tab || "buy");
    else if (panel === "alchemy") content.innerHTML = this.renderAlchemy(game);
    content.querySelector(".panel-close")?.focus(); this.showNearby(null);
  }

  audioVolume(key) {
    const value = this.save.settings[key];
    return Math.round(Math.max(0, Math.min(1, Number.isFinite(value) ? value : audioDefaults[key])) * 100);
  }

  renderAudioControls() {
    const sliders = Object.keys(audioDefaults).map(key =>
      `<label class="setting-line"><span>${this.tr(key)}</span><input data-audio-setting="${key}" type="range" min="0" max="100" value="${this.audioVolume(key)}" /></label>`).join("");
    return `<section class="pause-audio"><label class="setting-line"><span>${this.tr("sound")}</span><input data-audio-setting="sound" type="checkbox" ${this.save.settings.sound !== false ? "checked" : ""} /></label>${sliders}<div class="setting-line phone-zoom-menu"><span>${this.tr("touchZoom")}</span><div><button class="tiny-button" data-action="zoom" data-value="out" aria-label="${this.tr("touchZoomOut")}">−</button> <button class="tiny-button" data-action="zoom" data-value="in" aria-label="${this.tr("touchZoomIn")}">+</button></div></div></section>`;
  }

  refreshSkillBook() {
    const content = $("#overlay-content");
    const scrollTop = content.scrollTop;
    this.openPanel("skills", { tab: this.currentPanel?.tab || "powers" });
    content.scrollTop = scrollTop;
  }

  renderCampaigns(game) {
    const he = this.lang === "he";
    const title = he ? "בחירת עלילה" : "Choose a campaign";
    if (!game.save.campaignSwitchUnlocked) return this.panelHeader(title, he ? "השלימו עלילה כדי לפתוח מעבר בין מסעות." : "Finish a campaign to unlock campaign travel.");
    const cards = Object.values(campaigns).filter(campaign => campaign.id !== game.campaign.id).map(campaign => {
      const visited = game.save.campaignProgress?.[campaign.id]?.fields;
      const label = visited ? (he ? "לחזור לעלילה" : "Resume campaign") : (he ? "להתחיל עלילה" : "Start campaign");
      return `<article class="skill-node"><strong>${safe(this.localized(campaign.name))}</strong><p>${safe(this.localized(campaign.description))}</p><button data-action="campaign-switch" data-value="${campaign.id}">${label}</button></article>`;
    }).join("");
    return `${this.panelHeader(title, he ? "אותה דמות, עם הציוד, הכוחות והשדרוגים שכבר רכשת." : "Keep your character, equipment, powers, and upgrades.")}<div class="skill-tree spell-grid">${cards}</div>`;
  }

  closePanel() { if (this.cb.game?.defeated) return; if(this.cb.game)this.cb.game.trial=null; if(this.cb.game?.draft?.edit!=null)this.cb.game.draft=null; this.currentPanel = null; this.overlay.classList.add("hidden"); this.overlay.setAttribute("aria-hidden", "true"); const entry = this.cb.game?.closest; this.showNearby(entry ? this.cb.game.interactionLabel(entry) : null); }

  panelHeader(title, subtitle = "") { return `<header class="panel-header"><div><h2>${safe(title)}</h2>${subtitle ? `<p>${safe(subtitle)}</p>` : ""}</div><button class="panel-close" data-action="close" aria-label="${safe(this.tr("close"))}">×</button></header>`; }

  renderQuests(tab, game) {
    const { quests } = game.campaign;
    let body = "";
    const tabs = `<nav class="tab-row"><button class="tab-button ${tab === "main" ? "active" : ""}" data-action="tab" data-value="main">${this.tr("main")} · ${game.save.questCompleted.length}/${quests.length}</button><button class="tab-button ${tab === "side" ? "active" : ""}" data-action="tab" data-value="side">${this.tr("side")} · ${Object.values(game.save.side).filter((q) => q.done).length}/${sideQuests.length}</button><button class="tab-button" data-action="work" data-op="go" data-value="archive">${this.lang==="he"?"אנציקלופדיה":"Codex"}</button></nav>`;
    if (tab === "main") {
      body = quests.map((quest, i) => {
        const done = game.save.questCompleted.includes(quest.id), current = game.save.questIndex === i;
        const objectives = current ? game.questObjectives() : [];
        const checklist = objectives.length ? `<ol class="quest-step-list">${objectives.map((step) => `<li class="${step.done ? "done" : ""}"><span>${step.done ? "✓" : step.total > 1 ? `${step.count}/${step.total}` : "○"}</span>${safe(step.label)}</li>`).join("")}</ol>` : "";
        return `<article class="quest-row ${done ? "done" : current ? "active" : ""}"><span class="quest-icon">${done ? "✓" : String(i + 1).padStart(2, "0")}</span><div><h3>${safe(this.localized(quest.title))}</h3><p>${safe(this.localized(quest.desc))}</p>${checklist}</div><small>${done ? this.tr("completed") : current ? this.tr("active") : this.tr("locked")}</small></article>`;
      }).join("");
      return `${this.panelHeader(this.tr("journal"), `${this.localized(game.campaign.name)} · ${game.save.gold} ${this.tr("coins")}`)}${tabs}<div class="quest-list">${body}</div>`;
    }
    body = this.renderRoadPatrol(game) + sideQuests.map((quest) => {
      const state = game.save.side[quest.id] || {}, unlocked = quest.zone <= game.maxZone, zone = this.localized(zones[quest.zone].name);
      let objective = quest.kind === "talk" ? this.tr("talk") : quest.kind === "kill" ? this.tr("defeat") : quest.kind === "brew" ? (this.lang === "he" ? "הכינו" : "Brew") : this.tr("collect");
      const localizedTarget = quest.kind === "collect" ? this.localized(itemNames[quest.target]) : quest.kind === "brew" ? this.localized(potions.find(entry => entry.id === quest.target)?.name) : quest.kind === "talk" ? ({ scout: this.lang === "he" ? "ליה הסיירת" : "Leah the Scout", miner: this.lang === "he" ? "פֶּר החוצב" : "Per the Digger", guide: this.lang === "he" ? "רואן מורה הדרך" : "Rowan the Guide", archivist: this.lang === "he" ? "אליס הארכיונאית" : "Elyse the Archivist" }[quest.target]) : (this.localized(enemies.find((entry) => entry.id === quest.target)?.name) || quest.target);
      const desc = state.done ? this.tr("completed") : state.accepted ? `${objective} · ${state.progress || 0}/${quest.count}` : `${zone} · ${objective}: ${localizedTarget} ×${quest.count}`;
      const action = state.done ? this.tr("completed") : state.accepted ? `${state.progress || 0}/${quest.count}` : unlocked ? this.tr("accept") : this.tr("availableAt", { zone });
      return `<article class="quest-row ${state.done ? "done" : state.accepted ? "active" : ""}"><span class="quest-icon">${state.done ? "✓" : "◇"}</span><div><h3>${safe(this.localized(quest.title))}</h3><p>${safe(desc)} · +${quest.xp} XP / ${quest.gold} ◈</p></div>${state.accepted || !unlocked ? `<small>${safe(action)}</small>` : `<button class="compact-button" data-action="accept-side" data-value="${quest.id}">${safe(action)}</button>`}</article>`;
    }).join("");
    return `${this.panelHeader(this.tr("sideTitle"), `${this.tr("confirmation")}`)}${tabs}${guildLog(game)}<div class="quest-list">${body || `<div class="empty-note">${this.tr("noSide")}</div>`}</div>`;
  }

  renderRoadPatrol(game) {
    if (!game.won) return "";
    const he = this.lang === "he", patrol = game.patrolLocation();
    const accepted = Boolean(game.patrolTarget());
    const zone = this.localized(zones[patrol.zone].name);
    const name = he ? "סיור חוזר בשביל" : "Repeatable road patrol";
    const details = he ? `הביסו שתי קבוצות אויבים ב${zone} · 2 נקודות מיומנות` :
      `Defeat two enemy groups in ${zone} · 2 skill points`;
    const action = accepted ? `<small>${this.tr("active")}</small>` :
      `<button class="compact-button" data-action="accept-patrol">${this.tr("accept")}</button>`;
    return `<article class="quest-row ${accepted ? "active" : ""}"><span class="quest-icon">◇</span><div><h3>${name}</h3><p>${safe(details)}</p></div>${action}</article>`;
  }

  perkRankValue(game, id, rank) {
    const he = this.lang === "he", value = game.perkBonus(id, rank);
    const format = number => Number(number.toFixed(2));
    const units = {
      vitality: he ? "חיים" : "health",
      focus: he ? "מאנה" : "mana",
      agility: he ? "מ׳ לשנייה" : "m/s",
      "mage-flow": he ? "מאנה לשנייה" : "mana/s",
      "mage-permafrost": he ? "שניות הקפאה" : "freeze seconds",
      "mage-chain": he ? "קפיצות ברק" : "lightning bounces",
      "ranger-range": he ? "מ׳ לטווח" : "m range",
      "ranger-breath": he ? "סיבולת לפגיעה" : "stamina per hit",
      "spellknight-ward": he ? "שניות מגן" : "shield seconds",
      "spellknight-mana": he ? "מאנה לחסימה" : "mana per block",
    };
    if (units[id]) return `+${format(value)} ${units[id]}`;
    if (id === "warrior-block") return `${20 - value} ${he ? "סיבולת לחסימה" : "stamina per block"}`;
    if (id === "ranger-run") return `${8 - value} ${he ? "סיבולת לשנייה בריצה" : "stamina/s while sprinting"}`;
    if (id === "shadow-footwork") return `${18 - value} ${he ? "סיבולת" : "stamina"} · ${format(1.2 - (rank - 1) * .15)} ${he ? "שניות טעינה" : "s cooldown"}`;
    if (id === "spellknight-barrier") return `${format(58 + value * 100)}% ${he ? "ספיגת מגן" : "shield absorption"}`;
    const reduces = ["iron", "warrior-guard", "mage-economy", "spellknight-haste"].includes(id);
    return `${reduces ? "−" : "+"}${format(value * 100)}%`;
  }

  renderMap(game) {
    const bandHeight = 14;
    const yAt = (index, z = 0) => (index + (z + regionHalf) / regionLength) * bandHeight;
    const current = game.zoneIndex, objective = game.objectivePosition();
    const bands = zones.map((zone, index) => `<g><rect x="9" y="${index * bandHeight}" width="82" height="${bandHeight}" fill="${zone.ground[0]}" opacity="${index > game.maxZone ? .32 : .8}"/><text x="67" y="${yAt(index) + 1.4}" text-anchor="middle" fill="#f7ecce" font-size="3.4">${safe(this.localized(zone.name))}</text></g>`).join("");
    const goal = objective ? `<circle cx="${32 + objective.x * .35}" cy="${yAt(current, objective.z)}" r="2.15" fill="#ffce6a"/>` : "";
    const {markers:landmarks,pins,tools}=mapControls(this,game);
    const hint = this.lang === "he" ? "השביל מחבר בין האזורים. למעלה צפון ולמטה דרום." : "Follow the road between regions. North is up. South is down.";
    return `${this.panelHeader(this.tr("worldMap"), hint)}<div class="map-layout"><svg class="world-map" viewBox="0 -2 100 102" role="img" aria-label="${this.tr("worldMap")}">${bands}<path d="M32 0 V98" stroke="#dfc58f" stroke-width="1.5"/>${landmarks}${goal}<circle cx="${32 + game.player.x * .35}" cy="${yAt(current, game.player.z)}" r="1.7" fill="#fff" stroke="#324238" stroke-width=".6"/>${pins}</svg>${tools}</div>`;
  }

  renderInventory(game) {
    const inventory = game.save.inventory;
    const items = Object.entries(itemNames).map(([key, name]) => ({ key, name: this.localized(name), count: inventory[key] || 0, rarity: rarity.find((r) => r.id === inventory[`rarity:${key}`]) || rarity[0] })).filter((item) => item.count > 0);
    items.push(...ingredients.filter(item => inventory[`ingredient:${item.id}`] > 0).map(item => ({ key: `ingredient:${item.id}`, name: this.localized(item.name), count: inventory[`ingredient:${item.id}`], rarity: rarity[item.rarity - 1] || rarity[0] })));
    items.push(...potions.filter(item => inventory[`potion:${item.id}`] > 0).map(item => ({ key: `potion:${item.id}`, name: this.localized(item.name), count: inventory[`potion:${item.id}`], rarity: rarity[1] })));
    const itemTiles = items.map((item) => `<div class="item-card" style="--rarity:${item.rarity.color}"><span class="item-icon">${item.key.startsWith("ingredient:") || item.key.startsWith("potion:") ? "⚗" : ({ herb: "❋", mote: "✧", shard: "◈", potion: "⚗", sword: "⚔", cloak: "◉", relic: "⌘", ore: "⬡" })[item.key]}</span><strong>${safe(item.name)} ×${item.count}</strong><small>${this.lang === "he" ? item.rarity.he : item.rarity.en}</small><small>${safe(itemDetails(game,item.key))}</small></div>`).join("");
    const w=game.save.workshop, lang=this.lang==="he"?0:1;
    const equipmentRows=kinds.map(type=>{
      const slot=type[2],item=w.items.find(i=>!i.stored&&i.slot===slot&&i.id===w.equipped[slot]);
      const name=item?item.name+(item.life?"":lang?" (broken)":" (דרוש תיקון)"):game.legacy(slot)?game.save.equipment[slot]:null;
      if(!name&&slot!=="weapon"&&slot!=="armor")return "";
      return `<div class="equipment-line"><span>${type[lang]}</span><span>${safe(name||"—")}</span></div>`;
    }).join("");
    return `${this.panelHeader(this.tr("inventory"), `${game.save.gold} ◈ ${this.tr("coins")} · ${this.tr("crystalCount", { count: game.save.crystals.length })}`)}<button class="compact-button" data-action="work" data-op="go" data-value="gear">◆ ${this.lang==="he"?"הציוד שלי":"My gear"}</button><button class="compact-button" data-action="work" data-op="go" data-value="sheet">✦ ${this.lang==="he"?"תכונות הדמות":"Character stats"}</button><div class="inventory-layout"><div><div class="item-grid">${itemTiles || `<div class="empty-note" style="grid-column:1/-1">${this.tr("noItems")}</div>`}</div><div class="inventory-actions"><button class="compact-button" data-action="potion">⚗ ${this.tr("usePotion")} · ${inventory.potion || 0}</button><button class="compact-button" data-action="open-alchemy">⚗ ${this.lang === "he" ? "ספר האלכימיה" : "Alchemy book"}</button><button class="compact-button" data-action="achievements">✦ ${this.tr("achievementList")}</button></div></div><aside class="equipment-panel"><h3>${this.tr("equipment")}</h3>${equipmentRows}<div class="equipment-line"><span>${this.tr("level")}</span><span>${game.save.level} / 50</span></div><div class="equipment-line"><span>${this.tr("xp")}</span><span>${game.save.xp} / ${game.levelNeed()}</span></div><div class="equipment-line"><span>${this.tr("crystals")}</span><span>${game.save.crystals.length} / 5</span></div><div class="inventory-actions"><button class="compact-button" data-action="pause-action" data-value="save">${this.tr("saveNow")}</button><button class="compact-button" data-action="pause-action" data-value="export">${this.tr("exportSave")}</button></div></aside></div>`;
  }

  renderAchievements(game) {
    const list = [
      ["first_blood", "he:המגע הראשון · en:First Light", "he:הביסי יצור קסום · en:Defeat a magical foe"],
      ["wanderer", "he:מעבר לאופק · en:Beyond the Horizon", "he:הגיעי לטירת הדמדומים · en:Reach Duskfall Keep"],
      ["five_crystals", "he:שומרת האור · en:Lightbearer", "he:השיבי את כל חמשת הגבישים · en:Restore all five crystals"],
      ["kind_hand", "he:לב פתוח · en:Kind Hand", "he:השלימי שלוש משימות צד · en:Complete three side requests"],
      ["realm_saved", "he:אגדה חיה · en:A Living Legend", "he:השלימי את העלילה הראשית · en:Finish the main story"],
    ];
    const text = (source) => source.split(" · ").map((chunk) => chunk.slice(0, 3) === `${this.lang}:` ? chunk.slice(3) : "").join("");
    return `${this.panelHeader(this.tr("achievementList"), `${game.save.achievements.length} / 5`)}<div class="quest-list">${list.map(([id, title, desc]) => { const unlocked = game.save.achievements.includes(id); return `<article class="quest-row ${unlocked ? "done" : ""}"><span class="quest-icon">${unlocked ? "✦" : "◇"}</span><div><h3>${text(title)}</h3><p>${text(desc)}</p></div><small>${unlocked ? this.tr("unlocked") : this.tr("locked")}</small></article>`; }).join("")}</div>`;
  }


  renderSkillBook(game, tab = "powers") {
    const labels = this.lang === "he"
      ? { loadout: "קסמים מצוידים", replace: "בחרו קסם לכל מקש 1–5", slot: "מקש", spells: "קסמים שאפשר ללמוד", passives: "מיומנויות קבועות", mana: "מאנה", damage: "נזק", range: "טווח", learn: "ללמוד", points: "נקודות", allLearned: "למדתם את כל הקסמים הזמינים למקצוע הזה." }
      : { loadout: "Equipped spells", replace: "Choose a spell for keys 1–5", slot: "Key", spells: "Spells to learn", passives: "Passive skills", mana: "mana", damage: "damage", range: "range", learn: "Learn", points: "points", allLearned: "You have learned every spell available to this calling." };
    const starter = skillsByJob[game.save.job] || skillsByJob.warrior;
    const learned = new Set(game.save.learnedSkills || []);
    const known = [...new Set([...starter, ...learned,...Object.keys(game.custom)])];
    const current = game.currentSkills();
    const he = this.lang === "he";
    const empty = he ? "מקום פנוי" : "Empty slot";
    const slotRows = current.map((id, index) => `<label class="skill-loadout-row"><span>${labels.slot} ${skillKeys[index]}</span><select data-skill-slot="${index}" aria-label="${labels.slot} ${skillKeys[index]}"><option value="" ${id ? "" : "selected"}>${empty}</option>${known.map((skillId) => `<option value="${skillId}" ${skillId === id ? "selected" : ""}>${safe(this.localized(game.skill(skillId).name))}</option>`).join("")}</select></label>`).join("");
    const slotCost = game.skillSlotCost();
    const slotButton = slotCost === null ? "" : `<button class="compact-button buy-skill-slot" data-action="buy-skill-slot" ${game.save.skillPoints < slotCost ? "disabled" : ""}>${he ? "לפתוח מקש" : "Unlock key"} ${skillKeys[current.length]} · ${slotCost} ${labels.points}</button>`;
    const typeLabels = { projectile: this.lang === "he" ? "קליע" : "Projectile", frost: this.lang === "he" ? "קסם קרח" : "Frost spell", lightning: this.lang === "he" ? "ברק" : "Lightning", aoe: this.lang === "he" ? "קסם שטח" : "Area spell", melee: this.lang === "he" ? "התקפת להב" : "Blade attack", shield: this.lang === "he" ? "הגנה" : "Defense", heal: this.lang === "he" ? "ריפוי" : "Healing", blink: this.lang === "he" ? "תנועה קסומה" : "Arcane movement" };
    const available = Object.keys(skills).filter(id => !skills[id].job && !starter.includes(id) && !learned.has(id));
    const spellCard = (id) => {
      const skill = skills[id], cost = skill.cost ?? skillCosts[id] ?? 1;
      const cooldownLabel = this.lang === "he" ? "ש׳ טעינה" : "s cooldown";
      const details = ability(game,id);
      return `<article class="skill-node spell-card"><strong style="color:${skill.color}">${skill.glyph} ${safe(this.localized(skill.name))}</strong>${skill.desc ? `<p>${safe(this.localized(skill.desc))}</p>` : ""}<p>${details}</p><button data-action="learn-skill" data-value="${id}" ${learned.has(id) || game.save.skillPoints < cost ? "disabled" : ""}>${learned.has(id) ? this.tr("unlocked") : `${labels.learn} · ${cost} ${labels.points}`}</button></article>`;
    };
    const classPowers = Object.keys(skills).filter(id => skills[id].job === game.save.job)
      .sort((a, b) => (skills[a].cost ?? skillCosts[a]) - (skills[b].cost ?? skillCosts[b]));
    const powerTitle = this.lang === "he" ? "כוחות המקצוע" : "Calling powers";
    const upgradeTitle = this.lang === "he" ? "שדרוגים קבועים למקצוע" : "Permanent calling upgrades";
    const sharedTitle = this.lang === "he" ? "יכולות כלליות" : "Shared abilities";
    const perkCard = (id, title, desc) => {
      const rank = game.perkRank(id), cost = game.perkCost(id);
      const rankWord = he ? "דרגה" : "Rank";
      const button = cost === null ? (he ? "דרגה מרבית" : "Max rank") :
        `${rank ? (he ? "לשדרג" : "Upgrade") : this.tr("unlock")} · ${cost} ${labels.points}`;
      const ranks = rank >= 0 ? `<small class="perk-ranks">${rank?this.perkRankValue(game, id, rank):0}${cost === null ? "" : ` → ${this.perkRankValue(game, id, rank + 1)}`}</small>` : "";
      return `<article class="skill-node ${rank ? "unlocked" : ""}"><strong>${safe(title)} · ${rankWord} ${rank}/${maxPerkRank}</strong><p>${safe(desc)}</p>${ranks}<button data-action="perk" data-value="${id}" ${cost === null || game.save.skillPoints < cost ? "disabled" : ""}>${button}</button></article>`;
    };
    const upgradeCards = classUpgrades[game.save.job].map(upgrade =>
      perkCard(upgrade.id, this.localized(upgrade.name), this.localized(upgrade.desc))).join("");
    const items = [
      ["vitality", this.tr("vitality"), this.tr("vitalityText"), "✚", 1], ["focus", this.tr("focus"), this.tr("focusText"), "◈", 1],
      ["agility", this.tr("agility"), this.tr("agilityText"), "➶", 1], ["iron", this.tr("iron"), this.tr("ironText"), "⬡", 1],
      ["mastery", this.tr("master"), this.tr("masteryText"), "⚔", 2],
    ];
    const passives = items.map(([id, title, desc, glyph]) => perkCard(id, `${glyph} ${title}`, desc)).join("");
    const tabs = [["powers", powerTitle], ["upgrades", upgradeTitle], ["shared", sharedTitle]].map(([id, label]) =>
      `<button class="tab-button ${tab === id ? "active" : ""}" aria-pressed="${tab === id}" data-action="tab" data-value="${id}">${label}</button>`).join("");
    const section = (cards) => `<section class="skill-section"><div class="skill-tree spell-grid">${cards}</div></section>`;
    let catalog = section(classPowers.map(spellCard).join(""));
    if (tab === "upgrades") catalog = section(upgradeCards);
    if (tab === "shared") {
      const cards = available.map(spellCard).join("") || `<p class="empty-note">${labels.allLearned}</p>`;
      catalog = `<h3>${labels.spells}</h3>${section(cards)}<h3>${labels.passives}</h3>${section(passives)}`;
    }
    return `${this.panelHeader(this.tr("skillTree"), `${this.tr("points")}: ${game.save.skillPoints}`)}<button class="compact-button" data-action="work" data-op="go" data-value="sets">✦ ${he?"שילובי ציוד וכוחות":"Loadouts"}</button>
    <button class="compact-button" data-action="guide">${he?"איפה יוצרים לחשים ומתאמנים?":"Where can I craft spells and train?"}</button><section class="skill-section"><h3>${labels.loadout} · ${current.length}/${skillKeys.length}</h3><div class="skill-loadout-grid">${slotRows}</div>${slotButton}</section><nav class="tab-row">${tabs}</nav>${catalog}`;
  }

  renderAlchemy(game) {
    const he = this.lang === "he", state = game.save.alchemy, inventory = game.save.inventory;
    const selected = new Set(this.alchemySelection);
    const traits = { heal: he ? "ריפוי" : "healing", cleanse: he ? "טיהור" : "cleansing", fire: he ? "אש" : "fire", mana: he ? "מאנה" : "mana", regen: he ? "התחדשות" : "regeneration", strength: he ? "כוח" : "strength", defense: he ? "הגנה" : "defense", speed: he ? "מהירות" : "speed", arcane: he ? "קשת" : "arcane", vision: he ? "ראייה" : "vision", slow: he ? "האטה" : "slowing", stealth: he ? "הסוואה" : "stealth", stamina: he ? "סיבולת" : "stamina", ice: he ? "כפור" : "frost", lightning: he ? "ברק" : "lightning" };
    const station = game.nearAlchemyStation();
    const materialCards = ingredients.map(item => {
      const count = inventory[`ingredient:${item.id}`] || 0;
      if (!count) return "";
      const known=knownTraits(state,item),knownCount=known.length;
      const visible=known.map(k=>names[k]?.[he?0:1]||traits[k]||k).join(" · ");
      return `<button class="alchemy-material ${selected.has(item.id) ? "selected" : ""}" ${station?'data-action="alchemy-select"':"disabled"} data-value="${item.id}" aria-pressed="${selected.has(item.id)}"><strong>✦ ${safe(this.localized(item.name))} ×${count}</strong><small>${safe(visible)}${knownCount < item.traits.length ? " · ?" : ""}</small></button>`;
    }).join("") || `<p class="empty-note">${he ? "אספו מרכיבים מנצנצים ברחבי האזורים." : "Gather magical ingredients across the regions."}</p>`;
    const discovered = [...new Set([...state.recipes,...potions.filter(p=>inventory["potion:"+p.id]>0).map(p=>p.id)])].map(id => potions.find(item => item.id === id)).filter(Boolean).map(potion => {
      const count = inventory[`potion:${potion.id}`] || 0;
      const active = state.activeEffects.find(item => item.effect === potion.effect);
      return `<article class="shop-row"><span class="shop-icon">⚗</span><span><strong>${safe(this.localized(potion.name))} ×${count}</strong><small>${describe(game,{...potion,...potionStats(game,potion)})}${active ? ` · ${Math.ceil(active.remaining)}s` : ""}</small></span><button data-action="use-alchemy" data-value="${potion.id}" ${count ? "" : "disabled"}>${he ? "שימוש" : "Use"}</button></article>`;
    }).join("");
    const unstable = inventory["potion:unstable-mixture"] || 0;
    const book = `${discovered}${unstable ? `<article class="shop-row"><span class="shop-icon">⚗</span><span><strong>${he ? "תערובת לא יציבה" : "Unstable mixture"} ×${unstable}</strong><small>${he ? "תוצר ניסוי חלש" : "Weak experiment result"}</small></span></article>` : ""}`;
    const effects = state.activeEffects.map(entry => `${safe(this.localizedEffect(entry.effect))} · ${Math.ceil(entry.remaining)}s`).join(" · ") || (he ? "אין השפעות פעילות" : "No active effects");
    const brew = he ? "לערבב ולגלות" : "Mix & discover";
    const research=station?(he?"מחקר, תוצרים ויומן":"Research, batches & log")+" · "+selected.size+"/5":(he?"תוצרים ויומן":"Batches & log");
    return `${this.panelHeader(he ? "ספר האלכימיה" : "Alchemy Codex", `${he ? "רמה" : "Level"} ${state.level} · ${state.xp}/${game.alchemyLevelNeed()} XP · ${state.recipes.length}/20 ${he ? "מתכונים" : "recipes"}`)}<button class="compact-button" data-action="work" data-op="go" data-value="lab">⚗ ${research}</button>
    ${station?`<section class="skill-section"><h3>${he ? "ניסויים · בחרו 2–5 מרכיבים" : "Experiments · choose 2–5 ingredients"}</h3><p>${he ? "התכונות נחשפות בניסויים. כל מתכון שנמצא נשמר בספר." : "Traits emerge through experiments. Discovered recipes are saved to this book."}</p><div class="alchemy-materials">${materialCards}</div><div class="inventory-actions"><button class="compact-button" data-action="brew" ${station && selected.size >= 2 && selected.size <= 5 ? "" : "disabled"}>⚗ ${brew} · ${selected.size}/5</button></div></section>`:`
    <p>${he?"לרקיחה גשו לנימה, לסרן או לתחנת אלכימיה.":"Visit Nima, Seren or a still to brew."}</p>
    <button class="compact-button" data-action="guide">⚗ ${he?"איפה רוקחים?":"Where can I brew?"}</button>
    <details><summary>${he?"המרכיבים שלי":"My ingredients"}</summary><div class="alchemy-materials">${materialCards}</div></details>`}
    <span class="alchemy-active">${effects}</span><section class="skill-section"><h3>${he ? "מתכונים שהתגלו" : "Discovered recipes"}</h3><div class="shop-list">${book || `<div class="empty-note">${he ? "עדיין לא התגלה מתכון. נסו לשלב תכונות דומות." : "No recipes discovered yet. Try combining related traits."}</div>`}</div></section>`;
  }

  localizedEffect(effect) {
    const labels = { heal: ["ריפוי", "Healing"], mana: ["שחזור מאנה", "Mana restoration"], regen: ["התחדשות חיים", "Health regeneration"], strength: ["תוספת כוח", "Strength boost"], speed: ["מהירות תנועה", "Movement speed"], defense: ["הגברת הגנה", "Defense boost"], fireResist: ["עמידות לאש", "Fire resistance"], iceResist: ["עמידות לכפור", "Frost resistance"], lightningResist: ["עמידות לברק", "Lightning resistance"], stealth: ["היעלמות חלקית", "Partial invisibility"], vision: ["ראיית לילה", "Night vision"], slow: ["האטת אויבים", "Enemy slow"], spellPower: ["עוצמת לחשים", "Spell power"], cleanse: ["הסרת קללות", "Curse cleansing"], stamina: ["שחזור סיבולת", "Stamina restoration"], magicResist: ["עמידות לקסם", "Magic resistance"], lifesteal: ["גניבת חיים", "Lifesteal"], focus: ["מיקוד לחשים", "Spell focus"], frenzy: ["טירוף קרב", "Battle frenzy"], cooldown: ["קיצור זמני טעינה", "Cooldown recovery"] };
    return labels[effect]?.[this.lang === "he" ? 0 : 1] || effect;
  }

  renderShop(npcId, game, tab = "buy") {
    const he = this.lang === "he", sellerName = ({ gardener:he?"אורה הגננית":"Ora the gardener", caravan:he?"סוחר נודד":"Wandering trader", blacksmith: this.tr("blacksmith"), apothecary: this.tr("apothecary"), alchemist: he ? "סרן האלכימאי" : "Seren the Alchemist", trader: he ? "טובן סוחר הדרכים" : "Tovan the Road Merchant" })[npcId] || this.tr("shop");
    const products = npcId==="caravan"?[]:npcId === "blacksmith" ? [["blade", 140, "⚔", "Dawnsteel blade", "Damage +12"], ["craft", 35, "✧", this.tr("craftBlade"), this.tr("craftingNeed")], ["mantle", 105, "◈", "Wayfarer's mantle", "Health +16"]] : npcId === "alchemist" ? [] : npcId === "trader" ? [["tonic", 36, "⚗", this.tr("healTonic"), "+55 health"], ["tonic:3", 96, "⚗", `${this.tr("healTonic")} ×3`, "+165 health"]] : [["tonic", 30, "⚗", this.tr("healTonic"), "+55 health"], ["tonic:3", 78, "⚗", `${this.tr("healTonic")} ×3`, "+165 health"]];
    const stock = ({ apothecary: ["moonleaf", "dewcap", "sunpetal", "healing-draught"], trader: ["glimmerdust", "briarberry", "mana-tide"], blacksmith: ["stonehusk", "bastion-brew"], alchemist: ["echopearl", "shardbloom", "arcane-oil", "recipe-scroll", "alembic-upgrade"] })[npcId] || [];
    const discount = game.merchantDiscount(npcId), discountText = Math.round(discount * 100);
    const tabs = `<nav class="tab-row"><button class="tab-button ${tab === "buy" ? "active" : ""}" data-action="tab" data-value="buy">${he ? "קנייה" : "Buy"}</button><button class="tab-button ${tab === "sell" ? "active" : ""}" data-action="tab" data-value="sell">${he ? "מכירה" : "Sell"}</button></nav>`;
    let rows = "";
    if (tab === "sell") {
      const goods = Object.entries(game.save.inventory).filter(([key, count]) => count > 0 && !key.startsWith("found:") && !key.startsWith("quality:") && !(key === "sword" && count <= 1 && game.save.equipment.weapon) && !(key === "cloak" && count <= 1 && game.save.equipment.armor));
      rows = goods.map(([id, count]) => {
        const material = id.startsWith("ingredient:") && ingredients.find(entry => entry.id === id.slice(11));
        const potion = id.startsWith("potion:") && potions.find(entry => entry.id === id.slice(7));
        const sale = material ? Math.floor(material.value * .55) : potion ? Math.floor(potion.value * .4) : (id === "potion:unstable-mixture" ? 2 : ({ herb: 3, mote: 4, shard: 9, ore: 6, relic: 15, potion: 8, sword: 56, cloak: 42 }[id] || 0));
        const base = sale;
        if (!base) return "";
        const name = material ? this.localized(material.name) : potion ? this.localized(potion.name) : this.localized(itemNames[id]);
        return `<article class="shop-row"><span class="shop-icon">${material || potion ? "⚗" : "◈"}</span><span><strong>${safe(name || id)} ×${count}</strong><small>${he ? "תמורה" : "Offer"} ${Math.max(1, base)} ◈</small></span><button data-action="sell-item" data-value="${npcId}|${id}">${he ? "מכירה" : "Sell"}</button></article>`;
      }).join("");
      if (!rows) rows = `<p class="empty-note">${he ? "אין בתיק חפצים שניתן למכור." : "No sellable goods in your pack."}</p>`;
    } else {
      const oldGoods = products.map(([item, baseCost, icon, title, desc]) => { const [key, qty] = item.split(":"); const cost = Math.max(1, Math.round(baseCost * (1 - discount))); const enough = game.save.gold >= cost && (key !== "craft" || game.save.inventory.shard >= 2 && game.save.inventory.ore >= 1); return `<article class="shop-row"><span class="shop-icon">${icon}</span><span><strong>${safe(title)}</strong><small>${safe(desc)}</small></span><small>${cost} ◈</small><button data-action="buy" data-value="${key}:${qty || 1}:${cost}" ${enough ? "" : "disabled"}>${this.tr("buy")}</button></article>`; }).join("");
      const alchemyGoods = stock.map(id => {
        const material = ingredients.find(entry => entry.id === id), potion = potions.find(entry => entry.id === id);
        const name = material ? this.localized(material.name) : potion ? this.localized(potion.name) : id === "recipe-scroll" ? (he ? "מגילת מתכון" : "Recipe scroll") : (he ? "שדרוג מזקקה" : "Alembic upgrade");
        const desc = material ? `${he ? "מרכיב · אזור" : "Ingredient · region"} ${material.zone + 1}` : potion ? this.localizedEffect(potion.effect) : id === "recipe-scroll" ? (he ? "פותחת מתכון אקראי שלא התגלה" : "Unlocks a random undiscovered recipe") : (he ? `רמה ${game.save.alchemy.stationTier}/3 · איכות וחיסכון בחומרים` : `Tier ${game.save.alchemy.stationTier}/3 · quality and material efficiency`);
        const base = material ? material.value * 3 : potion ? potion.value * 2 : id === "alembic-upgrade" ? 210 + game.save.alchemy.stationTier * 120 : 220, cost = Math.max(1, Math.round(base * (1 - discount)));
        const remaining = game.save.merchantStock[`${npcId}:${id}`] ?? ({ apothecary: { moonleaf: 4, dewcap: 3, sunpetal: 2, "healing-draught": 3 }, trader: { glimmerdust: 3, briarberry: 2, "mana-tide": 2 }, blacksmith: { stonehusk: 3, "bastion-brew": 1 }, alchemist: { echopearl: 2, shardbloom: 2, "arcane-oil": 1, "recipe-scroll": 1, "alembic-upgrade": 1 } })[npcId]?.[id] ?? 0;
        const unavailable = remaining <= 0 || game.save.gold < cost || id === "recipe-scroll" && game.save.alchemy.recipes.length >= potions.length || id === "alembic-upgrade" && game.save.alchemy.stationTier >= 3;
        return `<article class="shop-row"><span class="shop-icon">${potion ? "⚗" : "✦"}</span><span><strong>${safe(name)}</strong><small>${safe(desc)} · ${he ? `מלאי ${remaining}` : `Stock ${remaining}`}</small></span><small>${cost} ◈</small><button data-action="buy-good" data-value="${npcId}|${id}" ${unavailable ? "disabled" : ""}>${this.tr("buy")}</button></article>`;
      }).join("");
      rows = oldGoods + alchemyGoods;
      const index=orders.findIndex(o=>o[0]===npcId),order=orders[index];
      if(order&&!game.save.workshop.orders?.[index])rows+=`<article class="shop-row"><span>✦</span><span>${order[he?1:2]} · +${order[3]} ◈<small>${he?"מסירת הפריט הראשון המתאים שאינו מצויד":"Deliver first matching unequipped item"}</small></span><button data-action="contract" data-value="${index}">${he?"מסירה":"Deliver"}</button></article>`;
      if(npcId==="caravan"){
        const {m,key,price}=offer(game);
        rows=`<article class="shop-row"><span>◆</span><span>${m.name[he?0:1]} · ${price} ◈<small>${he?"מלאי חדש בעוד":"Next stock in"} ${120-Math.floor(game.save.workshop.clock%120)}s</small></span><button data-action="rare" ${game.save.merchantStock[key]?"disabled":""}>${game.save.merchantStock[key]?"✓":this.tr("buy")}</button></article>`;
      }
    }
    const trust = discountText ? (he ? ` · הנחת מוניטין ${discountText}%` : ` · ${discountText}% reputation discount`) : "";
    return `${this.panelHeader(sellerName, `${game.save.gold} ◈ ${this.tr("coins")} · ${this.tr("shopBlurb")}${trust}`)}${tabs}${npcId==="blacksmith"?`<button class="compact-button" data-action="work" data-op="go" data-value="forge">⚒ ${he?"חישול ציוד חדש · 9 סוגים":"Forge new gear · 9 types"}</button>`:["apothecary","alchemist"].includes(npcId)?`<button class="compact-button" data-action="open-alchemy">⚗ ${he?"רקיחה ומחקר":"Brewing & research"}</button>`:""}
    ${tab==="sell"&&game.save.workshop.batches.length?`<button class="compact-button" data-action="work" data-op="go" data-value="lab">⚗ ${he?"מכירת תוצרים":"Sell batches"}</button>`:""}<div class="shop-list">${rows}</div>`;
  }

  renderPause() {
    const campaignButton = this.cb.game?.save.campaignSwitchUnlocked ? `<button class="button button-ghost" data-action="open-campaigns">${this.lang === "he" ? "לבחור עלילה אחרת" : "Choose another campaign"}</button>` : "";
    return `${this.panelHeader(this.tr("pause"), this.tr("confirmation"))}<div class="pause-actions"><button class="button button-primary" data-action="pause-action" data-value="resume">${this.tr("resume")}</button>${campaignButton}
    <button class="button button-ghost" data-action="guide">? ${this.lang==="he"?"מדריך בעלי המקצוע":"Profession guide"}</button>
    <button class="button button-ghost" data-action="work" data-op="go" data-value="party">${this.lang==="he"?"מלווים":"Companions"}</button>
    <button class="button button-ghost" data-action="work" data-op="go" data-value="sky">${this.lang==="he"?"זמן ומזג אוויר":"Time & weather"}</button>
    <button class="button button-ghost" data-action="pause-action" data-value="quests">${this.tr("journal")}</button><button class="button button-ghost" data-action="pause-action" data-value="map">${this.tr("map")}</button><button class="button button-ghost" data-action="pause-action" data-value="inventory">${this.tr("inventory")}</button><button class="button button-ghost" data-action="pause-action" data-value="skills">${this.tr("skillTree")}</button><button class="button button-ghost" data-action="pause-action" data-value="save">${this.tr("saveNow")}</button><button class="button button-ghost" data-action="pause-action" data-value="export">${this.tr("exportSave")}</button><button class="button button-ghost" data-action="pause-action" data-value="return">${this.tr("returnTitle")}</button></div>`;
  }

  handlePause(action) {
    if (action === "resume") this.closePanel();
    else if (["quests", "map", "inventory", "skills"].includes(action)) this.openPanel(action);
    else if (action === "save") { this.cb.game?.autosave(); this.toast(this.tr("autosaved"), "reward"); }
    else if (action === "export") this.cb.export();
    else if (action === "return") { this.cb.game?.autosave(); this.cb.returnTitle(); }
  }
}
