/* Tiny, hand-drawn indexed sprites. Combine runs by colour so even the full
   skill catalogue only needs a handful of SVG nodes per illustration. */
function stamp(rows, palette, name, unit=16) {
  const paths = {};
  rows.forEach((row,y)=>{
    for(let x=0;x<row.length;){
      const tone=row[x], start=x++;
      while(row[x]===tone)x++;
      if(palette[tone])paths[tone]=(paths[tone]||"")+`M${start} ${y}h${x-start}v1H${start}z`;
    }
  });
  return `<svg class="${name}" viewBox="0 0 ${unit} ${rows.length}" aria-hidden="true" shape-rendering="crispEdges">${Object.entries(paths).map(([tone,d])=>`<path fill="${palette[tone]}" d="${d}"/>`).join("")}</svg>`;
}

const seal=stamp([
"............K............",
"........KKKGGGKKK........",
"......KGWWWGPGWWWGK......",
".....KGGGGGKPKGGGGGK.....",
"....KWGGKKKKKKKKDGGGK....",
"...KWGGK....W....KDGGK...",
"..KWGGK....WKS....KDGGK..",
"..KWGK....WWKSA....KDGG..",
".KWGGK...WWCKSAA...KDG GK.".replace(" ",""),
".KWGK...WWCCKSAAA...KDGK.",
".KWGK..WCCCTKSAABB..KDGK.",
".KDK..WCCCTTKSAABBB..KDK.",
"KPGPK.WCCTTTKTABBBB.KPGPK",
".KDK..WATTTTKTTBBBD..KDK.",
".KWGK..SATTTKTTBBD..KDGK.",
".KWGK...SATTKTTBD...KDGK.",
".KWGGK...SATKTBD...KDG GK.".replace(" ",""),
"..KGGK....SAKBD....KDGG..",
"..KGGGK....SKD....KDGGK..",
"...KGGGK....S....KDGGK...",
"....KGGGKKKKKKKKDGGGK....",
".....KGGGGGKPKGGGGGK.....",
"......KGGGGGPGGGGGK......",
"........KKKGGGKKK........",
"............K............"
], {K:"#110f21",G:"#de9946",P:"#ffcc72",W:"#fff6bf",D:"#845132",C:"#aafffa",S:"#e7fffb",A:"#17fff5",T:"#0cc8c4",B:"#086781"},"crystal-seal",25);
export const emblem=()=>seal;

