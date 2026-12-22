import {Figures} from './figures.js';
import {RIG} from './rig.js';
const U=new URLSearchParams(location.search),still=U.has('still'),V=k=>U.get(k)?.split(',').map(Number);
const hero=document.querySelector('.hero'),c=hero.querySelector('canvas'),say=hero.querySelector('.say'),words=hero.querySelector('.words'),pauseB=hero.querySelector('.pause'),h1=hero.querySelector('h1'),foot=hero.querySelector('.foot'),layer=hero.querySelector('.boxes');
// the works. Each one is acted out by the figures: name, what you see, venue, link
const WORK=[,['STAND','Teaching students to stand on their own','ArXiv 2026','https://arxiv.org/abs/2611.33749'],['HumanSkill-4D','“Select the upper clothing while both arms lift”','ArXiv 2026','https://arxiv.org/abs/2610.24452'],['Diffusion-FSCIL','Few-shot learning from diffusion features','ArXiv 2025','https://arxiv.org/abs/2503.23402'],['SDDGR','Learns new classes, still detects the old','CVPR 2024 Highlight','https://arxiv.org/abs/2402.17323'],['Where Is the Bee?','1st place, ECCV 2026 BuzzSpot Challenge','','https://arxiv.org/abs/2608.08580']];
const ROW=[4,3,5,2,1],NEXT=[1,2,3,4,5],LEN=[0,9,6.2,5.6,6.2,6.4],q=Math.PI/180;       // order they were made, order they play, seconds each
const FOCUS=[0,-1.72,.12,1.34,1.0,0];        // where a phone looks
const HB=RIG.hold,J=RIG.J,PAR=[-1,0,1,2,3,2,5,6,7,2,9,10,11,0,13,14,0,16,17],CATP=[-1,0,0,2,3];
const hand=(k,b,a,d)=>[J[k][b][0]+a[0]*d,J[k][b][1]+a[1]*d,J[k][b][2]+a[2]*d];
const person=(k,x,z,yaw,work,o={})=>({k,x,z,yaw:yaw*q,work,rig:J[k],par:PAR,p:[{f:k,J:1,c:o.c||0,cl:o.cl,way:o.way}],...o});
// how far the colour has to travel: from the teacher's head to the hands (0..1), then from the child's hands to its feet (1..2)
const ds=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),limb=(j,b)=>b>8?[j[10],j[11],j[12]]:[j[6],j[7],j[8]];
const give=(x,y,z,b)=>{const j=J.teacher,p=[x,y,z],[S,E,W]=limb(j,b),n=ds(j[4],S),T=n+ds(S,E)+ds(E,W)+.17,d=b===6||b===10?n+ds(p,S):b===7||b===11?n+ds(S,E)+ds(p,E):b===8||b===12?n+ds(S,E)+ds(E,W)+ds(p,W):ds(p,j[4])*.9;return .02+d/T};
const take=(x,y,z,b)=>{const j=J.child,p=[x,y,z],[S,E,W]=limb(j,b),e=.05;return 1+(b===8||b===12?ds(p,W)*.4:b===7||b===11?e+ds(p,W):b===6||b===10?e+ds(W,E)+ds(p,E):e+ds(W,E)+ds(E,S)+Math.min(ds(p,j[6]),ds(p,j[10])))};
const CAST=[
 person('lifter',.10,-.62,0,2,{cl:2,see:.7}),
 person('teacher',-2.06,-.35,58,1,{c:6,see:.25,way:give}),
 person('birder',1.52,-.30,-14,3,{see:.3}),
 person('shooter',-.86,-1.75,-72,5,{see:0}),
 {k:'cat',x:.80,z:.10,yaw:-.16,work:4,rig:J.cat,par:CATP,see:1,p:[{f:'cat',J:1,c:4,s:.96}]},
 person('child',-1.34,.02,38,1,{c:1,see:.8,way:take}),
 {k:'bee',x:0,z:0,yaw:0,work:5,p:[{f:'bee',c:5,s:.30}]}];
{const B=CAST[2].p,b=(f,b,t,y,s,m)=>B.push({f,c:3,b,t,r:[y*q,0,0],s,m});
 b('bird',12,hand('birder',12,[-.5,.16,.85],.10),150,.74); b('bird',8,hand('birder',8,[.7,.12,.7],.10),-120,.74); b('bird',5,[J.birder[6][0]-.03,J.birder[6][1]+.055,-.02],-35,.62); b('wing',0,[-.70,1.80,.12],70,.78,1); b('wing',0,[.62,1.60,.05],-62,.70,2);
 CAST[3].p.push({f:'camera',c:0,b:8,t:[(J.shooter[8][0]+J.shooter[12][0])/2+.012,1.585,.262],r:[0,0,0]});}
