import {Figures} from './figures.js?v=b780c390';
import {RIG} from './rig.js?v=b780c390';
const U=new URLSearchParams(location.search),still=U.has('still'),V=k=>U.get(k)?.split(',').map(Number);
const hero=document.querySelector('.hero'),c=hero.querySelector('canvas'),say=hero.querySelector('.say'),words=hero.querySelector('.words'),pauseB=hero.querySelector('.pause'),h1=hero.querySelector('h1'),foot=hero.querySelector('.foot'),layer=hero.querySelector('.boxes');
// the works. Each one is acted out by the figures: name, what you see, venue, link
const WORK=[,['STAND','Teaching students to stand on their own','ArXiv 2026','https://arxiv.org/abs/2611.33749'],['HumanSkill-4D','“Select the upper clothing while both arms lift”','ArXiv 2026','https://arxiv.org/abs/2610.24452'],['Diffusion-FSCIL','Few-shot learning from diffusion features','ArXiv 2025','https://arxiv.org/abs/2503.23402'],['SDDGR','Learns new classes, still detects the old','CVPR 2024 Highlight','https://arxiv.org/abs/2402.17323'],['Where Is the Bee?','1st place, ECCV 2026 BuzzSpot Challenge','','https://arxiv.org/abs/2608.08580'],
  ['VLM-PL','A vision-language model checks each label','CVPR-W 2024','https://arxiv.org/abs/2403.05346'],['Can Synthetic…?','Can synthetic images conquer forgetting?','ICCV-W 2025','https://arxiv.org/abs/2507.13739'],['B-RIGHT','A balanced human–object benchmark','BMVC 2025','https://arxiv.org/abs/2501.16724'],['RPE-Refined','Benchmark poses, back on the right person','ICCV-W 2025','https://arxiv.org/abs/2507.13314'],['Class-Wise Buffer','Keeps the same few photos of every class','ICASSP 2024','https://arxiv.org/abs/2312.09139']];
const ROW=[10,4,6,8,3,9,7,5,2,1],NEXT=[1,2,3,4,5,10,6,8,9,7],LEN=[0,5.9,4.6,4.6,5.2,6.2,5.4,5.6,5,5.4,5.2],q=Math.PI/180;       // order they were made, order they play, seconds each
const FOCUS=[0,-1.72,.12,1.34,1.0,-1.09,.62,-.88,1.34,.5,-.55];        // where a phone looks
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
 person('shooter',-.86,-1.75,-72,10,{c:8,see:0}),
 {k:'cat',x:.80,z:.10,yaw:-.16,work:4,rig:J.cat,par:CATP,see:1,p:[{f:'cat',J:1,c:4,s:.96}]},
 person('child',-1.34,.02,38,1,{c:1,see:.8,way:take}),
 // two copies of the child, made up by a picture generator: there only while they are needed
 ...[['twinA',-.80,.20,16],['twinB',-.30,.14,2]].map(([k,x,z,y])=>({k,x,z,yaw:y*q,work:7,rig:J.child,par:PAR,see:.5,twin:1,p:[{f:'child',J:1,c:10}]})),
 {k:'bee',x:0,z:0,yaw:0,work:5,p:[{f:'bee',J:1,c:5,s:.30}]}];
{const B=CAST[2].p,b=(f,b,t,y,s,m)=>B.push({f,c:3,b,t,r:[y*q,0,0],s,m});
 b('bird',12,hand('birder',12,[-.5,.16,.85],.10),150,.74); b('bird',8,hand('birder',8,[.7,.12,.7],.10),-120,.74); b('bird',5,[J.birder[6][0]-.03,J.birder[6][1]+.055,-.02],-35,.62); b('wing',0,[-.70,1.80,.12],70,.78,1); b('wing',0,[.62,1.60,.05],-62,.70,2);
 CAST[3].p.push({f:'camera',c:9,b:8,t:[(J.shooter[8][0]+J.shooter[12][0])/2+.012,1.585,.262],r:[0,0,0]});}
const mq=matchMedia('(prefers-reduced-motion:reduce)'); // who asked the system for less motion gets still scenes, until the play button is pressed
const quiet=()=>mq.matches&&!self.moves; let calm=quiet(),slow=false,paused=false;
if(!words.children.length)words.innerHTML=ROW.map(i=>`<button type="button" aria-pressed="false" data-i="${i}">${WORK[i][0]}</button>`).join(' '); const W=i=>words.querySelector(`[data-i="${i}"]`);
// anything missing or broken (WebGL2, DecompressionStream, the network, the driver): a still picture takes the place of the figures
// drawing once made the browser drop its graphics: do not do that to the same visitor again (for a week, or until there is a new version)
const VER=import.meta.url.split('v=')[1]||'0',fell=k=>{try{const[v,t]=(localStorage['gl-'+k]||'').split(' ');return v===VER&&Date.now()-t<6048e5}catch(e){return false}},fall=k=>{try{localStorage['gl-'+k]=VER+' '+Date.now()}catch(e){}};
let F,off=false; const flat=e=>{ if(off)return; off=true; hero.classList.add('flat'); const i=hero.querySelector('.poster'); i.src=i.dataset.src; if(e)console.warn('figures: still picture shown,',e.message||e) };
const NIGHT=document.documentElement.classList.contains('night');       // a dark room: the figures are lit from above and stand in a pool of light
function build(){ F=window.F=new Figures(c,{keep:still}); Object.assign(F.opt,NIGHT?{gscale:.5,key:.86,fill:.30,amb:[.05,.07],tone:[[.10,.105,.13],[.56,.575,.62],[.97,.975,.99]],ink:[[0,.015,.17],[.05,.18,.93],[.52,.64,1]],pool:[.105,.11,.13,1]}:{gscale:.5,key:.76,fill:.39,amb:[.08,.10],tone:[[.29,.31,.37],[.755,.77,.80],[1,.997,.988]],ink:[[0,.02,.24],[.025,.155,.77],[.40,.54,1]]}); F.S[0]=0 }
try{ if(!('DecompressionStream'in self))throw Error('no DecompressionStream'); if(navigator.connection?.saveData)throw Error('data saver is on'); if(!still&&fell('hero'))throw Error('this browser lost its graphics here before'); build() }catch(e){ flat(e); throw e } const fig={};
const PH=matchMedia('(max-width:559px),(max-width:699px) and (orientation:portrait)'); // the same rule as in the page's styles
let vis=true,dirty=true,w=0,h=0,D=1,Q=1,ppm=200,t=0,cur=0,since=0,nx=0,next=9e9,hold=0,px=null,py=0,pan=0,ready=false;
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},ease=x=>x<.5?4*x*x*x:1-Math.pow(2-2*x,3)/2;
function size(){const b=hero.getBoundingClientRect(); if(!b.width)return; w=b.width;h=b.height; D=(still?devicePixelRatio:Math.min(devicePixelRatio,PH.matches?1.75:1.5))*Q; const X=Math.round(w*D),Y=Math.round(h*D); const fresh=c.width!==X||c.height!==Y; if(fresh){c.width=X;c.height=Y}
  const f=foot.getBoundingClientRect(),narrow=PH.matches,letters=h1.offsetTop+h1.offsetHeight,head=letters-(narrow?-.1:.2)*h1.offsetHeight,feet=f.top-b.top-(narrow?18:26);
  F.eye=[F.eye[0],3.4,13]; F.tgt=[F.tgt[0],1,0]; const S=Math.min((feet-head)/1.83,narrow?w/1.9:9e9),dist=Math.hypot(13,2.4); ppm=S; F.fov=2*Math.atan(h/2/(S*dist)); const p=Math.atan2(2.4,13),cz=13*Math.cos(p)+3.4*Math.sin(p),cy=-3.4*Math.cos(p)+13*Math.sin(p); F.off=[0,(h/2-feet-cy/cz*S*dist)*D]; dirty=true; if(fresh&&F.ok&&F.order&&!off)F.render(); }      // a canvas that was resized is empty: draw at once, or the figures blink
