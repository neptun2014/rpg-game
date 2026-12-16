import test from "node:test";
import assert from "node:assert/strict";
import {newSave,RPGGame} from "../web/game/game.js";
import {migrate,protection,pay} from "../web/game/attributes.js";
const hero=()=>{
 const s=newSave("Ada","mage"); s.version=5;
 return new RPGGame({meshes:new Proxy({},{get:()=>()=>({})})},s);
};
test("v5 migration preserves equipment and effects, bonuses are reversible",()=>{
 const g=hero(),s=g.save;
 s.equipment.weapon="Archive steel";
 s.alchemy.activeEffects.push(...["defense","magicResist","fireResist"].map(effect=>({effect,power:.95,remaining:10})));
 assert.ok(protection(g,"fire")>0);
 const base=g.baseHit();
 s.workshop.items.push({id:++s.workshop.serial,slot:"weapon",life:3,sources:[{stats:{damage:40}}]});
 s.workshop.equipped.weapon=1; g.refreshGear();assert.ok(g.baseHit()>base);
 delete s.workshop.equipped.weapon;g.refreshGear();assert.equal(g.baseHit(),base);
 assert.deepEqual(migrate(JSON.parse(JSON.stringify(s))),JSON.parse(JSON.stringify(s)));
 const stale=structuredClone(s);
 stale.workshop.serial=0;
 assert.equal(migrate(stale).workshop.serial,1);
});
test("transaction accounts for repeated materials",()=>{
 const s=hero().save,before=structuredClone(s);
 assert.equal(pay(s,1,["herb","herb","herb"]),false);assert.deepEqual(s,before);
 assert.equal(pay(s,-1),false);
});

import {metals,kinds,preview,forge,changeGear,score} from "../web/game/forge.js";
test("forge all types, deterministic previews, gated plans and salvage once",()=>{
 const g=hero(),s=g.save;
 Object.assign(g.player,{x:10,z:4});s.gold=2000;
 for(const m of metals)s.inventory[m.key]=60;
 for(const [kind] of kinds.entries()){
   const d={kind,parts:[0,1,3,2]};
   assert.equal(forge(g,d,3,true),false);
   const i=forge(g,d,4);assert.equal(i.max,preview(g,d,4).max);
   assert.equal(forge(g,d,4,true).quality,2);
   assert.ok(changeGear(g,"wear",i.id));assert.equal(changeGear(g,"sell",i.id),false);
   assert.ok(changeGear(g,"refine",i.id));assert.equal(i.rank,1);
   assert.ok(changeGear(g,"replace",i.id,{parts:[1,1,3,2]}));
   assert.ok(changeGear(g,"wear",i.id));assert.ok(changeGear(g,"salvage",i.id));
   assert.equal(changeGear(g,"salvage",i.id),false);
 }
 assert.ok(score([.5,.5,.5],50)>score([0,1,0],90));
 for(const m of metals)assert.ok(preview(g,{kind:0,parts:Array(4).fill(m.id)},4).sale<4*m.price+8+4*m.rarity);
});

import {blend,research,useBatch,ingredients,potions} from "../web/game/alchemy.js";
test("65 ingredients, deterministic reactions, bounded payouts, multi-effect use",()=>{
 const g=hero(),s=g.save,a=s.alchemy;a.stationTier=3;a.level=10;
 assert.equal(new Set(ingredients.map(i=>i.id)).size,65);
 assert.equal(potions.length,20);
 for(const m of ingredients)for(const n of ingredients)if(n!==m){
   const b=blend(a,[m.id,n.id],3,0,1);
   assert.ok(b.sale*b.count<b.value*2);
   assert.deepEqual(b,blend(a,[n.id,m.id],3,0,1));
 }
 Object.assign(g.player,{x:19,z:2});
 const ids=["moonleaf","dewcap","silvermoss"];
 for(const id of ids)g.addItem("ingredient:"+id);
 const b=research(g,{ids,mode:2,product:0,control:1});
 assert.equal(b.effects.length,3);assert.equal(research(g,{ids}),false);
 s.hp=5;s.mp=3;assert.ok(useBatch(g,b.id));assert.ok(s.hp>5);assert.equal(useBatch(g,b.id),false);
 assert.equal(s.workshop.journal.length,1);
});