const mq=matchMedia('(prefers-reduced-motion:reduce)'); let calm=mq.matches,paused=false;
words.innerHTML=ROW.map(i=>`<button type="button" aria-pressed="false" data-i="${i}">${WORK[i][0]}</button>`).join(' '); const W=i=>words.querySelector(`[data-i="${i}"]`);
// anything missing or broken (WebGL2, DecompressionStream, the network, the driver): a still picture takes the place of the figures
let F,off=false; const flat=e=>{ if(off)return; off=true; hero.classList.add('flat'); const i=hero.querySelector('.poster'); i.src=i.dataset.src; if(e)console.warn('figures: still picture shown,',e.message||e) };
function build(){ F=window.F=new Figures(c,{keep:still,cap:90000}); Object.assign(F.opt,{gscale:.5,key:.76,fill:.39,amb:[.08,.10],tone:[[.29,.31,.37],[.755,.77,.80],[1,.997,.988]],ink:[[0,.02,.24],[.025,.155,.77],[.40,.54,1]]}); F.S[0]=0 }
try{ if(!('DecompressionStream'in self))throw Error('no DecompressionStream'); if(navigator.connection?.saveData)throw Error('data saver is on'); build() }catch(e){ flat(e); throw e } const fig={};
const PH=matchMedia('(max-width:559px),(max-width:699px) and (orientation:portrait)'); // the same rule as in the page's styles
let dirty=true,w=0,h=0,D=1,Q=1,ppm=200,t=0,wave=1,cur=0,since=0,nx=0,next=9e9,hold=0,px=null,py=0,pan=0,ready=false;
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},ease=x=>x<.5?4*x*x*x:1-Math.pow(2-2*x,3)/2;
function size(){const b=hero.getBoundingClientRect(); if(!b.width)return; w=b.width;h=b.height; D=(still?devicePixelRatio:Math.min(devicePixelRatio,PH.matches?1.75:1.5))*Q; const X=Math.round(w*D),Y=Math.round(h*D); if(c.width!==X||c.height!==Y){c.width=X;c.height=Y}
  const a=h1.getBoundingClientRect(),f=foot.getBoundingClientRect(),narrow=PH.matches,letters=a.bottom-b.top,head=letters-(narrow?.30*a.height/2:.2*a.height),feet=f.top-b.top-(narrow?20:26);
  F.eye=[0,3.4,13]; F.tgt=[0,1,0]; const S=(feet-head)/1.83,dist=Math.hypot(13,2.4); ppm=S; F.fov=2*Math.atan(h/2/(S*dist)); const p=Math.atan2(2.4,13),cz=13*Math.cos(p)+3.4*Math.sin(p),cy=-3.4*Math.cos(p)+13*Math.sin(p); F.off=[0,(h/2-feet-cy/cz*S*dist)*D]; dirty=true; }
