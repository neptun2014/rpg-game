import {bitmap,crest} from "./pixel.js";
const ink="#191531",gold="#eab656";
export function ruin(kind,v){
 const gate=kind==="gate",lamp=kind==="lamp";
 const p=bitmap(gate?196:48,lamp?50:131,v*211),{rect,line,poly,oval,rnd,pick}=p;
 function light(x,y){
   rect(x-6,y-9,13,19,ink);rect(x-4,y-7,9,14,"#fa8b1a");rect(x-3,y-5,6,10,"#ffe653");rect(x-2,y-4,3,8,"#fff8ba");
   rect(x-7,y-9,15,2,gold);line(x,y-13,x+6,y-9,ink,2);line(x,y-13,x-6,y-9,ink,2);
 }
 if(lamp){rect(21,17,6,32,ink);rect(22,19,2,30,"#bd7543");rect(18,44,13,5,ink);light(24,14);return p.canvas}
 const c=v===2?["#5b4e53","#a48866","#e5c681","#efe0b6","#fff5d4"]:v>=3?["#211531","#35223f","#623652","#8b5763","#cb8669"]:["#201d41","#3f3961","#696293","#918ab4","#c3b4bf"];
 function block(x,y,w,h){
   rect(x,y,w,h,c[0]);rect(x+1,y+1,w-2,h-2,c[1]);rect(x+2,y+1,w-5,h-4,pick(c.slice(2,4)));
   rect(x+1,y+1,w-3,1,c[4]);rect(x+1,y+1,1,h-3,c[3]);
   if(rnd()<.32){line(x+w*.38,y,x+w*.55,y+h*.45,c[1]);line(x+w*.55,y+h*.45,x+w*.45,y+h*.75,c[1])}
 }
 for(const x of gate?[15,181]:[24]){
   for(let i=0;i<7;i++)block(x-11,30+i*13,23,14);
   for(const y of [21,110]){block(x-14,y,29,10);block(x-12,y+10,25,5);rect(x-11,y+8,23,2,gold)}
   block(x-15,122,31,9);
   if(!gate){
     block(x-15,12,31,10);
     if(v===1||v===3){
       poly(ink,9,29,39,29,37,95,29,87,26,98,17,92,11,96);
       poly("#8b213d",11,30,37,30,35,90,28,82,25,94,16,87,13,92);
       line(15,31,15,86,gold);line(34,31,34,81,gold);
     }
     crest(p,x,49,11,v!==3);
   }
 }
 if(gate){
   for(let x=14;x<184;x+=6){
     const u=(x-98)/84,y=10+41*(1-Math.sqrt(Math.max(0,1-u*u)));
     block(x-3,Math.floor(y),10,20);
   }
   for(const s of [-1,1]){
     const x=98+s*63;line(x,30,x,69,ink,2);light(x,70);
     for(let i=0;i<30;i++){const a=rnd(46);oval(98+s*(42+a),18+a*.42+rnd(14),3,4,v===0?"#376750":c[2])}
   }
   crest(p,98,20,17,v!==3);
 }
 return p.canvas;
}