function tell(i){say.innerHTML=i?`<a href="${WORK[i][3]}" target="_blank" rel="noopener">${WORK[i][1]}</a>${WORK[i][2]?`<span class="v">, ${WORK[i][2]}</span>`:''}`:''}
// ---- one colour, handed on: when a scene is over the bee takes the blue from its figure, carries it to the next one, and it spreads from where the bee touches
const CLS=[[],[6,1],[2],[3],[4],[],[2],[10],[3],[],[8,9]],REACH=[0,9,1.15,2.7,1.05,0,0,0,2.2,.9,9],R=new Float32Array(12).fill(-1); let want=0,from=0,phase=0,pt=0,carry=0;       // phase: 0 a scene plays, 1 taking the colour, 2 under way
const joint=(k,b,x=0,y=0,z=0)=>{const f=fig[k];if(!f||!f.rig)return null;const j=f.rig[b],M=f.J,o=b*12;x+=j[0];y+=j[1];z+=j[2];const X=M[o]*x+M[o+1]*y+M[o+2]*z+M[o+3],Y=M[o+4]*x+M[o+5]*y+M[o+6]*z+M[o+7],Z=M[o+8]*x+M[o+9]*y+M[o+10]*z+M[o+11],a=Math.cos(f.yaw),q=Math.sin(f.yaw);return[a*X+q*Z+f.x,Y,-q*X+a*Z+f.z]};
const touch=(i,out)=>(i===1?out?joint('child',4,0,.13,.03):joint('teacher',4,0,.15,.02):i===2?joint('lifter',2,.05,.07,.17):i===3?joint('birder',12,-.02,.17,.05):i===4||i===9&&!out?joint('cat',1,-.05,.12,0):i===6?joint('lifter',4,0,.15,.05):i===7?joint('child',4,0,.13,.03):i===8?joint('birder',12,-.02,.17,.05):i===9?joint('lifter',4,0,.12,.10):i===10?joint('shooter',4,0,.15,.03):null)||bee.p.slice();
const perch=i=>i===1?since<1.35?joint('teacher',4,.02,.36,.06):joint('child',4,.05,.40,.10):i===2?since>2.55&&since<9?joint('lifter',2,.05,.09,.26):joint('lifter',4,.36,.20,.14):i===3||i===8?joint('birder',12,-.17,.42,.12):i===4||i===9&&since<2.3?joint('cat',1,-.18,.44,.10):i===6||i===9?joint('lifter',4,-.36,.24,.14):i===7?joint('child',4,.02,.62,.05):i===10?joint('shooter',4,.05,.40,.10):null;
const place=(c,p,r)=>{F.T.set([p[0],p[1],p[2],r],c*4);R[c]=r};
function show(i,soft){ for(const b of words.querySelectorAll('button'))b.setAttribute('aria-pressed',b.dataset.i==i); if(soft){say.style.opacity=0;setTimeout(()=>{tell(want);say.style.opacity=1},190)}else tell(i) }
function arrive(i,hit){ cur=want=i; since=0; phase=0; punch=+!!hit; const p=touch(i); if(hit){puff(p);bee.v=[-.2*bee.v[0],.9,.8]} for(const c of CLS[i])place(c,p,i===1||i===7||calm?99:.02); F.S[1]=F.S[2]=F.S[3]=F.S[4]=F.S[6]=1; nx=(NEXT.indexOf(i)+1)%NEXT.length; next=t+LEN[i]; dirty=true }
function ask(i,now,soft=true){ if(calm||now){ fl=null; for(let c=1;c<11;c++)place(c,[0,0,0],-1); from=0;show(i);if(!calm){bee.p=i===5?home():touch(i);bee.v=[0,0,0]}arrive(i);if(calm&&ready)still1();return }
  want=i; show(i,soft); if(phase===2)return go(); if(phase===1)return;
  from=cur; phase=1; pt=0; if(from===1){ const p=touch(1,1); place(1,p,Math.min(R[1],1.1)); F.T[27]=R[6]=F.S[6]<.5?-1:Math.min(R[6],1.5) } cur=0; since=0; pan0=pan; if(!from||from===5)go(); else fly(()=>touch(from,1),TAKE,0) }
function go(){ phase=2; pt=0; pan0=pan; const to=want===5?home:()=>touch(want),p=to(),d=Math.max(.3,Math.hypot(p[0]-bee.p[0],p[1]-bee.p[1],p[2]-bee.p[2])),T=.54+.18*Math.min(d,2.8); if(want===5)arrive(5); for(let i=0;i<3;i++)bee.v[i]-=.5*(p[i]-bee.p[i])/T; fly(to,T,want===5?0:.9,.20*d,.36*d,1) }
// the bee's flight: a curve that starts with the speed it has (a short dip backwards first) and meets its goal at full speed, with a bow upwards and towards you
const TAKE=.24; let fl=null,pan0=0,punch=0; const fly=(to,T,end,up=0,out=0,trip=0)=>{fl={to,T,t:0,a:bee.p.slice(),v:bee.v.slice(),end,up,out,trip}};
const home=()=>{const T=t*.55;return[-1.44+.07*Math.sin(T*2.1),1.48+.05*Math.sin(T*3.1+1),-1.35+.08*Math.cos(T*1.7)]};
// how far the colour reaches, class by class
function colour(dt){ const on=CLS[cur]; for(const c of[1,2,3,4,6,8,9,10]){ const w=c===6?1:c; if(on.includes(c)){ if(c===2&&cur!==6)R[c]=since<2.4?Math.max(punch*.36*ss(0,.16,since),REACH[2]*ss(13,46,lift.a))-.02:REACH[2]*ss(20,64,lift.a)-.02; else if(w!==1)R[c]=Math.min(REACH[w],R[c]+dt*REACH[w]/(c===3?.40:.50)) } else if(R[c]>-1){ if(R[c]>3)R[c]=3; R[c]-=dt*(REACH[w]>3?1.1:REACH[w])/.24; if(R[c]<-.1)R[c]=-1 } F.T[c*4+3]=R[c] }
  const full=phase>0?(from&&from!==5&&phase===1?ss(.06,.22,pt):1):cur===5?1:cur===2&&since>2.7?1-ss(20,64,lift.a):0; carry+=(full-carry)*(1-Math.exp(-dt*(phase?14:7))); F.S[5]=carry; F.T.set([0,0,0,99],20); F.B[7]=1;
  if(phase===1&&(pt+=dt)>TAKE)go() }
// pollen: what falls off on the way
const N=230,grain=Array.from({length:N},()=>({a:9,l:1,p:[0,0,0],v:[0,0,0],s:.005})); let dust=null,gi=0,owe=0,alive=false;
const puff=p=>{for(let n=0;n<42;n++){const g=grain[gi=(gi+1)%N],a=Math.random()*6.283,u=Math.random()*2-1,q=Math.sqrt(1-u*u),v=.25+.55*Math.random();g.a=0;g.l=.45+Math.random()*.5;g.s=.004+.0045*Math.random();g.p=p.slice();g.v=[q*Math.cos(a)*v,u*v+.25,Math.abs(q*Math.sin(a))*v+.15]}alive=true};
function pollen(dt){ if(!dust)return; const v=Math.hypot(...bee.v); if(carry>.6&&v>.35&&fl?.trip){ for(owe+=dt*v*88;owe>1;owe--){const g=grain[gi=(gi+1)%N],n=()=>Math.random()-.5;g.a=0;g.l=.8+Math.random()*.6;g.s=.0034+.0042*Math.random();for(let i=0;i<3;i++){g.p[i]=bee.p[i]+n()*.05;g.v[i]=bee.v[i]*.10+n()*.16}} alive=true }
  if(!alive)return; alive=false; for(let i=0;i<N;i++){const g=grain[i]; if(g.a<g.l){g.a+=dt;g.v[1]-=.42*dt;for(let k=0;k<3;k++)g.p[k]+=g.v[k]*dt;alive=true} dust.put(i,g.p[0],Math.max(.004,g.p[1]),g.p[2],g.s,g.a<g.l?.95*Math.pow(1-g.a/g.l,.8):0)} dust.dust.x=bee.p[0];dust.dust.z=bee.p[2];dust.send() }
