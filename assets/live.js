// The small figures that really move. They are drawn with the splats and the light of the first screen, one after the other on one hidden canvas, and copied to their place on the page.
// Until they are ready, and wherever that is not possible, the still pictures stay.
import {Figures,VERT_COMMON} from './figures.js?v=6a359da0';
const pull=async f=>{const r=await fetch(new URL('cast/'+f+'.bin',import.meta.url));if(!r.ok)throw Error(f+' '+r.status);return new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('deflate'))).arrayBuffer())};
const got={},once=f=>got[f]??=pull(f);
const PAR=[-1,0,1,2,3,3,5,6,7,3,9,10,11,1,13,14,1,16,17],cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
// ---- in front of a wall: a soft shadow behind the figure. A shelf (one or more levels) keeps the light off the wall below it
const VSS=VERT_COMMON+`
uniform mat3 uR; uniform vec3 uE; uniform vec4 uP; uniform vec2 uV; uniform vec4 uW; out float v;
void main(){ Sp s=fetch(aId); float d=max(s.p.z-uW.x,0.); vec3 c=uR*(vec3(s.p.xy+uW.yz*d,uW.x)-uE); float iz=1./c.z,sg=(.010+.11*(d+.02))*uP.x*iz; gl_Position=vec4((c.xy*uP.xy*iz+uP.zw)/uV*2.,0.,1.);
  gl_PointSize=max(sg*5.,2.); v=min(.9,uW.w*length(s.ax[0])*length(s.ax[1])*uP.x*uP.x*iz*iz/(sg*sg)*s.a*exp(-1.5*d)); }`;
const FSS=`#version 300 es
precision highp float; in float v; out vec4 o; void main(){vec2 q=gl_PointCoord*2.-1.; float r=dot(q,q); if(r>1.)discard; o=vec4(v*(exp(-3.125*r)-.0439)*1.046);}`;
const VSQ=`#version 300 es
void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));gl_Position=vec4(p*2.-1.,0.,1.);}`;
const FSW=`#version 300 es
precision highp float; uniform sampler2D uTx; uniform vec2 uV,uO; uniform vec2 uK[5]; uniform float uC; out vec4 o;
void main(){ vec2 p=gl_FragCoord.xy,d=1.2/vec2(textureSize(uTx,0)),u=p/uO; float a=0.,w=0.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){float k=exp(-.4*float(x*x+y*y));a+=k*texture(uTx,u+vec2(x,y)*d).r;w+=k;} a/=w;
  float h=uK[0].y; for(int i=1;i<5;i++)if(p.x>uK[i].x)h=uK[i].y; a*=mix(1.,smoothstep(h-.5,h+.5,p.y),uC); a=clamp(a*.31-.008,0.,1.); o=vec4(vec3(.086,.102,.173)*a,a); }`;
