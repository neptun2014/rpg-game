/* Original 24-pixel miniatures. Scan convert once and reuse the color runs in each menu. */
const cache=new Map();
const dyes=[
 ["#732039","#d82948","#fa6861","#ffb586"],["#233d88","#167fe8","#49d3ff","#ceffff"],
 ["#13634a","#22a271","#7ade72","#edffa0"],["#4c2379","#974ac0","#ee8af9","#ffe4ff"],
 ["#973d1c","#e16c26","#ffba41","#fff193"],["#135271","#0fa8b1","#55e4e2","#d3fff9"],
 ["#563c7b","#8764d7","#b2adff","#f6edff"],["#466a22","#829f31","#c1ed58","#f9ffd3"]
];
const gold=["#783b26","#be6b29","#f5ba4a","#fff0a1"], silver=["#334062","#627c9e","#b6d2e0","#f6ffff"],
 leather=["#542a24","#904326","#ca7742","#ffbb74"];
const flowers=["flower","leaf","pearl","ore","herb","flower","potion","pearl","leaf","ore",
 "flower","pearl","shard","mushroom","ore","shard","leaf","pearl","flower","pearl",
 "flower","leaf","potion","shard","herb","pearl","flower","leaf","ore","berry",
 "pearl","flower","leaf","flower","shard"];
