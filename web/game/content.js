export const zones = [
  { id: "haven", name: { he: "כפר מקלט האור", en: "Haven of the Last Light" }, biome: "haven", sky: ["#9ac8ce", "#e8c99a"], ground: ["#5b805b", "#93a66d"], fog: "#9ebcb1", music: 110 },
  { id: "wildwood", name: { he: "יער הלחישות", en: "Whispering Wildwood" }, biome: "forest", sky: ["#739e96", "#c2b98d"], ground: ["#274c3b", "#577650"], fog: "#688579", music: 88 },
  { id: "deepdelve", name: { he: "המערה החרישית", en: "The Hushed Delve" }, biome: "cave", sky: ["#273b48", "#536465"], ground: ["#333e40", "#657167"], fog: "#455356", music: 72 },
  { id: "highpass", name: { he: "מעבר הרוחות", en: "The Windworn Pass" }, biome: "mountain", sky: ["#83a5bd", "#e0d7c5"], ground: ["#687b83", "#b4b9ad"], fog: "#a9bbc2", music: 98 },
  { id: "duskhall", name: { he: "טירת הדמדומים", en: "Duskfall Keep" }, biome: "castle", sky: ["#65647b", "#bd8b78"], ground: ["#45434a", "#79706a"], fog: "#77717d", music: 82 },
  { id: "sunken", name: { he: "מקדש חמשת הקולות", en: "Temple of Five Echoes" }, biome: "temple", sky: ["#6b9b9c", "#e2c28a"], ground: ["#8f8262", "#c5b683"], fog: "#a1a184", music: 104 },
  { id: "eclipse", name: { he: "מצודת הליקוי", en: "The Eclipse Bastion" }, biome: "final", sky: ["#292c4b", "#744354"], ground: ["#302c3f", "#67505b"], fog: "#514252", music: 58 },
];

export const quests = [
  { id: "arrival", zone: 0, title: { he: "תחילת ההרפתקה", en: "A Light in the Dark" }, giver: "elder", desc: { he: "דברי עם ראשת הכפר, מיראל, וקבלי ציוד לדרך.", en: "Speak with Mirael, the village elder, and receive a travel kit." }, objective: { he: "לדבר עם מיראל", en: "Speak with Mirael" }, kind: "talk", target: "elder", xp: 80, gold: 30 },
  { id: "training", zone: 0, title: { he: "אימוני הלוחם", en: "The Wayfarer's Lessons" }, giver: "elder", desc: { he: "התאמני: צעדִי 12 מטר, תקפי, הטילי לחש והתחמקי.", en: "Practice: walk 12 metres, land a strike, cast a spell, and dodge." }, objective: { he: "להשלים ארבעה תרגילים", en: "Complete four exercises" }, kind: "training", xp: 130, gold: 45 },
  { id: "waterwheel", zone: 0, title: { he: "הגלגל שנדם", en: "The Silent Waterwheel" }, desc: { he: "גלגל המים נעצר והכפר איבד את אספקת המים. כוונו את שלוש החוגות לפי הסימנים שעל המכסה והפעילו אותו מחדש.", en: "The waterwheel stopped, cutting off the village supply. Set the three dials to the marks on the cover and restart the wheel." }, objective: { he: "לתקן את גלגל המים בכפר", en: "Repair the village waterwheel" }, kind: "puzzle", xp: 125, gold: 50 },
  { id: "wildwood", zone: 1, title: { he: "סודות היער", en: "Secrets of the Wildwood" }, giver: "elder", desc: { he: "מצאי את קרחת הגביש והביסי שלושה יצורי יער בדרך.", en: "Find the crystal glade and defeat three woodland creatures." }, objective: { he: "להביס 3 יצורי יער ולגעת בגביש", en: "Defeat 3 woodland foes and touch the crystal" }, kind: "forest", xp: 220, gold: 70, crystal: 0 },
  { id: "merchant", zone: 1, title: { he: "הסוחר האבוד", en: "The Lost Merchant" }, giver: "trader", desc: { he: "עקבו אחר סימני העגלה, מצאו את התיק והחזירו אותו לטובן.", en: "Follow the wagon tracks, recover the satchel, and return it to Tovan." }, objective: { he: "להחזיר את התיק לטובן", en: "Return Tovan's satchel" }, kind: "talk", target: "trader", xp: 180, gold: 100 },
  { id: "cavern", zone: 2, title: { he: "מעמקי המערה", en: "Beneath the Quiet Stone" }, giver: "elder", desc: { he: "הפעילי את שלושת הרונות ואז הביסי את שומר העומק.", en: "Awaken all three runes, then defeat the Delve Guardian." }, objective: { he: "להפעיל 3 רונות ולהביס את השומר", en: "Activate 3 runes and defeat the guardian" }, kind: "cave", xp: 380, gold: 130, crystal: 1 },
  { id: "mountain", zone: 3, title: { he: "שומר ההרים", en: "The Windworn Guardian" }, giver: "elder", desc: { he: "הדליקו את שתי משואות הרוח כדי לחשוף את הזקיף ולהשיב את הגביש השלישי.", en: "Light both wind beacons to reveal the sentinel and recover the third crystal." }, objective: { he: "להדליק את המשואות ולהביס את זקיף הרוחות", en: "Light the beacons and defeat the Gale Sentinel" }, kind: "boss", boss: "gale", xp: 460, gold: 160, crystal: 2 },
  { id: "castle", zone: 4, title: { he: "הטירה הנטושה", en: "Echoes of Duskfall" }, giver: "elder", desc: { he: "גלי את הכתובת המלכותית והביסי את אביר הצללים.", en: "Read the royal inscription and defeat the Umbral Knight." }, objective: { he: "לקרוא את הכתובת ולהביס את האביר", en: "Read the inscription and defeat the knight" }, kind: "castle", boss: "warden", xp: 540, gold: 190, crystal: 3 },
  { id: "temple", zone: 5, title: { he: "המקדש העתיק", en: "The Fivefold Temple" }, giver: "elder", desc: { he: "הדליקי שלושה מזבחות, הכריעי את הנביאה והשיבי את הגביש האחרון.", en: "Kindle three sanctums, face the Oracle, and reclaim the final crystal." }, objective: { he: "להדליק 3 מזבחות, להביס את הנביאה ולגעת בגביש", en: "Kindle 3 sanctums, defeat the Oracle, and touch the crystal" }, kind: "temple", xp: 620, gold: 220, crystal: 4 },
  { id: "truth", zone: 5, title: { he: "סוד הגבישים", en: "The Memory Between Stars" }, giver: "spirit", desc: { he: "שוחחי עם הזיכרון העתיק וגלי מה מורדראק מבקש באמת.", en: "Speak with the ancient memory and learn what Mordrak truly seeks." }, objective: { he: "לדבר עם שומרת הזיכרון", en: "Speak with the keeper of memory" }, kind: "talk", target: "spirit", xp: 350, gold: 120 },
  { id: "infiltration", zone: 6, title: { he: "מתחת לאף של הזקיפים", en: "Under the Sentries' Eyes" }, desc: { he: "מפת המצודה חושפת את מיקום חותמי הצל. התגנבו אל שולחן המפות וחזרו בשביל המילוט עם המפה. ריצה גורמת לזקיפים לזהות אתכם מהר יותר.", en: "The fortress plans reveal the shadow seals. Slip past the sentries, take the plans, and return to the escape trail. Sprinting makes you easier to spot." }, objective: { he: "להוציא את מפת המצודה בלי להיתפס", en: "Extract the fortress plans without getting caught" }, kind: "stealth", xp: 675, gold: 225 },
  { id: "final", zone: 6, title: { he: "הקרב האחרון", en: "The Last Dawn" }, giver: "spirit", desc: { he: "לכו אל המצודה ושברו את שני חותמי הצל כדי להתעמת עם מורדראק.", en: "Walk to the bastion and break both shadow seals to confront Mordrak." }, objective: { he: "לשבור את החותמים ולהביס את מורדראק", en: "Break the seals and defeat Mordrak" }, kind: "boss", boss: "mordrak", xp: 1200, gold: 500 },
];