import {ability,sheet,active} from "../web/game/details.js";
import {skills} from "../web/game/content.js";
test("ability numbers and effect priority",()=>{
 const g=hero();
 for(const id of Object.keys(skills))assert.doesNotMatch(ability(g,id),/NaN|undefined/);
 g.applyElixir({effect:"speed",power:.3,duration:5},"fast");
 g.applyElixir({effect:"speed",power:.2,duration:8},"steady");
 assert.equal(active(g).filter(e=>!e.muted).length,1);
 assert.equal(g.alchemyPower("speed"),.3);
});

import {inscribe} from "../web/game/runes.js";
test("enchant capacity, rank costs and removal",()=>{
 const g=hero(),s=g.save,w=s.workshop;
 s.gold=500;s.inventory["metal:1"]=4; Object.assign(g.player,{x:10,z:4});
 const i=forge(g,{kind:0,parts:[1,1,1,1]},3);
 w.batches.push({product:3,count:3});assert.ok(!inscribe(g,i.id,"flow"));
 Object.assign(g.player,{x:19,z:-5});
 assert.ok(inscribe(g,i.id,"flow"));assert.ok(inscribe(g,i.id,"flow"));
 i.capacity=8;assert.ok(!inscribe(g,i.id,"slow"));assert.equal(w.batches[0].count,1);
 assert.ok(inscribe(g,i.id,"slow","flow"));assert.equal(w.batches.length,0);
 assert.ok(inscribe(g,i.id,"slow",null,true));assert.equal(i.sources.length,4);
});

import {gather,deposits} from "../web/game/resources.js";
test("depletion survives loading and gathering resumes after game time",()=>{
 const g=hero(),n=deposits[0];Object.assign(g.player,{x:n.x,z:n.z});
 assert.ok(gather(g,n));assert.ok(!gather(g,n));
 const load=new RPGGame(g.renderer,structuredClone(g.save));Object.assign(load.player,{x:n.x,z:n.z});
 assert.ok(!gather(load,n));load.save.workshop.clock+=46;assert.ok(gather(load,n));
 assert.equal(load.save.inventory["metal:0"],2);
 assert.equal(new Set(deposits.map(x=>x.id)).size,49);
});

import {spellAction,spellDefaults,design} from "../web/game/spells.js";
test("420 spell designs, costs, dummy damage and saved slots",()=>{
 const g=hero(),s=g.save;
 for(let element=0;element<10;element++)for(let form=0;form<7;form++)for(let move=0;move<6;move++){
   const x=design({...spellDefaults,element,form,move});
   assert.ok(x.mana>0&&x.cooldown>0);
 }
 assert.ok(spellAction(g,spellDefaults,"saveSpell"));
 assert.ok(g.equipSkill("custom1",0));
 const loaded=new RPGGame(g.renderer,JSON.parse(JSON.stringify(s)));
 assert.equal(loaded.currentSkills()[0],"custom1");
 const target=loaded.enemies.find(e=>e.dummy);
 loaded.aimAt(target.x,target.z);loaded.player.yaw=Math.atan2(target.x-loaded.player.x,target.z-loaded.player.z);
 loaded.cast(0);assert.ok(loaded.save.mp<s.mp);
 loaded.moveEffects(2);assert.equal(loaded.save.kills,0);assert.equal(target.hp,1000);
});

import {pathAction,reaction,turnIn,buyRare} from "../web/game/paths.js";
test("respec, presets and one-off sales",()=>{
 const g=hero(),s=g.save;s.gold=800;s.skillPoints=9;g.savePerk("vitality");
 assert.ok(pathAction(g,"reset"));assert.equal(s.skillPoints,9);assert.ok(!pathAction(g,"reset"));
 assert.ok(pathAction(g,"storeSet",0));g.equipSkill("",0);assert.ok(pathAction(g,"loadSet",0));assert.equal(g.currentSkills()[0],"fireball");
 const enemy={element:1,until:3};assert.equal(reaction(g,enemy,"lightning"),1.35);
 Object.assign(g.player,{x:6,z:10});assert.ok(buyRare(g));assert.ok(!buyRare(g));
 g.setZone(1,1);Object.assign(g.player,{x:8,z:-3});s.inventory["metal:1"]=6;
 assert.ok(turnIn(g,3));assert.ok(!turnIn(g,3));assert.equal(s.inventory["metal:1"],3);
});