function tell(i){say.innerHTML=i?`<a href="${WORK[i][3]}" target="_blank" rel="noopener">${WORK[i][1]}</a>${WORK[i][2]?`<span class="v">, ${WORK[i][2]}</span>`:''}`:''}
function ask(i,now){ if(i===cur&&!now)return; cur=i; since=0; F.qb=F.qa; F.qa=i; wave=calm||now?1:0; F.front=wave?99:-9; if(wave)F.qb=F.qa; for(const b of words.querySelectorAll('button'))b.setAttribute('aria-pressed',b.dataset.i==i); tell(i); nx=(NEXT.indexOf(i)+1)%5; next=t+LEN[i]; if(calm&&ready)still1(); dirty=true; }
// reduced motion: jump to the end of a scene, nothing moves
function still1(){since=9;F.G.fill(1);live(0);for(const f of F.figs)if(f.rig)F.settle(f)}
// the opening is over: every work has arrived
function open(){born=1e3;F.B.fill(0);F.G.fill(1);for(const x of words.querySelectorAll('button')){x.classList.add('in');x.classList.remove('new')}}
// this machine cannot keep up: from here on nothing moves by itself
function rest(){calm=true;open();for(const f of F.figs)f.grow=1;ask(cur||1,1)}
// ---- skeleton: rotation vectors per joint -> one matrix per bone, relative to the baked pose
function fk(f){ const R=f.q,P=f.rig,M=f.J; for(let b=0;b<P.length;b++){ const x=R[b*3],y=R[b*3+1],z=R[b*3+2],a=Math.hypot(x,y,z),o=b*12,s=a<1e-6?1:Math.sin(a)/a,k=a<1e-6?.5:(1-Math.cos(a))/(a*a),cs=Math.cos(a);
    const L=[cs+k*x*x,k*x*y-s*z,k*x*z+s*y, k*x*y+s*z,cs+k*y*y,k*y*z-s*x, k*x*z-s*y,k*y*z+s*x,cs+k*z*z],j=P[b],T=[j[0]-L[0]*j[0]-L[1]*j[1]-L[2]*j[2],j[1]-L[3]*j[0]-L[4]*j[1]-L[5]*j[2],j[2]-L[6]*j[0]-L[7]*j[1]-L[8]*j[2]],p=f.par[b]*12;
    if(p<0)for(let r=0;r<3;r++){for(let i=0;i<3;i++)M[o+r*4+i]=L[r*3+i];M[o+r*4+3]=T[r]+f.root[r]}
    else for(let r=0;r<3;r++){const A=M[p+r*4],B=M[p+r*4+1],C=M[p+r*4+2];for(let i=0;i<3;i++)M[o+r*4+i]=A*L[i]+B*L[3+i]+C*L[6+i];M[o+r*4+3]=A*T[0]+B*T[1]+C*T[2]+M[p+r*4+3]} } }