export const waterwheel = { x: 6, z: 21, symbols: ["☾", "☀", "✦"], target: [0, 1, 2], start: [1, 0, 1] };
export const fortressRoute = {
  entrance: { x: 0, z: -40 },
  plans: { x: 2, z: 1 },
  sentries: [
    { from: [-9, -29], to: [9, -29], period: 13, offset: .12 },
    { from: [7, -23], to: [7, -7], period: 11, offset: .55 },
    { from: [-8, -12], to: [8, -4], period: 14, offset: .3 },
    { from: [-10, -6], to: [-5, 4], period: 12, offset: .68 },
  ],
};

export const saveSlotCount = 5;
export const skillKeys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"];
export const baseSkillSlots = 5;
export const extraSlotCosts = [1, 1, 2, 2, 3];
export const maxPerkRank = 3;

export const perkValues = {
  vitality: [25, 10], focus: [25, 10], agility: [.5, .25], iron: [.1, .04], mastery: [.2, .08],
  "warrior-guard": [.15, .06], "warrior-block": [10, 2], "warrior-blade": [.2, .09], "warrior-counter": [.4, .12],
  "mage-flow": [1.5, .65], "mage-economy": [.2, .05], "mage-permafrost": [1, .5], "mage-chain": [2, 1],
  "ranger-focus": [.2, .09], "ranger-run": [4, 1], "ranger-range": [4, 2], "ranger-breath": [6, 3],
  "shadow-edge": [.15, .05], "shadow-footwork": [6, 2], "shadow-leech": [.2, .08], "shadow-finish": [.25, .1],
  "spellknight-ward": [3, 1], "spellknight-mana": [8, 3], "spellknight-barrier": [.12, .05], "spellknight-haste": [.2, .05],
};

export function perkRank(save, id) {
  if (!save.perks?.includes(id)) return 0;
  const rank = save.perkRanks?.[id];
  return Number.isInteger(rank) ? Math.max(1, Math.min(maxPerkRank, rank)) : 1;
}

export function skillSlotLimit(save) {
  const count = save.skillSlots;
  return Number.isInteger(count) ? Math.max(baseSkillSlots, Math.min(skillKeys.length, count)) : baseSkillSlots;
}

export const campaigns = {
  realm: {
    id: "realm", name: { he: "הגבישים הנשכחים", en: "The Forgotten Crystals" },
    description: { he: "רגיל · מסע הגבישים והעימות עם מורדראק.", en: "Standard · The crystal journey and confrontation with Mordrak." },
    quests, zone: 0, z: 17, level: 1, points: 1, gold: 45, tonics: 2,
  },
  lantern: {
    id: "lantern", name: { he: "אור בבקעת הערפל", en: "A Light in the Mist" },
    description: { he: "קל · פנסי הדרך כבו. עזרו לנימה לפתוח דרך בטוחה למשפחות שנשארו מעבר ליער.", en: "Easy · Help Nima relight the road for families stranded across the forest." },
    zone: 0, z: 17, level: 1, points: 2, gold: 65, tonics: 4,
    quests: [
      { id: "lantern-call", zone: 0, title: { he: "הדרך החשוכה", en: "The Dark Road" },
        desc: { he: "אחרי הסערה, נימה מחכה בבית המרקחת עם שמן לפנסים ותוכנית חילוץ.", en: "After the storm, Nima is waiting at the apothecary with lamp oil and a rescue plan." },
        objective: { he: "קבלו שמן לפנסים מנימה", en: "Get lamp oil from Nima" }, kind: "campaign-talk", target: "apothecary", xp: 90, gold: 35 },
      { id: "lantern-road", zone: 1, title: { he: "אורות ביער", en: "Lights in the Forest" },
        desc: { he: "פנו את יצורי היער הקטנים שמפריעים להדליק את הפנסים. אחר כך מצאו את הסיירת שמובילה את המשפחות.", en: "Clear the small woodland creatures around the lamps, then find the scout guiding the families." },
        objective: { he: "הדליקו את הפנסים ודברו עם הסיירת", en: "Light the lanterns and speak with the scout" }, kind: "campaign-talk", target: "scout", xp: 160, gold: 65 },
      { id: "lantern-home", zone: 0, title: { he: "מקום ליד האש", en: "A Place by the Fire" },
        desc: { he: "המשפחות מגיעות לכפר. החליטו עם מיראל אם להפוך את בית האספה למקלט או להמשיך להאיר את הדרך למשפחות שעוד מגיעות.", en: "The families reach the village. Decide with Mirael whether to turn the hall into a shelter or keep the road lights burning for more arrivals." },
        objective: { he: "בחרו עם מיראל איך לסייע למשפחות", en: "Decide how to help the families with Mirael" }, kind: "campaign-talk", target: "elder", xp: 180, gold: 85 },
    ],
    endings: {
      "open-hall": { he: "בית האספה נפתח. המשפחות הראשונות מצאו מיטות, אוכל ואש עד הבוקר.", en: "The hall opened. The first families found beds, food, and a fire until morning." },
      "keep-lights": { he: "נימה חילקה את השמן שנותר, והפנסים הובילו גם את הקבוצות האחרונות אל הכפר.", en: "Nima shared the remaining oil, and the lanterns led the last groups to the village." },
    },
  },
  siege: {
    id: "siege", name: { he: "מצור האפר", en: "The Ash Siege" },
    description: { he: "קשה · פרצו מצור, בחרו עם מי לכרות ברית והשמידו את מכונת המצור.", en: "Hard · Break a siege, choose an alliance, and destroy its war engine." },
    zone: 4, z: -12, level: 8, points: 7, gold: 135, tonics: 4,
    quests: [
      { id: "siege-council", zone: 4, title: { he: "ארכיון תחת אש", en: "Archives Under Fire" },
        desc: { he: "גולם המצור של לגיון האפר מתקדם אל הטירה. אליס מסתירה בארכיון מפה של נקודות האספקה שלו.", en: "The Ash Legion's war engine is advancing. Elyse has hidden a map of its supply lines in the archive." },
        objective: { he: "קבלו את תוכנית ההגנה מאליס", en: "Get the defense plan from Elyse" }, kind: "campaign-talk", target: "archivist", xp: 300, gold: 100 },
      { id: "siege-lines", zone: 4, title: { he: "ניתוק קווי האספקה", en: "Cut the Supply Lines" },
        desc: { he: "השביתו את משואת האספקה ואת מחסן התחמושת. הלגיון ישלח תגבורת כדי להגן עליהם.", en: "Disable the supply beacon and munitions cache. The Legion will send reinforcements to protect both." },
        objective: { he: "כבשו את שתי נקודות האספקה", en: "Take both supply positions" }, kind: "campaign-field", xp: 570, gold: 170 },
      { id: "siege-pact", zone: 5, title: { he: "מחיר הברית", en: "The Price of an Alliance" },
        desc: { he: "שומרת המקדש יכולה להחליש את פגיעות הגולם או לפצח את השריון שלו. ההגנה שלה מספיקה לבחירה אחת.", en: "The temple keeper can weaken the engine's attacks or crack its armor. Her ward is strong enough for one choice." },
        objective: { he: "בחרו ברית שתשפיע על הקרב האחרון", en: "Choose a pact that changes the final battle" }, kind: "campaign-talk", target: "spirit", xp: 330, gold: 90 },
      { id: "siege-engine", zone: 6, title: { he: "גולם המצור", en: "The War Engine" },
        desc: { he: "הליבה הגיעה למצודה. השביתו את שני מצברי האפר והביסו את גולם המצור.", en: "The engine has reached the bastion. Disable its two ash batteries and defeat it." },
        objective: { he: "השביתו את המצברים והביסו את הגולם", en: "Disable the batteries and defeat the engine" }, kind: "campaign-boss", boss: "ash-engine", xp: 1100, gold: 400 },
    ],
    endings: {
      "ward-pact": { he: "המגן של שומרת המקדש החזיק עד שנפלה הליבה, והטירה שרדה את המצור.", en: "The keeper's ward held until the core fell, and the castle survived the siege." },
      "forge-pact": { he: "הליבה נחשפה, הגולם קרס, ואנשי הטירה פירקו את שאר מכונות המצור.", en: "The exposed core collapsed, and the castle dismantled the remaining siege engines." },
    },
  },
};