// reduced motion: jump to the end of a scene, nothing moves
const sun=(turn,el)=>{const az=-2.16+turn;F.L=[Math.cos(el)*Math.sin(az),Math.sin(el),Math.cos(el)*Math.cos(az)]};
const view=i=>{const half=w/ppm/2;return half<2.2?cl(FOCUS[i],Math.min(0,half-2.72),Math.max(0,2.62-half)):0};
function still1(){since=9;pan=F.eye[0]=F.tgt[0]=view(cur||want||1);sun(0,.67);F.fpk=null;if(fig.bee)fig.bee.yaw=-1.05;F.G.fill(1);live(0);for(let c=1;c<11;c++)F.T[c*4+3]=CLS[cur].includes(c)?99:-1;F.S[5]=+(cur===5);F.T.set([0,0,0,99],20);F.S[6]=0;for(const f of F.figs)if(f.rig)F.settle(f)}
// the opening is over: every work has arrived
function open(){born=1e3;F.B.fill(0);F.B[7]=1;F.G.fill(1);for(const x of words.querySelectorAll('button')){x.classList.add('in');x.classList.remove('new')}}
// this machine cannot keep up: from here on nothing moves by itself
function rest(){calm=slow=true;hero.classList.add('slow');open();for(const f of F.figs)f.grow=1;ask(cur||want||1,1)}
// ---- skeleton: rotation vectors per joint -> one matrix per bone, relative to the baked pose
function fk(f){ const R=f.q,P=f.rig,M=f.J; for(let b=0;b<P.length;b++){ const x=R[b*3],y=R[b*3+1],z=R[b*3+2],a=Math.hypot(x,y,z),o=b*12,s=a<1e-6?1:Math.sin(a)/a,k=a<1e-6?.5:(1-Math.cos(a))/(a*a),cs=Math.cos(a);
    const L=[cs+k*x*x,k*x*y-s*z,k*x*z+s*y, k*x*y+s*z,cs+k*y*y,k*y*z-s*x, k*x*z-s*y,k*y*z+s*x,cs+k*z*z],j=P[b],T=[j[0]-L[0]*j[0]-L[1]*j[1]-L[2]*j[2],j[1]-L[3]*j[0]-L[4]*j[1]-L[5]*j[2],j[2]-L[6]*j[0]-L[7]*j[1]-L[8]*j[2]],p=f.par[b]*12;
    if(p<0)for(let r=0;r<3;r++){for(let i=0;i<3;i++)M[o+r*4+i]=L[r*3+i];M[o+r*4+3]=T[r]+f.root[r]}
    else for(let r=0;r<3;r++){const A=M[p+r*4],B=M[p+r*4+1],C=M[p+r*4+2];for(let i=0;i<3;i++)M[o+r*4+i]=A*L[i]+B*L[3+i]+C*L[6+i];M[o+r*4+3]=A*T[0]+B*T[1]+C*T[2]+M[p+r*4+3]} } }
