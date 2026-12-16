// The fate of Haven belongs to the character, outside individual campaign snapshots.
import {pay} from "./attributes.js";

const site=(key,x,z,zone,he,en)=>({id:"haven-"+key,eventArt:key,kind:"npc",x,z,zone,name:{he,en}});
const bell=site("bell",-2,9,0,"פעמון האפר","The Ash Bell");
const east=site("east",17,15,0,"המרפאה השרופה","Burnt infirmary");
const west=site("west",-20,20,0,"בית המשפחות","Family shelter");
const camp=site("camp",-7,-29,1,"מחנה צעיפי האפר","Ashscarves’ camp");
const waves=[
  [[.8,8.5],[-4.8,7.4]],
  [[2.8,11.6],[-4.4,12.2],[-.8,13.2]],
];
const marchDuration=5.8;
const guardPosts=[[3,3],[-6,8]];
const localStores=["blacksmith","apothecary"];
const local=(g,he,en)=>g.lang()==="he"?he:en;

function restore(raw,phase){
  const wave=phase==="defending"&&raw.wave===1?1:0;
  const mask=(1<<waves[wave].length)-1;
  const down=(Number(raw.down)|0)&mask;
  return {
    march:phase==="marching"?Math.min(marchDuration,Math.max(0,Number(raw.march)||0)):0,
    wave,down:phase!=="defending"||down===mask?0:down,
    repaired:phase==="rebuilt"?3:phase==="ruined"?[1,2].includes(raw.repaired)?raw.repaired:0:0,
    claimed:phase==="outlaw"&&raw.claimed===true
  };
}
function havenSites(g){
  const h=g.save.worldEvents.haven, sites=[];
  if(!h)return sites;
  if(h.phase==="outlaw")sites.push(camp);
  if(h.phase==="ruined"){
    if(!(h.repaired&1))sites.push(east);
    if(!(h.repaired&2))sites.push(west);
  }
  sites.push({...bell,eventArt:h.phase==="saved"?"statue":"bell",phase:h.phase,
    name:h.phase==="saved"?{he:"פסל מגיני הייבן",en:"Haven memorial"}:bell.name});
  return sites;
}

function havenDiscount(save,id){
  if(!localStores.includes(id))return 0;
  return save.worldEvents.haven.phase==="saved"?.10:save.worldEvents.haven.phase==="rebuilt"?.05:0;
}

function havenGoal(g){
  const h=g.save.worldEvents.haven;

  if(h.phase==="defending"&&g.zoneIndex===0){
    const alive=g.enemies.filter(e=>e.alive&&e.havenRole==="raider");
    if(alive.length)return alive.reduce((a,b)=>Math.hypot(a.x-g.player.x,a.z-g.player.z)<Math.hypot(b.x-g.player.x,b.z-g.player.z)?a:b);
  }
  return null;
}

