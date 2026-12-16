import {bitmap,crest} from "./pixel.js";
import {flowers,boulder} from "./grove.js";
const ink="#281a2a",wood="#854132",edge="#f2ac5c",gold="#ffd457",cream="#fff5c7",rust="#c66436";
function beam(p,x,y,w,h){
 p.rect(x,y,w,h,ink);p.rect(x+1,y+1,w-2,h-2,wood);p.rect(x+1,y+1,w-2,1,edge);p.rect(x+1,y+1,1,h-2,rust);
}
function pot(p,x,y){
 p.oval(x,y-7,8,8,ink);p.oval(x,y-7,7,7,rust);beam(p,x-10,y-14,21,5);
 for(let i=0;i<8;i++)p.line(x,y-12,x+p.rnd(18)-9,y-18-p.rnd(9),i%2?"#a3d345":"#249049",2);
 flowers(p,x,y-15,7,"#ec92ff");
}
function windowPane(p,x,y){
 beam(p,x,y,21,28);
 p.rect(x+3,y+3,15,21,ink);
 for(let i=0;i<2;i++)for(let j=0;j<2;j++){
   p.rect(x+4+i*7,y+4+j*10,6,9,gold);p.rect(x+4+i*7,y+5+j*10,4,6,cream);
 }
 beam(p,x-2,y+25,25,5);
}
export function cottage(v,condition){
 const p=bitmap(160,150,83+v),{poly,rect,line,pick}=p;
 const tiles=v%2?["#8b302a","#dc5021","#ea7424","#fb8d33","#ffb941"]:["#812337","#ad2a3c","#d53839","#e44a47","#ff7852"];
 // Stone plinth and timber frame
 rect(12,51,136,95,ink);rect(14,60,132,71,"#e7ac67");
 for(let j=0;j<2;j++)for(let i=0;i<9;i++){
  const x=13+i*15,y=129+j*8;rect(x,y,14,7,pick(["#977c7b","#797182","#ad9690"]));rect(x,y,13,1,"#e1c6aa");
 }
 for(const x of [15,53,99,137])beam(p,x,72,7,61);
 for(const x of [25,111])windowPane(p,x,95);
 rect(63,91,32,53,ink);p.oval(79,96,16,12,ink);
 for(let x=66;x<94;x+=5){rect(x,98,4,44,wood);rect(x,99,1,42,rust)}
 rect(69,101,20,4,ink);rect(69,134,20,4,ink);rect(85,119,4,4,gold);
 for(let i=0;i<2;i++)beam(p,59-4*i,140+5*i,41+8*i,6);
 rect(14,76,132,13,"#582e35a3");beam(p,8,75,144,8);
 // Separate overlapping rows of clay tiles
 const start=v===3?25:12;
 for(let y=start;y<73;y+=10){
   const inset=Math.round((73-y)*(v%2?.43:.27))+3;
   for(let x=inset;x<160-inset;x+=14){
     const w=Math.min(160-inset-x,15);
     rect(x-1,y,w+1,13,ink);rect(x,y,w-1,12,tiles[0]);
     rect(x,y,w-2,10,pick(tiles.slice(1,4)));rect(x+1,y+2,2,8,tiles[4]);rect(x,y+9,w-2,1,tiles[1]);
   }
 }
 beam(p,12,start-4,136,7);
 const chimney=v%2?25:116;
 rect(chimney,2,18,40,ink);
 for(let i=0;i<6;i++){rect(chimney+1,4+6*i,16,5,i%2?"#b58378":"#a67e79");rect(chimney+2+8*(i%2),4+6*i,2,5,wood)}
 beam(p,chimney-3,1,24,7);
 const m=v===1?103:v===2?48:77;
 poly(ink,m-37,72,m,17,m+38,72);
 poly("#d08b53",m-30,72,m,25,m+31,72);
 for(const s of [-1,1]){
  line(m,13,m+s*37,65,ink,8);line(m,14,m+s*37,65,wood,5);line(m,14,m+s*37,65,tiles[4],2);
  line(m+1+s*16,49,m+1+s*16,72,wood,4);
 }
 windowPane(p,m-8,44);
 for(const x of [14,124])pot(p,x,147);
 flowers(p,144,148,8);
 if(condition==="burnt"){
   // Scorched beams and boarded windows keep the original collision footprint.
   p.ctx.globalCompositeOperation="source-atop";
   rect(0,0,160,150,"#201a2ade");
   for(let i=0;i<58;i++){
     const x=p.rnd(150),y=p.rnd(87);
     line(x,y,x+6,y+6,"#715045",2);
     if(i%3===0)rect(x,y,3,2,"#ff702c");
   }
   p.ctx.globalCompositeOperation="source-over";
   for(const x of [23,63,109]){
     line(x,98,x+21,120,ink,6);line(x,99,x+21,121,wood,4);
     line(x,120,x+21,98,ink,6);line(x,121,x+21,99,edge,3);
   }
   for(let j=0;j<12;j++)boulder(p,10+j*12,143+p.rnd(6),14,7+p.rnd(12),3);
 }else if(condition==="rebuilt"){
   line(11,78,146,78,ink,3);
   for(let x=13;x<=132;x+=15){
     poly(ink,x,79,x+14,79,x+7,94);
     poly(x%2?gold:"#35cf8e",x+1,79,x+13,79,x+7,91);
   }
   flowers(p,40,148,9);flowers(p,107,147,8);
 }
 return p.canvas;
}
function sign(p,x,y,kind){
 const {rect,line,oval,poly}=p;
 beam(p,x-4,y-7,38,5);
 for(const k of [4,24])line(x+k,y-3,x+k,y+6,gold,2);
 rect(x-1,y+2,32,33,ink);rect(x+1,y+4,28,29,gold);rect(x+2,y+5,26,27,kind==="forge"?"#402039":"#20514c");
 if(kind==="forge"){
   poly(cream,x+3,y+13,x+27,y+13,x+25,y+19,x+19,y+20,x+18,y+24,x+23,y+27,x+9,y+27,x+13,y+21,x+9,y+19);
   rect(x+10,y+10,18,3,"#9fbbce");
 }else if(kind==="lab"){
   oval(x+15,y+22,9,8,cream);rect(x+11,y+10,9,9,cream);rect(x+10,y+9,11,3,edge);
   oval(x+15,y+23,7,5,"#e32952");rect(x+10,y+21,3,3,"#fff");
 }else{oval(x+15,y+19,9,10,edge);oval(x+15,y+18,7,8,gold);rect(x+14,y+13,3,10,wood)}
}
export function stall(kind){
 const p=bitmap(118,85,7),{rect,line,poly,oval,pick}=p;
 const c=kind==="lab"?"#357f85":kind==="forge"?"#924146":"#d74239";
 for(const x of [22,90])beam(p,x,18,7,64);
 beam(p,22,48,75,8);beam(p,21,59,77,20);
 for(let i=0;i<9;i++)beam(p,22+i*8,60,9,18);
 for(let i=0;i<8;i++){
   const x=12+12*i,a=i%2?cream:c,b=i%2?"#d8a06a":kind==="lab"?"#164458":"#7b2936";
   poly(ink,24+i*9,6,35+i*9,6,x+14,32,x-2,32);
   poly(a,25+i*9,8,34+i*9,8,x+12,30,x,30);
   rect(x,29,12,7,ink);rect(x,29,11,6,b);rect(x+2,35,7,2,b);rect(x,28,12,2,edge);
 }
 beam(p,21,3,77,5);
 if(kind==="forge"){
   rect(57,40,36,24,ink);rect(59,42,31,20,"#696073");rect(62,45,24,15,ink);
   for(let i=0;i<20;i++)rect(62+p.rnd(20),49+p.rnd(8),4,5,pick(["#e13d11","#ffa721","#fff99b"]));
   beam(p,73,68,23,15);poly(ink,65,57,100,57,96,65,90,66,94,70,75,70,77,65);
   rect(69,57,31,3,"#afafbc");
 }else{
   for(let j=0;j<3;j++){
     const x=25+23*j;beam(p,x,49,24,12);
     for(let i=0;i<6;i++){
       const u=x+4+(i%3)*7,y=50-(i%2)*4;
       oval(u,y,4,4,ink);oval(u,y,3,3,["#ef4032","#ffcd40","#8abd42"][j]);rect(u-1,y-1,2,1,cream);
       if(kind==="lab")rect(u-1,y-7,3,5,"#acf7f6");
     }
   }
   if(kind==="lab")pot(p,98,84);
   else{beam(p,83,65,21,19);line(85,66,100,80,edge,2)}
 }
 sign(p,2,15,kind);
 return p.canvas;
}
export function fountain(){
 const p=bitmap(84,91,83),{oval,line,rect}=p;
 for(const [y,w,h,c] of [[68,41,22,ink],[67,40,21,"#615978"],[62,40,21,"#9f91a0"],[60,40,20,"#fff1ce"],[60,34,16,"#4e4b69"],[62,33,14,"#117aaf"],[64,31,11,"#20dce4"]])oval(41,y,w,h,c);
 for(let j=0;j<24;j++){
   const a=j*Math.PI/12,u=Math.cos(a),v=Math.sin(a);
   line(41+34*u,60+16*v,41+39*u,60+20*v,"#655977");
   if(v>0)line(41+39*u,61+20*v,41+39*u,67+21*v,"#4c4258");
 }
 for(let j=0;j<24;j++)rect(19+p.rnd(40),57+p.rnd(15),p.rnd(6)+1,1,cream);
 oval(41,61,14,6,ink);rect(29,38,25,23,"#524a69");rect(30,40,6,22,"#9a95ab");
 oval(41,39,18,9,ink);oval(41,37,17,8,"#fbd289");oval(41,36,14,6,"#13d5e7");
 for(const x of [26,37,51]){rect(x,38,7,25,"#008bbe");rect(x+1,38,4,26,"#2fe0f9");rect(x+1,37,2,25,"#dafffa");oval(x+3,65,6,2,"#e0fcff")}
 crest(p,41,18,16);
 return p.canvas;
}
export function pool(){
 const p=bitmap(144,144,49),{oval,line,rect,rnd}=p;
 for(const [r,c] of [[65,"#678736"],[62,"#633d38"],[60,"#234562"],[58,"#adfff1"],[56,"#24e1df"],[52,"#11b3cf"],[45,"#0e93c3"],[38,"#197abb"]]){
   oval(71,71,r,r*.97,c);
   for(let i=0;i<18;i++){const a=i*Math.PI/9;oval(71+(r-10)*Math.cos(a),71+(r-10)*Math.sin(a),11+3*Math.sin(7*a),11,c)}
 }
 for(let i=0;i<180;i++){
   const x=rnd(110)-55,y=rnd(110)-55;
   if(x*x+y*y<2400)rect(71+x,71+y,rnd(8)+1,1,i%2?"#59dae5":"#1779b6");
 }
 for(let i=0;i<30;i++){
   const a=i*.63,x=71+60*Math.cos(a),y=71+60*Math.sin(a);
   if(i%2)boulder(p,x,y+6,12+rnd(14),10+rnd(10),0);
   else for(let j=-2;j<=2;j++)line(x+j,y,x+j*4,y-6-rnd(13),j%2?"#256d3a":"#a5c548",2);
 }
 return p.canvas;
}
export function dock(){
 const p=bitmap(66,51,71),{rect}=p;
 rect(3,16,62,34,"#28152171");
 for(let j=0;j<8;j++){beam(p,2+8*j,12-j%2,9,32);rect(6+8*j,17,1,16,rust)}
 for(const y of [7,36]){
   beam(p,1,y,64,5);
   for(const x of [2,29,57])beam(p,x,y-6,7,16);
 }
 return p.canvas;
}