const add=(f,b,x,y,z)=>{const q=f.q;q[b*3]+=x;q[b*3+1]+=y;q[b*3+2]+=z};
const mixin=(f,H,w)=>{if(w)for(const b in H){const v=H[b];add(f,+b,v[0]*w,v[1]*w,v[2]*w)}};
const lift={a:14,down:1}; let held=0,low=0,gone=1,copy=0; const bee={p:[-1.55,1.62,-1.5],v:[0,0,0]},mark=[0,0,0];
function live(dt){ // breathing, glances and the five scenes
  const s=since,to=(x,y,k)=>calm||!dt?y:x+(y-x)*(1-Math.exp(-dt*k));
  // teaching to stand: down on bent knees, hands held; the colour flows over while the child gets up; then the hands let go
  { const on=cur===1; low=to(low,on?1-ss(1.1,2.25,s):phase===2&&want===1?1:0,on?16:7); held=to(held,on?ss(1.1,2.25,s)*(1-ss(2.7,3.4,s)):0,on?16:7); F.flow=on&&s<2.75?-.12+1.2*ss(0,1.0,s)+1.25*ss(.95,2.4,s):99; if(on)F.S[6]=1-ss(2.75,3.6,s); }
  { const a=cur===2?calm?2.4:s:9,up=ss(.05,1.3,a)*(1-ss(2.75,4.0,a)); lift.a=to(lift.a,14+76*up+(cur===9&&!calm?46*ss(3.1,3.9,s)*(1-ss(4.7,5.4,s)):0),cur===2||cur===9?18:6); }
  if(cur===3)gone=s<.55?1-.93*ss(0,.55,s):.07+.93*Math.pow(cl((s-.75)/2.1),.8); else gone=to(gone,1,6);
  // the child is forgotten, and the made-up copies bring it back
  { const on=cur===7; copy=calm?+on:on?ss(.05,1.15,s):to(copy,0,8); if(copy<.02)copy=0; F.G[10]=copy; for(const k of['twinA','twinB'])if(fig[k])fig[k].grow=copy?1:0;
    if(born>1e2){ const kid=on&&!calm?1-.95*ss(1.7,2.5,s)*(1-ss(3.1,4.1,s)):1; F.G[1]=on?kid:to(F.G[1],1,8); F.B[1]=on&&!calm?ss(3.0,3.2,s)*(1-ss(4.2,4.9,s)):0 } }
  const nod=punch&&!calm&&s<1.4?Math.exp(-4.6*s)*Math.sin(12.5*s):0;      // what the bee hits gives way a little
  for(const f of F.figs){ if(!f.rig||f.twin&&!copy)continue; const k=f.twin?'child':f.k,R=f.q,e=f.x*2.7+f.z; R.fill(0); f.root.fill(0);
    if(nod){if(k==='lifter'&&cur===2){add(f,1,-.05*nod,0,0);add(f,2,-.13*nod,0,0);add(f,4,.12*nod,0,0)}if(k==='birder'&&(cur===3||cur===8)){add(f,10,0,0,.16*nod);add(f,2,0,0,.03*nod)}if(k==='cat'&&(cur===4||cur===9))add(f,1,0,0,.30*nod);if(cur===6&&k==='lifter'||cur===7&&f.k==='child'||cur===10&&k==='shooter'){add(f,4,.20*nod,0,0);add(f,2,.05*nod,0,0)}if(k==='teacher'&&cur===1){add(f,4,.20*nod,0,0);add(f,2,.05*nod,0,0)}}
    if(k==='cat'){ add(f,2,.10*Math.sin(t*.9),0,.05*Math.sin(t*.7+1)); add(f,3,.16*Math.sin(t*.9-.6),0,.07*Math.sin(t*.7)); add(f,4,.24*Math.sin(t*.9-1.2),0,.10*Math.sin(t*.7-.8)); add(f,1,f.ly*0,f.lx*.8,f.ly*.4+.03*Math.sin(t*.6)); }
    else { const br=Math.sin(t*1.55+e),sw=Math.sin(t*.43+e*2); add(f,1,-.006*br,0,.010*sw); add(f,2,-.012*br,.02*Math.sin(t*.31+e),-.006*sw); add(f,5,0,0,.014*br); add(f,9,0,0,-.014*br); add(f,3,.01*br+f.ly*.35,f.lx*.35,0); add(f,4,f.ly*.45+.012*Math.sin(t*.7+e),f.lx*.45+.03*Math.sin(t*.37+e*3),.01*sw); add(f,2,0,f.lx*.20,0); add(f,6,.012*br,0,.010*sw); add(f,10,.012*br,0,.010*sw); }
    if(k==='teacher'){mixin(f,HB.teacher,held);mixin(f,HB.teacherLow,low); const g=1-held-low; add(f,7,0,.05*g*Math.sin(t*1.3),0)}
    if(k==='child'){const H=f.twin?0:held,W=f.twin?0:low;mixin(f,HB.child,H);mixin(f,HB.childLow,W);for(let i=0;i<3;i++)f.root[i]=HB.root[i]*W; const g=(1-H-W)*(cur===1?.35+.75*Math.exp(-cl(s-3.75,0,9)*.5):f.twin?.62:.35),T=t+(f.twin?e:0); const a=Math.sin(T*3.1)*g,b=Math.sin(T*2.3+1)*g; add(f,0,.03*b,0,.055*a); add(f,1,-.02*b,0,-.04*a); add(f,6,0,.05*b,.16*a+.05*b); add(f,10,0,-.05*b,.16*a-.05*b); add(f,7,0,0,.10*a); add(f,11,0,0,.10*a)}
    if(k==='lifter'){const d=(lift.a-80)*q; add(f,6,0,0,d*.86);add(f,5,0,0,d*.14);add(f,10,0,0,-d*.86);add(f,9,0,0,-d*.14); add(f,7,0,0,-.10*Math.sin((lift.a-14)/76*Math.PI));add(f,11,0,0,.10*Math.sin((lift.a-14)/76*Math.PI)); add(f,4,-.10*(lift.a-14)/76,0,0)}
    if(!calm)act(f,k,s); fk(f); }
  // the bee: wanders during the opening, waits next to the figure that has the colour, carries it over, or is itself what the scene is about
  { const f=fig.bee,T=t*.55,B=bee,v0=[B.v[0],B.v[2]]; let hit=false;
    if(fl){ if(dt){ const L=fl; L.t+=dt; const u=Math.min(1,L.t/L.T),b=L.to(),uu=u*u,U=uu*u,h=[2*U-3*uu+1,(U-2*uu+u)*L.T,3*uu-2*U,U-uu],n=Math.sin(Math.PI*u),W=Math.sin(4.7*u)*n*.05*L.trip;
        for(let k=0;k<3;k++){const p=h[0]*L.a[k]+h[1]*L.v[k]+h[2]*b[k]+h[3]*L.end*(b[k]-L.a[k])+(k===1?L.up*n+W:k===2?L.out*n:0);B.v[k]=(p-B.p[k])/dt;B.p[k]=p} if(u>=1){fl=null;hit=phase===2} } }
    else { let a=cur===5?home():cur?perch(cur):null; const k=cur===5?6:cur&&punch&&since<.9?20:9; if(a&&cur!==5){a[0]+=.05*Math.sin(t*1.7);a[1]+=.035*Math.sin(t*2.3+1);a[2]+=.04*Math.cos(t*1.3)} a=a||[w/ppm<4.4?pan+.10+.52*Math.sin(t*.8):-.2+1.75*Math.sin(T*.42),1.86+.20*Math.sin(T*1.1),-.9+.5*Math.cos(T*.6)];      // on a phone it keeps you company while the figures arrive
      const d=2*Math.sqrt(k); for(let i=0;i<3;i++){B.v[i]+=((a[i]-B.p[i])*k-B.v[i]*d)*dt;B.p[i]+=B.v[i]*dt} }
    if(f){ const air=!!fl?.trip,v=Math.hypot(B.v[0],B.v[2]),g=cur===5&&!air?-1.05+.25*Math.sin(t*.8):v>.14?Math.atan2(B.v[0],B.v[2]):f.yaw; let z=(g-f.yaw)%6.2832;if(z>3.1416)z-=6.2832;if(z<-3.1416)z+=6.2832;const y=z*(1-Math.exp(-dt*(air?13:3)));f.yaw+=y;
      // it leans into the flight and into its turns, stretches a little with the speed, and beats its wings
      const V=cl((Math.hypot(...B.v)-.5)/2.8),e=1-Math.exp(-dt*12); f.roll=(f.roll||0)+((dt&&air?cl(-y/dt*.10,-.7,.7):0)-(f.roll||0))*e; f.lean=(f.lean??.25)+(.25+.42*V-(f.lean??.25))*e; f.beat=(f.beat||0)+Math.min(dt*6.283*(air?21:15),2.3);
      const M=f.J,p=-f.lean,q=1+.45*carry*(cur===5?0:1),l=1+.26*V*(air?1:0),x=q/Math.sqrt(l),cp=Math.cos(p),sp=Math.sin(p),cr=Math.cos(f.roll),sr=Math.sin(f.roll),A=[cr*x,-sr*x,0,cp*sr*x,cp*cr*x,-sp*q*l,sp*sr*x,sp*cr*x,cp*q*l];
      f.x=B.p[0]+.004*Math.sin(t*9.1); f.z=B.p[2]+.004*Math.sin(t*7.9); const Y=B.p[1]+.006*Math.sin(t*11.7);
      for(let b=0;b<3;b++){ const a=b?(b===1?1:-1)*(-.30+.52*Math.sin(f.beat)):0,cw=Math.cos(a),sw=Math.sin(a),hx=b?(b===1?.0123:-.0123):0,hy=b?-.0135:0,dx=hx-(cw*hx-sw*hy),dy=hy-(sw*hx+cw*hy),o=b*12;      // 0 body, 1 and 2 the wings, turning at their roots
        for(let r=0;r<3;r++){const a0=A[r*3],a1=A[r*3+1];M[o+r*4]=a0*cw+a1*sw;M[o+r*4+1]=-a0*sw+a1*cw;M[o+r*4+2]=A[r*3+2];M[o+r*4+3]=a0*dx+a1*dy+(r===1?Y:0)} }
      f.sk=null }
    if(hit)arrive(want,1) }
}
// what the figures do in the later works
const bump=(s,a,b)=>s>a&&s<b?Math.sin(Math.PI*(s-a)/(b-a)):0, SHOT=[.75,1.25,1.75,2.45,2.95,3.45], AIM=[-14,42,55];
function act(f,k,s){
  if(cur===6&&k==='lifter')add(f,4,.26*bump(s,1.15,1.5)+.18*bump(s,1.5,1.8)+.26*bump(s,2.0,2.35)+.18*bump(s,2.35,2.65),.34*Math.sin((s-2.95)*13)*bump(s,2.95,3.9),0);       // yes, yes, no
  if(cur===6&&k==='cat')add(f,1,0,-.75*ss(3.3,3.6,s)*(1-ss(4.9,5.3,s)),.22*ss(3.3,3.6,s)*(1-ss(4.9,5.3,s)));
  if(k==='shooter'){ let y=-72; if(cur===10){ const i=SHOT.findIndex(a=>s<a+.12),n=i<0?5:i,to=AIM[n%3],a=n?AIM[(n-1)%3]:-72; y=s>4.5?55+(-72-55)*ss(4.5,5.1,s):a+(to-a)*ss(n?SHOT[n-1]+.12:.05,SHOT[n]-.10,s); const u=s-(SHOT[n]>s?SHOT[n-1]??-9:SHOT[n]); add(f,2,-.05*Math.exp(-u*9)*(u>=0?1:0),0,0) } if(Math.abs(y*q-f.yaw)>.001)f.yaw=cur===10?y*q:f.yaw+(y*q-f.yaw)*.12 } }