class Wall extends Figures{
  constructor(c){ super(c,{shadow:1024,wall:1}); Object.assign(this.P,{w:this.pr(VSS,FSS),q:this.pr(VSQ,FSW)}); Object.assign(this.opt,{key:.76,fill:.42,amb:[.09,.11],tone:[[.29,.31,.37],[.755,.77,.80],[1,.997,.988]],ink:[[0,.02,.24],[.025,.155,.77],[.40,.54,1]],lift:.024,span:2.9}); this.S[0]=0;this.B[1]=1; const a=-1.35,e=.66;this.L=[Math.cos(e)*Math.sin(a),Math.sin(e),Math.cos(e)*Math.cos(a)] }
  // one figure (or several, the nearest last) on W x H device pixels; m: device pixels per metre; cy: height in the middle; off: shift in pixels; wall: where it is; shelf: [[from x, height], ...] in pixels, or nothing
  shoot(f,W,H,m,cy,off,wall,shelf,cx=0){
    const gl=this.gl,D=9.5; if(this.c.width<W||this.c.height<H){this.c.width=Math.max(W,this.c.width);this.c.height=Math.max(H,this.c.height)}
    this.eye=[cx,cy,D];this.tgt=[cx,cy,0];this.fov=2*Math.atan(H/2/(m*D));this.off=off;this.opt.center=[cx,[f].flat()[0].mid??.9,0]; const R=this.cam(),fx=m*D,A=[f].flat(); for(const f of A){this.settle(f);this.sort(f)} this.order=A; const {L,SM}=this.light();
    const q=Math.min(1,95/m),w=Math.ceil(W*q),h=Math.ceil(H*q); if(this.gw!==w||this.gh!==h){if(this.gt){gl.deleteTexture(this.gt);gl.deleteFramebuffer(this.fgt)}this.gw=w;this.gh=h;this.gt=this.tex(gl.RGBA8,w,h,0,0,gl.LINEAR);this.fgt=this.fb(this.gt,gl.COLOR_ATTACHMENT0)}
    const step=5; let P=this.P.w; gl.bindFramebuffer(gl.FRAMEBUFFER,this.fgt);gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA); this.bindData(P); gl.uniformMatrix3fv(P.u.uR,false,R);gl.uniform3f(P.u.uE,...this.eye);gl.uniform4f(P.u.uP,fx*q,fx*q,off[0]*q,off[1]*q);gl.uniform2f(P.u.uV,w,h);gl.uniform4f(P.u.uW,wall,.40,-.32,1.9*step/5);
    gl.bindVertexArray(this.va);gl.enableVertexAttribArray(0);gl.vertexAttribDivisor(0,0);gl.uniform1f(P.u.uGrow,1);for(const f of A){this.bind(P,f,step);gl.drawArrays(gl.POINTS,0,f.n/step|0)}
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);gl.enable(gl.SCISSOR_TEST);gl.scissor(0,0,W,H);gl.clear(gl.COLOR_BUFFER_BIT);gl.disable(gl.SCISSOR_TEST);gl.disable(gl.BLEND);P=this.P.q;gl.useProgram(P.p);gl.bindVertexArray(this.ev);gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,this.gt);gl.bindSampler(4,null);gl.uniform1i(P.u.uTx,4);gl.uniform2f(P.u.uO,W,H);const K=new Float32Array(10).fill(9e9);(shelf||[[0,0]]).forEach((s,i)=>K.set(s,i*2));gl.uniform2fv(P.u.uK,K);gl.uniform1f(P.u.uC,shelf?1:0);gl.drawArrays(gl.TRIANGLES,0,3);
    this.paint(W,H,R,fx,L,SM);gl.bindSampler(2,null);for(const n of[2,4]){gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(gl.TEXTURE_2D,null)} }
}
// ---- motion: rotations of 19 bones against the pose of the splats, the way of hip and chest; 30 pictures a second, a smooth curve in between
function clips(u){ const n=u[0]|u[1]<<8,C={}; let o=2+n; for(const m of JSON.parse(new TextDecoder().decode(u.subarray(2,o)))){ const N=m.n,K=m.c,a=m.a=new Int16Array(N*K); for(let c=0;c<K;c++){let v=0;for(let i=0;i<N;i++){const j=o+c*N+i,z=u[j]|u[j+N*K]<<8;v+=z>>1^-(z&1);a[i*K+c]=v}} o+=2*N*K; C[m.k]=m } C.rest=u.subarray(o); return C }
const V=new Float32Array(256);
function sample(m,f,loop){ const N=m.n-1,K=m.c,a=m.a; f=loop?(f%N+N)%N:cl(f,0,N); const i=Math.min(f|0,N-1),t=f-i,w=(k)=>loop?(k+N)%N:cl(k,0,N),p=w(i-1)*K,q=i*K,r=(i+1)*K,s=loop&&i+2>N?(i+2-N)*K:cl(i+2,0,N)*K,t2=t*t,t3=t2*t,A=(-t3+2*t2-t)/2,B=(3*t3-5*t2+2)/2,C=(-3*t3+4*t2+t)/2,D=(t3-t2)/2; for(let c=0;c<K;c++){const b=a[q+c],e=a[r+c]; V[c]=A*(loop||i?a[p+c]:2*b-e)+B*b+C*e+D*(loop||i+2<=N?a[s+c]:2*e-b)} return V }
// bones -> one matrix each. rig: joints of the baked pose; at: what to take off the way of the hip; Z: the direction every bone is stored against
const rot=(x,y,z,R=[],r=0)=>{const w=Math.sqrt(Math.max(0,1-x*x-y*y-z*z));R[r]=1-2*(y*y+z*z);R[r+1]=2*(x*y-z*w);R[r+2]=2*(x*z+y*w);R[r+3]=2*(x*y+z*w);R[r+4]=1-2*(x*x+z*z);R[r+5]=2*(y*z-x*w);R[r+6]=2*(x*z-y*w);R[r+7]=2*(y*z+x*w);R[r+8]=1-2*(x*x+y*y);return R};
function thing(J,b,v,o,Z){let R=rot(v[o]/32767,v[o+1]/32767,v[o+2]/32767);const m=b*12;if(Z)R=R.map((_,i)=>{const a=i-i%3,k=i%3;return R[a]*Z[k]+R[a+1]*Z[k+3]+R[a+2]*Z[k+6]});for(let i=0;i<3;i++){J[m+i*4]=R[i*3];J[m+i*4+1]=R[i*3+1];J[m+i*4+2]=R[i*3+2];J[m+i*4+3]=v[o+3+i]/8000}}
function bend(f,v,rig,at,Z){ const M=f.J,P=f.P||(f.P=new Float32Array(60)),R=f.R||(f.R=new Float32Array(180)); for(let b=0;b<19;b++){ const r=b*9,p=PAR[b],j=rig[b],o=b*12; rot(v[b*3]/32767,v[b*3+1]/32767,v[b*3+2]/32767,R,r); if(Z)for(let i=r;i<r+9;i+=3){const x=R[i],y=R[i+1],z=R[i+2];for(let k=0;k<3;k++)R[i+k]=x*Z[r+k]+y*Z[r+3+k]+z*Z[r+6+k]}
    if(b===0)for(let i=0;i<3;i++)P[i]=v[57+i]/8000-at[i]; else if(b===2)for(let i=0;i<3;i++)P[6+i]=P[i]+v[60+i]/8000; else {const a=rig[p],dx=j[0]-a[0],dy=j[1]-a[1],dz=j[2]-a[2],q=p*9;for(let i=0;i<3;i++)P[b*3+i]=P[p*3+i]+R[q+i*3]*dx+R[q+i*3+1]*dy+R[q+i*3+2]*dz}
    for(let i=0;i<3;i++){M[o+i*4]=R[r+i*3];M[o+i*4+1]=R[r+i*3+1];M[o+i*4+2]=R[r+i*3+2];M[o+i*4+3]=P[b*3+i]-R[r+i*3]*j[0]-R[r+i*3+1]*j[1]-R[r+i*3+2]*j[2]} } }