function havenStory(g){
  const h=g.save.worldEvents.haven;
  const t=(he,en)=>local(g,he,en);
  let title=bell.name[g.lang()],hint,detail;
  switch(h.phase){
    case "marching":
      title=t("הפלישה להייבן","Invasion of Haven");
      hint=t("הפושטים מתקרבים מדרום!","Raiders approaching from the south!");
      detail=t("צלצול הפעמון הביא את צעיפי האפר לכפר. חכו ליד הפעמון עד שיגיעו לכיכר.","The bell has drawn the Ashscarves into Haven. Wait by the bell until they reach the square.");
      break;
    case "parley":
      title=t("הכיכר מוקפת","Surrounded");
      hint=t("גשו לפעמון ובחרו צד","Choose a side at the bell");
      detail=t("הפושטים מחכים לתשובה. חזרו לפעמון כדי להגן על הייבן, להסתלק או להצטרף אליהם.","The raiders await your answer. Return to the bell to defend Haven, walk away or join them.");
      break;
    case "defending":{
      const left=waves[h.wave].filter((_,i)=>!(h.down&(1<<i))).length;
      title=t("הגנת הייבן","Defend Haven");
      hint=t(`גל ${h.wave+1}/2 · נותרו ${left}`,`Wave ${h.wave+1}/2 · ${left} left`);
      detail=t("הדפו את צעיפי האפר ליד פעמון הכפר. גם אם תיפלו, מי שהבסתם לא יחזור.","Repel the Ashscarves at the bell. Fallen raiders stay down even if you fall.");
      break;
    }
    case "saved":
      title=t("מגיני הייבן","Defenders of Haven");
      hint=t("פסל בכיכר · הנחה נוספת של 10%","Memorial · extra 10% off");
      detail=t("התושבים הציבו פסל בדמותך במקום הפעמון. אילן ונימה מעניקים הנחה קבועה בחנויות שלהם.","Your likeness stands where the bell once hung. Ilan and Nima have lowered their shop prices for you.");
      break;
    case "ruined":
      title=t("בית אחרי בית","House by house");
      hint=t(`שיקום ${h.repaired?1:0}/2 · `+(h.repaired&1?"הבית בדרום־מערב":"המרפאה בדרום־מזרח"),`Rebuild ${h.repaired?1:0}/2 · `+(h.repaired&1?"SW shelter":"SE infirmary"));
      detail=t("הפשיטה הסתיימה ושני בתים נשרפו. הביאו שני שיקויי ריפוי למרפאה ועץ שחר אחד לבית המשפחות. אפשר לשלם 25 זהב בכל אתר במקום להביא אספקה.","Two buildings burned. Bring two basic health tonics to the infirmary and one Dawnwood to the shelter, or pay 25 gold at each site.");
      break;
    case "rebuilt":
      title=t("הייבן קמה מהאפר","Haven rises");
      hint=t("שני הבתים שוקמו · הנחה נוספת של 5%","Both houses restored · extra 5% off");
      detail=t("הגגות החדשים מעוטרים בדגלים ירוקים. אילן ונימה מעניקים לך הנחה קבועה בחנויות.","Green pennants fly from the new roofs. Ilan and Nima offer a permanent discount.");
      break;
    case "outlaw":
      title=t("צעיף של אפר","An ash scarf");
      hint=g.maxZone<1?t("פתחו את היער בעלילה כדי להגיע למחנה","Unlock the forest to reach camp"):t("מחנה בצפון יער הלחישות","Camp in northern Wildwood");
      detail=t("השומרים רודפים אחריך בכל חזרה לכפר. המחנה נמצא משמאל לשביל בצפון היער. "+(h.claimed?"אפשר לנוח שם תמורת 12 זהב.":"חלקך בשלל מחכה לך שם."),"Guards pursue you each time you return to Haven. Find camp west of the northern forest trail. "+(h.claimed?"Rest there for 12 gold.":"Your share awaits."));
      break;
    default:
      hint=t("הייבן · מדרום למזרקה","Haven · south of the fountain");
      detail=t("צעיפי האפר מחכים לאות מחוץ לכפר. צלצול בפעמון יזמין אותם לפלוש להייבן. כשהם יגיעו לכיכר תוכלו לבחור צד.","The Ashscarves await a signal outside the village. Ringing the bell will bring them into Haven. Choose a side once they reach the square.");
  }
  return {title,hint,detail,zone:h.phase==="outlaw"?1:0,
    active:["marching","parley","defending","ruined","outlaw"].includes(h.phase)&&!h.claimed,
    done:h.phase==="saved"||h.phase==="rebuilt"||h.claimed};
}

function uniform(guard,i){
  return {kind:"haven",havenRole:guard?"guard":"raider",
    id:guard?"haven-guard":i===2?"ash-chief":i===1?"ash-seer":"ash-thief",
    color:guard?"#488def":i===1?"#ae64cd":i===2?"#ff9531":"#dc3948"};
}

function toll(g){
  g.sound(392,1.15);g.sound(793,.62);g.sound(1168,.25);
  g.spawnRing(bell.x,bell.z,"#ffca58");
}

// Follow the southern road, then fan out. Only elapsed game time needs saving.
function formation(actors,time){
  for(const a of actors){
    const [x,z]=waves[a.wave][a.index];
    const lane=a.index===2?0:a.index===1?-1:1;
    const progress=Math.min(1,time/(4+a.wave*.8+(a.index===2?.4:0)));
    const spread=Math.max(0,(progress-.55)/.45);
    a.marching=progress<1;
    const start=24+a.wave*3+(a.index===2?2:0);
    a.z=start+(z-start)*progress;
    const road=2*Math.sin(.075*a.z)+lane*1.1;
    a.x=road+(x-road)*spread;
    a.yaw=Math.atan2(a.marching?x-a.x:bell.x-a.x,a.marching?-2:bell.z-a.z);
  }
}