// ---- detection boxes, drawn by the page over the canvas
const boxes=[]; function box(name,g,part){const e=document.createElement('div');e.innerHTML=`<span>${name}</span>`;layer.append(e);const b={e,g,part,on:0,r:null};boxes.push(b);return b}
function rect(b){ const f=fig[b.g]; if(!f)return null; const cs=Math.cos(f.yaw),sn=Math.sin(f.yaw),P=f.pos,e=F.eye,fx=.5*h/Math.tan(F.fov/2),[i0,n]=b.part===undefined?[0,f.n]:f.parts[b.part],st=n>5000?11:n>2500?6:3; let x0=9e9,y0=9e9,x1=-9e9,y1=-9e9,oy=b.g==='bee'?f.J[7]:0; for(let i=i0;i<i0+n;i+=st){const j=i*3,X=cs*P[j]+sn*P[j+2]+f.x-e[0],Y=P[j+1]+oy-e[1],Z=-sn*P[j]+cs*P[j+2]+f.z-e[2],z=X*F.f[0]+Y*F.f[1]+Z*F.f[2],u=(X*F.r[0]+Y*F.r[1]+Z*F.r[2])/z*fx+w/2+F.off[0]/D,v=h/2-(X*F.u[0]+Y*F.u[1]+Z*F.u[2])/z*fx-F.off[1]/D; if(u<x0)x0=u;if(u>x1)x1=u;if(v<y0)y0=v;if(v>y1)y1=v} const m=b.g==='bee'?9:5; return [x0-m,y0-m,x1+m,y1+m]; }
const boxOf=f=>rect({g:f.k,part:0});
function marks(dt){ if(!boxes.length){ for(const k of['teacher','child','lifter','birder','shooter'])box('person',k,0).at=.25; box('cat','cat').at=1.05; for(const i of[1,2,3,4,5]){const b=box('bird','birder',i);b.at=1.95+.09*i;if(i===1)b.e.classList.add('low')} /* low: its label would sit on the woman's */ const b=box('bee','bee'); b.bee=1;
    // VLM-PL: labels to check, and one that is wrong. B-RIGHT: who does what with which thing. RPE-Refined: the right pose on the wrong one
    const more=(w,name,g,part,at,o={})=>Object.assign(box(name,g,part),{for:w,at},o); more(6,'person','birder',0,.35,{ok:1.4});more(6,'bird','birder',1,.5,{ok:2.25}).e.classList.add('low');more(6,'dog','cat',undefined,.65,{no:3.15});more(6,'person','teacher',0,.35,{ok:1.4});
    const P=more(8,'person','birder',0,.3); more(8,'feed','birder',1,.75,{tie:P}).e.classList.add('low');more(8,'hold','birder',2,1.15,{tie:P}).e.classList.add('low');more(8,'carry','birder',3,1.55,{tie:P}); more(8,'hold','shooter',1,1.95,{tie:more(8,'person','shooter',0,.3)});
    more(9,'person','cat',undefined,.2,{no:1.5}); more(9,'person','lifter',undefined,2.7,{ok:2.9}); }
  F.cam(); for(const b of boxes){ const go=b.bee?cur===5&&since>.35:cur===(b.for||4)&&since>b.at&&!(b.no&&!calm&&since>b.no+.95)&&fig[b.g]; if(!go){if(b.on){b.on=0;b.r=null;b.e.classList.remove('on','ok','no')}continue} if(b.ok)b.e.classList.toggle('ok',since>b.ok); if(b.no)b.e.classList.toggle('no',since>b.no); let r=rect(b); if(!r)continue;
    if(b.bee){ const s=since-.35,H=[[.16,.50],[.74,.36],[.40,.62]],k=Math.floor(s/.42); if(k<3){const X=H[k][0]*w,Y=H[k][1]*h,z=34;r=[X-z,Y-z,X+z,Y+z];b.e.classList.add('scan')}else b.e.classList.remove('scan'); }
    if(!b.r)b.r=r; else {const a=1-Math.exp(-dt*(b.bee?13:18));for(let i=0;i<4;i++)b.r[i]+=(r[i]-b.r[i])*a} const y=Math.max(b.r[1],22); b.e.style.transform=`translate(${b.r[0].toFixed(1)}px,${y.toFixed(1)}px)`; b.e.style.width=(b.r[2]-b.r[0]).toFixed(1)+'px'; const lx=b.r[0]<5&&b.r[2]>66?4-b.r[0]:-1.5;if(lx!==b.lx){b.lx=lx;b.e.firstElementChild.style.left=lx.toFixed(1)+'px'} b.e.style.height=(b.r[3]-y).toFixed(1)+'px'; if(!b.on){b.on=1;b.e.classList.add('on')} } ties(); pose(); }
// a point of the room on the page
const spot=p=>{const e=F.eye,X=p[0]-e[0],Y=p[1]-e[1],Z=p[2]-e[2],z=X*F.f[0]+Y*F.f[1]+Z*F.f[2],k=.5*h/Math.tan(F.fov/2)/z;return[(X*F.r[0]+Y*F.r[1]+Z*F.r[2])*k+w/2+F.off[0]/D,h/2-(X*F.u[0]+Y*F.u[1]+Z*F.u[2])*k-F.off[1]/D]};
const NS='http://www.w3.org/2000/svg',svgOf=c=>{const s=document.createElementNS(NS,'svg');s.setAttribute('class',c);layer.append(s);return s},put=(s,n,a={})=>{const e=s.appendChild(document.createElementNS(NS,n));for(const k in a)e.setAttribute(k,a[k]);return e},at=(e,a)=>{for(const k in a)e.setAttribute(k,a[k].toFixed(1))};
// B-RIGHT: a line from each thing to the one who uses it
let tieS=null; function ties(){ const on=cur===8; if(!on){if(tieS)tieS.classList.remove('on');return} tieS??=svgOf('rays ties'); tieS.classList.add('on');
  for(const b of boxes)if(b.tie){ b.line??=put(tieS,'line'); b.dot??=put(tieS,'circle',{r:3.5}); const a=b.r,c=b.tie.r,g=b.on&&a&&c?calm?1:ease(cl((since-b.at)/.4)):0; b.line.style.opacity=b.dot.style.opacity=+(g>0); if(!g)continue; const x=(a[0]+a[2])/2,y=(a[1]+a[3])/2,X=(c[0]+c[2])/2,Y=c[1]+(c[3]-c[1])*.36; at(b.line,{x1:x,y1:y,x2:x+(X-x)*g,y2:y+(Y-y)*g}); at(b.dot,{cx:x+(X-x)*g,cy:y+(Y-y)*g}) } }
// RPE-Refined: a person's pose lies on the cat, as in the benchmark, and moves to the one it belongs to
const BONE=[[4,3],[3,6],[6,7],[7,8],[3,10],[10,11],[11,12],[3,0],[0,13],[13,14],[14,15],[0,16],[16,17],[17,18]],DOT=[4,3,6,7,8,10,11,12,0,13,14,15,16,17,18]; let poseS=null,lines=[],dots=[];
function pose(){ const on=cur===9&&fig.lifter&&fig.cat; if(!on){if(poseS)poseS.classList.remove('on');return} if(!poseS){poseS=svgOf('pose');lines=BONE.map(()=>put(poseS,'line'));dots=DOT.map(()=>put(poseS,'circle',{r:4}))} poseS.classList.add('on');
  const A={}; let x0=9e9,y0=9e9,x1=-9e9,y1=-9e9; for(const b of DOT){const p=A[b]=spot(joint('lifter',b,0,b===4?.10:0,0));x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])}
  const c=rect({g:'cat'}),s=since,m=calm?1:ease(cl((s-2.05)/.75)),no=calm?0:7*Math.sin(s*34)*bump(s,1.5,2.05),W=x=>c[0]+8+(x-x0)/(x1-x0)*(c[2]-c[0]-16),H=y=>c[1]+6+(y-y0)/(y1-y0)*(c[3]-c[1]-12),arc=-46*Math.sin(Math.PI*m);
  const G=b=>{const p=A[b];return[W(p[0])+no+(p[0]-W(p[0])-no)*m,H(p[1])+(p[1]-H(p[1]))*m+arc]};
  BONE.forEach(([a,b],i)=>{const g=calm?1:cl((s-.12-i*.028)/.2),p=G(a),r=G(b);at(lines[i],{x1:p[0],y1:p[1],x2:p[0]+(r[0]-p[0])*g,y2:p[1]+(r[1]-p[1])*g});lines[i].style.opacity=+(g>0)}); DOT.forEach((b,i)=>{const p=G(b);at(dots[i],{cx:p[0],cy:p[1]});dots[i].style.opacity=+(calm||s>.12+i*.028)}) }