// ---- the page side: a canvas in the heading, and how big a metre is there
const VER=import.meta.url.split('v=')[1]||'0', stage={F:null}, ready=()=>stage.p??=(async()=>{const c=document.createElement('canvas');c.width=c.height=64;const F=new Wall(c);c.addEventListener('webglcontextlost',()=>{if(!document.hidden)try{localStorage['gl-live']=VER+' '+Date.now()}catch(e){}quit('context lost')});await F.ready();stage.F=F;return F})();
const DPR=()=>Math.min(devicePixelRatio||1,2)*(stage.Q||1);
class Scene{ constructor(head){this.head=head;this.fig=head.querySelector('.fig');this.t=0;this.on=false} metre(){return parseFloat(getComputedStyle(this.head).getPropertyValue('--m'))*parseFloat(getComputedStyle(this.head).fontSize)}
  open(c){if(stage.off)throw 0;const d=this.box=document.createElement('div');d.className=c;d.setAttribute('aria-hidden','true');this.v=d.appendChild(document.createElement('canvas'));this.x=this.v.getContext('2d');this.head.append(d)}      // a strip as wide as the window, with the canvas in it
  copy(W,H){const g=stage.F.c;this.x.clearRect(0,0,W,H);this.under?.();this.x.drawImage(g,0,g.height-H,W,H,0,0,W,H)}
  show(){if(!this.shown){this.shown=1;this.fig.classList.add('live')}} hide(){this.fig.classList.remove('live');this.box?.remove();this.shown=0} }
