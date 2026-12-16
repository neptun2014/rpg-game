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
 s.workshop.items.push({id:1,slot:"weapon",life:3,sources:[{stats:{damage:40}}]});
 s.workshop.equipped.weapon=1; g.refreshGear();assert.ok(g.baseHit()>base);
 delete s.workshop.equipped.weapon;g.refreshGear();assert.equal(g.baseHit(),base);
 assert.deepEqual(migrate(JSON.parse(JSON.stringify(s))),JSON.parse(JSON.stringify(s)));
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