// Class-Wise Buffer: three classes, two photos each. For a photo the figure is drawn once more on its own, close up, in a corner of the canvas, and the scene again right after it
const shots=[]; let nShot=0; const PIC=[['child',()=>joint('child',3,0,-.02,0),.60],['cat',()=>[fig.cat.x-.06,.30,fig.cat.z],.74],['birder',()=>joint('birder',12,-.05,.13,.07),.40]];
function snap(){ const on=cur===10; if(!on){if(nShot){nShot=0;flash.style.opacity=0;for(const p of shots)p.e.classList.remove('on')}return} const n=calm?6:SHOT.filter(a=>since>=a).length, S=PH.matches?cl(.26*ppm,34,54):cl(.42*ppm,24,78);
  let more=false; while(nShot<n){ const i=nShot++,p=shots[i]??={e:layer.appendChild(document.createElement('canvas'))},[g,at,m]=PIC[i%3],f=fig[g]; if(!f)continue; const px=Math.min(c.width,c.height,Math.round(S*Math.min(2,devicePixelRatio||1))),z=F.Z; p.e.width=p.e.height=px;
    F.Z={f,c:at(),r:[0,0,px,px],k:px/(m*(i>2?.86:1)*ppm*D),bg:NIGHT?[.17,.175,.2]:[.80,.81,.835]}; F.render(); F.Z=z; more=true; p.e.getContext('2d').drawImage(c,0,c.height-px,px,px,0,0,px,px);
    p.t=since; p.S=S; p.e.style.width=p.e.style.height=S.toFixed(1)+'px'; p.e.classList.add('on') }
  if(more)F.render();
  const o=spot(joint('shooter',8,0,.05,.12)),base=spot([-.43,0,.34]); for(let i=0;i<n;i++){ const p=shots[i]; if(!p||!p.S)continue; const u=calm?1:cl((since-p.t)/.55),k=i%3,top=i>2,x=base[0]+(k-1)*(p.S+12)+(top?5:0)-p.S/2,y=Math.min(base[1],foot.offsetTop-9)-p.S-(top?6:0),a=o[0]-p.S/2,b=o[1]-p.S/2,v=u*u*(3-2*u),fall=u*u; p.e.style.transform=`translate(${(a+(x-a)*v).toFixed(1)}px,${(b+(y-b)*fall-(1-u)*u*70).toFixed(1)}px) rotate(${((top?[4,-5,3]:[-4,3,-3])[k]+(1-u)*(k-1.4)*90).toFixed(1)}deg) scale(${(.18+.82*v).toFixed(3)})` }
  const l=calm?9:Math.min(...SHOT.map(a=>since>=a?since-a:9)); flash.style.opacity=l<.16?(1-l/.16).toFixed(2):0; if(l<.16)flash.style.transform=`translate(${o[0].toFixed(1)}px,${o[1].toFixed(1)}px)` }
const flash=document.createElement('i'); layer.append(flash);
// ---- the opening: people first, then one work after another. New is blue, learned turns white
const T0=1.5,GAP=.8; let born=calm?1e3:0; const ARR=[4,3,5,2,1];
function learn(dt){ if(!ready)return false; const was=born; born+=dt; if(was>T0+GAP*5+1)return false; ARR.forEach((i,n)=>{const s=T0+GAP*n; F.G[i]=i===2?1:cl((born-s)/1.25); F.B[i]=cl((born-s)*4)*cl(1-(born-s-GAP*1.1)/.5); if(born>=s&&was<s){W(i).classList.add('in');tell(i)} W(i).classList.toggle('new',F.B[i]>.5)}); ROW.forEach((i,n)=>{if(!ARR.includes(i)&&born>T0+GAP*(n-.6)*.44)W(i).classList.add('in')}); if(born>T0+GAP*4+.75&&!cur&&!want){ask(1)} if(cur||want)F.B[1]=Math.max(0,F.B[1]-dt*4); return true; }
// the tracked bee gets a close-up, like the crops in the paper
const svg=document.createElementNS(NS,'svg'),rays=[0,1].map(()=>svg.appendChild(document.createElementNS(NS,'line'))),lens=document.createElement('div'); svg.setAttribute('class','rays');lens.className='lens';layer.append(svg,lens); let zoom=0;
function closeup(dt){ const b=boxes.find(b=>b.bee),go=b&&b.on&&since>1.9&&cur===5; zoom=calm?+!!go:cl(zoom+(go?dt/.45:-dt/.2)); if(!zoom||!b||!b.r){F.Z=null;lens.classList.remove('on');svg.classList.remove('on');zoom=go?zoom:0;return} const e=ease(zoom),n=PH.matches?118:Math.min(190,h*.185),[x0,y0,x1,y1]=b.r,gap=PH.matches?26:42,s=(x1-x0)+(n-(x1-x0))*e,side=x0-gap-n>8?-1:1,X=side<0?x0-(gap+s)*e:x0+(x1-x0+gap)*e,Y=Math.max(8,y0-(n*.12)*e); const f=fig.bee; F.Z={f,c:[f.x,f.J[7],f.z],r:[Math.round((X+1)*D),Math.round((h-Y-s+1)*D),Math.round((s-2)*D),Math.round((s-2)*D)],k:1+(n/Math.max(12,x1-x0-18)*.80-1)*e,bg:NIGHT?[.17,.175,.2]:[.945,.95,.96]};
  lens.classList.add('on');svg.classList.add('on'); lens.style.transform=`translate(${X.toFixed(1)}px,${Y.toFixed(1)}px)`;lens.style.width=lens.style.height=s.toFixed(1)+'px'; const px0=side<0?x0:x1,qx=side<0?X+s:X; [[y0,Y],[y1,Y+s]].forEach(([a,c],i)=>{const l=rays[i];l.setAttribute('x1',px0);l.setAttribute('y1',a);l.setAttribute('x2',qx);l.setAttribute('y2',c)}) }