export function campaignById(id) {
  return Object.hasOwn(campaigns, id) ? campaigns[id] : campaigns.realm;
}

export const campaignConversations = {
  "lantern-call": { body: { he: "לא ראיתי את הסיירת מאז הסערה. קחו שמן והדליקו את שני הפנסים ביער, כדי שמי שהיא מלווה יוכל למצוא את השביל.", en: "I haven't seen the scout since the storm. Take this oil and light both lanterns so the people she's guiding can see the road." }, choices: [{ id: "take-oil", he: "לקחת את השמן", en: "Take the oil" }] },
  "lantern-road": { body: { he: "ראינו את הפנסים. המשפחות בדרך, אבל אין לכולן מקום לישון. מיראל צריכה להחליט מה לעשות עם בית האספה.", en: "We saw the lanterns. The families are on their way, but there isn't room for all of them. Mirael needs to decide what to do with the hall." }, choices: [{ id: "lead-home", he: "אדבר עם מיראל", en: "I'll speak with Mirael" }] },
  "lantern-home": { body: { he: "יש מספיק שמן להחזיק את פנסי הדרך כל הלילה, או כדי לחמם את בית האספה. במה נשתמש קודם?", en: "We have enough oil to keep the road lights burning all night or to heat the hall. Which should come first?" }, choices: [{ id: "open-hall", he: "לחמם את בית האספה", en: "Heat the hall" }, { id: "keep-lights", he: "להשאיר את הדרך מוארת", en: "Keep the road lit" }] },
  "siege-council": { body: { he: "הגולם פועל על מצברי אפר. אפשר להאט אותו אם נשתלט על המשואה ועל המחסן לפני שמשלוח האספקה הבא מגיע.", en: "The engine runs on ash batteries. We can slow it down by seizing the beacon and cache before the next shipment." }, choices: [{ id: "take-plans", he: "לקחת את תוכנית ההגנה", en: "Take the defense plan" }] },
  "siege-pact": { body: { he: "הרונות שלי יכולות להחליש את הנשק של הגולם ב־25%, או לחשוף את הליבה כדי שתספוג 25% יותר נזק. מה יעזור לכם יותר?", en: "My runes can reduce the engine's damage by 25%, or expose its core so it takes 25% more damage. Which do you need?" }, choices: [{ id: "ward-pact", he: "להחליש את הנשק", en: "Weaken its attacks" }, { id: "forge-pact", he: "לחשוף את הליבה", en: "Expose the core" }] },
};

export const siegeBoss = {
  id: "ash-engine", name: { he: "גולם המצור של האפר", en: "Ash War Engine" },
  zone: 6, hp: 570, damage: 26, speed: 2.05, xp: 700, gold: 220, color: "#e89057", kind: "golem", boss: true,
};

export const jobs = [
  { id: "warrior", name: { he: "לוחם", en: "Warrior" }, color: "#e49b69", desc: { he: "מגן וחרב, עמידות גבוהה ומכת רעם.", en: "Shield and blade, sturdy guard, and thunderous strikes." }, stats: { hp: 140, mp: 52, damage: 1.25, speed: 4.5 }, skills: ["cleave", "shield", "shockwave", "mend", "blink"] },
  { id: "mage", name: { he: "קוסמת", en: "Mage" }, color: "#a48bff", desc: { he: "כוח יסודות, מאגר מאנה רב וקסמי שטח.", en: "Elemental force, deep mana, and sweeping spells." }, stats: { hp: 90, mp: 115, damage: 1.1, speed: 4.7 }, skills: ["fireball", "frost", "lightning", "ward", "heal"] },
  { id: "ranger", name: { he: "קשת", en: "Ranger" }, color: "#88c58b", desc: { he: "פגיעות מדויקות מרחוק ותנועה זריזה.", en: "Precise ranged shots and nimble movement." }, stats: { hp: 105, mp: 72, damage: 1.15, speed: 5.4 }, skills: ["arrow", "volley", "snare", "mend", "blink"] },
  { id: "shadow", name: { he: "מתנקשת צללים", en: "Shadow Dancer" }, color: "#d287b5", desc: { he: "מהירות, התחמקות ומכת צל קטלנית.", en: "Swift footwork, evasive tricks, and a shadow strike." }, stats: { hp: 100, mp: 82, damage: 1.3, speed: 6.2 }, skills: ["shade", "blink", "frost", "ward", "cleave"] },
  { id: "spellknight", name: { he: "אביר קסום", en: "Spellknight" }, color: "#76c8d6", desc: { he: "להב מכושף ושילוב מאוזן של פלדה וקסם.", en: "An enchanted blade balanced between steel and spell." }, stats: { hp: 122, mp: 82, damage: 1.16, speed: 4.9 }, skills: ["cleave", "fireball", "ward", "shockwave", "heal"] },
];

export const questFieldwork = {
  "lantern-road": [
    { id: "river-lantern", model: "beacon", x: 5, z: -17, he: "פנו גמדון טחב אחד והדליקו את פנס הגשר", en: "Clear one mossling to light the bridge lantern", waves: [["mossling"]] },
    { id: "forest-lantern", model: "beacon", x: -6, z: 3, he: "פנו שני יצורי יער והדליקו את פנס הסיירת", en: "Clear two woodland creatures to light the scout's lantern", waves: [["mossling", "fae"]] },
  ],
  "siege-lines": [
    { id: "siege-beacon", model: "beacon", x: -7, z: 12, he: "החזיקו את משואת האספקה", en: "Hold the supply beacon", hold: 12, waves: [["wraith", "mage"], ["skeleton", "golem"]] },
    { id: "siege-cache", model: "satchel", x: 8, z: -5, he: "הביסו את משמר המחסן", en: "Defeat the cache guards", waves: [["mage", "wraith"], ["sentinel", "mage"]] },
  ],
  "siege-engine": [
    { id: "engine-north", model: "seal", x: 6, z: -10, he: "השביתו את מצבר האפר הצפוני", en: "Disable the northern ash battery", waves: [["drake", "mage"]] },
    { id: "engine-south", model: "seal", x: -8, z: 7, he: "השביתו את מצבר האפר הדרומי", en: "Disable the southern ash battery", waves: [["wraith", "sentinel"], ["drake", "mage"]] },
  ],
  merchant: [
    { id: "wagon-tracks", model: "tracks", x: 7, z: 22, he: "התקרבו לעקבות העגלה", en: "Follow the wagon tracks" },
    { id: "lost-satchel", model: "satchel", x: -6, z: 4, he: "שרדו את המארב והשיבו את התיק", en: "Survive the ambush to recover the satchel", waves: [["mossling", "fae"], ["briar", "goblin"]] },
  ],
  mountain: [
    { id: "east-beacon", model: "beacon", x: 8, z: 18, he: "הגנו על משואת הרוח המזרחית", en: "Defend the eastern wind beacon", hold: 10, waves: [["harpy", "harpy"]] },
    { id: "west-beacon", model: "beacon", x: -8, z: -8, he: "הגנו על משואת הרוח המערבית", en: "Defend the western wind beacon", hold: 14, waves: [["harpy"], ["harpy", "harpy"]] },
  ],
  final: [
    { id: "east-seal", model: "seal", x: 8, z: 12, he: "הביסו את שומרי החותם המזרחי", en: "Defeat the guardians of the eastern seal", waves: [["drake", "mage"]] },
    { id: "west-seal", model: "seal", x: -8, z: -7, he: "הביסו את שומרי החותם המערבי", en: "Defeat the guardians of the western seal", waves: [["wraith", "mage"], ["drake", "sentinel"]] },
  ],
};