import {guilds,guildAction,track} from "../web/game/guilds.js";
test("guild location, multiple memberships, no repeated reward",()=>{
 const g=hero(),s=g.save;
 assert.equal(guilds.flatMap(x=>x.tasks).length,30);
 for(const i of [0,2,5]){const {x,z}=guilds[i];Object.assign(g.player,{x,z});assert.ok(guildAction(g,i));}
 assert.ok(!guildAction(g,0));Object.assign(g.player,{x:-14,z:8});
 track(g,"block");track(g,"block");assert.ok(guildAction(g,0));assert.ok(!guildAction(g,0));
 assert.equal(s.reputation.guild0,1);
});

import {sky,skyAction} from "../web/game/sky.js";
test("weather, waiting and garden restoration persist",()=>{
 const g=hero();assert.ok(skyAction(g,"restore"));assert.ok(!skyAction(g,"restore"));
 assert.ok(skyAction(g,"wait"));assert.equal(g.weather,"drizzle");
 const copy=new RPGGame(g.renderer,structuredClone(g.save));
 assert.deepEqual(sky(copy),sky(g));assert.ok(copy.npcs.some(n=>n.id==="gardener"));
});

import {homeAction} from "../web/game/home.js";
test("home storage and harvest cannot be duplicated",()=>{
 const g=hero(),s=g.save;s.gold=1000;
 Object.assign(g.player,{x:-17,z:-4});
 const act=(op,v)=>homeAction(g,{seed:0},op,v);
 assert.ok(act("house"));assert.ok(!act("house"));assert.ok(act("room",0));assert.ok(act("room",2));
 assert.ok(g.nearAlchemyStation());g.addItem("ingredient:moonleaf");
 assert.ok(act("deposit","ingredient:moonleaf"));assert.ok(act("withdraw","ingredient:moonleaf"));assert.ok(!act("withdraw","ingredient:moonleaf"));
 assert.ok(act("plant",0));assert.ok(!act("reap",0));s.workshop.clock+=100;
 assert.ok(act("reap",0));assert.ok(!act("reap",0));assert.equal(s.inventory["ingredient:moonleaf"],2);
});

import {friends,recruit,updateFriends,companionAction} from "../web/game/friends.js";
test("one pet and companion, commands, obstacle recovery",()=>{
 const g=hero();
 for(const f of [friends[0],friends[10]]){Object.assign(g.player,{x:f.x,z:f.z});assert.ok(recruit(g,f));assert.ok(!recruit(g,f));}
 updateFriends(g,.05);assert.equal(Object.keys(g.followers).length,2);
 assert.ok(companionAction(g,{},"command","friend0|1"));
 const x=g.followers.pet.x;g.player.x+=12;updateFriends(g,.05);assert.equal(g.followers.pet.x,x);assert.ok(g.near(g.player,g.followers.ally,5));
});

import {vaultState,vaultAction,clearVault} from "../web/game/vaults.js";
test("repeatable vault puzzles, bosses and loot once",()=>{
 const g=hero();g.save.campaignSwitchUnlocked=true;
 for(const zone of [1,2,0]){
  g.setZone(zone,18);g.player.x=-32;
  const {code,r}=vaultState(g);assert.ok(!vaultAction(g,"unlock"));
  for(const [i,n] of code.entries())for(let j=0;j<n;j++)vaultAction(g,"dial",i);
  assert.ok(vaultAction(g,"unlock"));g.player.z=3;assert.ok(vaultAction(g,"loot"));
  g.player.z=-12;assert.ok(vaultAction(g,"fight"));assert.ok(!vaultAction(g,"fight"));
  const boss=g.enemies.at(-1);assert.ok(boss.id);g.moveEnemies(.05);
  g.hitEnemy(boss,99999,"melee");const gold=g.save.gold;clearVault(g,boss);assert.equal(g.save.gold,gold);
  assert.equal(r.clears,1);assert.notDeepEqual(vaultState(g).code,code);
 }
});

