const mixing = ["alchemy"];
const tools = ["gather"];
export const services = {
  blacksmith: {
    x:10,z:4,type:"smith",tabs:["forge","gear"],
    tip:["בחרו סוג ציוד וארבעה חומרים. אפשר לקנות את החסר בלחיצה על ＋. אחרי החישול לחצו על לבישה. הביאו אליי ציוד שחוק לתיקון.",
         "Pick a gear type and four materials. Buy missing parts with ＋. Equip the finished item and bring it back for repairs when it wears down."]
  },
  apothecary: {
    x:13,z:0,type:"market",tabs:mixing,
    tip:["קנו או אספו שני מרכיבים שונים, למשל עלה ירח ופטריית טל. סמנו אותם ובחרו ערבוב לשיקוי פשוט או מחקר לבחירת התוצר והעוצמה.",
         "Buy or gather two different ingredients, such as moonleaf and dewcap. Select both and mix a simple potion or choose Research to control the product and potency."]
  },
  scribe: {
    x:-5,z:15,type:"spellcraft",tabs:["spells"],
    tip:["בחרו יסוד, צורה והתנהגות. בדקו כמה מאנה יעלה הלחש, שמרו אותו ב־12 זהב ובחרו לו מקום בסרגל הכוחות.",
         "Pick an element, shape and behavior. Check the mana cost, save the spell for 12 gold and equip it in a power slot."]
  },
  trainer: {
    x:-5,z:23,type:"training",tabs:["paths"],
    tip:["מרמה 2 אפשר לבחור התמחות בחינם. החלפה עולה 65 זהב. אפשר גם לאפס מיומנויות כדי לקבל בחזרה נקודות ולהשקיע אותן מחדש.",
         "Choose your first path for free at level 2. Switching costs 65 gold. Reset skills to recover your points and spend them again."]
  },
  toolmaker: {
    x:10,z:13,type:"tools",tabs:tools,
    tip:["אספו צמחים ומחצבים ממקורות זוהרים. שדרגו אצלי את כלי האיסוף כדי לקבל יבול כפול בתדירות גבוהה יותר.",
         "Harvest glowing plants and ore. Upgrade your gathering tool here to get double yields more often."]
  },
  gardener: {
    x:4,z:16,type:"market",tabs:["nursery"],
    tip:["הביאו שני עשבים ו־25 זהב כדי לשקם את המשתלה. אחרי השיקום תוכלו לקנות כאן שיקויים.","Bring two herbs and 25 gold to restore the nursery. Afterwards you can buy tonics here."]
  },
  miner: {
    x:-9,z:-5,type:"tools",tabs:tools,
    tip:["גם במערה אפשר לשדרג את כלי האיסוף. חפשו סלעים נוצצים וחזרו אליהם אחרי שיתחדשו.",
         "Upgrade gathering tools here in the cave. Look for sparkling rocks and return when they replenish."]
  },
  alchemist: {
    x:14,z:-5,type:"market",tabs:mixing,
    tip:["במעבדה שלי תוכלו לשחזר ניסוי מהיומן. בחרו תוצר ודגש, אזנו את האנרגיה והכינו את התערובת.",
         "Recall ingredients from your research log here. Pick a product and focus, balance the energy and brew."]
  }
};
export const serviceLabels = {
  nursery:["שיקום המשתלה","Restore the nursery"],
  forge:["חישול ציוד חדש","Forge new equipment"],gear:["תיקון ושיפור ציוד","Repair & upgrade gear"],
  alchemy:["רקיחה ומחקר","Brewing & research"],spells:["יצירת לחשים","Spellcraft"],
  paths:["התמחות ואיפוס מיומנויות","Training & skill reset"],gather:["שיפור כלי איסוף","Upgrade gathering tools"]
};
export function nearService(g,tab,id) {
  return g.npcs.some(n=>(!id||n.id===id)&&services[n.id]?.tabs.includes(tab)&&g.near(g.player,n,4.4));
}