// ---- Experience: he walks in from the left edge of the window, climbs the line where it turns into stairs, leaves on the right and comes back. Every third time he is late, runs, and falls over the first step
const YAW=76*Math.PI/180,SY=Math.sin(YAW),LAPS=['walk','run','walk'];
const four=v=>{for(let b=0;b<19;b++){const i=b*4,k=(v[i+3]<0?-32767:32767)/Math.hypot(v[i],v[i+1],v[i+2],v[i+3]);for(let c=0;c<3;c++)v[b*3+c]=v[i+c]*k} for(let c=0;c<6;c++)v[57+c]=v[76+c];return v};      // rotations written with all four numbers
class Climb extends Scene{
  async load(){ const [u,b]=await Promise.all([once('lifter'),pull('climb')]),F=await ready(); const C=this.C=clips(b); this.rig=C.walk.rig; this.f=F.add([{u,J:1,c:0,cl:1,mask:C.rest}],[0,0,YAW],0); this.f.grow=1; this.f.J=F.I.slice(); this.f.mid=1; this.open('way'); this.lap=0; this.size(); this.start('walk',C.walk.still) }
  size(){ const D=this.D=DPR(),m=this.metre(),b=this.box.getBoundingClientRect(),s=this.head.querySelector('.eg i:nth-child(2)').getBoundingClientRect(); this.m=m;this.w=b.width;this.edge=s.left-b.left; this.W=Math.round(2.36*m*D);this.H=Math.round(b.height*D); if(this.v.width!==this.W||this.v.height!==this.H){this.v.width=this.W;this.v.height=this.H} this.v.style.width=this.W/D+'px';this.v.style.height=this.H/D+'px' }
  // a lap: whole cycles until the steps begin, the steps, whole cycles until he is out of the window
  start(k,at){ const L=this.C[k],U=this.U=this.C[k==='run'?'trip':k+'Up'],m=this.m*SY; this.k=k; this.pre=Math.max(0,Math.ceil((this.edge-U.e*m+1.3*this.m)/(L.d*m))); this.T0=this.pre*(L.n-1); this.T1=this.T0+U.n-1; this.t=at!==undefined?this.T0+at:0; this.wait=0 }
  origin(){const md=this.m*this.D;return[this.W/2+(this.edge+.495*this.m-this.X)*this.D,.07*md]}      // where the figure's zero lies on its canvas
  step(dt){ if(this.wait>0){if((this.wait-=dt)<=0)this.start(LAPS[++this.lap%3]);return false} this.t+=dt*30; return this.pose() }
  pose(){ const L=this.C[this.k],U=this.U,t=this.t,n=L.n-1; let v,z,y=0; if(t<this.T0){v=sample(L,t,true);z=(t/n-this.pre)*L.d}else if(t<=this.T1){v=sample(U,t-this.T0);if(U.c>63)four(v);z=(t-this.T0)/(U.n-1)*U.d}else{v=sample(L,t-this.T1,true);z=U.d+(t-this.T1)/n*L.d;y=U.h}
    const hip=v[59]/8000; z+=hip; this.X=this.edge+(z-U.e)*SY*this.m; bend(this.f,v,this.rig,[0,-y,hip]); if(this.X>this.w+1.25*this.m){this.wait=.7+Math.random()*.9;this.v.style.visibility='hidden';return false} return this.X>-1.25*this.m }
  draw(){ const D=this.D,W=this.W,H=this.H,md=this.m*D,x=this.X*D-W/2,xi=Math.round(x),lo=.07,ex=(this.edge*D-xi),r=.33*md,q=.19*md,g=lo*md; stage.F.shoot(this.f,W,H,md,H/2/md-lo,[x-xi,0],-.36,[[0,g],[ex,g+q],[ex+r,g+2*q],[ex+2*r,g+3*q]]); this.copy(W,H); this.v.style.transform=`translate3d(${xi/D}px,0,0)`; this.v.style.visibility=''; this.show() }
}
// ---- Publications: she lifts a page over the top of her book, tears it off and lets it fall. The page is a sheet over a small net of points, splats on both sides
const NU=30,NV=42,SIDE=NU*NV,LIFE=5.5,ROUND=3.6,RY=-24*Math.PI/180,VX=-Math.sin(RY),VZ=Math.cos(RY);
const net=(n,k)=>Array.from({length:n},(_,i)=>{const x=(i+.5)/n*(k-1),c=Math.min(k-2,x|0),t=x-c,w=new Float32Array(k),d=new Float32Array(k),A=[(-t*t*t+2*t*t-t)/2,(3*t*t*t-5*t*t+2)/2,(-3*t*t*t+4*t*t+t)/2,(t*t*t-t*t)/2],D=[(-3*t*t+4*t-1)/2,(9*t*t-10*t)/2,(-9*t*t+8*t+1)/2,(3*t*t-2*t)/2]; for(let q=0;q<4;q++){const j=c+q-1,put=(j,a,b)=>{w[j]+=a;d[j]+=b}; if(j<0){put(0,2*A[q],2*D[q]);put(1,-A[q],-D[q])}else if(j>k-1){put(k-1,2*A[q],2*D[q]);put(k-2,-A[q],-D[q])}else put(j,A[q],D[q])} return[w,d]});
const WU=net(NU,5),WV=net(NV,7),b8=v=>Math.round(cl(v,-1,1)*127)&255,c16=(v,o)=>cl(Math.round((v+o)/3.2*65535),0,65535);
// three pages (five from the second time on), the last ones faster and faster. Then she has had enough: everything flies, the book too. She looks whether anyone saw it, and a new book drops into her hands
const PACE=[1,1.2,1.6],NEAR=[.76,1.10,2,1.06],WIDE=[1.75,1.78,2.62,1.72];      // what the canvas shows, in metres from her place on the line: left, right, down, up
class Read extends Scene{
  async load(){ const [u,k,b,l]=await Promise.all([pull('reader'),pull('book'),pull('read'),pull('leaf')]),F=await ready(),C=this.C=clips(b),n=SIDE*2,z=new Uint8Array(n*17); z.fill(64,n*6,n*12);z.fill(31,n*12,n*14); this.rig=C.read.rig;
    const f=this.f=F.add([{u,J:1,c:0},{u:k,c:1,b:19},{u:z,c:1,b:20}],[0,0,RY],0); f.grow=1;f.mid=.3;f.J=new Float32Array(252);f.J.set(F.I);f.J.set([1,0,0,0,0,1,0,-2,0,0,1,0],240); this.o=f.n-n;
    // the pages of the outburst: one sheet, eighteen times
    const M=this.L=C.leaf,g=this.g=F.add(M.s.map((_,i)=>({u:l,c:1,b:i})),[0,0,RY],0); g.grow=1;g.mid=.3;g.J=new Float32Array(264); M.r=M.q.map(q=>rot(q[0],q[1],q[2]));
    // what never changes about a page: size of the splats, lines of print
    const sp=C.read.w/NU,e=v=>Math.round(Math.log(v/4e-4)/5.70378*255),S=this.S=e(sp*.62)|e(C.read.h/NV*.62)<<8|e(sp*.12)<<16; this.ink=Array.from({length:SIDE},(_,i)=>{const x=(i%NU+.5)/NU,j=i/NU|0,y=(j+.5)/NV; return (y>.85&&y<.91&&x>.2&&x<.8)||(j%3===1&&y>.09&&y<.79&&x>.11&&x<(j%12===7?.62:.89))?255:128});
    this.open('way fall'); this.k='read';this.n=0;this.N=3;this.s=[C.read.still,-1];this.s0=[0,0];this.fly=-1;this.now=C.read.still;this.view=NEAR; this.size(); this.t=C.read.still }
  size(){ const D=this.D=DPR(),m=this.m=this.metre(),h=this.head.getBoundingClientRect(),i=this.fig.getBoundingClientRect(),at=i.left-h.left+parseFloat(getComputedStyle(this.fig).getPropertyValue('--x'))*m,V=this.view,W=this.W=Math.round((V[0]+V[1])*m*D),H=this.H=Math.round((V[2]+V[3])*m*D); if(this.v.width!==W||this.v.height!==H){this.v.width=W;this.v.height=H} const b=this.box.getBoundingClientRect(),x=(h.left+at-V[0]*m)*D,y=(h.top+this.head.clientTop+this.head.clientHeight+scrollY+V[2]*m)*D; this.ox=x-Math.round(x); const s=this.v.style; s.width=W/D+'px';s.height=H/D+'px';s.left=Math.round(x)/D-b.left+'px';s.top=Math.round(y)/D-H/D-b.top-scrollY+'px';s.bottom='auto'; this.oy=Math.round(y)-y; this.slip=Math.max(0,.90-(document.documentElement.clientWidth-h.left-at)/m) }      // slip: pages fall a little further left where the window ends early
  // t: seconds in the piece of motion that runs; s: how old the two slowly falling pages are; fly: how long ago the outburst began
  go(k,n,t=0){ this.k=k;this.n=n;this.t=t; if(k==='read'){this.s[n%2]=t;this.s0[n%2]=this.now} if(k==='rage')this.fly=t; const V=k==='rage'||this.fly>=0?WIDE:NEAR; if(V!==this.view){this.view=V;this.size()} }
  step(dt){ const v=this.k==='read'?PACE[Math.max(0,this.n-this.N+3)]:1,d=dt*v; this.t+=d; this.now+=d; for(const i of[0,1])if(this.s[i]>=0)this.s[i]+=d; if(this.fly>=0&&(this.fly+=dt)>(this.L.n-1)/30)this.fly=-1;
    const e=this.k==='read'?ROUND:(this.C[this.k].n-1)/30; if(this.t>=e){const o=this.t-e;this.k==='read'?this.n<this.N-1?this.go('read',this.n+1,o):this.go('rage',0,o):this.k==='rage'?(this.N=5,this.go('calm',0,o)):this.go('read',0,o)}else if(this.fly<0&&this.view===WIDE)this.go(this.k,this.n,this.t),this.view=NEAR,this.size(); return true }
  origin(){const md=this.m*this.D;return[this.view[0]*md+this.ox,this.view[2]*md]}
  sheet(q,s){ // page number q lies, bends, flies: s seconds of its life
    const f=this.f,o=this.o+q*SIDE,w0=f.w0,w1=f.w1,P=f.p0,C=this.C.page; if(s<0||s>LIFE){for(let i=0;i<SIDE;i++)w0[(f.o+o+i)*4+3]&=0xffffff;return} const g=sample(C,s*30),al=cl((-1.62-g[52]/8000)/-.36)*255&255||0,I=new Float32Array(NU*7*6),u=cl((s-1.5)/1.3),dx=(.05*Math.sin(this.s0[q]*4.1)-this.slip)*u*u*(3-2*u),ax=dx*Math.cos(RY),az=dx*Math.sin(RY);
    for(let j=0;j<7;j++)for(let i=0;i<NU;i++){const[w,d]=WU[i],k=(j*NU+i)*6;for(let c=0;c<5;c++){const a=(j*5+c)*3;for(let t=0;t<3;t++){I[k+t]+=w[c]*g[a+t]/8000;I[k+3+t]+=d[c]*g[a+t]/8000}}}
    for(let j=0,n=0;j<NV;j++){const[w,d]=WV[j];for(let i=0;i<NU;i++,n++){let x=0,y=0,z=0,ux=0,uy=0,uz=0,vx=0,vy=0,vz=0;for(let c=0;c<7;c++){const k=(c*NU+i)*6,a=w[c],b=d[c];x+=a*I[k];y+=a*I[k+1];z+=a*I[k+2];ux+=a*I[k+3];uy+=a*I[k+4];uz+=a*I[k+5];vx+=b*I[k];vy+=b*I[k+1];vz+=b*I[k+2]}
      let l=1/Math.hypot(ux,uy,uz);ux*=l;uy*=l;uz*=l;let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;l=1/(Math.hypot(nx,ny,nz)||1);nx*=l;ny*=l;nz*=l;const bx=ny*uz-nz*uy,by=nz*ux-nx*uz,bz=nx*uy-ny*ux; // axes u, b, n -> quaternion
      const tr=ux+by+nz;let Q;if(tr>0){const s=.5/Math.sqrt(tr+1);Q=[(bz-ny)*s,(nx-uz)*s,(uy-bx)*s,.25/s]}else if(ux>by&&ux>nz){const s=2*Math.sqrt(1+ux-by-nz);Q=[.25*s,(bx+uy)/s,(nx+uz)/s,(bz-ny)/s]}else if(by>nz){const s=2*Math.sqrt(1+by-ux-nz);Q=[(bx+uy)/s,.25*s,(ny+bz)/s,(nx-uz)/s]}else{const s=2*Math.sqrt(1+nz-ux-by);Q=[(nx+uz)/s,(ny+bz)/s,.25*s,(uy-bx)/s]}
      {const k=nx*VX+nz*VZ<0,e=k?-1:1,p=o+n,a=(f.o+p)*4,m=(f.o+p)*2,X=x+ax+nx*e*.0009,Y=y+ny*e*.0009+2,Z=z+az+nz*e*.0009,R=k?[Q[3],Q[2],-Q[1],-Q[0]]:Q;P[p*3]=X;P[p*3+1]=Y;P[p*3+2]=Z;w0[a]=c16(X,1.6)|c16(Y,.2)<<16;w0[a+1]=c16(Z,1.6)|240<<16|255<<24;w0[a+2]=b8(R[0])|b8(R[1])<<8|b8(R[2])<<16|b8(R[3])<<24;w0[a+3]=this.S|al<<24;
        const L=1/(Math.abs(nx)+Math.abs(ny)+Math.abs(nz)),A=nx*e*L,B=ny*e*L,neg=nz*e<0;w1[m]=b8(neg?(1-Math.abs(B))*(A>=0?1:-1):A)|b8(neg?(1-Math.abs(A))*(B>=0?1:-1):B)<<8|this.ink[n]<<16} }} }
  draw(){ const F=stage.F,f=this.f,g=this.g,t=this.t,D=this.D,W=this.W,H=this.H,V=this.view,v=sample(this.C[this.k],t*30,this.k==='read'); bend(f,v,this.rig,[0,0,0]); thing(f.J,19,v,63);
    for(const q of[0,1])this.sheet(q,this.s[q]); F.send(f,this.o);
    if(this.fly>=0){ const M=this.L,J=g.J,l=sample(M,this.fly*30),R=[]; M.s.forEach((a,i)=>{ const o=i*12,on=this.fly>=a&&this.fly<=M.e[i],A=M.r[i],[x,y,z]=M.x[i],c=Math.cos(l[i*4+3]/1000),s=Math.sin(l[i*4+3]/1000),d=1-c; if(!on){J.fill(0,o,o+12);J[o+7]=60;return}      // a page turns around its axis, from the way it lay in the book
        const B=[c+x*x*d,x*y*d-z*s,x*z*d+y*s,y*x*d+z*s,c+y*y*d,y*z*d-x*s,z*x*d-y*s,z*y*d+x*s,c+z*z*d]; for(let k=0;k<3;k++){for(let h=0;h<3;h++)J[o+k*4+h]=B[k*3]*A[h]+B[k*3+1]*A[3+h]+B[k*3+2]*A[6+h]; J[o+k*4+3]=l[i*4+k]/8000-J[o+k*4+1]} }) }
    // the eye stays where it is when the picture gets wider: nothing jumps
    const md=this.m*D,X=.17,Y=-.47; F.shoot(this.fly>=0?[f,g]:f,W,H,md,Y,[this.ox+(X-W/2/md+V[0])*md,-this.oy+(Y-H/2/md+V[2])*md],-.28,null,X); this.copy(W,H);
    if(V===WIDE){ const x=this.x,e=(a,b)=>{const q=x.createLinearGradient(0,a,0,b);q.addColorStop(0,'#000');q.addColorStop(1,'#0000');x.fillStyle=q;x.fillRect(0,Math.min(a,b),W,Math.abs(b-a))}; x.globalCompositeOperation='destination-out'; e(H,H-.5*md); e(0,.32*md); x.globalCompositeOperation='source-over' } this.show() }
}
// ---- a short scene on the line: one figure, the things he holds, a loop of poses. view: left, right, bottom, top of its picture in metres. front: what he holds is always before him, and the line cuts him off
class Act extends Scene{
  async load(){ const o=this.o,[b,...u]=await Promise.all([pull(o.k),...[o.who||'lifter',...o.things||[]].map(once)]),F=await ready(),C=this.C=clips(b).act,Z=this.Z=new Float32Array(171); for(let i=0;i<19;i++)rot(C.ref[i*3],C.ref[i*3+1],C.ref[i*3+2],Z,i*9);
    const y=[0,0,o.yaw*Math.PI/180],T=u.slice(1).map((x,i)=>({u:x,c:1,b:19+i})),f=this.f=F.add([{u:u[0],J:1,c:0,cl:o.cl||0},...o.front?[]:T],y,0); f.grow=1;f.mid=o.mid;f.J=new Float32Array(264);f.J.set(F.I); if(o.front){const g=this.g=F.add(T,y,0);g.grow=1;g.J=f.J} this.open('way'); await document.fonts.ready; this.set?.(); this.size(); this.t=o.from }
  // the figure's zero comes from the still picture it replaces
  size(){ const D=this.D=DPR(),m=this.m=this.metre(),[x0,x1,y0,y1]=this.o.view,h=this.head.getBoundingClientRect(),r=this.fig.getBoundingClientRect(),c=getComputedStyle(this.fig),q=k=>parseFloat(c.getPropertyValue(k))*m,Y=r.bottom-q('--y'),t=this.box.style,W=this.W=Math.ceil((x1-x0)*m*D),H=this.H=Math.ceil((y1-y0)*m*D),v=this.v,s=v.style; if(v.width!==W||v.height!==H){v.width=W;v.height=H}
    t.bottom='auto';t.top=Y-y1*m-h.top-this.head.clientTop+'px';t.height=(y1-y0)*m+'px'; const b=this.box.getBoundingClientRect(),y=(Y+scrollY-y1*m)*D,yi=Math.round(y); this.w=b.width;this.at=r.left-b.left+q('--x');this.line=Y; this.oy=yi-y; s.width=W/D+'px';s.height=H/D+'px';s.bottom='auto';s.top=yi/D-b.top-scrollY+'px'; this.fit?.() }
  step(dt){ this.t=(this.t+dt)%this.C.t; return true }
  rest(){ this.t=this.o.from; if(this.shown)this.draw() }      // out of sight or paused: everything back in its place
  draw(){ const{D,W,H,m,f,C,o}=this,md=m*D,[x0,,,y1]=o.view,t=this.t,v=sample(C,t*30,true); bend(f,v,C.rig,[0,0,0],this.Z); for(let i=0;i<(o.things||[]).length;i++)thing(f.J,19+i,v,63+i*6,C.hold);
    const p=this.play?.(t)||[0,0],x=(this.at+p[0]+x0*m)*D,xi=Math.round(x); if(o.front)f.cut=Math.round(H-y1*md-this.oy); stage.F.shoot(o.front?[f,this.g]:f,W,H,md,y1-H/2/md,[x-xi,-this.oy+p[1]*D],o.wall,o.shelf===0?null:(o.shelf||[[-9,0]]).map(([a,b])=>[(a-x0)*md,H-(y1-b)*md]),x0+W/2/md); this.copy(W,H); this.over?.(t); this.v.style.transform=`translate3d(${xi/D}px,0,0)`; this.show() }
  origin(){ const md=this.m*this.D; return[-this.o.view[0]*md,this.H-this.o.view[3]*md] }      // where the figure's zero lies on its canvas, from the left and from below
}
// ---- Projects: he types, dozes off with his face on the keys, and the title grows and pushes him along. Then he wakes up and takes the letters back
class Nap extends Act{ o={k:'lie',things:['laptop'],yaw:-72,view:[-1.3,1.4,-.06,.88],mid:.3,wall:-.42,from:2.2};
  set(){ const h=this.h2=this.head.querySelector('h2'),e=this.e=document.createElement('span'); e.className='ex'; e.setAttribute('aria-hidden','true'); this.tx=e.appendChild(document.createTextNode('ssssssssss')); this.ca=e.appendChild(document.createElement('i')); h.append(e); this.k=-1 }
  hide(){ super.hide(); this.e?.remove() }
  fit(){ const s=this.tx.data; this.tx.data='ssssssssss'; const r=document.createRange(); r.selectNode(this.tx); const w=this.sw=r.getBoundingClientRect().width/10,b=this.box.getBoundingClientRect(),m=this.m,g=this.gap=this.at-1.17*m-(r.getBoundingClientRect().left-b.left); this.tx.data=s; this.n=Math.max(Math.min(20,Math.floor((this.w-this.at-1.03*m+g)/w)),Math.min(5,Math.floor((this.w-this.at+g)/w)),2) }
  play(t){ const{n,sw,C}=this,a=C.down+.3,p=cl((C.up-C.down-1.1)/n,.1,.45),q=cl((C.end-C.del-.2)/n,.05,.17),S=(x,d)=>{x=cl(x/d);return x*x*(3-2*x)}; let k=0,l=0; for(let i=0;i<n;i++){const on=i?a+.4+i*p:a,off=C.del+.12+(n-1-i)*q; if(t>=on&&t<off)k++; l+=S(t-on,.09)-S(t-off,.08)} if(k!==this.k){this.k=k;this.tx.data='s'.repeat(k)} this.ca.style.opacity=t>C.down&&t<C.end||t%1.06<.6?1:0; return[Math.max(0,l*sw-this.gap),0] } }