export const skills = {
  cleave: { name: { he: "מכת להב", en: "Crescent Cut" }, glyph: "✦", mana: 8, cooldown: 1.2, color: "#ffd493", damage: 24, range: 4.8, type: "melee" },
  shield: { name: { he: "מגן קסום", en: "Aegis Ward" }, glyph: "◈", mana: 14, cooldown: 8, color: "#72d8e2", type: "shield" },
  shockwave: { name: { he: "גל הדף", en: "Sundering Wave" }, glyph: "◎", mana: 18, cooldown: 5, color: "#f4c35c", damage: 32, range: 7, type: "aoe" },
  mend: { name: { he: "ריפוי", en: "Renew" }, glyph: "✚", mana: 16, cooldown: 9, color: "#78e6a3", type: "heal" },
  blink: { name: { he: "שיגור קסום", en: "Blinkstep" }, glyph: "➶", mana: 12, cooldown: 5, color: "#c69aff", type: "blink" },
  fireball: { name: { he: "כדור אש", en: "Fireball" }, glyph: "●", mana: 14, cooldown: 2.8, color: "#ff855c", damage: 34, range: 17, type: "projectile" },
  frost: { name: { he: "רסיסי קרח", en: "Frost Shards" }, glyph: "❄", mana: 12, cooldown: 2.2, color: "#8ae4ff", damage: 24, range: 15, type: "frost" },
  lightning: { name: { he: "ברק", en: "Stormcall" }, glyph: "ϟ", mana: 20, cooldown: 5.5, color: "#ffe976", damage: 48, range: 18, type: "lightning" },
  ward: { name: { he: "מעטפת מגן", en: "Prismatic Veil" }, glyph: "⬡", mana: 18, cooldown: 9, color: "#80c5ff", type: "shield" },
  heal: { name: { he: "מרפא נשמה", en: "Soul Mend" }, glyph: "✚", mana: 22, cooldown: 11, color: "#75f0b1", type: "heal" },
  arrow: { name: { he: "חץ כוכב", en: "Starshot" }, glyph: "➶", mana: 8, cooldown: 1.6, color: "#a8ebac", damage: 30, range: 20, type: "projectile" },
  volley: { name: { he: "מטר חצים", en: "Moon Volley" }, glyph: "⋆", mana: 17, cooldown: 5, color: "#c0f1a0", damage: 40, range: 16, type: "aoe" },
  snare: { name: { he: "שורש כובל", en: "Bramble Snare" }, glyph: "❋", mana: 12, cooldown: 6, color: "#9bc78b", damage: 13, range: 14, type: "frost" },
  shade: { name: { he: "מכת צל", en: "Umbral Rift" }, glyph: "◉", mana: 16, cooldown: 3.6, color: "#cc79e8", damage: 42, range: 7, type: "melee" },
  bastion: { job: "warrior", name: { he: "מגן הרעם", en: "Thunder Bastion" }, desc: { he: "גל הדף סביבך ומגן ל־3 שניות.", en: "A shockwave around you and a three-second shield." }, glyph: "⬢", mana: 24, cooldown: 9, color: "#ffc879", damage: 45, range: 7, type: "aoe", shield: 3 },
  whiteout: { job: "mage", name: { he: "סופת כפור", en: "Whiteout" }, desc: { he: "מקפיא ופוגע באויבים סביבך.", en: "Damages and freezes nearby enemies." }, glyph: "❅", mana: 30, cooldown: 9, color: "#a5f0ff", damage: 44, range: 9, type: "aoe", freeze: 3 },
  hawkeye: { job: "ranger", name: { he: "מטח עין הנץ", en: "Hawkeye Barrage" }, desc: { he: "מטר חצים שפוגע בכל האויבים בכיוון העכבר.", en: "A volley that hits foes in a cone toward the cursor." }, glyph: "➶", mana: 24, cooldown: 8, color: "#c9f78b", damage: 58, range: 18, type: "aoe", cone: true },
  nightstep: { job: "shadow", name: { he: "להב הלילה", en: "Nightblade" }, desc: { he: "מכת להב חזקה וחסינות לפגיעה למשך חצי שנייה.", en: "A heavy blade strike with half a second of invulnerability." }, glyph: "◐", mana: 24, cooldown: 8, color: "#e0a1ff", damage: 70, range: 7, type: "melee", evade: .5 },
  stormguard: { job: "spellknight", name: { he: "משמר הברק", en: "Stormguard" }, desc: { he: "ברק שקופץ בין אויבים ומעניק מגן קצר.", en: "Chain lightning with a brief protective shield." }, glyph: "ϟ", mana: 28, cooldown: 9, color: "#9fffee", damage: 54, range: 17, type: "lightning", shield: 3 },
  shieldBash: { job: "warrior", name: { he: "חבטת מגן", en: "Shield Bash" }, desc: { he: "מכת מגן שעוצרת את האויב הקרוב מולך ל־1.4 שניות.", en: "Interrupt and stun the nearest foe in front of you for 1.4 seconds." }, glyph: "◈", mana: 9, cooldown: 4, color: "#edb07e", damage: 28, range: 5, type: "melee", stun: 1.4 },
  secondWind: { job: "warrior", name: { he: "נשימה שנייה", en: "Second Wind" }, desc: { he: "משיב 24 חיים ו־45 סיבולת.", en: "Restore 24 health and 45 stamina." }, glyph: "✚", mana: 12, cooldown: 12, color: "#f2ce91", type: "heal", heal: 24, stamina: 45 },
  finishingBlow: { job: "warrior", name: { he: "מכה מכריעה", en: "Finishing Blow" }, desc: { he: "מכה חזקה. נזק כפול נגד אויב שמתחת ל־30% חיים.", en: "A heavy blow that deals double damage to foes below 30% health." }, glyph: "✠", mana: 25, cooldown: 9, color: "#ff886e", damage: 54, range: 5, type: "melee", execute: 2 },
  emberBurst: { job: "mage", name: { he: "להבה מתפצלת", en: "Ember Burst" }, desc: { he: "קליע אש שמתפוצץ גם על אויבים ליד הפגיעה.", en: "A firebolt that explodes on enemies near the impact." }, glyph: "✹", mana: 16, cooldown: 4, color: "#ffa074", damage: 35, range: 17, type: "projectile", splash: 3.5 },
  meteor: { job: "mage", name: { he: "מטאור", en: "Meteor" }, desc: { he: "מסמן את הקרקע בכיוון העכבר. מטאור נופל שם אחרי שנייה.", en: "Mark the ground under the cursor. A meteor hits one second later." }, glyph: "☄", mana: 36, cooldown: 12, color: "#ff8062", damage: 72, range: 18, type: "ground", radius: 4.5, delay: 1 },
  manaSurge: { job: "mage", name: { he: "גאות מאנה", en: "Mana Surge" }, desc: { he: "משיבה 35 מאנה מיד ומעניקה מגן לשתי שניות.", en: "Restore 35 mana immediately and gain a two-second shield." }, glyph: "◉", mana: 0, cooldown: 20, color: "#ac94ff", type: "shield", shield: 2, restoreMana: 35 },
  pierceShot: { job: "ranger", name: { he: "חץ חודר", en: "Piercing Shot" }, desc: { he: "חץ שעובר דרך כל האויבים בקו ישר.", en: "An arrow that pierces every foe in a straight line." }, glyph: "➵", mana: 11, cooldown: 4, color: "#d8f5ad", damage: 36, range: 20, type: "pierce" },
  thornTrap: { job: "ranger", name: { he: "מלכודת קוצים", en: "Thorn Trap" }, desc: { he: "מלכודת ל־10 שניות שמופעלת כשאויב מתקרב ועוצרת את האויבים באזור.", en: "Place a ten-second trap that roots nearby foes when one approaches." }, glyph: "❋", mana: 18, cooldown: 12, color: "#b5e47c", damage: 29, range: 12, type: "ground", radius: 3, delay: .45, trap: 10, stun: 2.5 },
  backflip: { job: "ranger", name: { he: "נסיגת הצייד", en: "Hunter's Retreat" }, desc: { he: "נסיגה מהירה עם חצי שנייה של חסינות ו־30 סיבולת.", en: "Dash backward with half a second of invulnerability and restore 30 stamina." }, glyph: "↶", mana: 16, cooldown: 9, color: "#98eabd", type: "movement", retreat: true, evade: .5, stamina: 30 },
  smokeVeil: { job: "shadow", name: { he: "מסך עשן", en: "Smoke Veil" }, desc: { he: "עוצר אויבים קרובים לשנייה ומעניק חסינות קצרה.", en: "Stops nearby foes for one second and briefly grants invulnerability." }, glyph: "◌", mana: 16, cooldown: 7, color: "#c5aedf", range: 5, type: "aoe", stun: 1, evade: .6 },
  soulSiphon: { job: "shadow", name: { he: "שאיבת צל", en: "Shadow Siphon" }, desc: { he: "מכת להב שמשיבה חיים לפי חצי מהנזק שנגרם.", en: "A blade strike that heals you for half the damage dealt." }, glyph: "✥", mana: 20, cooldown: 7, color: "#f4a7d9", damage: 44, range: 6, type: "melee", steal: .5 },
  huntersMark: { job: "shadow", name: { he: "חותם הצל", en: "Shadow Mark" }, desc: { he: "מסמן אויב לשש שניות. האויב המסומן סופג 25% יותר נזק.", en: "Mark a foe for six seconds, increasing the damage it takes by 25%." }, glyph: "☾", mana: 18, cooldown: 10, color: "#d696ff", range: 15, type: "mark" },
  healingWard: { job: "spellknight", name: { he: "מגן מרפא", en: "Healing Ward" }, desc: { he: "משיב 36 חיים ומעניק מגן לארבע שניות.", en: "Restore 36 health and gain a four-second shield." }, glyph: "✚", mana: 23, cooldown: 11, color: "#adf5c9", type: "heal", heal: 36, shield: 4 },
  sunArc: { job: "spellknight", name: { he: "קשת השמש", en: "Solar Arc" }, desc: { he: "גל להב שפוגע בכל האויבים בכיוון העכבר.", en: "A wave of steel and light that cuts through a cone of foes." }, glyph: "☀", mana: 18, cooldown: 4.5, color: "#ffe086", damage: 37, range: 8, type: "aoe", cone: true },
  runeDischarge: { job: "spellknight", name: { he: "פריקת רונות", en: "Rune Discharge" }, desc: { he: "גל נזק מסביבך. צורך מגן פעיל כדי להכפיל את הנזק.", en: "Release a damaging pulse. Consumes an active shield to double the damage." }, glyph: "⬡", mana: 24, cooldown: 9, color: "#83e9fb", damage: 43, range: 8, type: "aoe", discharge: true },
  guardedSweep: { job: "warrior", name: { he: "להב ומגן", en: "Guarded Sweep" }, desc: { he: "מכת חרב רחבה לפנים ומגן לשתי שניות.", en: "Sweep foes in front of you and gain a two-second shield." }, glyph: "✦", mana: 16, cooldown: 5, color: "#efc178", type: "aoe", cone: true, damage: 34, range: 5.5, shield: 2, cost: 2 },
  battleCry: { job: "warrior", name: { he: "קריאת קרב", en: "Battle Cry" }, desc: { he: "משיבה 25 סיבולת ומחזקת את כל הפגיעות ב־25% למשך שש שניות.", en: "Restore 25 stamina and deal 25% more damage for six seconds." }, glyph: "✷", mana: 15, cooldown: 12, color: "#f2b077", type: "buff", stamina: 25, empower: 6, cost: 2 },
  ironCharge: { job: "warrior", name: { he: "הסתערות ברזל", en: "Iron Charge" }, desc: { he: "מסתער לעבר העכבר ומכה באויבים באזור שבו נעצרת.", en: "Rush toward the cursor and strike foes where you stop." }, glyph: "➤", mana: 16, cooldown: 6, color: "#ffab71", type: "movement", damage: 39, radius: 3.6, cost: 2 },
  hammerfall: { job: "warrior", name: { he: "פטיש האדמה", en: "Hammerfall" }, desc: { he: "מכה בנקודה קרובה שמסומנת על הקרקע ועוצרת אויבים לשנייה.", en: "Strike a nearby marked point after a short windup and stun foes for one second." }, glyph: "◆", mana: 22, cooldown: 8, color: "#eac487", type: "ground", range: 8, radius: 3.5, delay: .55, damage: 56, stun: 1, cost: 2 },
  rallyStep: { job: "warrior", name: { he: "חזרה לקרב", en: "Rally Step" }, desc: { he: "משיבה 18 חיים ומעלה את מהירות התנועה ב־35% לארבע שניות.", en: "Restore 18 health and move 35% faster for four seconds." }, glyph: "✚", mana: 12, cooldown: 10, color: "#f7d897", type: "heal", heal: 18, haste: 4, cost: 1 },
  ironFortress: { job: "warrior", name: { he: "מבצר ברזל", en: "Iron Fortress" }, desc: { he: "מסיר האטה ומעניק מגן לתשע שניות.", en: "Cleanse movement slowing and gain a nine-second shield." }, glyph: "⬢", mana: 26, cooldown: 15, color: "#ffe3ae", type: "shield", shield: 9, cleanse: true, cost: 3 },
  iceSpear: { job: "mage", name: { he: "חנית קרח", en: "Ice Spear" }, desc: { he: "חנית שחודרת דרך אויבים בקו ישר ומקפיאה אותם.", en: "Pierce and freeze foes in a straight line." }, glyph: "➶", mana: 21, cooldown: 6, color: "#a9f0ff", type: "pierce", range: 17, damage: 39, freeze: 1.4, cost: 2 },
  staticLock: { job: "mage", name: { he: "עוצר ברקים", en: "Static Lock" }, desc: { he: "ברק שפוגע בכמה אויבים וקוטע את ההתקפות שלהם.", en: "Chain lightning that interrupts and briefly stuns its targets." }, glyph: "ϟ", mana: 25, cooldown: 9, color: "#ffeb8a", type: "lightning", range: 17, damage: 36, stun: .85, cost: 2 },
  eclipseField: { job: "mage", name: { he: "שדה ליקוי", en: "Eclipse Field" }, desc: { he: "מציב שדה רחב שמקפיא אויבים ומגביר זמנית את חידוש המאנה שלך.", en: "Place a wide freezing field and temporarily regenerate mana faster." }, glyph: "◐", mana: 26, cooldown: 11, color: "#b8a4ff", type: "ground", delay: .7, range: 16, radius: 6, damage: 25, freeze: 2, manaFlow: 3, cost: 3 },
  aetherStride: { job: "mage", name: { he: "פסיעת אתר", en: "Aether Stride" }, desc: { he: "מעלה את מהירות התנועה ואת חידוש המאנה לחמש שניות.", en: "Increase movement speed and mana regeneration for five seconds." }, glyph: "✧", mana: 12, cooldown: 13, color: "#c6b9ff", type: "buff", haste: 5, manaFlow: 5, cost: 1 },
  arcaneBrand: { job: "mage", name: { he: "חותם כישוף", en: "Arcane Brand" }, desc: { he: "פוגע באויב מרחוק וגורם לו לספוג 25% יותר נזק במשך חמש שניות.", en: "Damage a foe at range and make it take 25% more damage for five seconds." }, glyph: "◈", mana: 17, cooldown: 8, color: "#c49aff", type: "mark", range: 18, damage: 34, mark: 5, cost: 2 },
  aetherEscape: { job: "mage", name: { he: "נסיגת האתר", en: "Aether Escape" }, desc: { he: "נסוגה מהר, מסירה האטה ומשיבה 16 מאנה.", en: "Retreat rapidly, clear movement slowing, and restore 16 mana." }, glyph: "↶", mana: 0, cooldown: 12, color: "#a7b7ff", type: "movement", retreat: true, evade: .4, cleanse: true, restoreMana: 16, cost: 2 },
  pinArrow: { job: "ranger", name: { he: "חץ נעיצה", en: "Pinning Arrow" }, desc: { he: "חץ שקוטע את התקפת המטרה ועוצר אותה.", en: "An arrow that interrupts and briefly pins its target." }, glyph: "➵", mana: 9, cooldown: 4.5, color: "#cde88e", type: "projectile", range: 19, damage: 25, stun: 1.3, cost: 1 },
  signalArrow: { job: "ranger", name: { he: "חץ סימון", en: "Signal Arrow" }, desc: { he: "חץ שמשאיר את המטרה פגיעה ב־25% יותר למשך שש שניות.", en: "An arrow that leaves its target taking 25% more damage for six seconds." }, glyph: "✧", mana: 14, cooldown: 8, color: "#e6e798", type: "projectile", range: 22, damage: 29, mark: 6, cost: 2 },
  thornRain: { job: "ranger", name: { he: "גשם קוצים", en: "Thorn Rain" }, desc: { he: "מטח שנוחת על הנקודה שבחרת אחרי חצי שנייה.", en: "A volley lands at the selected location after half a second." }, glyph: "⋆", mana: 23, cooldown: 8, color: "#b6df81", type: "ground", range: 19, radius: 4.5, delay: .5, damage: 50, cost: 2 },
  trailTonic: { job: "ranger", name: { he: "מרקחת השביל", en: "Trail Tonic" }, desc: { he: "משיבה 20 חיים ו־25 סיבולת ומאיצה תנועה לארבע שניות.", en: "Restore 20 health and 25 stamina and move faster for four seconds." }, glyph: "✚", mana: 16, cooldown: 11, color: "#a6e7ad", type: "heal", heal: 20, stamina: 25, haste: 4, cost: 2 },
  scatterShot: { job: "ranger", name: { he: "מטח בלימה", en: "Scatter Shot" }, desc: { he: "מטח קצר ורחב שעוצר אויבים מולך.", en: "A close-range cone that stuns foes in front of you." }, glyph: "⋰", mana: 17, cooldown: 6, color: "#f0d28f", type: "aoe", cone: true, range: 7, damage: 31, stun: .9, cost: 2 },
  clearTrail: { job: "ranger", name: { he: "פריצת שביל", en: "Clear the Trail" }, desc: { he: "ריצה מהירה לפנים, הסרת האטה ותוספת מהירות לחמש שניות.", en: "Dash forward, remove slowing, and gain five seconds of faster movement." }, glyph: "➤", mana: 18, cooldown: 10, color: "#99edab", type: "movement", haste: 5, cleanse: true, evade: .35, cost: 3 },
  veinCut: { job: "shadow", name: { he: "חתך עמוק", en: "Deep Cut" }, desc: { he: "מכת להב שמרפאת אותך ומתגברת נגד אויב שמתחת ל־30% חיים.", en: "A blade attack that heals you and hits harder below 30% target health." }, glyph: "✦", mana: 24, cooldown: 8, color: "#f38abc", type: "melee", range: 5, damage: 50, execute: 1.6, steal: .2, cost: 3 },
  vanish: { job: "shadow", name: { he: "היעלמות", en: "Vanish" }, desc: { he: "נסיגה מהירה עם חסינות ל־0.8 שניות ותנועה מהירה לשלוש שניות.", en: "Retreat with 0.8 seconds of invulnerability and three seconds of faster movement." }, glyph: "◌", mana: 18, cooldown: 9, color: "#d1a5f4", type: "movement", retreat: true, evade: .8, haste: 3, cost: 2 },
  phantomDaggers: { job: "shadow", name: { he: "פגיונות רפאים", en: "Phantom Daggers" }, desc: { he: "פגיונות שחודרים דרך אויבים ומסמנים כל מטרה שנפגעה.", en: "Piercing daggers mark every foe they hit." }, glyph: "➶", mana: 20, cooldown: 7, color: "#e5a3e9", type: "pierce", range: 15, damage: 32, mark: 4, cost: 2 },
  nightfall: { job: "shadow", name: { he: "רדת לילה", en: "Nightfall" }, desc: { he: "ענן צללים מתפרץ בנקודה שבחרת ועוצר אויבים לשתי שניות.", en: "A delayed shadow burst at your chosen point stuns foes for two seconds." }, glyph: "●", mana: 25, cooldown: 10, color: "#ba9be9", type: "ground", delay: .6, range: 12, radius: 4, damage: 38, stun: 2, cost: 3 },
  bloodPact: { job: "shadow", name: { he: "ברית הצללים", en: "Shadow Pact" }, desc: { he: "משיבה 15 חיים ומוסיפה 25% נזק למשך שש שניות.", en: "Restore 15 health and deal 25% more damage for six seconds." }, glyph: "✥", mana: 17, cooldown: 12, color: "#eab0dc", type: "heal", heal: 15, empower: 6, cost: 2 },
  duskBomb: { job: "shadow", name: { he: "פצצת דמדומים", en: "Dusk Bomb" }, desc: { he: "קליע שמתפוצץ ומסמן את האויבים שנפגעו.", en: "A projectile that bursts and marks every enemy damaged." }, glyph: "◉", mana: 12, cooldown: 5, color: "#d89ce8", type: "projectile", range: 12, damage: 30, splash: 3.4, mark: 3, cost: 1 },
  silverLance: { job: "spellknight", name: { he: "רומח כסף", en: "Silver Lance" }, desc: { he: "רומח שחודר דרך אויבים בקו ישר ומעניק מגן קצר.", en: "Pierce foes in a straight line and gain a brief shield." }, glyph: "➶", mana: 19, cooldown: 6, color: "#c5fff1", type: "pierce", range: 14, damage: 40, shield: 2.5, cost: 2 },
  sanctum: { job: "spellknight", name: { he: "מעגל קודש", en: "Sanctum" }, desc: { he: "מציב רונה שמתפרצת ועוצרת אויבים. מעניק מגן בעת ההטלה.", en: "Place a rune that bursts and stuns foes. Gain a shield on cast." }, glyph: "◎", mana: 27, cooldown: 10, color: "#d4faab", type: "ground", delay: .7, range: 13, radius: 4, damage: 35, stun: 1.5, shield: 2, cost: 3 },
  dawnOath: { job: "spellknight", name: { he: "שבועת השחר", en: "Dawn Oath" }, desc: { he: "מגבירה את חידוש המאנה ומוסיפה 25% לנזק לחמש שניות.", en: "Regenerate mana faster and deal 25% more damage for five seconds." }, glyph: "☀", mana: 14, cooldown: 13, color: "#ffe1a1", type: "buff", manaFlow: 5, empower: 5, cost: 2 },
  brightCharge: { job: "spellknight", name: { he: "הסתערות האור", en: "Bright Charge" }, desc: { he: "מסתער לכיוון העכבר, מכה בנקודת העצירה ומקבל מגן.", en: "Rush toward the cursor, strike where you stop, and gain a shield." }, glyph: "➤", mana: 22, cooldown: 7, color: "#9fffe9", type: "movement", damage: 34, radius: 3, shield: 3, cost: 2 },
  echoWard: { job: "spellknight", name: { he: "מגן ההדים", en: "Echo Ward" }, desc: { he: "מעניק מגן לשש שניות ומשיב 18 מאנה ו־18 סיבולת.", en: "Gain a six-second shield and restore 18 mana and 18 stamina." }, glyph: "⬡", mana: 8, cooldown: 13, color: "#91dfeb", type: "shield", shield: 6, restoreMana: 18, stamina: 18, cost: 1 },
  dawnSmite: { job: "spellknight", name: { he: "מכת שחר", en: "Dawn Smite" }, desc: { he: "ברק חזק נגד מטרה אחת. מחזיר חיים לפי שליש מהנזק.", en: "A heavy single-target lightning strike that heals one third of damage dealt." }, glyph: "ϟ", mana: 29, cooldown: 10, color: "#fce89b", type: "lightning", range: 15, damage: 65, bounces: 0, steal: .33, cost: 3 },
};