const gaze=f=>{ const s=since,k=f.k; if(cur===6&&k==='lifter')return s<.8?null:s<1.9?[.62,-.02]:s<2.75?[.78,-.10]:s<4.6?[.60,.42]:null; if(cur===7&&k==='child')return s<.5?null:s<1.7?[.95,.05]:null; if(cur===7&&f.twin)return s<2.2||s>4.8?null:[-.95,.08]; if(cur===9&&k==='cat')return s<2?[.5*Math.sin(s*5),.2]:null; if(cur===9&&k==='lifter')return s<2.2?[.6,.42]:null; return null };
let turnAt=0,aim=0; function step(dt){ t+=dt; since+=dt; let busy=learn(dt);
  for(const f of F.figs)if(f.grow<1&&!f.twin){f.grow=calm?1:Math.min(1,f.grow+dt/1.7);busy=true}
  if(calm||paused)return busy;
  if(cur&&!phase&&t>next&&t>hold&&ready)ask(NEXT[nx]);
  sun(.24*Math.sin(t*.12)-lean*.34,.2+.47*(1-Math.pow(1-cl(t/2.6),3)));
  const half=w/ppm/2,narrow=half<2.2,see=(phase?want:cur)||(born<T0?2:ARR[cl(Math.floor((born-T0)/GAP),0,4)]); let goal=view(see)+(narrow?tug:0),rate=tug?14:cur?2.4:3.2; if(narrow&&(phase||fl?.trip)){const g=view(want);goal=pan0+(g-pan0)*(fl?.trip?ss(.06,1.2,fl.t/fl.T):.05);rate=fl?.trip?13:5} aim=tug||fl?.trip?goal:aim+(goal-aim)*(1-Math.exp(-dt*7)); pan+=(aim-pan)*(1-Math.exp(-dt*rate*(aim===goal?1:1.6)));      // the view sets off softly, too
  lean+=((t-tiltAt<2.5?-tiltX:px!==null&&narrow?-px*.7:narrow?.45*Math.sin(t*.42):0)-lean)*(1-Math.exp(-dt*4));
  const down=scrollY/h,auto=pan+Math.max(2,half)*Math.sin(t*.29),air=!!fl?.trip,gx=air?bee.p[0]:px===null?auto:pan+px*half*(narrow?2.4:1),gy=(air?bee.p[1]:px===null?1.55:2.4-py*2.2)-3.2*cl(down*1.6); // eyes on the bee when it flies, down when the page moves on
  for(const f of F.figs){ if(!f.rig)continue; const L=air?null:gaze(f); const a=L?L[0]:cl(Math.atan2(gx-f.x,3.2-f.z)-f.yaw,-1.05,1.05)*f.see,b=L?L[1]:cl((1.5-gy)*.22,-.35,.35)*f.see,k=1-Math.exp(-dt*(L?7:(1.9+.7*Math.sin(f.x*5))*(air?2.4:1))); f.lx+=(a-f.lx)*k; f.ly+=(b-f.ly)*k }
  { const k=narrow?lean*.24:cl(gx,-3,3)*.05; F.eye[0]+=(pan+k*2.2-F.eye[0])*(1-Math.exp(-dt*(narrow&&air?5:3))); F.tgt[0]=pan+(F.eye[0]-pan)*.16; }
  live(dt); colour(dt); pollen(dt); F.G[3]=born<1e2?F.G[3]:gone; 
  // two figures per frame get their depth order refreshed
  for(let i=0;i<2&&F.figs.length;i++){const f=F.figs[turnAt++%F.figs.length];if(f.rig&&f.grow>0)F.settle(f)}
  return true; }