// ---- Awards: he kisses the cup and jumps for joy, and the line under his feet turns out to be a trampoline
class Joy extends Act{ o={k:'podium',things:['trophy'],yaw:12,view:[-.95,1.15,-.38,2.98],mid:1.1,wall:-.40,from:.6,shelf:[[-9,-.36],[-.81,-.16],[-.27,0],[.27,-.24],[.81,-.36]]};
  under(){ const{x,D,m,H}=this,md=m*D,[x0,,,y1]=this.o.view,X=v=>(v-x0)*md,Y=H-(H-y1*md)+D/2,s=V[69]/8000*1.58*md; x.beginPath();x.moveTo(X(-.27),Y);x.bezierCurveTo(X(-.10),Y-s,X(.10),Y-s,X(.27),Y);x.lineWidth=D;x.strokeStyle=this.ink;x.stroke() }
  set(){ this.ink=getComputedStyle(this.head).getPropertyValue('--edge') } }
// ---- Press: he reads the paper, feels watched, and hides behind it
class Hide extends Act{ o={k:'counter',things:['news'],yaw:-10,view:[-.62,.95,-.14,.92],mid:.2,wall:-.34,from:1,front:1} }
// ---- Teaching: he taps, and the letters jump up one after the other. The last one cannot sit still
class Talk extends Act{ o={k:'point',things:['stick'],yaw:6,view:[-1.72,.95,-.06,1.92],mid:.95,wall:-.40,from:.2};
  set(){ const h=this.h2=this.head.querySelector('h2'),T=this.word=h.textContent,x=h.firstChild,q=document.createRange(),X=[...T].map((c,i)=>{q.setStart(x,i);q.setEnd(x,i+1);return q.getBoundingClientRect().left}); h.setAttribute('aria-label',T); h.textContent=''; const f=parseFloat(getComputedStyle(h).fontSize);
    this.L=[...T].map((c,i)=>{const e=h.appendChild(document.createElement('span'));e.className='hop';e.setAttribute('aria-hidden','true');e.textContent=c;e.style.marginLeft=(X[i]-e.getBoundingClientRect().left)/f+'em';return e}) }      // same places as before, pairs of letters included
  hide(){ super.hide(); if(this.L){this.h2.textContent=this.word;this.h2.removeAttribute('aria-label');this.L=0} }
  play(t){ const[a,b,c,d]=this.C.tap,n=this.L.length,J=(s,h,T)=>s>0&&s<T?4*h*s/T*(1-s/T):0,Q=(s,k,T)=>s>0&&s<T?k*Math.sin(Math.PI*Math.min(1,s/T*2.6))*Math.exp(-3*s/T):0; this.L.forEach((e,i)=>{ const j=n-1-i,s=t-b-.03-j*.065; let y=J(s,.26,.44)+J(s-.44,.05,.18),k=Q(s-.44,.10,.3); if(!j){y+=J(t-4.75,.17,.36)+J(t-5.25,.30,.46);k+=Q(t-5.11,.10,.3)+Q(t-5.71,.10,.3)+Q(t-a,.10,.32)+Q(t-c,.34,.36)+Q(t-d,.42,.6)} e.style.transform=y||k?`translateY(${(-y).toFixed(4)}em) scale(${(1+k*.35).toFixed(4)},${(1-k).toFixed(4)})`:'' }); return[0,0] } }