export const classUpgrades = {
  warrior: [
    { id: "warrior-guard", cost: 1, name: { he: "עמידת ברזל", en: "Iron Stance" }, desc: { he: "15% פחות נזק מכל פגיעה.", en: "Take 15% less damage from every hit." } },
    { id: "warrior-block", cost: 1, name: { he: "אחיזה יציבה", en: "Firm Grip" }, desc: { he: "חסימה מוצלחת עולה 10 סיבולת במקום 20.", en: "A successful block costs 10 stamina instead of 20." } },
    { id: "warrior-blade", cost: 2, name: { he: "יד החרב", en: "Sword Hand" }, desc: { he: "20% יותר נזק מהתקפות רגילות ומיכולות להב.", en: "Basic attacks and melee abilities deal 20% more damage." } },
    { id: "warrior-counter", cost: 2, name: { he: "מכת נגד", en: "Riposte" }, desc: { he: "אחרי חסימה, המכה הבאה תוך 4 שניות חזקה ב־40%.", en: "After blocking, your next hit within four seconds deals 40% more damage." } },
  ],
  mage: [
    { id: "mage-flow", cost: 1, name: { he: "מעיין כישוף", en: "Arcane Spring" }, desc: { he: "מאנה מתחדשת ב־60% מהר יותר.", en: "Mana regenerates 60% faster." } },
    { id: "mage-economy", cost: 2, name: { he: "השומרת על המאנה", en: "Mana Keeper" }, desc: { he: "יכולות צורכות 20% פחות מאנה.", en: "Abilities cost 20% less mana." } },
    { id: "mage-permafrost", cost: 1, name: { he: "כפור עיקש", en: "Lingering Frost" }, desc: { he: "הקפאה נמשכת שנייה נוספת.", en: "Freezing effects last one second longer." } },
    { id: "mage-chain", cost: 2, name: { he: "שרשרת ברקים", en: "Conductor" }, desc: { he: "ברק יכול לקפוץ לעד שני אויבים נוספים.", en: "Lightning can arc to two extra enemies." } },
  ],
  ranger: [
    { id: "ranger-focus", cost: 1, name: { he: "דיוק הצייד", en: "Hunter's Focus" }, desc: { he: "20% יותר נזק מקליעים וממטח חצים.", en: "Projectiles and arrow volleys deal 20% more damage." } },
    { id: "ranger-run", cost: 1, name: { he: "ריצה חסכונית", en: "Trailrunner" }, desc: { he: "ריצה מהירה צורכת חצי מהסיבולת.", en: "Sprinting drains half as much stamina." } },
    { id: "ranger-range", cost: 2, name: { he: "קשת ארוכה", en: "Long Draw" }, desc: { he: "לקליעים ומטחי חצים יש 4 מטרים נוספים לטווח.", en: "Projectiles and volleys gain four metres of range." } },
    { id: "ranger-breath", cost: 2, name: { he: "נשימת הצייד", en: "Hunter's Rhythm" }, desc: { he: "כל פגיעה מקליע או ממטח מחזירה 6 סיבולת.", en: "Each projectile or volley hit restores six stamina." } },
  ],
  shadow: [
    { id: "shadow-edge", cost: 1, name: { he: "להב מדויק", en: "Keen Edge" }, desc: { he: "תוספת 15 נקודות אחוז לסיכוי למכה קריטית.", en: "Gain 15 percentage points of critical hit chance." } },
    { id: "shadow-footwork", cost: 1, name: { he: "צעדי צל", en: "Shadow Footwork" }, desc: { he: "התחמקות עולה 12 סיבולת ומתחדשת אחרי 1.2 שניות.", en: "Dodging costs 12 stamina and recovers in 1.2 seconds." } },
    { id: "shadow-leech", cost: 2, name: { he: "רעב הצל", en: "Shadow Hunger" }, desc: { he: "מכה קריטית מחזירה 20% מהנזק כחיים.", en: "Critical hits heal you for 20% of the damage dealt." } },
    { id: "shadow-finish", cost: 2, name: { he: "סוף מהיר", en: "Quick Finish" }, desc: { he: "25% יותר נזק נגד אויבים מתחת ל־30% חיים.", en: "Deal 25% more damage to foes below 30% health." } },
  ],
  spellknight: [
    { id: "spellknight-ward", cost: 1, name: { he: "שריון רונות", en: "Rune Armor" }, desc: { he: "מגנים קסומים מחזיקים 3 שניות נוספות.", en: "Magical shields last three seconds longer." } },
    { id: "spellknight-mana", cost: 1, name: { he: "מאנה מהמגן", en: "Mana Guard" }, desc: { he: "חסימה מוצלחת מחזירה 8 מאנה.", en: "A successful block restores eight mana." } },
    { id: "spellknight-barrier", cost: 2, name: { he: "מעטפת רונות", en: "Runic Barrier" }, desc: { he: "מגן קסום סופג 70% מהנזק במקום 58%.", en: "Magical shields absorb 70% damage instead of 58%." } },
    { id: "spellknight-haste", cost: 2, name: { he: "דופק הרונות", en: "Runic Tempo" }, desc: { he: "זמן הטעינה של כל יכולת קצר ב־20%.", en: "All ability cooldowns are 20% shorter." } },
  ],
};