function march(g,actors,dt){
  const h=g.save.worldEvents.haven;
  const previous=h.march;
  h.march=Math.min(marchDuration,previous+dt);
  if((previous<1&&h.march>=1)||(previous<2&&h.march>=2))toll(g);
  formation(actors,h.march);
  if(h.march<marchDuration||!g.events.advance("haven","arrive"))return;
  g.events.scenes.get("haven").update=null;
  h.march=0;
  g.audioCue("danger");
  const nearby=g.near(bell,g.player,4.2);
  g.events.commit(nearby?null:havenStory(g).hint);
  if(nearby)havenTalk(g,bell);
}

// The second rank stays in view while the first fights.
function muster(g){
  if(g.zoneIndex!==0)return;
  const h=g.save.worldEvents.haven, guard=h.phase==="outlaw";
  const marching=h.phase==="marching";
  const reserve=h.phase==="defending"&&h.wave===0;
  if(marching||h.phase==="parley"||reserve){
    const actors=[];
    waves.forEach((positions,wave)=>{
      if(reserve&&wave===0)return;
      positions.forEach((_,index)=>actors.push({...uniform(false,index),role:"enemy",wave,index}));
    });
    formation(actors,marching?h.march:marchDuration);
    g.events.scenes.set("haven",{actors,update:marching?march:null});
  }else g.events.scenes.delete("haven");
  if(!guard&&h.phase!=="defending")return;
  const positions=guard?guardPosts:waves[h.wave];
  const level=Math.min(20,Math.max(1,g.save.level));
  positions.forEach(([x,z],i)=>{
    if(!guard&&(h.down&(1<<i)))return;
    const captain=!guard&&i===2, caster=!guard&&i===1;
    const hp=Math.round((36+level*7)*(captain?1.65:caster?.78:1));
    const role=guard?"guard":"raider";
    const key=`haven:${role}:${h.wave}:${i}`;
    if(g.enemies.some(e=>e.key===key))return;
    const name=guard?{he:"משמר הייבן",en:"Haven guard"}:captain?{he:"רון, ראש הפושטים",en:"Ron, raid chief"}:
      caster?{he:"לוחשת האפר",en:"Ash whisperer"}:{he:"שודד צעיפי האפר",en:"Ash raider"};
    g.enemies.push({...uniform(guard,i),
      eventId:"haven",havenIndex:i,key,name,x,z,hp,maxHp:hp,zone:0,
      attackPattern:captain?["cleave","slam","dive"]:caster?["bolt","burst"]:["strike","cleave"],
      damage:Math.round((8+level*1.4)*(captain?1.25:1)),speed:caster?1.95:guard?2.65:2.4,
      alive:true,xp:0,gold:0,cooldown:1+i*.4,patrol:0,frozen:0,phase:1,yaw:0});
  });
}

function havenKill(g,enemy){
  if(!enemy.alive||!g.enemies.includes(enemy))return;
  enemy.alive=false;
  g.spawnBurst(enemy.x,enemy.z,enemy.color,8);
  if(g.lockedEnemy===enemy.key)g.lockedEnemy=null;
  const h=g.save.worldEvents.haven;
  if(enemy.havenRole!=="raider"||h.phase!=="defending")return;
  h.down|=1<<enemy.havenIndex;
  if(h.down===(1<<waves[h.wave].length)-1){
    if(h.wave===0){
      h.wave=1;h.down=0;muster(g);
      g.toast(local(g,"ראש הפושטים הגיע! גל שני","The raid chief is here! Second wave"),"warning");
      g.audioCue("danger");
    }else{
      if(!g.events.advance("haven","victory"))return;
      h.wave=0;h.down=0;
      g.events.track("haven",false);
      g.save.gold+=65;
      g.audioCue("reward");g.spawnRing(bell.x,bell.z,"#ffd15c");
      return g.events.commit(local(g,"הייבן ניצלה! פסל בכיכר, 65 זהב והנחה של 10%","Haven saved! Memorial, 65 gold and 10% off"));
    }
  }
  g.emitHud();g.autosave();
}