const add=(f,b,x,y,z)=>{const q=f.q;q[b*3]+=x;q[b*3+1]+=y;q[b*3+2]+=z};
const mixin=(f,H,w)=>{if(w)for(const b in H){const v=H[b];add(f,+b,v[0]*w,v[1]*w,v[2]*w)}};
const lift={a:14,down:1}; let held=0,low=0,gone=1; const bee={p:[-1.55,1.62,-1.5],v:[0,0,0]},mark=[0,0,0];
function live(dt){ // breathing, glances and the five scenes
  const s=since; 
  // teaching to stand: down on bent knees, hands held; the colour flows over while the child gets up; then the hands let go
  low=cur===1?ss(0,.75,s)*(1-ss(1.75,3.1,s)):0; held=cur===1?ss(1.75,3.1,s)*(1-ss(3.55,4.25,s)):0; F.flow=cur===1&&s<3.6?-.12+1.2*ss(.45,1.75,s)+1.25*ss(1.65,3.3,s):99; F.S[1]=1; F.S[6]=cur===1?1-ss(3.6,4.5,s):0;
  { const a=cur===2?s%6.4:9,up=ss(.35,2.0,a)*(1-ss(3.3,4.7,a)); lift.a=14+76*up; const rising=a<3.3; F.S[2]=cur===2?(rising?ss(26,44,lift.a):ss(66,88,lift.a)):1; }
  if(cur===3)gone=s<.55?1-.93*ss(0,.55,s):.07+.93*Math.pow(cl((s-.75)/2.1),.8); else gone=1;
  for(const f of F.figs){ if(!f.rig)continue; const k=f.k,R=f.q,e=f.x*2.7+f.z; R.fill(0); f.root.fill(0);
    if(k==='cat'){ add(f,2,.10*Math.sin(t*.9),0,.05*Math.sin(t*.7+1)); add(f,3,.16*Math.sin(t*.9-.6),0,.07*Math.sin(t*.7)); add(f,4,.24*Math.sin(t*.9-1.2),0,.10*Math.sin(t*.7-.8)); add(f,1,f.ly*0,f.lx*.8,f.ly*.4+.03*Math.sin(t*.6)); }
    else { const br=Math.sin(t*1.55+e),sw=Math.sin(t*.43+e*2); add(f,1,-.006*br,0,.010*sw); add(f,2,-.012*br,.02*Math.sin(t*.31+e),-.006*sw); add(f,5,0,0,.014*br); add(f,9,0,0,-.014*br); add(f,3,.01*br+f.ly*.35,f.lx*.35,0); add(f,4,f.ly*.45+.012*Math.sin(t*.7+e),f.lx*.45+.03*Math.sin(t*.37+e*3),.01*sw); add(f,2,0,f.lx*.20,0); add(f,6,.012*br,0,.010*sw); add(f,10,.012*br,0,.010*sw); }
    if(k==='teacher'){mixin(f,HB.teacher,held);mixin(f,HB.teacherLow,low); const g=1-held-low; add(f,7,0,.05*g*Math.sin(t*1.3),0)}
    if(k==='child'){mixin(f,HB.child,held);mixin(f,HB.childLow,low);for(let i=0;i<3;i++)f.root[i]=HB.root[i]*low; const g=(1-held-low)*(cur===1?.35+.75*Math.exp(-cl(s-4.2,0,9)*.5):.35); const a=Math.sin(t*3.1)*g,b=Math.sin(t*2.3+1)*g; add(f,0,.03*b,0,.055*a); add(f,1,-.02*b,0,-.04*a); add(f,6,0,.05*b,.16*a+.05*b); add(f,10,0,-.05*b,.16*a-.05*b); add(f,7,0,0,.10*a); add(f,11,0,0,.10*a)}
    if(k==='lifter'){const d=(lift.a-80)*q; add(f,6,0,0,d*.86);add(f,5,0,0,d*.14);add(f,10,0,0,-d*.86);add(f,9,0,0,-d*.14); add(f,7,0,0,-.10*Math.sin((lift.a-14)/76*Math.PI));add(f,11,0,0,.10*Math.sin((lift.a-14)/76*Math.PI)); add(f,4,-.10*(lift.a-14)/76,0,0)}
    fk(f); }
  // the bee wanders over the letters and the people; when asked, it stays closer to the camera
  { const T=t*.55,a=cur===5?[-1.44+.09*Math.sin(T*2.1),1.48+.06*Math.sin(T*3.1+1),-1.35+.10*Math.cos(T*1.7)]:[-.2+1.75*Math.sin(T*.42),1.86+.20*Math.sin(T*1.1),-.9+.5*Math.cos(T*.6)]; const f=fig.bee; if(f){ for(let i=0;i<3;i++){const acc=(a[i]-bee.p[i])*3.2-bee.v[i]*2.6; bee.v[i]+=acc*dt; bee.p[i]+=bee.v[i]*dt} const j=[.012*Math.sin(t*23),.014*Math.sin(t*29),.010*Math.sin(t*19)]; f.x=bee.p[0]+j[0]; f.z=bee.p[2]+j[2]; {const g=cur===5?-1.05+.25*Math.sin(t*.8):Math.atan2(bee.v[0],bee.v[2]+.02);let d=(g-f.yaw)%6.2832;if(d>3.1416)d-=6.2832;if(d<-3.1416)d+=6.2832;f.yaw+=d*(1-Math.exp(-dt*3))} const M=f.J; const p=-.25; M[0]=1;M[5]=Math.cos(p);M[6]=-Math.sin(p);M[9]=Math.sin(p);M[10]=Math.cos(p);M[7]=bee.p[1]+j[1];f.sk=null; } }
}
// ---- detection boxes, drawn by the page over the canvas
const boxes=[]; function box(name,g,part){const e=document.createElement('div');e.innerHTML=`<span>${name}</span>`;layer.append(e);const b={e,g,part,on:0,r:null};boxes.push(b);return b}
function rect(b){ const f=fig[b.g]; if(!f)return null; const cs=Math.cos(f.yaw),sn=Math.sin(f.yaw),P=f.pos,e=F.eye,fx=.5*h/Math.tan(F.fov/2),[i0,n]=b.part===undefined?[0,f.n]:f.parts[b.part],st=n>5000?11:n>2500?6:3; let x0=9e9,y0=9e9,x1=-9e9,y1=-9e9,oy=b.g==='bee'?f.J[7]:0; for(let i=i0;i<i0+n;i+=st){const j=i*3,X=cs*P[j]+sn*P[j+2]+f.x-e[0],Y=P[j+1]+oy-e[1],Z=-sn*P[j]+cs*P[j+2]+f.z-e[2],z=X*F.f[0]+Y*F.f[1]+Z*F.f[2],u=(X*F.r[0]+Y*F.r[1]+Z*F.r[2])/z*fx+w/2+F.off[0]/D,v=h/2-(X*F.u[0]+Y*F.u[1]+Z*F.u[2])/z*fx-F.off[1]/D; if(u<x0)x0=u;if(u>x1)x1=u;if(v<y0)y0=v;if(v>y1)y1=v} const m=b.g==='bee'?9:5; return [x0-m,y0-m,x1+m,y1+m]; }
const boxOf=f=>rect({g:f.k,part:0});
function marks(dt){ if(!boxes.length){ for(const k of['teacher','child','lifter','birder','shooter'])box('person',k,0).at=.35; box('cat','cat').at=1.5; for(const i of[1,2,3,4,5])box('bird','birder',i).at=2.4+.09*i; const b=box('bee','bee'); b.bee=1; }
  F.cam(); for(const b of boxes){ const go=b.bee?cur===5&&since>.35:cur===4&&since>b.at&&fig[b.g]; if(!go){if(b.on){b.on=0;b.r=null;b.e.classList.remove('on')}continue} let r=rect(b); if(!r)continue;
    if(b.bee){ const s=since-.35,H=[[.16,.50],[.74,.36],[.40,.62]],k=Math.floor(s/.42); if(k<3){const X=H[k][0]*w,Y=H[k][1]*h,z=34;r=[X-z,Y-z,X+z,Y+z];b.e.classList.add('scan')}else b.e.classList.remove('scan'); }
    if(!b.r)b.r=r; else {const a=1-Math.exp(-dt*(b.bee?13:18));for(let i=0;i<4;i++)b.r[i]+=(r[i]-b.r[i])*a} const y=Math.max(b.r[1],22); b.e.style.transform=`translate(${b.r[0].toFixed(1)}px,${y.toFixed(1)}px)`; b.e.style.width=(b.r[2]-b.r[0]).toFixed(1)+'px'; b.e.style.height=(b.r[3]-y).toFixed(1)+'px'; if(!b.on){b.on=1;b.e.classList.add('on')} } }