addEventListener('resize',size); mq.addEventListener('change',()=>{calm=slow||quiet();knob();dirty=true});
const choose=i=>{if(paused)pauseB.click();hold=t+14;open();ask(i,0,false)};
words.addEventListener('click',e=>{const b=e.target.closest('button');if(b)choose(+b.dataset.i)});
const knob=()=>{const p=paused||calm;pauseB.setAttribute('aria-pressed',p);pauseB.setAttribute('aria-label',p?'Play motion':'Pause motion')}; knob();
pauseB.addEventListener('click',()=>{ const go=calm; if(go)calm=false;else paused=!paused; if(mq.matches){self.moves=!paused;try{localStorage.motion=paused?'off':'on'}catch(e){}} knob(); if(go){ask(cur||1,1);dispatchEvent(new Event('motion'))} });
const look=e=>{const b=hero.getBoundingClientRect();px=(e.clientX-b.left)/w*2-1;py=(e.clientY-b.top)/h}; hero.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')look(e)}); hero.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')px=null});
// phones: everybody looks at the finger, and a stroke sideways goes to the next or the previous work
let fid=null,fx0=0,fy0=0,ft=0,drag=false,tug=0,rel=0;
hero.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'||!e.isPrimary)return;fid=e.pointerId;fx0=e.clientX;fy0=e.clientY;ft=e.timeStamp;drag=false;clearTimeout(rel);look(e)});
hero.addEventListener('pointermove',e=>{if(e.pointerId!==fid)return;look(e);const x=e.clientX-fx0,y=e.clientY-fy0;if(!drag&&Math.abs(x)>12&&Math.abs(x)>1.3*Math.abs(y))drag=true;if(drag)tug=-x/ppm*.5});
for(const n of['pointerup','pointercancel'])hero.addEventListener(n,e=>{if(e.pointerId!==fid)return;fid=null;const x=e.clientX-fx0,v=Math.abs(x)/Math.max(1,e.timeStamp-ft);if(drag&&n==='pointerup'&&(Math.abs(x)>w*.17||Math.abs(x)>24&&v>.4))choose(NEXT[(NEXT.indexOf(want||cur||1)+(x<0?1:NEXT.length-1))%NEXT.length]);tug=0;rel=setTimeout(()=>px=null,900)});
// Android tells how the phone is held without asking: tilting it moves the view and the light a little. (An iPhone would put a question on the screen first, so there the finger does it)
let lean=0,tiltX=0,tiltAt=-99,base=null; if(matchMedia('(any-pointer:coarse)').matches&&!/iP(hone|ad|od)/.test(navigator.userAgent))addEventListener('deviceorientation',e=>{ if(e.gamma===null||!vis)return; const o=screen.orientation?.angle||0,a=o===90?e.beta:o===270?-e.beta:e.gamma; if(base===null||Math.abs(a-base)>70)base=a; base+=(a-base)*.006; const x=cl((a-base)/20,-1,1); if(Math.abs(x-tiltX)>.01){tiltX=x;tiltAt=t} });
// click a figure: its work
function pick(x,y){ F.cam(); const e=F.eye,fx=.5*h/Math.tan(F.fov/2); let best=null; for(const f of F.figs){if(f.dust||f.grow<=0)continue;const cs=Math.cos(f.yaw),sn=Math.sin(f.yaw),P=f.pos,oy=f.k==='bee'?f.J[7]:0,R=f.k==='bee'?400:36; for(let i=0,j=0;i<f.n;i++,j+=3){const X=cs*P[j]+sn*P[j+2]+f.x-e[0],Y=P[j+1]+oy-e[1],Z=-sn*P[j]+cs*P[j+2]+f.z-e[2]; const z=X*F.f[0]+Y*F.f[1]+Z*F.f[2]; if(best&&z>best[0])continue; const u=(X*F.r[0]+Y*F.r[1]+Z*F.r[2])/z*fx+w/2+F.off[0]/D-x,v=h/2-(X*F.u[0]+Y*F.u[1]+Z*F.u[2])/z*fx-F.off[1]/D-y; if(u*u+v*v<R)best=[z,f.work];}} return best&&best[1]; }
c.addEventListener('click',e=>{if(drag)return;const b=hero.getBoundingClientRect(),m=pick(e.clientX-b.left,e.clientY-b.top); if(m)choose(m)});
const pull=async f=>{const r=await fetch(new URL('cast/'+f+'.bin',import.meta.url));if(!r.ok)throw Error(f+' '+r.status);return new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('deflate'))).arrayBuffer())};
const files={},get=f=>files[f]??=pull(f).catch(()=>new Promise(r=>setTimeout(r,1500)).then(()=>pull(f)));
let count=0; async function load(g,delay){ const u=await Promise.all(g.p.map(p=>get(p.f))); await new Promise(r=>setTimeout(r)); const f=F.add(g.p.map((p,i)=>({...p,u:u[i]})),[g.x,g.z,g.yaw],0); let i0=0; f.parts=u.map((x,i)=>{const n=x.length/(g.p[i].J?19:17),r=[i0,n];i0+=n;return r}); f.k=g.k;f.work=g.work;f.twin=g.twin;f.see=g.see||0;f.lx=f.ly=0; if(g.rig){f.rig=g.rig;f.par=g.par;f.q=new Float32Array(57);f.root=[0,0,0]} f.J=F.I.slice(); f.grow=f.twin?0:calm?1:-delay; fig[g.k]=f; dirty=true; if(++count===3){await F.ready();ready=true;window.tP=performance.now()} window.tA=performance.now(); if(count===CAST.length){dust=F.dust(N,7);F.B[7]=1;hero.classList.add('all')} if(calm&&ready&&cur)still1(); }
const frame=dt=>{marks(dt);closeup(dt);F.render();snap()}; size();
if(still){ await document.fonts.load('560 100px Archivo','Junsu Kim'); size(); await Promise.all(CAST.map((a,i)=>load(a,i*.09))); await F.ready(); ready=true; if(V('px')){px=V('px')[0];py=V('px')[1]??.4} const T=V('still')[0],qq=V('q'); for(let i=0;i<T*60;i++){step(1/60)} if(qq){open(); ask(qq[0],1); hold=9e9; const run=n=>{for(let i=0;i<n*60;i++){step(1/60);marks(1/60);closeup(1/60);if(cur===10&&SHOT.some(a=>since>=a&&since-1/60<a)){F.render();snap()}}}; run(qq[1]??3); const to=V('to'); if(to){ask(to[0]);run(to[1])}} for(const f of F.figs)if(f.rig)F.settle(f); frame(1/60); F.gl.finish(); window.ms=0; window.done=1; }
else { document.fonts.ready.then(size); (async()=>{for(let i=0;i<CAST.length;i+=3)await Promise.all(CAST.slice(i,i+3).map((a,j)=>load(a,(i+j)*.05)))})().catch(e=>{if(!ready)flat(e);else console.warn('figures:',e.message)});
  if(calm){for(const x of words.querySelectorAll('button'))x.classList.add('in');(async()=>{while(!off&&(!ready||count<CAST.length))await new Promise(r=>setTimeout(r,60));if(!off)ask(1,1)})()}
  // the browser may drop the graphics context (long sleep, driver reset): wait for it, then put everybody back
  // but only once, and not for long: if it does not come back, or goes again soon after, the still picture takes over
  let lost=false,wait=0,last1=-1e9; c.addEventListener('webglcontextlost',e=>{ if(off)return; const n=performance.now(),again=n-last1<6e4||n-(window.tP||n)<4e3; last1=n; lost=true; if(vis&&!document.hidden&&n-(window.tP||n)<2e4)fall('hero'); if(again)return flat('context lost'); e.preventDefault(); wait=setTimeout(()=>flat('context lost'),document.hidden?2e4:2500) });
  c.addEventListener('webglcontextrestored',async()=>{ if(off)return; clearTimeout(wait); try{ build(); count=0; for(const k in fig)delete fig[k]; size(); await Promise.all(CAST.map(a=>load(a,0))); for(const f of F.figs)f.grow=1; open(); lost=false; ask(cur||1,1); dirty=true }catch(e){flat(e)} });
  // once, when the teacher is on screen: did the driver really draw it?
  let seenIt=0; const check=()=>{ seenIt=1; const f=fig.teacher,b=f&&boxOf(f); if(!b)return; const x=Math.round((b[0]+b[2])/2*D)-16,y=Math.round((h-(b[1]*.45+b[3]*.55))*D)-16; if(x<0||y<0||x+32>c.width||y+32>c.height)return; const p=new Uint8Array(4096); F.gl.readPixels(x,y,32,32,F.gl.RGBA,F.gl.UNSIGNED_BYTE,p); let k=0; for(let i=3;i<4096;i+=4)k+=p[i]>100; window.drawn=k/1024; if(k<100)flat('nothing was drawn') };
  let last=0,acc=0,seen=0,more=0; for(const x of['pointermove','pointerdown','keydown','scroll','touchstart'])addEventListener(x,()=>{seen=t},{passive:true}); new IntersectionObserver(e=>{vis=e[0].intersectionRatio>.08},{threshold:[0,.08,.1]}).observe(hero); window.stat={f:0,ms:0}; const LT=[];if(location.hash==='#fps'){try{new PerformanceObserver(l=>{for(const e of l.getEntries())LT.push(e.duration)}).observe({type:'longtask',buffered:true})}catch(e){}const o=document.body.appendChild(document.createElement('output'));o.style.cssText='position:fixed;z-index:9;left:50%;top:8px;background:#fff;color:#000;font:14px monospace;padding:4px 8px';let R=[],p=performance.now();(function q(n){R.push(n-p);p=n;if(R.length>=240){const s=[...R].sort((a,b)=>a-b);const fcp=performance.getEntriesByName('first-contentful-paint')[0]; o.textContent=`${F.N} splats, text ${fcp?fcp.startTime.toFixed(0):'?'}ms, people ${(window.tP||0).toFixed(0)}ms, all ${(window.tA||0).toFixed(0)}ms, long ${LT.map(x=>x.toFixed(0)).join('/')||'0'}ms | display ${(1000*R.length/R.reduce((a,b)=>a+b)).toFixed(0)}/s, p99 ${s[237].toFixed(1)}ms, max ${s[239].toFixed(1)}ms, js ${(stat.ms/stat.f).toFixed(2)}ms, ${c.width}x${c.height}, Q ${Q.toFixed(2)}`;R=[]}requestAnimationFrame(q)})(p)}
  // how fast this screen refreshes while nothing is drawn yet: a phone that saves power gives 30 a second, and drawing less would not change that
  let beat=17,idle=[],win=[],sum=0,bad=0,tried=null;
  // too slow for two windows in a row (median, so one hiccup does not count): draw fewer pixels, and if that is not enough, stop moving
  const pace=raw=>{ win.push(raw);sum+=raw; if(sum<1200||win.length<4)return; const m=win.sort((a,b)=>a-b)[win.length>>1]; if(m<beat)beat=m; const lim=Math.max(21,beat*1.35); win=[];sum=0; if(tried){const u=tried;tried=null;if(m>.9*u.m&&m<36){beat=m;Q=u.Q;size();bad=0;return}} bad=m>lim?bad+1:0; if(!bad)strike=0; if(bad<2)return; bad=0; if(Q>.5&&m<150){tried={Q,m};Q=Math.max(.5,Q*(m>2*lim?.67:.82));size()} else if(m>Math.max(45,lim)&&!calm)idling=[m] };
  // before giving up: draw nothing for a moment. If the frames are just as far apart then, it is the browser that holds them back (a covered window, a saving mode), not this page: go on
  let idling=null,trust=0,strike=0; const blame=(raw,now)=>{ idling.push(raw); if(idling.length<10)return; const m=idling[0],p=idling.slice(3).sort((a,b)=>a-b)[3]; idling=null; win=[];sum=0; if(p<m*.6){bad=1;if(++strike>1)rest();return} trust=now+4000; beat=p; bad=strike=0; if(Q<1){Q=1;size()} };
  document.addEventListener('visibilitychange',()=>{win=[];sum=bad=0;idling=null});
  (function loop(now){ if(off)return; requestAnimationFrame(loop); if(!vis||lost){last=now;return} const raw=now-last; last=now; if(idle){if(F.ok){if(idle.length>9)beat=idle.sort((a,b)=>a-b)[idle.length>>1];idle=null}else if(raw>2&&raw<100&&idle.length<240)idle.push(raw)} if(idling){blame(raw,now);return} acc+=raw; if(acc<14.5)return; const dt=Math.min(.05,acc/1000); acc=0; if(t-seen>150&&px===null)return; const a=performance.now(); const b=step(dt); if(dirty)more=3; if((b||more>0)&&F.ok){dirty=false; more--; frame(dt); stat.f++;stat.ms+=performance.now()-a; if(!seenIt&&cur===1&&since>1.2)check();
if(now>trust)pace(raw)} })(performance.now()); }