// ---- Gallery: whoever hangs upside down takes upside-down pictures
class Click extends Act{ o={k:'hang',who:'shooter',things:['camera'],yaw:-34,view:[-.80,1.05,-1.62,.24],mid:-.6,wall:-.40,from:.4,shelf:0};
  set(){ this.pic=document.querySelector('.ga img') } hide(){ super.hide(); if(this.pic)this.pic.style.cssText='' }
  play(t){ const[a,b]=this.C.flash,s=t>=b?t-b:t>=a?t-a:9,k=s<.09?s/.09:Math.exp(-(s-.09)*7),up=t>=a+.06&&t<b+.06,q=(up?'rotate(180deg)':'')+(k>.01?` ${k.toFixed(3)}`:''); if(q!==this.q){this.q=q;this.pic.style.transform=up?'rotate(180deg)':'';this.pic.style.filter=k>.01?`contrast(${(1-.92*k).toFixed(3)}) brightness(${(1+k).toFixed(3)})`:''} this.s=s; return[0,0] }
  // the flash: short strokes that run away from the lens
  over(){ const s=this.s; if(s>.30)return; const J=this.f.J,o=19*12,c=Math.cos(this.f.yaw),n=Math.sin(this.f.yaw),p=[-.008,-.002,.10],P=[0,4,8].map(i=>J[o+i]*p[0]+J[o+i+1]*p[1]+J[o+i+2]*p[2]+J[o+i+3]),x=P[0]*c+P[2]*n,z=P[2]*c-P[0]*n,{D,m,x:g}=this,md=m*D,[x0,,,y1]=this.o.view,f=9.5/(9.5-z),cy=y1-this.H/2/md,cx=x0+this.W/2/md,X=((x-cx)*f+cx-x0)*md,Y=(y1-cy-(P[1]-cy)*f)*md,u=s/.30,e=1-(1-u)*(1-u); g.strokeStyle=this.ink;g.lineCap='round';g.lineWidth=.026*md*(1-u*.6);g.beginPath(); for(let i=0;i<9;i++){const a=i/9*2*Math.PI+.35,l=i%2?.20:.27,r0=(.075+l*e*e)*md,r1=(.075+l*Math.sqrt(e))*md;g.moveTo(X+Math.cos(a)*r0,Y+Math.sin(a)*r0);g.lineTo(X+Math.cos(a)*r1,Y+Math.sin(a)*r1)} g.stroke() }
  get ink(){ return getComputedStyle(this.head).getPropertyValue('--box')||'#0a2bd0' } }