export const skillCosts = {
  cleave: 1, shield: 1, shockwave: 2, mend: 1, blink: 2,
  fireball: 1, frost: 1, lightning: 2, ward: 2, heal: 2,
  arrow: 1, volley: 2, snare: 1, shade: 2,
  bastion: 2, whiteout: 2, hawkeye: 2, nightstep: 2, stormguard: 2,
  shieldBash: 1, secondWind: 2, finishingBlow: 3,
  emberBurst: 1, manaSurge: 2, meteor: 3,
  pierceShot: 1, thornTrap: 2, backflip: 3,
  smokeVeil: 1, soulSiphon: 2, huntersMark: 3,
  sunArc: 1, healingWard: 2, runeDischarge: 3,
};

export const enemies = [
  { id: "mossling", name: { he: "גמדון טחב", en: "Mossling" }, zone: 1, hp: 28, damage: 8, speed: 2.1, xp: 22, gold: 5, color: "#83b772", kind: "goblin" },
  { id: "briar", name: { he: "קוצן יער", en: "Briarling" }, zone: 1, hp: 38, damage: 10, speed: 1.9, xp: 28, gold: 6, color: "#bd9561", kind: "plant" },
  { id: "fae", name: { he: "עש פיות", en: "Glimmer Moth" }, zone: 1, hp: 22, damage: 7, speed: 3.1, xp: 25, gold: 8, color: "#d18ed1", kind: "fae" },
  { id: "goblin", name: { he: "פשטן ירוק", en: "Green Goblin" }, zone: 1, hp: 46, damage: 11, speed: 2.5, xp: 32, gold: 8, color: "#81ac61", kind: "goblin" },
  { id: "skeleton", name: { he: "שלד מהדהד", en: "Echo Skeleton" }, zone: 2, hp: 54, damage: 13, speed: 2.3, xp: 38, gold: 10, color: "#d0cbb7", kind: "skeleton" },
  { id: "wisp", name: { he: "רוח תועה", en: "Lost Wisp" }, zone: 2, hp: 30, damage: 10, speed: 3, xp: 36, gold: 12, color: "#7ad9dd", kind: "wisp" },
  { id: "golem", name: { he: "גולם צור", en: "Flint Golem" }, zone: 2, hp: 98, damage: 19, speed: 1.35, xp: 58, gold: 14, color: "#9b9990", kind: "golem" },
  { id: "delveguard", name: { he: "שומר מעמקי המערה", en: "Delve Guardian" }, zone: 2, hp: 215, damage: 20, speed: 1.8, xp: 165, gold: 58, color: "#70b9b8", kind: "boss", boss: true },
  { id: "gale", name: { he: "זקיף הרוחות", en: "Gale Sentinel" }, zone: 3, hp: 240, damage: 19, speed: 2.35, xp: 180, gold: 65, color: "#9bd5e2", kind: "boss", boss: true },
  { id: "harpy", name: { he: "דורס פסגות", en: "Rime Harrier" }, zone: 3, hp: 68, damage: 15, speed: 3.2, xp: 50, gold: 13, color: "#c9e0e0", kind: "fae" },
  { id: "wraith", name: { he: "צל חיוור", en: "Pale Wraith" }, zone: 4, hp: 72, damage: 16, speed: 2.7, xp: 58, gold: 16, color: "#8f8fb8", kind: "wisp" },
  { id: "knight", name: { he: "אביר צללים", en: "Umbral Knight" }, zone: 4, hp: 270, damage: 22, speed: 2, xp: 220, gold: 90, color: "#77758b", kind: "boss", boss: true },
  { id: "mage", name: { he: "מכשף אבק", en: "Ashen Adept" }, zone: 4, hp: 82, damage: 18, speed: 1.8, xp: 66, gold: 20, color: "#b688a8", kind: "wizard" },
  { id: "oracle", name: { he: "נביאה עתיקה", en: "Echo Oracle" }, zone: 5, hp: 300, damage: 23, speed: 2.1, xp: 260, gold: 115, color: "#ebce89", kind: "boss", boss: true },
  { id: "sentinel", name: { he: "שומר אבן", en: "Temple Sentinel" }, zone: 5, hp: 100, damage: 19, speed: 1.7, xp: 82, gold: 22, color: "#b9a881", kind: "golem" },
  { id: "drake", name: { he: "דרקון אפר", en: "Cinder Drake" }, zone: 6, hp: 112, damage: 22, speed: 2.7, xp: 100, gold: 30, color: "#dc805e", kind: "drake" },
  { id: "mordrak", name: { he: "מורדראק", en: "Mordrak" }, zone: 6, hp: 560, damage: 28, speed: 2.3, xp: 650, gold: 250, color: "#d47de0", kind: "boss", boss: true },
];

