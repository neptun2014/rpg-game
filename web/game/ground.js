import {bitmap,seeded} from "./pixel.js";
import {roadPoints} from "./world.js?v=20261216-professions";
export function sideRoads(b){
 const list=[],road=(w,points)=>list.push([w,points]);
 if(b==="haven"){
   // Footworn shoulders branch to the existing doors, square and workstations.
   road(3.1,[[-17,-4],[-14,-3],[-12,0],[-8,4],[-4,4],[1,3],[5,3],[10,4],[13,1],[19,2]]);
   road(2.4,[[12,1],[14,-5],[18,-10]]);
   road(2.2,[[9,4],[12,6],[16,7],[18,9],[19,12],[17,14],[10,13],[6,15],[2,17],[-5,15],[-10,16],[-15,18],[-20,19]]);
   road(2,[[2,21],[6,21]]);road(2,[[2,23],[-5,23],[-9,28]]);
   road(2.5,[[-5,4],[-8,7],[-14,8]]);
   road(2,[[10,4],[9,7],[10,13]]);
 }else if(b==="forest"){
   road(2.2,[[-16,10],[-10,8],[3,10],[16,16]]);road(2.4,[[-10,-2],[0,-5],[8,-3]]);
 }else if(b==="cave"){
   road(3,[[-9,-5],[-3,-4],[2,-6],[7,-5],[14,-5]]);
   road(2.7,[[-10,8],[-3,6],[5,7],[10,8]]);
 }
 return list;
}
// Only ground texture is downsampled. The collision map, road samples, actors,
// interaction coordinates and screen-space controls use their usual scales.
const P=8,N=96*P;
const tones={
 haven:["#609545","#80b749","#94c453","#9dcd56","#a8d557","#dfaa65","#edbe77","#f5ce87","#ffdc99"],
 forest:["#295b45","#437e42","#548e43","#6a9f46","#85ad47","#c48850","#e0a95a","#f3bb73","#ffd58b"],
 cave:["#161433","#252650","#32335e","#3a3a65","#45426e","#43416c","#524f7c","#5e5987","#716992"],
 mountain:["#667c92","#8eacb8","#a9c5ca","#c2d6d3","#dfebdf","#8a8989","#afb1a8","#c3c4b5","#e2e3ce"],
 castle:["#292338","#41394c","#4d485d","#565367","#655d70","#522435","#802d45","#98364a","#b54b53"],
 temple:["#7d7468","#b7a78a","#cbbd9e","#d8ccab","#f1e3bd","#c79f5c","#eacb88","#f9e7b6","#fff5d4"],
 final:["#171328","#281e37","#352740","#43314b","#55384f","#482637","#653542","#843b46","#ad4e48"]
};
function pathX(y,b){return Math.sin(y*.075)*(b==="haven"?2:3.4)*Math.min(1,(48-Math.abs(y))/8)}
function routes(p,b){
 const {ctx}=p;
 ctx.lineJoin="round";ctx.lineCap="round";
 function road(width,points){
   ctx.beginPath();
   for(const [x,y] of points)ctx.lineTo(N/2+P*x,N/2+P*y);
   ctx.lineWidth=width*P;ctx.stroke();
 }
 ctx.strokeStyle="#fff";
 road(4.1,roadPoints({biome:b}));
 for(const [w,path] of sideRoads(b))road(w,path);
 if(b==="haven"){
   ctx.beginPath();ctx.ellipse(N/2-P,N/2-P,5*P,4*P,0,0,Math.PI*2);ctx.fillStyle="white";ctx.fill();
 }
 return ctx.getImageData(0,0,N,N);
}
function flagstones(p,b){
 const {rect,rnd,line}=p;
 for(let y=0;y<N;y+=12)for(let x=-12+(y%24);x<N;x+=24){
   rect(x,y,23,1,"#1c183634");rect(x,y,1,11,"#100c251f");
   rect(x+1,y+1,22,1,"#fcf7dd26");
   if(rnd()<.3)rect(x+1,y+2,23,10,rnd()<.45?"#efd5a214":"#16143215");
   if(rnd()<.12){line(x+4,y,x+7,y+4,"#150f312c");line(x+7,y+4,x+6,y+7,"#150f312c")}
 }
 if(b==="temple"||b==="final"){
   for(let y=0;y<N;y+=48)for(let x=0;x<N;x+=48){
     const c=b==="temple"?"#ffd37a91":"#100b239d";
     for(const k of [-1,1]){line(x,y+4*k,x+5,y,c);line(x,y+4*k,x-5,y,c)}
   }
 }
}
export function terrain(b){
 const p=bitmap(N,N,138+b.length),{canvas,ctx,rnd,line,rect,pick,oval}=p;
 const data=routes(p,b),pixels=new Uint32Array(data.data.buffer);
 const path=new Uint8Array(N*N);
 for(let i=0;i<path.length;i++)path[i]=data.data[i*4+3];
 const color=tones[b].map(s=>parseInt("ff"+s.slice(5)+s.slice(3,5)+s.slice(1,3),16));
 const random=seeded(51),grid=new Float32Array(256*256);
 for(let i=0;i<grid.length;i++)grid[i]=random()-.5;
 // Interpolate each lattice column once per scanline instead of recomputing
 // the same vertical blends for every pixel in that cell.
 const row=new Float64Array(N);
 function addNoise(y,step,weight){
   const iy=Math.floor(y/step),v=y/step-iy;
   let i=iy*256, left=grid[i]*(1-v)+grid[i+256]*v;
   for(let start=0;start<N;start+=step){
     i++;
     const right=grid[i]*(1-v)+grid[i+256]*v,stop=Math.min(N,start+step);
     const delta=(right-left)*weight/step;
     let value=left*weight;
     for(let x=start;x<stop;x++,value+=delta)row[x]+=value;
     left=right;
   }
 }
 const grass=b==="haven"||b==="forest",rock=b==="cave"||b==="mountain",forest=b==="forest";
 for(let y=0;y<N;y++){
   row.fill(0);
   addNoise(y,32,.94);addNoise(y,10,.61);addNoise(y,4,.35);
   for(let x=0;x<N;x++){
     const i=x+y*N,t=row[x]+random(.16);
     const edge=grass||rock?Math.round(t*5+random(2)-1):0;
     const idx=x+edge+N*(y+Math.round(edge*.74));
     const road=path[idx]??path[i];
     const val=road>128?Math.max(5,Math.min(8,Math.floor(6.84+t*2.75))):
        Math.max(0,Math.min(4,Math.floor(2.48+t*3.2+(forest?.95-y/N*2:0))));
     pixels[i]=color[val];
   }
 }
 ctx.putImageData(data,0,0);
 if(!grass&&!rock)flagstones(p,b);
 for(let i=0;i<5200;i++){
   const x=rnd(N)|0,y=rnd(N)|0,road=path[x+y*N]>0;
   if(grass&&!road){
     const dark=forest?"#274a40":"#52883e",lit=forest?"#9fc955":"#d3e86e";
     if(rnd()<.6){rect(x,y,3,1,dark+"4d");rect(x-2,y+2,2,1,lit+"99");continue}
     for(let j=-1;j<=1;j++)line(x+j,y,x+2*j,y-1-rnd(2),pick([dark+"99",lit,lit+"99"]));
   }else{
     const w=rnd(3)+1;
     rect(x,y,w,1,"#29183633");rect(x+1,y-1,w-1,1,"#fffbea2c");
     if(rnd()<.06){oval(x,y,3,2,"#19153644");oval(x,y-1,2,1,"#ffe9bd61")}
   }
 }
 if(grass){
   for(let i=0;i<320;i++){
     const x=rnd(N)|0,y=rnd(N)|0;
     if(path[x+y*N])continue;
     const c=pick(["#ffe6d2","#ffba39","#f97b4a","#fde783","#edb3ff","#fff8d9"]);
     for(let j=0;j<6;j++){
       const u=x+rnd(14),v=y+rnd(9);
       rect(u,v-2,1,3,"#407a3b");rect(u-1,v-1,1,1,"#5d8d39");
       rect(u-1,v-2,3,1,c);rect(u,v-3,1,3,c);rect(u,v-2,1,1,"#ff9323");
     }
   }
 }
 if(b==="castle"||b==="temple"||b==="final"){
   for(let y=0;y<N;y++){
     const x=N/2+pathX(y/P-48,b)*P;
     for(const s of [-1,1]){
       rect(x+15*s,y,1,1,b==="final"?"#8b533c":"#deb864");rect(x+12*s,y,1,1,"#dba454");
       if(y%7===0)oval(x+13*s,y,1,1,"#ffe396");
     }
   }
 }
 return canvas;
}