import {archiveView,legacy} from "../web/game/archive.js";
import {context} from "../web/game/workshop.js";
test("discoveries persist after sales, legacy is one-shot",()=>{
 const g=hero(),s=g.save,w=s.workshop;g.addItem("metal:31");g.autosave();s.inventory["metal:31"]=0;
 assert.ok(archiveView(context(g)).includes("לב שביט"));assert.ok(!legacy(g));
 s.campaignSwitchUnlocked=true;w.vaults={2:{clears:2}};w.guilds={0:5};
 assert.ok(legacy(g));assert.ok(!legacy(g));assert.equal(s.inventory["metal:31"],4);
});

import {switchCampaignSave} from "../web/game/game.js";
import {jobs} from "../web/game/content.js";
test("progress and custom hotbar survive switching campaigns",()=>{
 const g=hero(),s=g.save;
 assert.ok(spellAction(g,spellDefaults,"saveSpell"));g.equipSkill("custom1",1);
 s.campaignSwitchUnlocked=true;s.workshop.pins=[{zone:0,x:1,z:1}];
 const next=switchCampaignSave(s,"lantern");assert.ok(next);
 const copy=new RPGGame(g.renderer,structuredClone(next));
 assert.equal(copy.skill( "custom1").range,12);assert.equal(copy.currentSkills()[1],"custom1");
 assert.deepEqual(copy.save.workshop,s.workshop);
});
test("all jobs, paths, spells, biomes and minimum resource actions",()=>{
 const renderer=hero().renderer;
 for(const job of jobs){
   const g=new RPGGame(renderer,newSave("E",job.id));
   g.save.level=3;g.save.gold=500;
   assert.ok(pathAction(g,"path","1"));assert.ok(pathAction(g,"path","2"));
   assert.ok(g.bonus("spell")>0);
   for(let zone=0;zone<7;zone++){
     g.setZone(zone,0);
     for(let i=0;i<8;i++)g.update(.05,{right:true});
     assert.ok(Number.isFinite(g.save.hp)&&Number.isFinite(g.save.mp)&&Number.isFinite(g.player.x));
   }
 }
});
test("all custom spell combinations resolve against training actors",()=>{
 const g=hero();const s=g.save;g.player.yaw=-Math.PI/2;
 for(let element=0;element<10;element++)for(let form=0;form<7;form++)for(let move=0;move<6;move++){
   const p=design({...spellDefaults,element,form,move});
   g.custom.custom1=p;s.skillLoadout[0]="custom1";s.mp=100;g.cooldowns[0]=0;
   g.cast(0);g.moveEffects(8);
   assert.equal(s.mp,100-g.manaCost(p));assert.equal(s.kills,0);
   assert.ok(!g.effects.some(e=>e.kind==="projectile"));
 }
});
test("ordinary and advanced brews both persist; all basic recipes remain reachable",()=>{
 const g=hero(),s=g.save,found=new Set();
 for(const a of ingredients)for(const b of ingredients)if(a!==b){
   const r=blend(s.alchemy,[a.id,b.id]);if(r.effects.length)found.add(r.effects[0].id);
 }
 assert.equal(found.size,20);
 Object.assign(g.player,{x:19,z:2});g.addItem("ingredient:moonleaf");g.addItem("ingredient:dewcap");
 assert.ok(g.brewPotion(["moonleaf","dewcap"]));assert.equal(s.workshop.journal.length,1);
 assert.ok(!g.brewPotion(["moonleaf","dewcap"]));
});

import {WorldEvents,worldEvents} from "../web/game/world-events.js";

function visitHaven(g,site){
 const npc=g.npcs.find(n=>n.id==="haven-"+site);
 assert.ok(npc);
 Object.assign(g.player,{x:npc.x,z:npc.z});
 g.refreshInteraction();
 assert.equal(g.closest.value.id,npc.id);
 assert.ok(g.interact());
}
function awaitRaid(g){
 for(let i=0;i<125&&g.save.worldEvents.haven.phase==="marching";i++)g.update(.05);
 assert.equal(g.save.worldEvents.haven.phase,"parley");
}
function chooseHaven(g,choice){
 visitHaven(g,"bell");
 if(g.save.worldEvents.haven.phase==="waiting"){
   g.choose("event:haven:ring");
   awaitRaid(g);
 }
 g.choose("event:haven:ask-"+choice);
 g.choose("event:haven:"+choice);
}