function havenTalk(g,npc,confirm){
  const t=(he,en)=>local(g,he,en);
  const h=g.save.worldEvents.haven, story=havenStory(g);
  let speaker=npc.name[g.lang()],body=story.detail;
  const choices=[];
  function add(id,he,en){choices.push({action:"event:haven:"+id,label:t(he,en)})}
  if(npc.id===bell.id&&h.phase==="waiting"){
    add("ring","לצלצל בפעמון","Ring the bell");
  }else if(npc.id===bell.id&&h.phase==="parley"){
    if(confirm==="leave"){
      body=t("אם תעזבו עכשיו, המרפאה ובית המשפחות יישרפו. תוכלו לשקם את שניהם, אבל לא לחזור לקרב הזה.","Leaving now will cost the infirmary and shelter. You can rebuild them, but cannot replay this battle.");
      add("leave","להסתלק ולהשאיר את הכפר לגורלו","Abandon the village");
    }else if(confirm==="join"){
      body=t("הצעיף שלנו פותח את המחנה ביער. משמר הייבן ירדוף אחריך בכל ביקור. הברית קבועה.","Our scarf grants camp access in the forest. Guards will hunt you on every visit to Haven. This pact is permanent.");
      add("join","להישבע לצעיפי האפר","Swear the oath");
    }else if(confirm==="defend"){
      body=t("תחילה יתקפו השניים שבחזית, ואז ראש הפושטים ושני מלוויו. ניצחון יזכה אותך בפסל, ב־65 זהב ובהנחה קבועה של 10% אצל אילן ונימה.","The front two attack first, then the chief and his two escorts. Win a memorial, 65 gold and 10% off at Ilan’s and Nima’s.");
      add("defend","להתחיל בקרב","Fight for Haven");
    }else{
      speaker=t("ליר, שומרת הפעמון","Lir, bell keeper");
      body=t("הם שמעו את הפעמון! רון ואנשיו כבר בכיכר. הם דורשים את כל התרופות, והמרפאה מלאה בילדים. מה נעשה?","They heard the bell! Ron and his raiders are in the square. They demand all our medicine, but the infirmary is full of children. What do we do?");
      add("ask-defend","להגן על הייבן","Defend Haven");
      add("ask-leave","להסתלק","Walk away");
      add("ask-join","להצטרף לשודדים","Join the raiders");
    }
  }else if(npc.id===camp.id){
    if(!h.claimed){
      body=t("השלל מתחלק פעם אחת. מה תיקחו למסע?","One share per scarf. What will you take?");
      add("gold","90 זהב","90 gold");add("supplies","3 שיקויי ריפוי ו־2 רסיסי גביש","3 tonics and 2 shards");
    }else{
      body=t("המדורה עדיין חמה. מנוחה תמלא חיים ומאנה.","The fire is warm. Rest to refill health and mana.");
      add("rest","לנוח תמורת 12 זהב","Rest for 12 gold");
    }
  }else if(npc.id===east.id||npc.id===west.id){
    const clinic=npc.id===east.id;
    body=clinic?t("נימה טיפלה בפצועים ברחוב כל הלילה. צריך למלא את ארון התרופות מחדש.","Nima spent the night tending the injured in the street. The medicine cabinet needs restocking."):
      t("הקורות קרסו בגשם. עץ שחר יחזיק את הגג החדש. אפשר לאסוף אותו מדרום־מזרח לכפר.","The beams collapsed in the rain. Dawnwood from southeast of the village will hold a new roof.");
    if(clinic)add("east","למסור 2 שיקויי ריפוי","Deliver 2 tonics");
    else add("west","למסור עץ שחר אחד","Deliver 1 Dawnwood");
    add(npc.eventArt+"-pay","לממן את השיקום · 25 זהב","Fund repairs · 25 gold");
  }else if(h.phase==="saved"){
    body=t("על האבן חקוק השם "+g.save.name+". כאן נשמע הפעמון האחרון, וכאן נעצרו צעיפי האפר.","The stone bears the name "+g.save.name+". Here the last bell rang and the Ashscarves fell.");
  }
  choices.push({label:confirm?t("לבטל בלי לבחור","Cancel without choosing"):t("לסגור","Close"),action:"close"});
  g.dialogue=true;
  g.emit({type:"dialog",speaker,body,choices,npc});
}