// ---- the opening: people first, then one work after another. New is blue, learned turns white
const T0=1.5,GAP=.8; let born=calm?1e3:0; const ARR=[4,3,5,2,1];
function learn(dt){ if(!ready)return false; const was=born; born+=dt; if(was>T0+GAP*5+1)return false; ARR.forEach((i,n)=>{const s=T0+GAP*n; F.G[i]=i===2?1:cl((born-s)/1.25); F.B[i]=cl((born-s)*4)*cl(1-(born-s-GAP*1.1)/.5); if(born>=s&&was<s){W(i).classList.add('in');tell(i)} W(i).classList.toggle('new',F.B[i]>.5)}); if(born>T0+GAP*4+.5&&!cur){F.B[1]=0;W(1).classList.remove('new');ask(1,1)} else if(cur)F.B[1]=0; return true; }
// the tracked bee gets a close-up, like the crops in the paper
const NS='http://www.w3.org/2000/svg',svg=document.createElementNS(NS,'svg'),rays=[0,1].map(()=>svg.appendChild(document.createElementNS(NS,'line'))),lens=document.createElement('div'); svg.setAttribute('class','rays');lens.className='lens';layer.append(svg,lens); let zoom=0;
function closeup(dt){ const b=boxes.find(b=>b.bee),go=b&&b.on&&since>1.9&&cur===5; zoom=calm?+!!go:cl(zoom+(go?dt/.45:-dt/.2)); if(!zoom||!b||!b.r){F.Z=null;lens.classList.remove('on');svg.classList.remove('on');zoom=go?zoom:0;return} const e=ease(zoom),n=PH.matches?118:Math.min(190,h*.185),[x0,y0,x1,y1]=b.r,gap=PH.matches?26:42,s=(x1-x0)+(n-(x1-x0))*e,side=x0-gap-n>8?-1:1,X=side<0?x0-(gap+s)*e:x0+(x1-x0+gap)*e,Y=Math.max(8,y0-(n*.12)*e); const f=fig.bee; F.Z={f,c:[f.x,f.J[7],f.z],r:[Math.round((X+1)*D),Math.round((h-Y-s+1)*D),Math.round((s-2)*D),Math.round((s-2)*D)],k:1+(n/Math.max(12,x1-x0-18)*.80-1)*e,bg:[.945,.95,.96]};
  lens.classList.add('on');svg.classList.add('on'); lens.style.transform=`translate(${X.toFixed(1)}px,${Y.toFixed(1)}px)`;lens.style.width=lens.style.height=s.toFixed(1)+'px'; const px0=side<0?x0:x1,qx=side<0?X+s:X; [[y0,Y],[y1,Y+s]].forEach(([a,c],i)=>{const l=rays[i];l.setAttribute('x1',px0);l.setAttribute('y1',a);l.setAttribute('x2',qx);l.setAttribute('y2',c)}) }