// ---- the last line: he waves, ducks, and turns up somewhere else
class Pop extends Act{ o={k:'end',yaw:-10,view:[-1.0,.95,0,.98],mid:.2,wall:-.36,from:.1,cl:1};
  fit(){ const a=this.head.querySelector('.mail').getBoundingClientRect(),l=this.box.getBoundingClientRect().left,m=this.m,on=a.bottom<this.line+2,B=on?a.right-l+1.0*m:.27*this.w,C=(B+this.at)/2; this.X=[0,this.at-B>2.4*m?C-this.at:B-this.at,B-this.at].map(x=>this.at+x>this.w-.4*m||this.at+x<.3*m?0:x) }      // home, half way, next to the address
  play(t){ const U=this.C.up; return[this.X[t<U[1][0]-.1?0:t<U[2][0]-.1?1:t<U[2][1]+.1?2:0],0] } }
// ---- which ones are in view, and the clock
const S=[]; let run=0,last=0,acc=0,win=[],sum=0,bad=0,beat=17,tried=null;
const quit=why=>{ if(stage.off)return; stage.off=1; console.warn('moving figures: still pictures shown,',why?.message||why); for(const s of S)s.hide() };
// too slow for two windows in a row: fewer pixels, then no motion at all. A phone that saves power gives 30 pictures a second, and drawing less would not change that
const fit=()=>{try{for(const s of S)if(s.box&&!stage.off){s.size();if(s.shown&&s.f)s.draw()}}catch(e){quit(e)}},all=q=>{stage.Q=q;fit()}, pace=raw=>{ win.push(raw);sum+=raw; if(sum<1200||win.length<4)return; const Q=stage.Q||1,m=win.sort((a,b)=>a-b)[win.length>>1]; if(m<beat)beat=m; const lim=Math.max(21,beat*1.35); win=[];sum=0; if(tried){const u=tried;tried=null;if(m>.9*u.m&&m<36){beat=m;all(u.Q);bad=0;return}} bad=m>lim?bad+1:0; if(!bad)strike=0; if(bad<2)return; bad=0; if(Q>.55&&m<150){tried={Q,m};all(Math.max(.55,Q*(m>2*lim?.67:.82)))}else if(m>Math.max(45,lim))idling=[m] };
// before giving up: draw nothing for a moment. If the frames are just as far apart then, it is the browser that holds them back, not this page
let idling=null,trust=0,strike=0; const blame=(raw,now)=>{ idling.push(raw); if(idling.length<10)return; const m=idling[0],p=idling.slice(3).sort((a,b)=>a-b)[3]; idling=null; win=[];sum=0; if(p<m*.6){bad=1;if(++strike>1)quit('too slow');return} trust=now+4000; beat=p; bad=strike=0; if(stage.Q&&stage.Q<1)all(1) };
document.addEventListener('visibilitychange',()=>{win=[];last=sum=bad=0;idling=null});
function tick(now){ run=0; if(stage.off||stage.hold)return; const V=S.filter(s=>s.on&&s.f); if(!V.length){last=acc=0;return} run=requestAnimationFrame(tick); const raw=last?now-last:16; last=now; if(idling){blame(raw,now);return} acc+=raw; if(acc<14.5)return; const dt=Math.min(.05,acc/1000); acc=0; if(document.querySelector('.pause[aria-pressed=true]')){if(!stage.calm){stage.calm=1;S.forEach(s=>s.f&&s.rest?.())}return} stage.calm=0;
  try{ for(const s of V)if(s.step(dt))s.draw() }catch(e){quit(e)} stage.free||now<trust||pace(raw) }
