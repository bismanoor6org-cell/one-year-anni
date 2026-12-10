const canvas=document.getElementById('sky'),ctx=canvas.getContext('2d');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let shapeCache=new Map(),holdCache=new Map(),lastTime=null,playTime=0;
let w=innerWidth,h=innerHeight,points=[],stars=[],born=null,messages=[];
function makeMessage(lines){const c=document.createElement('canvas');c.width=900;c.height=650;const g=c.getContext('2d');g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';let fontSize=62;g.font='600 '+fontSize+'px Georgia, Segoe UI Emoji';while(g.measureText(lines[0]).width>850){fontSize--;g.font='600 '+fontSize+'px Georgia, Segoe UI Emoji';}lines.forEach((line,i)=>g.fillText(line,450,325+(i-(lines.length-1)/2)*92));const d=g.getImageData(0,0,900,650).data,out=[];for(let y=0;y<650;y+=3)for(let x=0;x<900;x+=3)if(d[(y*900+x)*4+3]>90)out.push({u:x/900,v:y/650});return out;}
function resize(){shapeCache.clear();holdCache.clear();w=innerWidth;h=innerHeight;const d=Math.min(devicePixelRatio||1,2);canvas.width=w*d;canvas.height=h*d;ctx.setTransform(d,0,0,d,0,0);stars=Array.from({length:0},()=>({x:Math.random(),y:Math.random(),r:Math.random()*.8+.2,p:Math.random()*6.28}));messages=[makeMessage(['Happy One Year of Us, Safuuuuuu! ❤️🥹']),makeMessage(['I Love You Safuuu😘🫀❤️'])];}resize();addEventListener('resize',resize);
function smooth(x){x=Math.max(0,Math.min(1,x));return x*x*x*(x*(x*6-15)+10)}
fetch('portrait.json').then(r=>{if(!r.ok)throw Error('Portrait unavailable');return r.json()}).then(data=>{points=data.map(([u,v,b],i)=>({u,v,b,p:(i*2.39996)%6.28,q:((i*7919)%1000)/1000}));born=playTime;}).catch(()=>{const notice=document.createElement('p');notice.textContent='Portrait load nahi hui. Page refresh karo.';notice.style.cssText='position:fixed;inset:45% 12px auto;text-align:center;color:white;font:16px Arial';document.body.appendChild(notice);});
function target(type,p,i,t){const ph=Math.min(h*.92,w*.92*990/650),pw=ph*650/990,size=Math.min(w,h*.9);if(type===3||type===4){const a=p.p,spread=(p.q-.5),extent=Math.min(w*.85,h*.74);let x,y;if(type===3){const scale=.76+.24*p.q;x=16*Math.pow(Math.sin(a),3)/32*extent*scale;y=-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/32*extent*scale;}else{const den=1+Math.sin(a)*Math.sin(a);x=Math.cos(a)/den*extent*.49;y=Math.sin(a)*Math.cos(a)/den*extent*.49;x+=Math.cos(a)*spread*extent*.035;y+=Math.sin(a)*spread*extent*.035;}return{x:w/2+x,y:h/2+y,alpha:.16+.35*p.b,r:Math.max(.3,extent/900*.65)};}if(type===0)return{x:(w-pw)/2+p.u*pw,y:(h-ph)/2+p.v*ph,alpha:Math.min(.93,Math.pow(p.b,1.35)*1.65),r:Math.max(.29,pw/650*.72)};if(type===-1){const a=p.p+t*.5+p.v*4,rad=size*(.1+p.q*.55);return{x:w/2+Math.cos(a)*rad,y:h/2+Math.sin(a*1.2)*rad*.8,alpha:.26,r:.65};}
const list=messages[type-1],q=list[(i*7919)%list.length],mw=Math.min(w*.92,900),mh=mw*650/900;return{x:(w-mw)/2+q.u*mw,y:(h-mh)/2+q.v*mh,alpha:.85,r:Math.max(.32,mw/900*.75)};}
function render(now){requestAnimationFrame(render);if(document.hidden){lastTime=null;return;}if(lastTime!==null)playTime+=Math.min(now-lastTime,100);lastTime=now;ctx.globalAlpha=1;ctx.fillStyle='#000';ctx.fillRect(0,0,w,h);const t=reduced?0:playTime/1000;
for(const s of stars){ctx.globalAlpha=.12+.25*(.5+.5*Math.sin(t+s.p));ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(s.x*w+Math.sin(t*.5+s.p)*8,s.y*h+Math.cos(t*.4+s.p)*6,s.r,0,Math.PI*2);ctx.fill();}
if(born===null)return;const age=(playTime-born)/1000,cycle=age%39;let from,to,mix=0;
// Gather into the portrait, then the two messages.
if(cycle<4){from=age<39?-1:2;to=0;mix=smooth(cycle/4)}
else if(cycle<16){from=to=0}
else if(cycle<20){from=0;to=1;mix=smooth((cycle-16)/4)}
else if(cycle<27){from=to=1}
else if(cycle<31){from=1;to=2;mix=smooth((cycle-27)/4)}
else{from=to=2}
if(reduced){from=to=[0,1,2][Math.floor(age/12)%3];mix=0;}const moving=from!==to,swirl=reduced?0:Math.sin(mix*Math.PI);

if(!moving){
 let layer=holdCache.get(from);
 if(!layer){layer=document.createElement('canvas');layer.width=canvas.width;layer.height=canvas.height;const lc=layer.getContext('2d');lc.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);paintDots(lc,cached(from),null,0,0);holdCache.set(from,layer);}
 ctx.globalAlpha=reduced?1:.97+.03*Math.sin(t*1.2);ctx.drawImage(layer,0,0,w,h);
}else{paintDots(ctx,cached(from),cached(to),mix,swirl);}
ctx.globalAlpha=1;}requestAnimationFrame(render);








function cached(type){if(!shapeCache.has(type)){shapeCache.set(type,points.map((p,i)=>target(type,p,i,0)));}return shapeCache.get(type);}
function paintDots(context,from,to,mix,swirl){
 const groups=Array.from({length:20},()=>new Path2D());
 for(let i=0;i<from.length;i++){const a=from[i],b=to?to[i]:a,p=points[i];
 const x=a.x+(b.x-a.x)*mix+Math.sin(p.p)*swirl*24,y=a.y+(b.y-a.y)*mix+Math.cos(p.p)*swirl*18;
 const alpha=a.alpha+(b.alpha-a.alpha)*mix,r=(a.r+(b.r-a.r)*mix)*.85;
 const bin=Math.max(0,Math.min(19,Math.floor(alpha*20)));const path=groups[bin];path.moveTo(x+r,y);path.arc(x,y,r,0,Math.PI*2);
 }
 context.fillStyle='#fff';for(let i=0;i<groups.length;i++){context.globalAlpha=(i+.5)/20;context.fill(groups[i]);}context.globalAlpha=1;
}
const song=new Audio('song.mp3');song.loop=true;song.volume=.25;let songOn=false;
function startSong(){song.volume=.25;const pending=song.play();if(pending)pending.then(()=>{songOn=true;}).catch(()=>{});}
startSong();
addEventListener('pointerdown',()=>{if(song.paused)startSong();},{passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(!song.paused){song.pause();songOn=true;}}else if(songOn)startSong();});