let turnAt=0; function step(dt){ t+=dt; since+=dt; let busy=learn(dt);
  for(const f of F.figs)if(f.grow<1){f.grow=calm?1:Math.min(1,f.grow+dt/1.7);busy=true}
  if(wave<1){wave=Math.min(1,wave+dt/1.1);const r=Math.min(6,w/ppm/2+.8); F.front=pan-r+2*r*ease(wave); if(wave===1){F.qb=F.qa;F.front=99} busy=true}
  if(calm||paused)return busy;
  if(t>next&&t>hold&&ready)ask(NEXT[nx]);
  const up=1-Math.pow(1-cl(t/2.6),3),az=-2.16+.24*Math.sin(t*.12),el=.2+.47*up; F.L=[Math.cos(el)*Math.sin(az),Math.sin(el),Math.cos(el)*Math.cos(az)];
  const half=w/ppm/2,narrow=half<2.2,see=cur||(born<T0?2:ARR[cl(Math.floor((born-T0)/GAP),0,4)]); const goal=narrow?(see===5?bee.p[0]+.35:FOCUS[see]):0; pan+=(goal-pan)*(1-Math.exp(-dt*(cur?1.7:3.2)));
  const auto=pan+Math.max(2,half)*Math.sin(t*.29),gx=px===null?auto:pan+px*half,gy=px===null?1.55:2.4-py*2.2;
  for(const f of F.figs){ if(!f.rig)continue; const a=cl(Math.atan2(gx-f.x,3.2-f.z)-f.yaw,-1.05,1.05)*f.see,b=cl((1.5-gy)*.22,-.35,.35)*f.see,k=1-Math.exp(-dt*(1.9+.7*Math.sin(f.x*5))); f.lx+=(a-f.lx)*k; f.ly+=(b-f.ly)*k }
  { const k=narrow?0:cl(gx,-3,3)*.05; F.eye[0]+=(pan+k*2.2-F.eye[0])*(1-Math.exp(-dt*3)); F.tgt[0]=pan+(F.eye[0]-pan)*.16; }
  live(dt); F.G[3]=cur===3?gone:born<1e2?F.G[3]:1; 
  // two figures per frame get their depth order refreshed
  for(let i=0;i<2&&F.figs.length;i++){const f=F.figs[turnAt++%F.figs.length];if(f.rig)F.settle(f)}
  return true; }