test("The bell brings five raiders down the road before a choice, even across saves",()=>{
 const g=hero(),hp=g.save.hp;
 visitHaven(g,"bell");
 g.choose("event:haven:join");
 assert.equal(g.save.worldEvents.haven.phase,"waiting");
 g.choose("event:haven:ring");
 const actors=g.events.scenes.get("haven").actors;
 assert.equal(actors.length,5);
 const starts=actors.map(a=>a.z);
 for(let i=0;i<45;i++)g.update(.05);
 assert.ok(actors.every((a,i)=>a.z<starts[i]));
 for(const id of ["ring","arrive","leave","join","defend"])g.choose("event:haven:"+id);
 assert.equal(g.save.worldEvents.haven.phase,"marching");
 const loaded=new RPGGame(g.renderer,structuredClone(g.save));
 assert.deepEqual(loaded.events.scenes.get("haven").actors,actors);
 loaded.player.x=6;
 awaitRaid(loaded);
 assert.ok(!loaded.dialogue);
 assert.equal(loaded.save.hp,hp);
 assert.ok(!loaded.enemies.some(e=>e.havenRole));
 visitHaven(loaded,"bell");
 loaded.choose("event:haven:ask-defend");loaded.choose("event:haven:defend");
 assert.equal(loaded.events.scenes.get("haven").actors.length,3);
 for(const e of loaded.enemies.filter(e=>e.havenRole))loaded.killEnemy(e);
 assert.ok(!loaded.events.scenes.has("haven"));
 assert.equal(loaded.enemies.filter(e=>e.havenRole&&e.alive).length,3);
});

test("Haven defense needs two waves and preserves the shop discount after reload",()=>{
 const g=hero(),before=g.merchantDiscount("blacksmith");
 chooseHaven(g,"defend");
 for(let wave=0;wave<2;wave++){
   assert.equal(g.save.worldEvents.haven.phase,"defending");
   const raiders=g.enemies.filter(e=>e.alive&&e.havenRole==="raider");
   assert.ok(raiders.length);
   for(const e of raiders)g.killEnemy(e);
 }
 assert.equal(g.save.worldEvents.haven.phase,"saved");
 const loaded=new RPGGame(g.renderer,structuredClone(g.save));
 assert.equal(loaded.save.worldEvents.haven.phase,"saved");
 assert.ok(loaded.merchantDiscount("blacksmith")>before);
 assert.ok(!loaded.enemies.some(e=>e.alive&&e.havenRole==="raider"));
});

for(const [choice,phase] of [["leave","ruined"],["join","outlaw"]]){
 test("Haven "+phase+" survives stale choices and reload",()=>{
   const g=hero();
   chooseHaven(g,choice);
   assert.equal(g.save.worldEvents.haven.phase,phase);
   g.choose("event:haven:defend");
   assert.equal(g.save.worldEvents.haven.phase,phase);
   const loaded=new RPGGame(g.renderer,structuredClone(g.save));
   assert.equal(loaded.save.worldEvents.haven.phase,phase);
   assert.equal(loaded.enemies.some(e=>e.alive&&e.havenRole==="guard"),phase==="outlaw");
   loaded.setZone(1,0);
   assert.equal(loaded.npcs.some(n=>n.id==="haven-camp"),phase==="outlaw");
 });
}

test("A second event has independent state, directed transitions and optional tracking",()=>{
 const g=hero(),story=g.objectivePosition();
 const example={id:"crossing",initial:"closed",next:{closed:{open:"open"},open:{}},
   sites:()=>[{x:7,z:6,zone:1}],story:()=>({title:"Crossing"})};
 g.events=new WorldEvents(g,[...worldEvents,example]);
 g.events.track("crossing");
 assert.deepEqual(g.objectivePosition(),{x:0,z:48});
 assert.equal(g.events.advance("crossing","open"),true);
 assert.equal(g.events.advance("crossing","open"),false);
 assert.equal(g.save.worldEvents.haven.phase,"waiting");
 g.events.track("haven");g.events.track("crossing",false);
 assert.equal(g.events.tracked,"haven");
 g.events.track("haven",false);
 assert.deepEqual(g.objectivePosition(),story);
 const loaded=new RPGGame(g.renderer,structuredClone(g.save));
 loaded.events=new WorldEvents(loaded,[example,...worldEvents]);
 assert.equal(loaded.events.states.crossing.phase,"open");
});

