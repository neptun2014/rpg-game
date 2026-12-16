// Keep the original kind indices and sword key so existing plans and saves still work.
export const kinds=[
 ["חרב","Sword","weapon",1,0,0],["מגן","Shield","shield",.18,1,.25],["מטה","Staff","staff",.55,0,1],
 ["קשת","Bow","bow",.85,0,.35],["שריון","Armor","armor",0,1.2,.1],["מגפיים","Boots","boots",0,.4,.15],
 ["קסדה","Helm","helm",0,.6,.25],["טבעת","Ring","ring",.15,.1,.55],["קמע","Amulet","amulet",0,.2,.6]
];
export const weaponSlots=["weapon","staff","bow"];
export const isWeapon=slot=>weaponSlots.includes(slot);

export function restoreGearSlots(w){
 const byId=new Map();
 for(const item of w.items){
   item.slot=kinds[item.kind]?.[2]??item.slot;
   byId.set(item.id,item);
   if(Number.isSafeInteger(item.id))w.serial=Math.max(w.serial,item.id);
 }
 // A staff or bow in an older save was filed under "weapon", including in saved sets.
 const restore=slots=>{
   const result={};
   for(const id of Object.values(slots||{})){
     const item=byId.get(id);
     if(item?.slot)result[item.slot]=item.id;
   }
   return result;
 };
 w.equipped=restore(w.equipped);
 for(const set of Object.values(w.sets||{}))if(set?.equipped)set.equipped=restore(set.equipped);
}
