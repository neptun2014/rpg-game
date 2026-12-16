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
