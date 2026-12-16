import {bitmap} from "./pixel.js";
const ink="#21263a";
const crowns=[
 ["#163639","#195444","#2a7942","#50a738","#87c83e","#c3e551"],
 ["#252f38","#155044","#167151","#1a9255","#54b841","#9ada4d"],
 ["#472236","#963137","#c14b26","#ed7621","#ffad26","#ffe466"],
 ["#20283a","#133840","#185045","#226c46","#388b42","#6caa41"],
 ["#30293b","#653033","#98452d","#c3721f","#edab1f","#ffdb4f"]
];
// A canopy is made of overlapping, uneven leaf masses. The sun catches the
// upper-left side of each mass; the tiny clusters break up the silhouette.
function leaves(p,x,y,r,shade,c){
 const {oval,rect,rnd}=p;
 const lobes=Array.from({length:10},(_,i)=>{
   const a=i*Math.PI/5;
   return [Math.cos(a)*r*.7,Math.sin(a)*r*.55,(.29+rnd(.2))*r];
 });
 for(let k=-1;k<3;k++){
   const col=c[k<0?0:k+1+shade],w=1-k*.14;
   oval(x-k*r*.09,y-k*r*.21,r*w,r*w*.78,col);
   for(const [u,v,b] of lobes)oval(x+u*w-k*r*.1,y+v*w-k*r*.22,b*w,b*.89*w,col);
 }
 for(let i=0;i<30;i++){
   const u=x+(rnd(2)-1)*r*.8,v=y+(rnd(1.3)-.85)*r;
   const color=c[Math.min(5,Math.max(1,Math.round(shade+2.2+(x+y-u-v)/r+rnd(1.25))))];
   const a=1+rnd(2);
   rect(u,v,a*2,a,color);rect(u+a,v-a,a*2,a,color);
 }
 for(let j=0;j<7;j++)rect(x-r*.65+rnd(r),y-r*.94+rnd(r*.32),2+rnd(3),2,c[shade+3]);
}
export function flowers(p,x,y,size,color="#fff8ec"){
 const {rect,line,rnd}=p;
 for(let i=0;i<size;i++){
  const u=x+rnd(size*2.7)-size*1.35,v=y-rnd(size*.85);
  line(u,v,u+1,v-6,"#235338");rect(u-2,v-2,3,1,"#76bf3a");
  rect(u,v-8,3,6,color);rect(u-2,v-6,7,2,color);rect(u,v-6,2,2,"#ffb11c");
 }
}
export function grove(kind,v){
 const p=bitmap(104,124,713+v*197),{poly,rect,line,oval,rnd}=p,c=crowns[v%5];
 if(kind==="brush"){
  leaves(p,50,109,14,0,c);leaves(p,68,112,11,1,c);leaves(p,34,114,9,1,c);
  if(v%3!==0)flowers(p,51,121,12,["#fff6cb","#ff718b","#d78aff"][v%3]);return p.canvas;
 }
 poly(ink,24,121,39,109,43,92,42,78,22,62,32,62,49,68,73,58,79,66,62,82,61,105,76,117,66,119,56,114,55,123,42,120,43,115);
 poly("#67373a",28,119,42,109,45,90,42,77,30,66,54,72,75,63,58,84,60,106,71,116,56,111,52,120,45,118,47,109);
 poly("#a45c33",32,117,44,106,46,81,53,85,49,104,52,117,46,116,47,108);
 line(48,93,45,107,"#e59143",2);line(45,107,40,111,"#e59143",2);
 line(56,97,58,109,"#452638",2);line(52,97,55,104,"#402534");
 if(kind==="pine"){
   for(let j=0;j<4;j++){
     const y=96-j*19,r=44-j*7;
     poly(ink,52,y-46,52+r,y-4,52+r*.67,y-6,52+r*.8,y,55,y-2,48,y+6,52-r,y);
     poly("#17575a",52,y-44,52+r-5,y-6,60,y-10,68,y-4,40,y,52-r+5,y-2);
     poly("#4a9492",51,y-40,46,y-11,36,y-4,37,y-11,54-r,y-3);
     poly("#d4fff4",52,y-43,52+r*.76,y-12,60,y-18,61,y-10,52,y-17,48,y-6,45,y-13,52-r*.7,y-10);
   }
 }else{
   for(const [x,y,r,k] of [[53,78,21,0],[25,72,19,0],[79,68,18,0],[53,55,32,0],[29,44,20,1],[74,44,21,0],[53,26,21,1]])
     leaves(p,x+rnd(6)-3,y+rnd(6)-3,r+rnd(2),k,c);
 }
 if(kind!=="pine")flowers(p,30,123,6,v%2?"#ffeede":"#ffbd30");
 for(let i=0;i<12;i++){const x=58+rnd(20);line(x,119+rnd(4),x+rnd(8)-4,113+rnd(5),i%2?"#498235":"#98d449",2)}
 if(v%2)for(let j=0;j<2;j++){
   const x=68+j*9,y=116-j*3;
   rect(x,y-5,3,6,"#faca96");oval(x,y-6,5,3,"#a22d35");oval(x-1,y-7,4,2,"#fb4a27");rect(x-3,y-9,3,2,"#ffebc6");
 }
 return p.canvas;
}
const stoneTones=[
 ["#292a41","#555069","#827e8a","#adb4a0","#ece5c6"],
 ["#0b0b24","#1d1940","#332e60","#504985","#766daf"],
 ["#2a314d","#445d7b","#7393b0","#a5c5d0","#ebfaf0"],
 ["#160f29","#302039","#50304d","#774563","#c37476"]
];
export function boulder(p,x,y,w,h,palette){
 const {poly,rect,line,rnd}=p,c=stoneTones[palette],X=u=>x+w*u,Y=v=>y-h*v;
 const peak=.48+rnd(.2);
 poly(c[0],X(-.5),Y(.1),X(-.46),Y(.64),X(-.26),Y(.95),X(.17),Y(1),X(.46),Y(.7),X(.51),Y(.17),X(.29),y,X(-.26),y);
 poly(c[1],X(-.46),Y(.14),X(-.42),Y(.65),X(.2),Y(.89),X(.42),Y(.66),X(.47),Y(.19),X(.27),Y(.06),X(-.25),Y(.06));
 poly(c[2],X(-.44),Y(.15),X(-.41),Y(.64),X(.21),Y(.56),X(.1),Y(.09),X(-.24),Y(.06));
 poly(c[3],X(-.42),Y(.64),X(-.24),Y(.91),X(.15),Y(.95),X(.41),Y(.72),X(.08),Y(peak),X(-.28),Y(peak));
 poly(c[4],X(-.42),Y(.64),X(-.24),Y(.91),X(.15),Y(.95),X(-.18),Y(.83),X(-.25),Y(peak),X(-.32),Y(.49));
 line(X(-.1),Y(.84),X(.06),Y(.74),c[2]);line(X(.06),Y(.74),X(-.03),Y(.48),c[1]);
 for(let i=0;i<6;i++)rect(X(rnd(.72)-.36),Y(.17+rnd(.23)),rnd(5),2,c[1]);
}
export function crag(kind,v){
 const p=bitmap(104,108,435+v*932),{rnd,poly,line,oval,rect,pick}=p;
 const tone=kind==="ice"?2:kind==="rock"?0:kind==="ash"?3:1;
 if(kind==="fungi"){
   for(const [x,y,h] of [[50,102,31],[31,107,17],[66,106,13],[78,103,8]]){
     line(x,y-2,x+2,y-h,"#395aa8",4);line(x,y-3,x+1,y-h,"#8bfaff",2);
     oval(x,y-h,h*.53,h*.29,"#293888");oval(x,y-h-3,h*.47,h*.28,"#428fff");
     oval(x-1,y-h-2,h*.46,h*.21,"#45e9ff");rect(x-h*.42,y-h,h*.85,2,"#f8ffff");
     rect(x-h*.3,y-h-5,4,2,"#fff");
   }
   return p.canvas;
 }
 if(kind==="quartz"){
   const c=v%2?["#401775","#8b35db","#cb66fe","#ffc0ff","#ffffff"]:["#123d83","#008acc","#18def2","#84ffff","#ffffff"];
   for(const [x,y,w,h,d] of [[45,90,14,81,-8],[30,94,8,48,-21],[66,98,12,63,15],[76,94,6,38,20],[45,101,9,35,-8],[58,99,7,24,5]]){
     const u=x+d,t=y-h;
     poly(c[0],x-w,y,u-w,t+w*1.5,u,t,u+w,t+w,x+w,y);
     poly(c[1],x-w+1,y,u-w+2,t+w*1.5,u,t+2,u+w-2,t+w,x+w-2,y);
     poly(c[2],x-w+1,y,u-w+1,t+w*1.5,u,t+w*2,x+1,y);
     poly(c[3],u-w+1,t+w*1.5,u,t+1,u+w-1,t+w,u,t+w*2);
     line(u,t+1,u-w+1,t+w*1.5,c[4]);line(u-w+1,t+w*1.5,x-w+1,y-3,c[3],2);
     line(u,t+w*2,x+1,y,c[3]);line(u,t+2,u,t+w*2,c[4]);
     for(let i=0;i<5;i++)rect(x-w+rnd(w*2),y-rnd(16),2,2,pick(c));
   }
 }else{
   if(kind==="spire"){
     for(const [x,h,w] of [[65,80,22],[37,94,26],[79,52,15]]){
       poly("#11102d",x-w,101,x+4,100-h,x+w,98);
       poly("#362959",x-w+3,98,x+4,106-h,x,95);
       poly("#60528b",x-w+3,98,x+4,106-h,x-w*.52,92);
     }
   }else{
     boulder(p,57,88,77,52+rnd(35),tone);boulder(p,31,95,53,30+rnd(19),tone);
   }
 }
 for(let i=0;i<7;i++)boulder(p,12+i*13,99+rnd(8),12+rnd(19),8+rnd(17),tone);
 return p.canvas;
}
