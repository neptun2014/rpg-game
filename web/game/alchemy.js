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
