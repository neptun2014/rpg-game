// Integer scanlines, hard pixel edges and local seeded palettes for world art.
const {round,ceil,floor,abs,sqrt}=Math;
export function seeded(seed){
 let state=seed|0;
 return (limit=1)=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296*limit;};
}
export function bitmap(w,h,seed=0){
 const canvas=typeof document==="undefined"?new OffscreenCanvas(w,h):document.createElement('canvas');
 if(canvas.width!==w)canvas.width=w;
 if(canvas.height!==h)canvas.height=h;
 const ctx=canvas.getContext("2d"),rnd=seeded(seed);
 ctx.imageSmoothingEnabled=false;
 function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(round(x),round(y),round(w),round(h));}
 function line(x,y,X,Y,c,n=1){
   x=round(x);y=round(y); X=round(X);Y=round(Y);
   const steps=Math.max(abs(X-x),abs(Y-y),1);
   ctx.fillStyle=c;
   for(let i=0;i<=steps;i++)ctx.fillRect(round(x+(X-x)*i/steps),round(y+(Y-y)*i/steps),n,n);
 }
 function oval(x,y,a,b,c){
   x=round(x);y=round(y);a=round(a);b=round(b);ctx.fillStyle=c;
   for(let j=-b;j<=b;j++){
     const span=round(a*sqrt(1-(j/(b+.25))**2));
     ctx.fillRect(x-span,y+j,2*span+1,1);
   }
 }
 function poly(c,...p){
   let min=Infinity,max=-Infinity;
   for(let i=1;i<p.length;i+=2){min=Math.min(min,p[i]);max=Math.max(max,p[i])}
   ctx.fillStyle=c;
   for(let y=ceil(min);y<max;y++){
     const xs=[];
     for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
       const a=p[i+1],b=p[j+1];
       if((a>y)!==(b>y))xs.push(round(p[i]+(y-a)*(p[j]-p[i])/(b-a)));
     }
     xs.sort((a,b)=>a-b);
     for(let j=0;j<xs.length;j+=2)ctx.fillRect(xs[j],y,xs[j+1]-xs[j],1);
   }
 }
 function pick(p){return p[floor(rnd(p.length))]}
 return {canvas,ctx,rect,line,oval,poly,pick,rnd};
}
export function glow(ctx,x,y,r,color,alpha){
 const g=ctx.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,color);g.addColorStop(1,color+"00");
 ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=alpha;ctx.fillStyle=g;
 ctx.fillRect(x-r,y-r,2*r,2*r);ctx.restore();
}
export function gem(p,x,y,r,purple=false){
 const {poly,line}=p;
 const colors=purple?["#40287c","#a841f8","#e085ff","#ffe1fa"]:["#095983","#08c5da","#54fff5","#efffff"];
 const paint=(w,h,c)=>poly(c,x-w,y,x,y-h,x+w,y,x,y+h);
 paint(r+2,r*1.64+2,"#141437");paint(r,r*1.64,colors[0]);
 poly(colors[1],x-r,y,x,y-1.64*r,x+r,y,x,y+.45*r);
 poly(colors[2],x-r,y,x,y-1.64*r,x-.23*r,y,x,y+1.6*r);
 line(x-r,y,x,y-1.64*r,colors[3]);line(x,y-r*1.5,x,y+r,colors[3]);
}
export function crest(p,x,y,r,power=true){
 const {oval,rect}=p;
 for(const [a,c] of [[r+2,"#332336"],[r,"#a45732"],[r-1,"#ffd76f"],[r-3,"#4e3033"],[r-4,"#113951"]])oval(x,y,a,a,c);
 rect(x-3,y-r-2,7,6,"#194150");rect(x-3,y+r-4,7,7,"#194150");
 for(const s of [-1,1])rect(x+s*(r+1)-3,y-1,7,3,"#fff1a3");
 if(power)gem(p,x,y,r*.54);
 else oval(x,y,r*.42,r*.76,"#675778");
}
