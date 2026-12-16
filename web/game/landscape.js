import {seeded,glow} from "./pixel.js";
import {terrain} from "./ground.js";
import {grove,crag} from "./grove.js";
import {cottage,fountain,pool,dock,stall} from "./village.js";
import {ruin} from "./ruins.js";

const painters={tree:grove,brush:grove,pine:grove,house:(_,v)=>cottage(v),fountain,pool,dock,forge:stall,lab:stall,shop:stall,gate:ruin,pillar:ruin,lamp:ruin};
function populate(world){
 const b=world.zone.biome,list=[],rnd=seeded(872+b.length);
 const haven=b==="haven",forest=b==="forest",cave=b==="cave",peak=b==="mountain",final=b==="final",temple=b==="temple";
 function put(kind,x,z,w,v=0,foot=z){
   list.push({kind,x,z,w,v,type:"static",order:0,foot});
 }
 const stone=temple?2:final?3:b==="castle"?1:0;
 const canopy=(z)=>forest&&z<0?3:Math.floor(rnd(forest?5:3));
 let house=0;
 for(const {x,z,radius:r} of world.colliders){
   if(haven&&r>2){
     if(x===10&&z===21){put("pool",x,z-6,8.9,0,z+4.45);continue}
     if(list.some(a=>a.kind==="house"&&a.x===x))continue;
     put("house",x,z,2.37*r,house++,z+r*.94);continue;
   }
   if(haven&&r===1.5){put("fountain",x,z,4.9,0,z+1.8);continue}
   if(haven&&z===-35||r===.75&&!cave||temple&&r===.7||final&&r===1){
     put("pillar",x,z,2.7,stone);continue;
   }
   if(r>1&&!peak&&!cave)continue;
   if(haven||forest||peak&&r<1){
     put(peak?"pine":"tree",x,z,r*12,canopy(z)+(rnd()<.5?5:0));
     if(rnd()<.72)put("brush",x+1.1,z+.4,4,canopy(z));
   }else put(cave&&r===.9?"spire":peak?"ice":final?"ash":"cliff",x,z,r*(peak?2.45:3.4),Math.floor(rnd(4)),z+r*.47);
 }
 if(haven){
   put("dock",4.6,18,4.6,0,22.46);
   for(const [x,z,w,v] of [[-9,-3,6,0],[-5,-7,5,2],[5.9,-5.4,6,1],[10,-8,5,0],[19,-2,7,2],[-17,4,5,2],[-12,7,6,1],[-15,10,5,0],[15,6,4,0],[-11,15,6,2],[-9,20,5,0],[-15,24,7,0],[15,19,5,2],[18,23,7,0],[8,29,6,1],[-5,30,6,2],[-8,27,7,1],[6,-16,7,2],[-9,-14,6,0],[-7,-25,5,1],[8,-23,6,1]])put("tree",x,z,w,v);
   for(const [x,z] of [[-8,-2],[-5,-5],[6,-4],[5,-3],[8,-5],[-15,4],[-10,7],[-7,10],[-6,10],[5,8],[6,9],[4,7],[14,6],[19,3],[-9,15],[-7,19],[6,19],[15,18],[14,24],[-6,26],[4,27],[5,28],[4,-12]])put("brush",x,z,4+rnd(2),rnd()<.3?2:1);
 }
 for(const npc of world.npcActors){
   const kind=({apothecary:"lab",alchemist:"lab",blacksmith:"forge",toolmaker:"shop",scribe:"shop",trader:"shop",gardener:"shop"})[npc.id];
   if(kind)put(kind,npc.x+(npc.x<0||kind==="forge"?-1:1),npc.z-.55,kind==="shop"?5:6.8);
 }
 if(cave){
   put("gate",-2.6,-10,12);
   for(const [x,z,w,v] of [[-11,-8,7,0],[6,-10,6,1],[12,-6,5,0],[-7,1,4,1],[8,4,5,0],[-12,6,6,0],[17,9,5,1],[-7,15,4,0],[9,20,6,1],[-10,-23,8,1],[11,-21,6,0]])put("quartz",x,z,w,v);
 }
 if(!haven&&!cave&&!peak)put("gate",0,-35,12.2,stone);
 if(b==="castle"||final||temple){
   put("gate",1,temple?-12:-7,12,stone);
   if(!temple)for(const z of [-20,-9,6,17,30])for(const s of [-1,1])put("pillar",s*10,z,3.4,stone);
 }
 for(const [x,z] of [[-5,-20],[5,-5],[-5,13],[5,27]])put("lamp",x,z,2.9);
 // Clumps of undergrowth and minerals outside the central walk.
 for(let i=0;i<245;i++){
   const z=rnd(92)-46,x=rnd(88)-44;
   if(Math.abs(x-Math.sin(z*.075)*3.4)<5||haven&&Math.abs(x)<20&&Math.abs(z)<31)continue;
   if(haven||forest){
     put(i%5===0?"tree":"brush",x,z,3.1+rnd(3),canopy(z));
     if(i%5===0)put("brush",x-1,z+.6,4,canopy(z));
   }else if(cave&&i%4===0)put("quartz",x,z,2+rnd(3),i%8===0?1:0);
   else if(cave&&i%3===0)put("fungi",x,z,2+rnd(2));
   else put(peak?"ice":cave?"cliff":final?"ash":"rock",x,z,.55+rnd(1.25),i%5);
 }
 if(forest)for(let i=0;i<22;i++){
   const z=-43+i*4;
   put("tree",Math.sin(z*.075)*3.4+(i%2?1:-1)*(6+rnd(2)),z,5+rnd(1.5),canopy(z));
 }
 for(const side of [-1,1])for(let j=0;j<31;j++){
   const z=j*3-44;
   put(peak?"ice":cave?"spire":forest||haven?"tree":final?"ash":"cliff",side*(45+rnd(1.8)),z,6+rnd(4),forest?3:j%3);
 }
 return list;
}
export function createLandscape(ctx){
 const sheets=new Map(),tiles=new Map(),layouts=new WeakMap();
 let clock,player,low,restored,haven;
 // Keep only the regions that can share a screen. Release the oldest backing
 // store before allocating a surface for a new region.
 function remember(key){
   if(tiles.size>=2){
     const oldest=tiles.keys().next().value;
     tiles.get(oldest).width=0;
     tiles.delete(oldest);
   }
   tiles.set(key,terrain(key));
 }
 function prepare(scene,x,z,w,h,t,quality){
   clock=t;low=quality==="low";restored=scene.restored||0;
   haven=scene.worldEvents?.haven;
   player=scene.sprites.find(a=>a.role==="player");
   const list=[],b=scene.zone.biome;
   ctx.fillStyle=b==="mountain"?"#9ccad9":b==="haven"||b==="forest"?"#264b44":"#09081d";
   const edge=Math.abs(x)+w>=47.9||Math.abs(z)+h>=47.9;
   if(edge)ctx.fillRect(x-w-1,z-h-1,2*w+2,2*h+2);
   if(edge&&b==="mountain"&&!low)for(let i=0;i<14;i++){
     ctx.fillStyle="#ffffff57";ctx.beginPath();ctx.ellipse((i%2?1:-1)*(51+3*Math.cos(i+t*.16)),i*8-47,7,2,0,0,7);ctx.fill();
   }
   for(const {world,offset,zone} of scene.terrainBands){
     if(Math.abs(z-offset)>h+57)continue;
     const key=zone.biome;
     if(!layouts.has(world))layouts.set(world,populate(world));
     if(Math.abs(z-offset)<h+49){
       if(!tiles.has(key))remember(key);
       else if(!offset && tiles.keys().next().value===key && tiles.size>1){
         const current=tiles.get(key);
         tiles.delete(key);tiles.set(key,current);
       }
       ctx.drawImage(tiles.get(key),-48,offset-48,96,96.02);
     }
     for(const a of layouts.get(world)){
       if(Math.abs(x-a.x)>w+a.w*.55||a.foot+offset<z-h-1||a.foot+offset>z+h+a.w*1.4)continue;
       list.push(offset?{...a,z:a.z+offset,foot:a.foot+offset}:a);
     }
   }
   if(!low)for(const a of list){
     if(a.w<2||a.kind==="pool"||a.kind==="dock")continue;
     ctx.fillStyle="#17172d44";ctx.beginPath();ctx.ellipse(a.x+a.w*.09,a.foot-.06,a.w*.43,a.w*.11,0,0,7);ctx.fill();
   }
   if(quality==="high"&&["cave","forest","haven","temple"].includes(b)){
     ctx.fillStyle=b==="cave"?"#84eeff":"#fff795";
     for(let i=0;i<80;i++){
       const X=Math.sin(i*10.4)*32+Math.sin(t*.76+i)*.46,Y=(i*31.18-t*.39+96)%96-48;
       if(Math.abs(X-x)<w&&Math.abs(Y-z)<h)ctx.fillRect(X,Y,.08,.08);
     }
   }
   return list;
 }
 function draw(a){
   const {kind,x,foot:y,w}=a;
   const v=a.v===3&&(kind==="gate"||kind==="pillar")&&restored>(Math.abs(Math.floor(a.z))%5)?4:a.v;
   let condition="";
   if(kind==="house"&&a.z>0&&["ruined","rebuilt"].includes(haven?.phase)){
     condition=haven.repaired&(x>0?1:2)?"rebuilt":"burnt";
   }
   const key=kind+v+condition;
   if(!sheets.has(key))sheets.set(key,condition?cottage(v,condition):(painters[kind]||crag)(kind,v));
   const img=sheets.get(key),s=w/img.width,h=img.height*s;
   const pulse=.5+.5*Math.sin(clock*2+x);
   const crystal=kind==="quartz"||kind==="fungi";
   if(crystal&&!low)glow(ctx,x,y-.32*h,w*1.05,v%2?"#ae3cff":"#0ab7ff",.32+pulse*.15);
   const paint=()=>ctx.drawImage(img,x-w/2,y-h,w,h);
   // Only the overlapping part of a foreground sprite becomes translucent.
   if(player&&w>1.5&&a.z>player.z&&Math.abs(player.x-x)<w*.5+1&&player.z>y-h-1){
     const mask=()=>{ctx.moveTo(player.x+1.24,player.z-1);ctx.ellipse(player.x,player.z-1,1.24,1.65,0,0,Math.PI*2)};
     ctx.save();ctx.beginPath();ctx.rect(x-w,y-h-1,2*w,h+2);mask();ctx.clip("evenodd");paint();ctx.restore();
     ctx.save();ctx.beginPath();mask();ctx.clip();ctx.globalAlpha=.21;paint();ctx.restore();
   }else paint();
   const px=(u,r,dx,dy,c)=>{ctx.fillStyle=c;ctx.fillRect(x-w/2+u*s,y-h+r*s,dx*s,dy*s)};
   if(kind==="fountain"){
     for(const u of [27,38,52])for(let i=0;i<4;i++)px(u+i%3,39+Math.floor(clock*29+i*6+u*3)%24,2,3,"#fcffff");
     if(!low)glow(ctx,x,y-h+18*s,2.2,"#4efde9",.24+pulse*.17);
   }else if(kind==="pool"){
     for(let i=0;i<16;i++)px(32+(i*13)%79+Math.floor(Math.sin(clock+i)*4),39+(i*11)%69,3+i%8,1,"#a6fcff");
   }else if(kind==="forge"&&!low)glow(ctx,x+.9,y-1.7,2.2,"#ff7019",.35+pulse*.26);
   else if((kind==="lamp"||kind==="gate")&&!low)for(const d of kind==="lamp"?[0]:[-63,63])glow(ctx,x+d*s,y-h+(d?70:14)*s,3.2,"#ff9b28",.42+pulse*.17);
   else if(crystal&&!low&&pulse>.69){
     px(40,22,7,1,"#fff");px(43,19,1,7,"#fff");
   }
 }
 return {prepare,draw,clear(){
   for(const tile of tiles.values())tile.width=0;
   tiles.clear();sheets.clear();
 }};
}