test("Walking away from the dialogue is safe. Each repair is paid once at its site",()=>{
 const g=hero(),s=g.save,dialogs=[];
 g.emit=e=>{if(e.type==="dialog")dialogs.push(e)};
 visitHaven(g,"bell");
 assert.deepEqual(dialogs[0].choices.map(c=>c.action),["event:haven:ring","close"]);
 g.choose("close");
 assert.equal(s.worldEvents.haven.phase,"waiting");
 visitHaven(g,"bell");g.choose("event:haven:ring");
 awaitRaid(g);
 assert.equal(dialogs.length,3);
 for(const id of ["defend","leave","join"])assert.ok(dialogs.at(-1).choices.some(c=>c.action==="event:haven:ask-"+id));
 g.choose("event:haven:ask-leave");g.choose("close");
 assert.equal(s.worldEvents.haven.phase,"parley");
 chooseHaven(g,"leave");
 s.inventory.potion=1;s.gold=30;
 g.choose("event:haven:east-pay");
 assert.equal(s.gold,30);
 visitHaven(g,"east");g.choose("event:haven:east");
 assert.equal(s.inventory.potion,1);
 assert.equal(s.worldEvents.haven.repaired,0);
 visitHaven(g,"east");g.choose("event:haven:east-pay");g.choose("event:haven:east-pay");
 assert.equal(s.gold,5);
 const loaded=new RPGGame(g.renderer,structuredClone(s));
 assert.ok(!loaded.npcs.some(n=>n.id==="haven-east"));
 loaded.save.inventory["metal:1"]=1;
 const before=loaded.merchantDiscount("apothecary");
 visitHaven(loaded,"west");loaded.choose("event:haven:west");
 assert.equal(loaded.save.inventory["metal:1"],0);
 assert.equal(loaded.save.worldEvents.haven.phase,"rebuilt");
 assert.ok(loaded.merchantDiscount("apothecary")>before);
 assert.equal(loaded.events.tracked,null);
});

test("Haven combat resumes after defeat and cannot pay the same victory twice",()=>{
 const g=hero();
 chooseHaven(g,"defend");
 g.hitEnemy(g.enemies.find(e=>e.havenRole==="raider"),1000,"melee");
 g.knockout();g.retry();
 assert.equal(g.enemies.filter(e=>e.havenRole==="raider"&&e.alive).length,1);
 const loaded=new RPGGame(g.renderer,structuredClone(g.save));
 const gold=loaded.save.gold,quest=loaded.save.questIndex;
 const active=()=>loaded.enemies.filter(e=>e.havenRole==="raider"&&e.alive);
 assert.equal(active().length,1);
 loaded.killEnemy(active()[0]);
 const last=active();assert.equal(last.length,3);
 for(const e of last)loaded.killEnemy(e);
 loaded.killEnemy(last[2]);
 assert.equal(loaded.save.gold,gold+65);
 assert.equal(loaded.save.questIndex,quest);
});

test("Outlaw camp grants one share across campaigns. Guards return on re-entry",()=>{
 const g=hero();chooseHaven(g,"join");
 const before=g.save.gold;
 for(const e of g.enemies.filter(e=>e.havenRole))g.killEnemy(e);
 assert.equal(g.save.gold,before);
 g.setZone(1,-31);
 visitHaven(g,"camp");g.choose("event:haven:gold");
 g.choose("event:haven:gold");
 assert.equal(g.save.gold,before+90);
 g.save.campaignSwitchUnlocked=true;
 const loaded=new RPGGame(g.renderer,switchCampaignSave(g.save,"lantern"));
 assert.equal(loaded.save.worldEvents.haven.claimed,true);
 assert.ok(loaded.enemies.some(e=>e.alive&&e.havenRole==="guard"));
});
