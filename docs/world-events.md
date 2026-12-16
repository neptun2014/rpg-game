# אירועים שמשנים את העולם

האירוע הראשון הוא פעמון האפר ב־[haven.js](../web/game/haven.js). המנגנון המשותף נמצא ב־[world-events.js](../web/game/world-events.js).

## הוספת אירוע

1. יוצרים מודול ב־`web/game` ומוסיפים את ההגדרה שלו לרשימת `worldEvents`. לכל אירוע מזהה קבוע משלו. לא מחליפים מזהה שכבר נכנס לשמירות.
2. מגדירים שלב התחלתי ב־`initial` ומעברים מותרים ב־`next`. שלב סופי מקבל אובייקט ריק.
3. ב־`sites(g)` מחזירים את המקומות הזמינים כרגע, עם מזהה, שם בשתי השפות, אזור וקואורדינטות. מקום שלא התגלה צריך להישאר מחוץ לרשימה. המנוע מוסיף את המקומות למפה, למפה הקטנה ולאינטראקציות באזור המתאים. בלי `eventArt` מוצגת דמות רגילה.
4. ב־`story(g)` מחזירים `title, hint, detail, zone, active, done` בשפת המשחק. אפשר להחזיר `null` כדי להסתיר את האירוע. חץ הניווט מצביע על המקום הראשון, או על היעד שמחזירה `goal(g)`. רק אירוע אחד במעקב בכל רגע.
5. ב־`talk(g,npc)` מציגים את הדיאלוג הקיים. ערך הפעולה הוא `event:<id>:<choice>`. ב־`choose(g,choice)` בודקים שלב, אזור, מרחק ומשאבים לפני שינוי. סגירה או ביטול אינם בחירה.
6. אחרי מעבר חוקי בלבד מעניקים תגמול וקוראים ל־`g.events.commit(message)` לעדכון התושבים, הסרגל והשמירה. גם שינויים חלקיים כמו תיקון מבנה אחד צריכים להישמר.

## דוגמה לשלד של אירוע

```js
export const crossing = {
  id: "crossing",
  initial: "closed",
  next: { closed: { repair: "open" }, open: {} },
  sites(g) {
    if (g.events.states.crossing.phase === "open") return [];
    return [{ id:"bridge-keeper", kind:"npc", zone:1, x:4, z:12,
      name:{he:"שומרת הגשר", en:"Bridge keeper"} }];
  },
  talk(g,npc) {
    const he = g.lang() === "he";
    g.dialogue = true;
    g.emit({type:"dialog", speaker:npc.name[g.lang()], npc,
      body:he?"לעזור בתיקון?":"Help with repairs?",
      choices:[{label:he?"כן":"Yes",action:"event:crossing:repair"},
               {label:he?"אחר כך":"Later",action:"close"}]});
  },
  choose(g,choice) {
    const site = this.sites(g)[0];
    if (!site || g.zoneIndex !== site.zone || !g.near(site,g.player,4.2)) return;
    if (!g.events.advance(this.id,choice)) return;
    g.events.track(this.id,false);
    g.events.commit(g.lang()==="he"?"התיקון הושלם":"Repairs complete");
  }
};
```

זו דוגמה בלבד. היא אינה מוסיפה גשר למפה. תוצאה חזותית קוראת את המצב מתוך `scene.worldEvents` ומציירת רק מה שנראה במסך.

## שמירות, לחימה וביצועים

- בזמן פלישה מציבים ב־`g.events.scenes` לפי מזהה האירוע רשומה עם `actors` ופעולת `update(g,actors,dt)` אופציונלית. הדמויות נראות בעולם ובמפה הקטנה ומחוץ למערכת הקרב עד לבחירה. בכניסה לאזור משחזרים את המיקום לפי זמן הצעדה שנשמר. במעבר לקרב מסירים את הדמויות שמצטרפות לכל גל.
- `save.worldEvents[id]` נשמר עם הדמות בין קמפיינים. `restore(raw,phase)` משחזר שדות נוספים ומטפל בשמירות ישנות. אין לשמור בו הפניות לדמויות, טיימרים או אובייקטי ציור.
- `enter(g)` נקרא בטעינה ובמעבר אזור. אויב עם `eventId` יועבר ל־`kill(g,enemy)` של אותו אירוע. מסמנים אותו כמת ושומרים התקדמות בלי להעניק גם את הפרס הכללי. משתמשים בלולאת הקרב הקיימת.
- `greeting(g,npc)` מוסיף תגובה לשיחה. `discount(save,merchant)` מחזיר שיעור הנחה בין 0 ל־1. תוספת ההנחות של כל האירועים יחד מוגבלת ל־20 נקודות אחוז.
- ב־`tests/progression.mjs` יש דוגמאות לבדיקת שני אירועים במקביל, ביטול, מוות, טעינה, שיקום, פרס חד־פעמי והחלפת קמפיין.