function havenAction(g,id){
  const h=g.save.worldEvents.haven,s=g.save,t=(he,en)=>local(g,he,en);
  if(g.defeated)return;
  const near=site=>g.zoneIndex===site.zone&&g.near(site,g.player,4.2);
  const short=()=>g.toast(t("חסרים חומרים או זהב","Not enough supplies or gold"),"warning");
  if(h.phase==="waiting"&&near(bell)&&id==="ring"){
    if(!g.events.advance("haven","ring"))return;
    g.events.track("haven");
    muster(g);toll(g);
    return g.events.commit(havenStory(g).hint);
  }
  if(h.phase==="parley"&&near(bell)){
    if(["ask-leave","ask-join","ask-defend"].includes(id))return havenTalk(g,bell,id.slice(4));
    if(!g.events.advance("haven",id))return;
    g.events.track("haven",id!=="join"||g.maxZone>=1);
    muster(g);
    g.audioCue(id==="leave"?"defeat":"danger");
    g.spawnRing(bell.x,bell.z,id==="defend"?"#ffce55":"#de4c44");
    return g.events.commit(havenStory(g).hint);
  }
  if(h.phase==="ruined"){
    const clinic=id==="east"||id==="east-pay";
    if(!clinic&&id!=="west"&&id!=="west-pay")return;
    const bit=clinic?1:2;
    if(h.repaired&bit||!near(clinic?east:west))return;
    if(!(id.endsWith("-pay")?pay(s,25):pay(s,0,clinic?["potion","potion"]:["metal:1"])))return short();
    h.repaired|=bit;
    if(h.repaired===3){g.events.advance("haven","repair");g.events.track("haven",false)}
    g.audioCue("reward");g.spawnBurst(g.player.x,g.player.z,"#7ef3b1");
    return g.events.commit(havenStory(g).hint);
  }
  if(h.phase==="outlaw"&&near(camp)){
    if(id==="rest"&&h.claimed){
      if(s.hp>=g.maxHp()&&s.mp>=g.maxMp())return g.toast(t("החיים והמאנה מלאים","Already rested"));
      if(!pay(s,12))return short();
      s.hp=g.maxHp();s.mp=g.maxMp();
    }else if(!h.claimed&&(id==="gold"||id==="supplies")){
      if(id==="gold")s.gold+=90;
      else{s.inventory.potion+=3;s.inventory.shard+=2}
      h.claimed=true;g.events.track("haven",false);
    }else return;
    g.audioCue("reward");
    g.events.commit(id==="rest"?t("החיים והמאנה חודשו","Health and mana restored"):t("קיבלת את חלקך בשלל","Your share is yours"));
  }
}

function havenGreeting(g,npc){
  if(!["elder","blacksmith","apothecary"].includes(npc.id))return "";
  switch(g.save.worldEvents.haven.phase){
    case "saved":return local(g,"בזכותך הפעמון שותק. כאן תמיד יזכרו מי הגן עלינו.","The bell is silent thanks to you. We remember our defender.");
    case "ruined":return local(g,"הלילה ישנו ברחוב. עוד ידיים יעזרו לנו לשקם את הבתים.","We slept in the street last night. Can you help us rebuild?");
    case "outlaw":return local(g,"אני מזהה את הצעיף הזה. השומרים כבר בדרך.","I know that scarf. The watch is coming.");
    case "rebuilt":return local(g,"הילדים שוב ישנים תחת גג. הפעם נשמור יחד.","The children have a roof again. We keep watch together now.");
    default:return "";
  }
}


export const havenEvent={
  id:"haven",initial:"waiting",
  next:{
    waiting:{ring:"marching"},marching:{arrive:"parley"},
    parley:{defend:"defending",leave:"ruined",join:"outlaw"},
    defending:{victory:"saved"},ruined:{repair:"rebuilt"},
    saved:{},rebuilt:{},outlaw:{}
  },
  restore,sites:havenSites,story:havenStory,goal:havenGoal,
  talk:havenTalk,choose:havenAction,enter:muster,kill:havenKill,
  greeting:havenGreeting,discount:havenDiscount
};
