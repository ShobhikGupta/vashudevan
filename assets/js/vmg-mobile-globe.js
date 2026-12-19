// Compact, device-independent globe for mobile. Land sampling is Natural Earth;
// markets and interaction remain controlled by the shared Approach module.
import land from './vmg-mobile-globe-land.js';
const rad=Math.PI/180;
function vector(lat,lon){const a=lat*rad,b=lon*rad,c=Math.cos(a);return [c*Math.cos(b),c*Math.sin(b),Math.sin(a)]}
const points=land.map(([lat,lon])=>vector(lat,lon));
export default function create(canvas,opts){
 const ctx=canvas.getContext('2d');if(!ctx)throw Error('2D canvas unavailable');
 let state={...opts},last=0;
 function paint(force=false){
  const now=performance.now();if(!force&&now-last<28)return;last=now;
  const w=canvas.width,h=canvas.height,r=Math.min(w,h)*.435,x=w/2,y=h/2;
  const lon=Math.PI*1.5-state.phi,lat=state.theta,cl=Math.cos(lon),sl=Math.sin(lon),ct=Math.cos(lat),st=Math.sin(lat);
  function project(v){const front=v[0]*cl+v[1]*sl;return [-v[0]*sl+v[1]*cl, v[2]*ct-front*st, front*ct+v[2]*st]}
  ctx.clearRect(0,0,w,h);
  const gradient=ctx.createRadialGradient(x-r*.32,y-r*.36,r*.05,x,y,r);gradient.addColorStop(0,'#304d64');gradient.addColorStop(1,'#101e30');
  ctx.fillStyle=gradient;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#466278';ctx.lineWidth=Math.max(.5,w/630);ctx.stroke();
  for(const v of points){const [a,b,z]=project(v);if(z<=.025)continue;ctx.fillStyle=z>.58?'#8097a9':'#547083';const d=Math.max(.65,w*.0036*(.55+.45*z));ctx.fillRect(x+a*r-d/2,y-b*r-d/2,d,d)}
  const ordered=[...state.markers].sort((a,b)=>a.size-b.size);
  for(const m of ordered){const [a,b,z]=project(vector(...m.location));if(z<=0)continue;const px=x+a*r,py=y-b*r,rr=r*m.size;ctx.beginPath();ctx.arc(px,py,rr,0,Math.PI*2);ctx.fillStyle='rgb('+m.color.map(v=>Math.round(v*255)).join(',')+')';if(m.size>.04){ctx.shadowBlur=w*.04;ctx.shadowColor='#f5bd76'}ctx.fill();ctx.shadowBlur=0}
 }
 function update(next){state={...state,...next};if(next.width&&next.width!==canvas.width)canvas.width=next.width;if(next.height&&next.height!==canvas.height)canvas.height=next.height;paint(!!next.markers||!!next.width)}
 paint(true);return {update,destroy(){ctx.clearRect(0,0,canvas.width,canvas.height)}};
}