const go=()=>{if(!run&&!stage.off)run=requestAnimationFrame(tick)};
export function live(list){ try{const[v,t]=(localStorage['gl-live']||'').split(' ');if(v===VER&&Date.now()-t<6048e5)return null}catch(e){}      // drawing these made this browser drop its graphics before
  const K={climb:Climb,sit:Read,lie:Nap,podium:Joy,counter:Hide,point:Talk,hang:Click,end:Pop},O=new IntersectionObserver(E=>{for(const e of E){const s=S.find(s=>s.head===e.target);if(s.on&&!e.isIntersecting&&s.f)s.rest?.();s.on=e.isIntersecting;if(s.on)go()}},{rootMargin:'260px 0px'}),A=new IntersectionObserver(E=>{for(const e of E)if(e.isIntersecting){A.unobserve(e.target);const s=S.find(s=>s.head===e.target);s.load().then(go).catch(e=>{s.f=null;s.hide();if(e)console.warn('one figure stays still,',e.message||e)})}},{rootMargin:'900px 0px'});
  for(const h of list){const k=Object.keys(K).find(k=>h.classList.contains(k));if(!k)continue;S.push(new K[k](h));O.observe(h);A.observe(h)} addEventListener('resize',fit); document.fonts.ready.then(fit); return {S,stage,sample} }