const forms={
  fire:".........1/........21/.......232/...1...2331/...21.23432..1/..221234432.21/..232344432221/..233443333321/.12334344343321/.12333444434321/.12233455343321/..123345554321/..122345554321/...1223443321/.....122321",
  ice:"..........44331/.........455321/....31..455321/....32..45321/..1342.45321/..3342.4321/..352.332/...42.32...4431/...2.....345321/........453321/....31443321/...4323221/..432211/.3211",
  bolt:".........344441/........345541/.......345541/......345541/.....345541/....345541/....345544443/...2344445541/.......25541/......25541/.....25541/....2541/...241/..21/.1",
  heal:".......4/......343/....1.354.1/......454/....1.354.1/....1235321/..12344544321/345555555555543/..12344544321/....1235321/....1.354.1/......454/....1.354.1/......343/.......4",
  leaf:"..........1..14/.........2..143/........32.1443/.......34424433/..122.344452321/...23434553321/....23455221/.....2551..331/....254..24421/....54.34421/...3532321/..25/.25...13/.2",
  shadow:".....22222/...233444432/..23432..2342/.23421....2342/.242..2332.232/.23..345542.23/12..234.144.13/1...23...34.13/1...23.1244.13/12..2323442.32/.21..23332.232/.221......232/..2221..1232/...22222221/.....1111",
  blade:"............445/...........4553/..........45532/.........45532/........45532/.......45532/..2...45532/..42.45532/...445532/...24532/..132542/..342.242/.342...4/541/22",
  shield:".......45/....4455544/.4455544444441/.5432134311231/.542.13421..31/.542..342...31/.542.23432..31/.5423455543231/.542.23432..31/..432.342..31/..44213421.31/...433342231/....4344231/.....34431/......231",
  wave:".......4/....24.54..3/...243.54..43/..243..54...43/.243...54....43/.43....54.....3/.4.....54.....3/14.555555555..2/13.....43.....2/.3.....43....21/.23....43....21/..23...43...21/...23..43..21/....22.43.21/.......2",
  arrow:".........555544/.........244534/..........45334/.........453234/........4532.24/.......4532..24/......4532/.....4532/.3..4532/.434532/.54532/.454433/.453444/.4",
  volley:"....444....444/....254....254/....534....534/...43.2...43.2/..43.....43/.43.....43/.......43/......43....444/.....43.....254/....43......534/...43......43.2/..43......43/.43......43/........43/.......43",
  crosshair:".......4/....2..4..2/...43..4..34/..43........4/.24.........32/.4...........4/......343/444...454...444/......343/.3...........3/.23.........32/..32........3/...32..3..23/....2..3..2/.......3",
  wings:"..1.........1/.43.........34/.543.......345/.5543.....3455/.35543...34553/..34443.34443/.55..23232..55/..554..4..455/...343.5.343/..44..353..44/...343.5.343/....23.4.32/.......3/.......2",
  claws:".....4...3...3/....45..45..45/...454.454.454/..454.454.454/..454.454.454/.454.454.454/.453.453.453/.43..43..43/.42..42..42/.32..32..32/.3...3...3/.2...2...2/.2...1/1",
  orb:".......2/....3334333/...344555443/..34555444332/.3455444433321/.3554443332221/.3544433432221/245443345432221/.3443333432221/.3433322222211/.2333222221111/..23322221111/...222211111/....1111111",
  star:".......3/.......4/..3....4....3/...4..353..4/....4355543/....3455543/...345555543/344555555555443/...345555543/....3455543/....4355543/...4..353..4/..3....4....3/.......4/.......3",
  bag:".....44444/....23...32/...232222232/..44333333344/..45323222344/..45433333444/.1434434434431/.1422445442241/.3422344432243/.3422333332243/.3422333332243/.2322222222232/..13444444431/...111111111",
  book:"........4/..3444.4.4443/.452334.433254/.4533345433354/.4533345433354/.4533345433354/.4523345433254/.4533345433354/.4523345433254/.4533345433354/.5533345433355/.4522245422254/.4455545455544/..22224.42222/.......2",
  pause:"/..4444...4444/..4553...4553/..4553...4553/..4553...4553/..4553...4553/..4553...4553/..4553...4553/..4553...4553/..4553...4553/..4553...4553/..4553...4553/..3333...3333",
  anvil:".........43/.......3433/......3443/.......33/.4444444444444/.3455455544443/..33333333333/....12233211/.....24332/.....24432/....3444332/...344444332/..45555444443/..22222222222",
  potion:".....34443/.....23332/....4555554/.....42123/.....42123/....4211123/...421111123/..44544444333/..45333333223/.4533344332223/.4533343332223/.4333333222223/..43332222223/...433322223/....3343333",
  coin:"......4444/....45555543/...4553433443/..454..4...343/.454..4444..33/.453.44.32..33/.453.441....33/.453..444...33/.453....44..33/.453.33.44..33/..443.344..33/...343.4..332/....33333332/......2222",
  home:".......3/......343/.....34543/....3445443/..13443534431/.1444334333441/.3333333333333/...422222223/...454444543/...435225343/...435225343/...435225343/...432223343/..33333333333"
};
const tones={
  amber:"6c2718 c9421f ff7d20 ffce56 fff5bd", frost:"113865 206bc7 36c5ff 84edff f1ffff",
  moss:"10423c 198c4f 6dde60 c5fa74 fffbc4", gold:"673d2c b67532 efac48 ffe08b fffdde",
  arcane:"2b174b 6834b0 a459ee d895ff fff0ff", aqua:"164163 127e94 26c3c8 72ffec deffff",
  scarlet:"541528 9a1e33 e63b52 ff8592 fff2c1",silver:"303865 596da0 9bbcdf d3e8ff ffffff"
};
export function glyph(key,tone="gold") {
  const palette={};
  tones[tone].split(" ").forEach((s,i)=>palette[i+1]="#"+s);
  return stamp(forms[key].split("/"),palette,"art-glyph");
}
const basic={
  fireball:"fire amber",frost:"ice frost",lightning:"bolt gold",ward:"wave frost",heal:"heal moss",
  cleave:"blade silver",shield:"shield aqua",shockwave:"wave amber",mend:"leaf moss",blink:"wings frost",
  arrow:"arrow gold",volley:"volley moss",snare:"leaf moss",shade:"shadow arcane",
  bastion:"shield gold",whiteout:"ice silver",hawkeye:"crosshair gold",nightstep:"wings arcane",stormguard:"shield frost",
  shieldBash:"shield amber",secondWind:"leaf aqua",finishingBlow:"blade scarlet",emberBurst:"fire scarlet",meteor:"orb amber",
  manaSurge:"orb frost",pierceShot:"arrow frost",thornTrap:"leaf scarlet",backflip:"wings moss",smokeVeil:"shadow silver",
  soulSiphon:"shadow scarlet",huntersMark:"crosshair scarlet",healingWard:"heal aqua",sunArc:"star amber",runeDischarge:"bolt aqua",
  guardedSweep:"blade aqua",battleCry:"wave gold",ironCharge:"arrow amber",hammerfall:"bolt amber",rallyStep:"wings gold",ironFortress:"shield silver",
  iceSpear:"arrow frost",staticLock:"crosshair aqua",eclipseField:"wave arcane",aetherStride:"wings aqua",arcaneBrand:"star arcane",aetherEscape:"shadow frost",
  pinArrow:"arrow silver",signalArrow:"crosshair amber",thornRain:"volley aqua",trailTonic:"potion moss",scatterShot:"volley amber",clearTrail:"blade moss",
  veinCut:"claws scarlet",vanish:"shadow aqua",phantomDaggers:"volley arcane",nightfall:"wave silver",bloodPact:"heal scarlet",duskBomb:"orb arcane",
  silverLance:"arrow aqua",sanctum:"wave moss",dawnOath:"star gold",brightCharge:"wings amber",echoWard:"shield arcane",dawnSmite:"blade gold"
};
export function skillIcon(id,spec) {
  if(!id)return "";
  if(basic[id])return glyph(...basic[id].split(" "));
  return glyph(["orb","bolt","wave","shield","crosshair","shadow","star"][spec?.form]||"star",
    ["amber","aqua","frost","gold","silver","scarlet","moss","gold","arcane","aqua"][spec?.element]||"gold");
}