addEventListener('resize',size); mq.addEventListener('change',()=>{calm=mq.matches;dirty=true});
const choose=i=>{hold=t+18;open();if(i===cur){since=0}else ask(i);next=t+LEN[i]*2};
words.addEventListener('click',e=>{const b=e.target.closest('button');if(b)choose(+b.dataset.i)});
pauseB.addEventListener('click',()=>{paused=!paused;pauseB.setAttribute('aria-pressed',paused);pauseB.setAttribute('aria-label',paused?'Play motion':'Pause motion')});
hero.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){const b=hero.getBoundingClientRect();px=(e.clientX-b.left)/w*2-1;py=(e.clientY-b.top)/h}}); hero.addEventListener('pointerleave',()=>px=null);
// click a figure: its work
function pick(x,y){ F.cam(); const e=F.eye,fx=.5*h/Math.tan(F.fov/2); let best=null; for(const f of F.figs){const cs=Math.cos(f.yaw),sn=Math.sin(f.yaw),P=f.pos,oy=f.k==='bee'?f.J[7]:0,R=f.k==='bee'?400:36; for(let i=0,j=0;i<f.n;i++,j+=3){const X=cs*P[j]+sn*P[j+2]+f.x-e[0],Y=P[j+1]+oy-e[1],Z=-sn*P[j]+cs*P[j+2]+f.z-e[2]; const z=X*F.f[0]+Y*F.f[1]+Z*F.f[2]; if(best&&z>best[0])continue; const u=(X*F.r[0]+Y*F.r[1]+Z*F.r[2])/z*fx+w/2+F.off[0]/D-x,v=h/2-(X*F.u[0]+Y*F.u[1]+Z*F.u[2])/z*fx-F.off[1]/D-y; if(u*u+v*v<R)best=[z,f.work];}} return best&&best[1]; }
c.addEventListener('click',e=>{const b=hero.getBoundingClientRect(),m=pick(e.clientX-b.left,e.clientY-b.top); if(m)choose(m)});
const pull=async f=>{const r=await fetch(new URL('cast/'+f+'.bin',import.meta.url));if(!r.ok)throw Error(f+' '+r.status);return new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('deflate'))).arrayBuffer())};
const files={},get=f=>files[f]??=pull(f).catch(()=>new Promise(r=>setTimeout(r,1500)).then(()=>pull(f)));
let count=0; async function load(g,delay){ const u=await Promise.all(g.p.map(p=>get(p.f))); await new Promise(r=>setTimeout(r)); const f=F.add(g.p.map((p,i)=>({...p,u:u[i]})),[g.x,g.z,g.yaw],0); let i0=0; f.parts=u.map((x,i)=>{const n=x.length/(g.p[i].J?19:17),r=[i0,n];i0+=n;return r}); f.k=g.k;f.work=g.work;f.see=g.see||0;f.lx=f.ly=0; if(g.rig){f.rig=g.rig;f.par=g.par;f.q=new Float32Array(57);f.root=[0,0,0]} f.J=F.I.slice(); f.grow=calm?1:-delay; fig[g.k]=f; dirty=true; if(++count===3){await F.ready();ready=true;window.tP=performance.now()} window.tA=performance.now(); if(calm&&ready&&cur)still1(); }
const frame=dt=>{marks(dt);closeup(dt);F.render()}; size();
if(still){ await document.fonts.load('560 100px Archivo','Junsu Kim'); size(); await Promise.all(CAST.map((a,i)=>load(a,i*.09))); await F.ready(); ready=true; if(V('px')){px=V('px')[0];py=V('px')[1]??.4} const T=V('still')[0],qq=V('q'); for(let i=0;i<T*60;i++){step(1/60)} if(qq){open(); ask(qq[0],1); hold=9e9; for(let i=0;i<(qq[1]??3)*60;i++){step(1/60);marks(1/60);closeup(1/60)}} for(const f of F.figs)if(f.rig)F.settle(f); frame(1/60); F.gl.finish(); window.ms=0; window.done=1; }
else { document.fonts.ready.then(size); (async()=>{for(let i=0;i<CAST.length;i+=3)await Promise.all(CAST.slice(i,i+3).map((a,j)=>load(a,(i+j)*.05)))})().catch(e=>{if(!ready)flat(e);else console.warn('figures:',e.message)});
  if(calm){for(const x of words.querySelectorAll('button'))x.classList.add('in');(async()=>{while(!off&&(!ready||F.figs.length<CAST.length))await new Promise(r=>setTimeout(r,60));if(!off)ask(1,1)})()}
  // the browser may drop the graphics context (long sleep, driver reset): wait for it, then put everybody back
  let lost=false; c.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true});
  c.addEventListener('webglcontextrestored',async()=>{ try{ build(); count=0; for(const k in fig)delete fig[k]; size(); await Promise.all(CAST.map(a=>load(a,0))); for(const f of F.figs)f.grow=1; open(); lost=false; ask(cur||1,1); dirty=true }catch(e){flat(e)} });
  // once, when the teacher is on screen: did the driver really draw it?
  let seenIt=0; const check=()=>{ seenIt=1; const f=fig.teacher,b=f&&boxOf(f); if(!b)return; const x=Math.round((b[0]+b[2])/2*D)-16,y=Math.round((h-(b[1]*.45+b[3]*.55))*D)-16; if(x<0||y<0||x+32>c.width||y+32>c.height)return; const p=new Uint8Array(4096); F.gl.readPixels(x,y,32,32,F.gl.RGBA,F.gl.UNSIGNED_BYTE,p); let k=0; for(let i=3;i<4096;i+=4)k+=p[i]>100; window.drawn=k/1024; if(k<100)flat('nothing was drawn') };
  let last=0,vis=true,acc=0,seen=0; for(const x of['pointermove','pointerdown','keydown','scroll','touchstart'])addEventListener(x,()=>{seen=t},{passive:true}); new IntersectionObserver(e=>{vis=e[0].intersectionRatio>.08},{threshold:[0,.08,.1]}).observe(hero); window.stat={f:0,ms:0}; const LT=[];if(location.hash==='#fps'){try{new PerformanceObserver(l=>{for(const e of l.getEntries())LT.push(e.duration)}).observe({type:'longtask',buffered:true})}catch(e){}const o=document.body.appendChild(document.createElement('output'));o.style.cssText='position:fixed;z-index:9;left:50%;top:8px;background:#fff;color:#000;font:14px monospace;padding:4px 8px';let R=[],p=performance.now();(function q(n){R.push(n-p);p=n;if(R.length>=240){const s=[...R].sort((a,b)=>a-b);const fcp=performance.getEntriesByName('first-contentful-paint')[0]; o.textContent=`${F.N} splats, text ${fcp?fcp.startTime.toFixed(0):'?'}ms, people ${(window.tP||0).toFixed(0)}ms, all ${(window.tA||0).toFixed(0)}ms, long ${LT.map(x=>x.toFixed(0)).join('/')||'0'}ms | display ${(1000*R.length/R.reduce((a,b)=>a+b)).toFixed(0)}/s, p99 ${s[237].toFixed(1)}ms, max ${s[239].toFixed(1)}ms, js ${(stat.ms/stat.f).toFixed(2)}ms, ${c.width}x${c.height}, Q ${Q.toFixed(2)}`;R=[]}requestAnimationFrame(q)})(p)}
  // how fast this screen refreshes while nothing is drawn yet: a phone that saves power gives 30 a second, and drawing less would not change that
  let beat=17,idle=[],win=[],sum=0,bad=0;
  // too slow for two windows in a row (median, so one hiccup does not count): draw fewer pixels, and if that is not enough, stop moving
  const pace=raw=>{ win.push(raw);sum+=raw; if(sum<1200||win.length<4)return; const m=win.sort((a,b)=>a-b)[win.length>>1],lim=Math.max(21,beat*1.35); win=[];sum=0; bad=m>lim?bad+1:0; if(bad<2)return; bad=0; if(Q>.5&&m<150){Q=Math.max(.5,Q*(m>2*lim?.67:.82));size()} else if(m>Math.max(45,lim)&&!calm)rest() };
  document.addEventListener('visibilitychange',()=>{win=[];sum=bad=0});
  (function loop(now){ if(off)return; requestAnimationFrame(loop); if(!vis||lost){last=now;return} const raw=now-last; last=now; if(idle){if(F.ok){if(idle.length>9)beat=idle.sort((a,b)=>a-b)[idle.length>>1];idle=null}else if(raw>2&&raw<100&&idle.length<240)idle.push(raw)} acc+=raw; if(acc<14.5)return; const dt=Math.min(.05,acc/1000); acc=0; if(t-seen>150&&px===null)return; const a=performance.now(); const b=step(dt); if((b||dirty)&&F.ok){dirty=false; frame(dt); stat.f++;stat.ms+=performance.now()-a; if(!seenIt&&cur===1&&since>1.2)check();
pace(raw)} })(performance.now()); }