import {services} from "./services.js";
export const npcs = [
  { id: "elder", zone: 0, name: { he: "מיראל, ראשת הכפר", en: "Mirael, the Elder" }, color: "#e3b27f", kind: "npc", dialog: { he: ["הגעת בדיוק בזמן, נושאת האור. חמשת הגבישים דועכים, והלילה כבר בפתח.", "הדרך לא תיבחן בכוח בלבד. הקשיבי למקומות האלה; הם זוכרים יותר מאיתנו."], en: ["You arrived just in time, lightbearer. The five crystals are fading, and night is closing in.", "Strength alone will not see you through. Listen to these places; they remember more than we do."] } },
  { id: "trader", zone: 1, name: { he: "טובן, סוחר הדרכים", en: "Tovan, the Road Merchant" }, color: "#d59a60", kind: "shop", dialog: { he: ["היער שינה את שביליו מאז שנגנב הגביש. הסימנים הישנים עדיין שם, מתחת לטחב.", "קחִי את מפת המערה שלי. והפעם אצא לדרך רק אחרי שאארוז את כל השיקויים."], en: ["The woods changed their paths when the crystal was stolen. The old marks are still here, under the moss.", "Take my cave map. This time I'll leave only after I pack every last tonic."] } },
  { id: "spirit", zone: 5, name: { he: "שומרת הזיכרון", en: "Keeper of Memory" }, color: "#9de5d9", kind: "spirit", dialog: { he: ["הגבישים לא נועדו לכלוא חושך. הם קשרו את הכאב של מורדראק לכס המלכות.", "הוא היה השומר הראשון. השיבי לו את שמו, ורק אז הניפי את הלהב."], en: ["The crystals were never meant to imprison darkness. They bound Mordrak's grief to the throne.", "He was the first guardian. Give him back his name before you raise your blade."] } },
  { id: "blacksmith", zone: 0, name: { he: "אילן הנפח", en: "Ilan the Smith" }, color: "#d47954", kind: "shop" },
  { id: "apothecary", zone: 0, name: { he: "נימה הרוקחת", en: "Nima the Apothecary" }, color: "#89bd91", kind: "shop" },
  { id: "board", zone: 0, name: { he: "לוח ההרפתקנים", en: "Wayfarer's Board" }, color: "#deb960", kind: "board" },
  { id: "scout", zone: 1, name: { he: "ליה הסיירת", en: "Leah the Scout" }, color: "#83b67d", kind: "npc" },
  { id: "miner", zone: 2, name: { he: "פֶּר, חוצב המערה", en: "Per, the Delve Digger" }, color: "#c6ab82", kind: "npc" },
  { id: "alchemist", zone: 2, name: { he: "סֶרֶן, האלכימאי", en: "Seren, the Alchemist" }, color: "#8de4cb", kind: "shop" },
  { id: "guide", zone: 3, name: { he: "רואן, מורה הדרך", en: "Rowan the Guide" }, color: "#a1c6d3", kind: "npc" },
  { id: "archivist", zone: 4, name: { he: "הארכיונאית אליס", en: "Elyse the Archivist" }, color: "#b697bd", kind: "npc" },
  { id:"gardener", zone:0, kind:"npc", color:"#8be797", name:{he:"אורה הגננית",en:"Ora the Gardener"} },
  { id:"scribe", zone:0, kind:"npc", color:"#ac84ed", name:{he:"ליר הקוסמת",en:"Lir the Mage"} },
  { id:"trainer", zone:0, kind:"npc", color:"#cb854a", name:{he:"ארז המאמן",en:"Erez the Trainer"} },
  { id:"toolmaker", zone:0, kind:"npc", color:"#6db6ad", name:{he:"עדי בונת הכלים",en:"Adi the Toolmaker"} },
].map(n=>services[n.id]?{...n,x:services[n.id].x,z:services[n.id].z}:n);

