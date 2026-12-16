// World-space effects. Geometry and progress always use the simulation clock.
const {sin,cos,PI}=Math;
const tau=2*PI;
function danger(ctx,e,p){
 const bolt=e.style==="bolt"||e.kind==="enemyBolt",angle=PI/2-e.yaw;
 const origin=e.kind==="enemyTelegraph"?e.source:e;
 ctx.save();ctx.translate(origin.x,origin.z);
 if(bolt){
  const x=e.targetX-origin.x,y=e.targetZ-origin.z;
  ctx.strokeStyle="#fff1b9";ctx.lineWidth=.07;ctx.setLineDash([.18,.24]);
  ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(x,y);ctx.stroke();ctx.setLineDash([]);
  ctx.translate(x,y);
 }else if(e.halfAngle)ctx.rotate(angle);
 const r=bolt?e.radius:e.range;
 function outline(radius){
  ctx.beginPath();
  if(e.halfAngle&&!bolt){
   ctx.moveTo(0,0);ctx.arc(0,0,radius,-e.halfAngle,e.halfAngle);ctx.closePath();
  }else ctx.arc(0,0,radius,0,tau);
 }
 outline(r);
 ctx.fillStyle="rgba(247,27,33,"+(.1+p*.13)+")";ctx.fill();
 ctx.strokeStyle="#68142d";ctx.lineWidth=.2;ctx.stroke();
 ctx.strokeStyle=p>.85?"#fff4bb":"#ff6258";ctx.lineWidth=.105;ctx.stroke();
 outline(r*p);
 ctx.strokeStyle="#ffd699";ctx.lineWidth=.055;ctx.stroke();
 ctx.restore();
}
function lightning(ctx,p,seed,low){
 ctx.lineJoin="bevel";
 for(let i=0;i<(low?3:6);i++){
  ctx.save();ctx.rotate(seed+i*2.4+p*.3);ctx.scale(1+p*.48,1+p*.48);
  ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(.14,-.39);ctx.lineTo(-.12,-.51);
  ctx.lineTo(.15,-.91);ctx.lineTo(.02,-1.02);ctx.lineTo(.19,-1.24);
  ctx.moveTo(.08,-.36);ctx.lineTo(.36,-.48);ctx.lineTo(.56,-.85);
  ctx.strokeStyle="#9978ff";ctx.lineWidth=.14;ctx.stroke();
  ctx.strokeStyle="#f3ffff";ctx.lineWidth=.065;ctx.stroke();ctx.restore();
 }
}
function embers(ctx,p,low){
 for(let i=0;i<(low?5:12);i++){
  const drift=(p+i*.73)%1;
  ctx.save();ctx.translate(.43*sin(i*1.6+drift*.6),.25-drift*1.52);
  ctx.globalAlpha*=1-drift*.9;ctx.fillStyle=i%3?"#ff7328":"#ffd95d";
  ctx.fillRect(-.055,-.05,.105,.12+drift*.12);ctx.restore();
 }
}
function rays(ctx,p,low){
 for(let i=0;i<(low?4:7);i++){
  ctx.save();ctx.rotate(i*2.4);ctx.translate(0,-.19-p*.4);
  ctx.fillStyle="#419fff";ctx.beginPath();ctx.moveTo(-.14,.15);
  ctx.lineTo(-.11,-.14);ctx.lineTo(.09,-.73);ctx.lineTo(.16,.08);ctx.closePath();ctx.fill();
  ctx.fillStyle="#d5ffff";ctx.beginPath();ctx.moveTo(-.12,.04);
  ctx.lineTo(.09,-.73);ctx.lineTo(0,.1);ctx.closePath();ctx.fill();ctx.restore();
 }
}
function leaves(ctx,p,low){
 for(let i=0;i<(low?4:9);i++){
  const a=i*2.4+p*1.5;
  ctx.save();ctx.translate(cos(a)*1.02,.47-p*2+sin(a)*.46);
  ctx.rotate(sin(a)*.78);
  ctx.beginPath();ctx.moveTo(0,.12);ctx.quadraticCurveTo(-.27,0,.04,-.36);ctx.quadraticCurveTo(.23,-.08,0,.12);
  ctx.fillStyle=i%2?"#77ec62":"#a7ff89";ctx.fill();ctx.strokeStyle="#196143";ctx.lineWidth=.035;ctx.stroke();
  ctx.beginPath();ctx.moveTo(0,.2);ctx.lineTo(.02,-.17);ctx.strokeStyle="#f5ffe7";ctx.stroke();
  ctx.restore();
 }
}
function veil(ctx,p,low){
 for(let i=0;i<(low?5:12);i++){
  const a=i*2.4+p*2,m=1.25*(1-p);
  ctx.save();ctx.translate(cos(a)*m,sin(a)*m*.8-.1);ctx.globalAlpha*=.66;
  ctx.fillStyle=i%2?"#532370":"#893bb3";
  ctx.beginPath();ctx.arc(0,0,.18+.15*p,0,tau);ctx.fill();
  ctx.beginPath();ctx.arc(0,0,.21+.14*p,a-1,a+1);ctx.lineWidth=.055;
  ctx.strokeStyle="#d393ff";ctx.stroke();ctx.restore();
 }
}
const magic={fireball:embers,emberBurst:embers,meteor:embers,whiteout:rays,frost:rays,ice:rays,
 shade:veil,nightstep:veil,smokeVeil:veil,shadow:veil,blink:veil,healing:leaves,lightning};
const custom=[embers,null,rays,lightning,null,null,leaves,null,veil];
export function paintEffect(ctx,e,quality){
 const p=Math.max(0,Math.min(1,1-e.life/(e.maxLife||1)));
 if(e.kind==="enemyTelegraph"||e.kind==="enemyBolt"){
  danger(ctx,e,p);
  return e.kind==="enemyTelegraph";
 }
 const shot=e.kind==="projectile";
 const draw=magic[e.kind]||magic[e.skillId]||custom[e.element]||(shot&&e.shape==="ice"&&e.skillId!=="snare"?rays:null);
 if(!draw||e.kind==="skillZone")return false;
 ctx.save();ctx.translate(e.x,e.z);
 if(!shot)ctx.globalAlpha=Math.min(1,(1-p)*1.8);
 if(shot)ctx.scale(.78,.78);
 if(draw===lightning)lightning(ctx,p,e.seed||0,quality==="low");
 else draw(ctx,p,quality==="low");
 ctx.restore();
 // Retain distinct projectile tips, impact rings and area boundaries.
 return e.kind==="healing"||e.kind==="blink"||e.kind==="lightning";
}