export function ingredientArt(id){
 if(id.startsWith("bloom"))return flowers[+id.slice(5)]||"flower";
 if(/berry|fig|pepper/.test(id))return "berry";
 if(/root|moss|leaf|veil|plume|thread/.test(id))return "herb";
 if(/pearl|seed|heart|core/.test(id))return "pearl";
 if(/glass/.test(id))return "shard";
 if(/dust|ash|ink/.test(id))return "potion";
 if(/cap|fungus|spore/.test(id))return "mushroom";
 if(/husk|bark/.test(id))return "ore";
 return "flower";
}
export function icon(type,variant=0){
 const id=type+":"+variant;
 if(cache.has(id))return cache.get(id);
 const ink="#0b1020",grid=Array.from({length:24},()=>Array(24).fill(null));
 const dot=(x,y,c)=>{if(grid[y]&&x>=0&&x<24)grid[y][x]=c};
 const r=(x,y,w,h,c)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)dot(i,j,c)};
 const l=(x,y,a,b,c,n=1)=>{
   const steps=Math.max(Math.abs(x-a),Math.abs(y-b))||1;
   for(let i=0;i<=steps;i++)r(Math.round(x+(a-x)*i/steps),Math.round(y+(b-y)*i/steps),n,n,c);
 };
 const disk=(x,y,rx,ry,c)=>{
   for(let j=-ry;j<=ry;j++){const w=Math.round(rx*Math.sqrt(1-(j/ry)**2));r(x-w,y+j,2*w+1,1,c)}
 };
 const gem=(x,y,s,p)=>{
   for(let j=-s;j<=s;j++){const w=Math.ceil((s-Math.abs(j))*.7);r(x-w,y+j,w+1,1,p[j<=0?2:1]);r(x+1,y+j,w,1,p[j<0?1:0]);}
   l(x,y-s,x,y+1,p[3]);dot(x-1,y-1,"#fff");
 };
 const orb=(x,y,s,p)=>{
   disk(x,y,s,s,p[0]);disk(x,y-1,s-1,s-1,p[1]);disk(x-1,y-1,s-2,s-2,p[2]);
   r(x-2,y-2,2,1,p[3]);dot(x-2,y-1,"white");
 };
 const p=dyes[variant%8]||dyes[0],g=dyes[variant%2?7:2];
 const leaf=(x,y,dir)=>{
   for(let j=0;j<6;j++){const h=[1,2,2,2,1,0][j];r(x+j*dir,y-j-h,1,2*h+1,g[0]);r(x+j*dir,y-j-h,1,h,g[2]);}
   l(x,y,x+4*dir,y-4,g[1]);
 };
 switch(type){
 case "tonic":case "potion":{
   const round=variant%3!==1;
   if(round){orb(12,14,7,silver);disk(12,14,6,6,p[0]);disk(11,14,5,5,p[1]);disk(11,16,4,2,p[2]);}
   else {r(6,9,13,12,silver[1]);r(7,9,11,11,p[0]);r(7,9,9,10,p[1]);r(7,15,8,3,p[2]);}
   r(9,4,7,6,silver[0]);r(10,4,4,5,silver[2]);r(11,4,1,6,"white");
   r(7,10,10,1,p[3]);r(8,9,8,1,p[2]);r(7,11,2,3,"white");dot(9,15,p[3]);
   r(10,2,5,3,leather[1]);r(10,2,4,1,leather[3]);
   r(8,5,9,2,gold[0]);r(8,5,8,1,gold[2]);r(9,5,3,1,gold[3]);
   r(12,19,3,1,p[3]);break;}
 case "sword":case "weapon":case "blade":case "craft":
   l(3,18,8,13,leather[0],3);l(3,18,8,13,leather[2]);r(2,18,4,3,gold[2]);dot(3,18,gold[3]);
   l(7,12,16,3,silver[0],5);l(8,13,18,3,silver[2],3);l(8,12,17,3,silver[3]);l(10,14,20,4,silver[1]);l(10,13,20,3,silver[3]);
   l(5,10,12,17,gold[0],3);l(5,10,13,18,gold[2],2);l(5,10,13,18,gold[3]);
   gem(9,14,2,dyes[5]);break;
 case "shield":
   for(let i=0;i<8;i++){const h=19-Math.floor(i*.46+i*i*.08);r(12-i,2+Math.floor(i/3),1,h,gold[3]);r(12+i,2+Math.floor(i/3),1,h,gold[1]);if(i<6){r(12-i,4+Math.floor(i/3),1,h-4,p[1]);r(12+i,4+Math.floor(i/3),1,h-4,p[0]);}}
   r(11,4,2,15,gold[2]);r(6,9,13,2,gold[2]);gem(12,10,4,dyes[5]);break;
 case "bow":
   l(2,4,19,21,silver[1]);l(2,4,9,4,gold[1],2);l(9,4,18,13,gold[1],2);l(18,13,18,20,gold[1],2);
   l(3,3,10,3,gold[3]);l(10,3,19,12,gold[2]);l(5,18,19,4,leather[3]);r(16,3,5,4,silver[2]);r(18,4,3,4,silver[3]);break;
 case "staff":
   l(4,19,16,7,leather[1],3);l(4,19,15,8,leather[3]);l(9,15,11,17,gold[2]);
   disk(16,7,5,5,gold[2]);disk(16,6,4,4,ink);gem(16,6,4,p);break;
 case "armor":case "cloak":case "mantle":{
   const a=type==="armor"?silver:dyes[6];
   for(let i=0;i<8;i++){const y=3+Math.abs(i-4);r(12-i,y,1,21-y,a[2]);r(12+i,y,1,21-y,a[1]);}
   disk(12,4,4,3,ink);r(4,7,4,6,a[1]);r(17,7,4,6,a[0]);
   l(6,7,10,11,a[3]);l(14,11,18,7,a[2]);r(6,15,13,3,leather[0]);r(6,15,13,1,gold[2]);r(10,15,4,3,gold[2]);gem(12,9,3,dyes[5]);break;}
 case "helm":
   disk(12,11,8,8,silver[0]);disk(11,10,7,7,silver[1]);disk(10,8,5,4,silver[2]);r(4,10,17,9,silver[1]);
   r(6,11,13,4,ink);r(9,14,7,6,ink);r(11,3,3,14,gold[2]);r(4,10,17,1,gold[3]);r(11,4,1,11,gold[3]);break;
 case "boots":
   for(let i=0;i<2;i++){const x=6+7*i,y=4+3*i;
     r(x,y,7,11,leather[1]);r(x-4,y+9,11,6,leather[0]);r(x-3,y+9,9,4,leather[2]);r(x-1,y,9,3,leather[3]);r(x,y+5,7,2,gold[2]);r(x-3,y+10,4,1,leather[3]);}break;
 case "ring":case "amulet":case "relic":
   disk(12,13,8,8,gold[1]);disk(11,12,7,7,gold[2]);disk(12,13,5,5,null);
   l(5,10,8,7,gold[3],2);gem(14,7,5,type==="ring"?dyes[5]:dyes[3]);if(type!=="ring")gem(12,15,6,p);break;
 case "shard":case "ore":case "metal":
   if(type==="metal"){for(let j=0;j<2;j++){const y=8+j*5,x=3+j*3;r(x,y,14,6,p[0]);r(x,y,11,5,p[1]);r(x+1,y-1,12,3,p[2]);r(x+2,y-1,10,1,p[3]);}break;}
   gem(6,15,5,p);gem(18,13,6,p);gem(12,10,9,p);break;
 case "pearl": orb(12,12,8,p);break;
 case "mushroom":
   r(10,10,5,11,leather[2]);r(10,10,3,10,leather[3]);disk(12,10,9,6,p[0]);disk(12,9,8,6,p[1]);disk(11,8,7,5,p[2]);r(3,11,19,3,p[0]);r(6,7,3,3,p[3]);r(12,5,3,2,p[3]);r(15,8,2,2,p[3]);break;
 case "recipe-scroll":
   r(5,4,14,15,gold[2]);r(7,5,11,14,"#f9e1ad");r(3,3,18,3,leather[2]);r(3,18,18,3,leather[2]);r(8,8,8,1,leather[1]);r(8,11,6,1,leather[1]);gem(15,15,3,p);break;
 default:
   l(6,19,15,6,g[0],2);l(6,19,15,6,g[3]);
   leaf(10,14,1);leaf(9,15,-1);leaf(13,10,-1);
   if(type==="flower"){for(const [x,y] of [[14,5],[17,7],[15,11],[11,9],[11,6]])orb(x,y,3,p);orb(14,8,3,gold);}
   else if(type==="berry"){orb(16,6,4,p);orb(12,10,4,p);orb(18,12,3,p);}
   else {leaf(14,9,1);leaf(10,18,1);r(5,19,3,2,gold[2]);}
 }
 // One-pixel outline around the silhouette, including transparent cut-outs.
 const paths={};
 for(let y=0;y<24;y++)for(let x=0;x<24;x++){
   const c=grid[y][x]||((grid[y-1]?.[x]||grid[y+1]?.[x]||grid[y][x+1]||grid[y][x-1])?ink:null);
   if(c)(paths[c]??=[]).push(`M${x} ${y}h1v1h-1Z`);
 }
 const svg=`<svg class="pixel-item" viewBox="0 0 24 24" aria-hidden="true" shape-rendering="crispEdges">${Object.entries(paths).map(([c,d])=>`<path fill="${c}" d="${d.join("")}"/>`).join("")}</svg>`;
 cache.set(id,svg);return svg;
}