const SIDE_TITLES = {
  herbs: ["עשבי מרפא", "A Healing Hand"], mosslings: ["פינוי השביל", "Clear the Trail"], scout: ["הודעת הסיירת", "A Scout's Message"], fireflies: ["אבק פיות", "Glimmer Dust"],
  bones: ["מנוחת השלדים", "Restless Bones"], miner: ["האור החסר", "A Missing Lantern"], gems: ["אוצר המערה", "Delve Riches"], harriers: ["דורסי הפסגה", "Wings Over the Pass"],
  guide: ["מפת הרוחות", "The Wind Map"], wraiths: ["צללים ללא שם", "Nameless Shadows"], archive: ["דפי האבק", "Pages from the Past"], ash: ["אש תחת אבן", "Embers Under Stone"],
  sentinels: ["שומרי המקדש", "Guardians at Rest"], echo: ["הדים עתיקים", "Ancient Echoes"], drakes: ["קן הדרקונים", "Cinder Nest"],
  "brew-healing": ["תרופה לדרך", "Remedy for the Road"], "brew-ward": ["מגן לעומק", "A Ward for the Deep"],
};

export const sideQuests = [
  ["herbs", 1, "collect", "herb", 3, 60, 20], ["mosslings", 1, "kill", "mossling", 4, 70, 24],
  ["scout", 1, "talk", "scout", 1, 65, 22], ["fireflies", 1, "collect", "mote", 2, 75, 28],
  ["bones", 2, "kill", "skeleton", 4, 90, 34], ["miner", 2, "talk", "miner", 1, 95, 35],
  ["gems", 2, "collect", "shard", 3, 105, 40], ["harriers", 3, "kill", "harpy", 3, 115, 44],
  ["guide", 3, "talk", "guide", 1, 100, 38], ["wraiths", 4, "kill", "wraith", 3, 135, 50],
  ["archive", 4, "talk", "archivist", 1, 125, 48], ["ash", 4, "kill", "mage", 3, 150, 58],
  ["sentinels", 5, "kill", "sentinel", 4, 165, 64], ["echo", 5, "collect", "relic", 4, 175, 70],
  ["drakes", 6, "kill", "drake", 3, 220, 90],
  ["brew-healing", 1, "brew", "healing-draught", 1, 90, 40], ["brew-ward", 4, "brew", "frost-ward", 1, 180, 75],
].map(([id, zone, kind, target, count, xp, gold]) => ({ id, zone, kind, target, count, xp, gold, title: { he: SIDE_TITLES[id][0], en: SIDE_TITLES[id][1] } }));

export const itemNames = {
  herb: { he: "עשב אור ירח", en: "Moonleaf" }, mote: { he: "אבקת פיות", en: "Glimmer Dust" }, shard: { he: "רסיס גביש", en: "Crystal Shard" }, potion: { he: "שיקוי חיים", en: "Health Tonic" },
  sword: { he: "להב השחר", en: "Dawnblade" }, cloak: { he: "גלימת המשוטטת", en: "Wayfarer's Mantle" }, relic: { he: "שריד עתיק", en: "Ancient Relic" }, ore: { he: "עפרת כוכב", en: "Star Ore" },
};

export const rarity = [
  { id: "common", he: "רגיל", en: "Common", color: "#d8d5c6" }, { id: "uncommon", he: "לא נפוץ", en: "Uncommon", color: "#7fd09d" },
  { id: "rare", he: "נדיר", en: "Rare", color: "#75aaff" }, { id: "epic", he: "אפי", en: "Epic", color: "#c48dff" }, { id: "legendary", he: "אגדי", en: "Legendary", color: "#ffcb6e" },
];

export const skillsByJob = {
  warrior: ["cleave", "shield", "shockwave", "mend", "blink"], mage: ["fireball", "frost", "lightning", "ward", "heal"],
  ranger: ["arrow", "volley", "snare", "mend", "blink"], shadow: ["shade", "blink", "frost", "ward", "cleave"],
  spellknight: ["cleave", "fireball", "ward", "shockwave", "heal"],
};
