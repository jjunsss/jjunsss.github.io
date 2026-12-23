// Real-time plaster renderer for posed 3D Gaussian figures (WebGL2, no library).
export const VERT_COMMON = `#version 300 es
precision highp float; precision highp int; precision highp usampler2D;
uniform usampler2D D0,D1;
uniform vec4 uF;            // figure: x, z, cos(yaw), sin(yaw)
uniform float uGrow;        // figure assembly 0..1
uniform float uG[12];       // class assembly 0..1
uniform vec3 uM[8];         // small motion of loose parts (part 0 never moves)
uniform vec4 uJ[66];         // up to 22 bones, 3 rows each: motion since the baked pose
layout(location=0) in uint aId;
vec4 un4(uint v){return vec4(float(v&255u),float((v>>8u)&255u),float((v>>16u)&255u),float(v>>24u))/255.;}
vec4 sn4(uint v){vec4 r=un4(v)*255.;return clamp((r-step(127.5,r)*256.)/127.,-1.,1.);}
struct Sp{vec3 p;mat3 ax;vec3 n;float ao,cr,loc,a;int c;float h;float g;float way;};
float hash(uint n){n=(n<<13U)^n;n=n*(n*n*15731U+789221U)+1376312589U;return float(n&0x7fffffffU)/2147483647.;}
vec3 yaw(vec3 v){return vec3(uF.z*v.x+uF.w*v.z,v.y,-uF.w*v.x+uF.z*v.z);}
Sp fetch(uint id){
  ivec2 c=ivec2(int(id&1023u),int(id>>10u)); uvec4 d=texelFetch(D0,c,0); uvec4 e=texelFetch(D1,c,0); Sp s;
  vec3 p=vec3(float(d.x&65535u),float(d.x>>16u),float(d.y&65535u))/65535.*3.2-vec3(1.6,.2,1.6);
  vec4 q=sn4(d.z); q/=length(q); vec4 sc=un4(d.w);
  vec3 w=exp(sc.xyz*5.70378)*4e-4;
  float x=q.x,y=q.y,z=q.z,ww=q.w;
  mat3 R=mat3(1.-2.*(y*y+z*z),2.*(x*y+z*ww),2.*(x*z-y*ww), 2.*(x*y-z*ww),1.-2.*(x*x+z*z),2.*(y*z+x*ww), 2.*(x*z+y*ww),2.*(y*z-x*ww),1.-2.*(x*x+y*y));
  int b0=int((e.y>>6u)&31u)*3,b1=int((e.y>>11u)&31u)*3; float bw=.5+float((e.y>>16u)&31u)/62.;
  vec4 j0=mix(uJ[b1],uJ[b0],bw),j1=mix(uJ[b1+1],uJ[b0+1],bw),j2=mix(uJ[b1+2],uJ[b0+2],bw); mat3 J=transpose(mat3(j0.xyz,j1.xyz,j2.xyz));
  R=J*R; p=J*p+vec3(j0.w,j1.w,j2.w);
  s.ax=mat3(yaw(R[0]*w.x),yaw(R[1]*w.y),yaw(R[2]*w.z));
  vec4 o=sn4(e.x); vec3 n=vec3(o.xy,1.-abs(o.x)-abs(o.y)); if(n.z<0.)n.xy=(1.-abs(n.yx))*vec2(n.x>=0.?1.:-1.,n.y>=0.?1.:-1.); s.n=yaw(normalize(J*n));
  s.ao=float((d.y>>16u)&255u)/255.; s.cr=float(d.y>>24u)/255.; s.loc=float((e.x>>16u)&255u)/255.*1.6-.8; s.a=sc.w; s.c=int((e.y&7u)|(e.y>>26u&8u)); s.h=hash(id); s.g=min(uGrow,uG[s.c]); s.way=float((e.y>>21u)&255u)/100.;
  s.p=yaw(p)+vec3(uF.x,0.,uF.y)+uM[int((e.y>>3u)&7u)];
  return s;
}`;
// uT: per class, the point that was touched and how far the colour has spread from it
const VS = VERT_COMMON + `
uniform mat3 uR; uniform vec3 uE; uniform vec4 uP; // view rotation (rows), eye, (fx,fy,cx,cy) in ndc-pixels
uniform vec2 uV; uniform vec3 uL; uniform mat4 uSM;
#ifdef HAND
uniform highp sampler2D uSh;
#else
uniform highp sampler2DShadow uSh;
#endif

uniform vec4 uT[12]; uniform float uBl[12]; uniform float uS[12]; uniform float uFl; uniform vec3 uTone[3]; uniform vec3 uInk[3]; uniform float uLoc,uKey,uFill,uLift; uniform vec2 uAmb; uniform vec3 uL2;
out vec2 vq; out vec4 vc;
// how much light reaches a point: six soft looks into the light's depth picture. Windows (Direct3D 11) drops the whole graphics connection when a vertex shader compares with the
// shadow sampler, so there the comparison and the blending of its four neighbours are written out
#ifdef HAND
float at(ivec2 i,float z){return step(z,texelFetch(uSh,clamp(i,ivec2(0),ivec2(HAND-1)),0).r);}
float look(vec2 u,float z){vec2 t=u*float(HAND)-.5,f=fract(t);ivec2 i=ivec2(floor(t));return mix(mix(at(i,z),at(i+ivec2(1,0),z),f.x),mix(at(i+ivec2(0,1),z),at(i+ivec2(1,1),z),f.x),f.y);}
#else
float look(vec2 u,float z){return textureLod(uSh,vec3(u,z),0.);}
#endif
float lit(vec3 p){vec4 s=uSM*vec4(p,1.);vec3 c=s.xyz*.5+.5;vec2 u=c.xy;float z=c.z;return (look(u,z)+look(u+vec2(.00198,.00066),z)+look(u+vec2(-.00088,.00176),z)+look(u+vec2(-.00176,-.0011),z)+look(u+vec2(.0011,-.00176),z)+look(u+vec2(.00022,-.00077),z))/6.;}
float pow2(float x){return x*x;}
vec3 ramp(vec3 c[3],float t){return t<.5?mix(c[0],c[1],t*2.):mix(c[1],c[2],t*2.-1.);}
void main(){
  Sp s=fetch(aId);
  vec4 T=uT[s.c]; float q0=T.w-distance(s.p,T.xyz)+(s.h-.5)*.12,cov=smoothstep(0.,.07,q0); float wav=T.w<6.?exp(-q0*q0*90.)*uS[s.c]:0.;
  float fd=s.way-uFl+(s.h-.5)*.09,flow=s.way>0.?smoothstep(.05,-.05,fd):1.,edge=s.way>0.?exp(-fd*fd*260.)*uS[s.c]*cov:0.;
  float sel=max(uS[s.c]*cov*flow,uBl[s.c]);
  float g=clamp(s.g*1.55-s.h*.35-s.p.y*.12,0.,1.); g=g*g*(3.-2.*g);
  vec3 p=s.p+s.n*(wav*.012*s.h)+(vec3(s.h-.5,hash(aId+77u)*1.2-.2,hash(aId+991u)-.5)*.9+s.n*.25)*(1.-g)*(1.-g);
  vec3 c=uR*(p-uE); if(c.z<.2){gl_Position=vec4(2.);return;}
  float iz=1./c.z; mat3 A=uR*s.ax; float k=(1.+wav*.35+edge*.22)*mix(2.2,1.,g);
  vec2 a0=vec2(uP.x*(A[0].x-A[0].z*c.x*iz),uP.y*(A[0].y-A[0].z*c.y*iz))*iz*k;
  vec2 a1=vec2(uP.x*(A[1].x-A[1].z*c.x*iz),uP.y*(A[1].y-A[1].z*c.y*iz))*iz*k;
  vec2 a2=vec2(uP.x*(A[2].x-A[2].z*c.x*iz),uP.y*(A[2].y-A[2].z*c.y*iz))*iz*k;
  float xx=a0.x*a0.x+a1.x*a1.x+a2.x*a2.x+.12, yy=a0.y*a0.y+a1.y*a1.y+a2.y*a2.y+.12, xy=a0.x*a0.y+a1.x*a1.y+a2.x*a2.y;
  float m=.5*(xx+yy), r=length(vec2(.5*(xx-yy),xy)), l1=min(m+r,pow2(uP.x*iz*.10)), l2=clamp(m-r,.02,l1);
  vec2 e=abs(xy)>1e-4?normalize(vec2(xy,l1-xx)):(xx>=yy?vec2(1,0):vec2(0,1));
  vec2 q=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.-1.; vq=q*2.5;
  vec2 px=vec2(c.x,c.y)*uP.xy*iz+uP.zw+(e*sqrt(l1)*vq.x+vec2(-e.y,e.x)*sqrt(l2)*vq.y);
  gl_Position=vec4(px/uV*2.,0.,1.);
  // plaster shading, one value per splat
  vec3 V=normalize(uE-p); float nl=dot(s.n,uL); float sh=lit(p+s.n*uLift+uL*.012);
  float key=max(nl*.9+.1,0.)*sh; float mod_=max(dot(s.n,uL2)*.72+.28,0.); mod_*=mod_; float sky=.5+.5*s.n.y; float rim=clamp(1.-dot(s.n,V),0.,1.); rim*=rim*rim;
  float ao=s.ao*s.ao; float amb=ao*(uAmb.x+uAmb.y*sky)+rim*.05*ao;
  float I=(key*uKey+mod_*uFill*ao+amb)*exp(s.loc*uLoc)*mix(.55,1.,s.cr);
  vec3 pl=ramp(uTone,clamp(I,0.,1.)); vec3 bl=ramp(uInk,clamp(I*.94+rim*.12+edge*.45,0.,1.));
  vc=vec4(mix(pl,bl,sel),min(1.,s.a*1.5)*mix(.0,1.,smoothstep(.0,.35,g)));
}`;
const FS = `#version 300 es
precision highp float; in vec2 vq; in vec4 vc; out vec4 o;
void main(){float r=dot(vq,vq); if(r>6.25)discard; float a=vc.a*(exp(-.5*r)-.0439)*1.046; o=vec4(vc.rgb*a,a);}`;
const VSH = VERT_COMMON + `
uniform mat4 uSM; uniform float uRes;
void main(){Sp s=fetch(aId); float g=clamp(s.g*1.55-s.h*.35-s.p.y*.12,0.,1.); vec4 c=uSM*vec4(s.p,1.); gl_Position=(g<.5||s.a<.2)?vec4(2.,2.,2.,1.):c;
  float r=(length(s.ax[0])+length(s.ax[1]))*.5; gl_PointSize=clamp(r*2.4*uRes*uSM[0].x*.5/max(length(vec3(uSM[0].x,uSM[1].x,uSM[2].x))/length(vec3(uSM[0].x,uSM[1].x,uSM[2].x)),1e-6),2.,14.);}`;
const FSH = `#version 300 es
precision highp float; void main(){vec2 p=gl_PointCoord-.5; if(dot(p,p)>.25)discard;}`;
const VSF = VERT_COMMON + `
uniform vec4 uB; out float v; // footprint bounds x0,z0,w,d
void main(){Sp s=fetch(aId); float g=smoothstep(.4,1.,s.g); v=exp(-s.p.y*16.)*s.a*.09*g; vec2 c=(vec2(s.p.x,s.p.z)-uB.xy)/uB.zw*2.-1.; gl_Position=(s.p.y>.45)?vec4(2.,2.,2.,1.):vec4(c,0.,1.); gl_PointSize=11.+s.p.y*60.;}`;
const FSF = `#version 300 es
precision highp float; in float v; out vec4 o; void main(){vec2 p=gl_PointCoord*2.-1.; float r=dot(p,p); if(r>1.)discard; o=vec4(v*(1.-r)*(1.-r));}`;
const VSQ = `#version 300 es
void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));gl_Position=vec4(p*2.-1.,0.,1.);}`;
const FSG = `#version 300 es
precision highp float; uniform mat3 uR; uniform vec3 uE; uniform vec4 uP; uniform vec2 uV; uniform vec3 uL; uniform mat4 uSM; uniform highp sampler2DShadow uSh; uniform highp sampler2D uDz; uniform sampler2D uFp; uniform vec4 uB; uniform vec3 uShade; uniform vec2 uStr; uniform float uSpan; uniform vec2 uFade; uniform vec4 uPool; uniform vec4 uSpot;
out vec4 o;
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
void main(){
  vec2 px=gl_FragCoord.xy-.5*uV-uP.zw; vec3 d=transpose(uR)*vec3(px.x/uP.x,px.y/uP.y,1.);
  if(d.y>-1e-4){o=vec4(0.);return;}
  float t=-uE.y/d.y; vec3 p=uE+d*t; vec4 s=uSM*vec4(p,1.); vec3 c=s.xyz*.5+.5; float a=0.;
  float rot=ign(gl_FragCoord.xy)*6.2832; float cs=cos(rot),sn=sin(rot); mat2 M=mat2(cs,sn,-sn,cs);
  if(all(greaterThan(c.xy,vec2(.002)))&&all(lessThan(c.xy,vec2(.998)))){
    float sum=0.,n=0.; for(int i=0;i<14;i++){float f=float(i)+.5;float r=sqrt(f/14.);float th=f*2.39996;vec2 q=c.xy+M*vec2(cos(th),sin(th))*r*.02;float z=textureLod(uDz,q,0.).r;if(z<c.z-.0015){sum+=c.z-z;n+=1.;}}
    if(n>0.){float h=sum/n; float w=clamp(h*uSpan*.055,.0008,.02); float k=0.; for(int i=0;i<22;i++){float f=float(i)+.5;float r=sqrt(f/22.);float th=f*2.39996;vec2 q=c.xy+M*vec2(cos(th),sin(th))*r*w;k+=1.-textureLod(uSh,vec3(q,c.z-.0012),0.);} a=k/22.*mix(1.,.55,clamp(h*uSpan*.35,0.,1.));}
  }
  vec2 f=(p.xz-uB.xy)/uB.zw; float occ=(f.x>0.&&f.x<1.&&f.y>0.&&f.y<1.)?texture(uFp,f).r:0.;
  float A=1.-(1.-a*uStr.x)*(1.-clamp(occ,0.,1.)*uStr.y); A*=smoothstep(uFade.y,uFade.x,-p.z);
  vec2 q=(p.xz-uSpot.xy)/uSpot.zw; float pool=uPool.a*exp(-dot(q,q))*smoothstep(0.,.2,gl_FragCoord.y/uV.y); o=vec4(uShade*A*(1.-step(.001,uPool.a))+uPool.rgb*pool*(1.-A),A*(1.-step(.001,uPool.a)));
}`;
const VSB = VSQ;
const FSB = `#version 300 es
precision highp float; uniform sampler2D uTx; uniform vec2 uV; out vec4 o; void main(){vec2 u=gl_FragCoord.xy/uV,d=1.35/vec2(textureSize(uTx,0)); vec4 s=vec4(0.); float w=0.; for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){float k=exp(-.28*float(x*x+y*y)); s+=k*texture(uTx,u+vec2(x,y)*d); w+=k;} o=s/w;}`;

const RING=4;
export class Figures{
  constructor(canvas,o={}){
    // a computer without a working graphics card would draw this on its processor: far too slow, and on Windows one frame is enough for the browser to cut the connection. Then a still picture is better (self.SOFT: for tests)
    const soft=self.SOFT||o.keep,gl=this.gl=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,powerPreference:'high-performance',preserveDrawingBuffer:!!o.keep,failIfMajorPerformanceCaveat:!soft}); if(!gl)throw Error('no webgl2 on a graphics card');
    const x=/Firefox/.test(navigator.userAgent)?0:gl.getExtension('WEBGL_debug_renderer_info'),n=gl.getParameter(x?x.UNMASKED_RENDERER_WEBGL:gl.RENDERER)+''; if(!soft){if(/basic render|swiftshader|llvmpipe|softpipe|software/i.test(n))throw Error('no graphics card: '+n)}
    this.c=canvas; this.figs=[]; this.N=0;
    // compile off the main thread where the browser can: read results only once the driver says it is done
    const par=gl.getExtension('KHR_parallel_shader_compile'),jobs=[];
    const pr=(v,f)=>{const p=gl.createProgram(),q={p,u:{}},sh=[];for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);gl.attachShader(p,h);sh.push(h)}gl.linkProgram(p);jobs.push({p,done:()=>{if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(sh.map(h=>gl.getShaderInfoLog(h)||'').join('')+gl.getProgramInfoLog(p));for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i).name.replace('[0]','');q.u[a]=gl.getUniformLocation(p,a)}}});return q};
    this.ready=async()=>{for(const j of jobs){while(par&&!gl.getProgramParameter(j.p,par.COMPLETION_STATUS_KHR))await new Promise(r=>setTimeout(r,8));j.done();await 0} this.ok=true};
    this.SR=o.shadow||1536; this.hand=self.HAND??/Win|Direct3D/.test(navigator.platform+navigator.userAgent+n);
    this.pr=pr; this.P={s:pr(this.hand?VS.replace('\n',`\n#define HAND ${this.SR}\n`):VS,FS),d:pr(VSH,FSH)}; if(!o.wall)Object.assign(this.P,{f:pr(VSF,FSF),g:pr(VSQ,FSG),b:pr(VSB,FSB)});
    const tex=(ifmt,w,h,fmt,type,flt)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,ifmt,w,h);for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,flt);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);return t};
    this.tex=tex;
    this.sh=tex(gl.DEPTH_COMPONENT24,this.SR,this.SR,0,0,gl.LINEAR); 
    this.sc=gl.createSampler(); for(const[k,v]of[[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.samplerParameteri(this.sc,k,v);
    this.sn=gl.createSampler(); for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.samplerParameteri(this.sn,k,v);
    const fb=(t,at)=>{const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,at,gl.TEXTURE_2D,t,0);return f};
    this.fsh=fb(this.sh,gl.DEPTH_ATTACHMENT); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
    this.fw=768;this.fh=384;this.fp=tex(gl.RGBA8,this.fw,this.fh,0,0,gl.LINEAR);this.ffp=fb(this.fp,gl.COLOR_ATTACHMENT0);
    this.fb=fb;
    this.va=gl.createVertexArray(); this.ev=gl.createVertexArray(); this.cnt=new Uint32Array(4096); this.key=new Uint16Array(0);
    this.eye=[0,2,12]; this.tgt=[0,1,0]; this.fov=.35; this.L=[-.6,.6,.5]; this.T=new Float32Array(48).fill(-1); this.off=[0,0]; this.G=new Float32Array(12).fill(1); this.B=new Float32Array(12); this.flow=99; this.M=new Float32Array(24); this.S=new Float32Array(12).fill(1); this.I=new Float32Array(228); for(let i=0;i<19;i++){this.I[i*12]=this.I[i*12+5]=this.I[i*12+10]=1}
    this.opt={shade:[.06,.07,.11],str:[.5,.62],loc:.6,lift:.034,key:.5,fill:.62,amb:[.1,.16],L2:[-.62,.5,.6],fade:[3.2,6.5],span:9,tone:[[.36,.38,.43],[.80,.81,.83],[1,.995,.985]],ink:[[0,.02,.22],[.02,.14,.72],[.32,.47,1]],gscale:.6,...o.look};
  }
  // Each figure keeps its own textures and its own order. Whatever changes while it is on screen (the order, the pollen, falling pages) is written in turn into one of RING copies,
  // so nothing is ever overwritten that the graphics chip may still be reading for an earlier frame: some phones show torn figures otherwise
  // parts: [{u:Uint8Array written by pack3.py, c:class, m:motion slot, s:scale, r:[yaw,pitch,roll], t:[x,y,z]}]
  add(parts,pose,turn=1){
    let total=0; for(const p of parts)total+=p.n=p.u.length/(p.J?19:17); const o=0,rows=Math.ceil(total/1024),w0=new Uint32Array(rows*4096),w1=new Uint32Array(rows*2048); const bon=new Uint8Array(total*2),bwt=new Float32Array(total); const pos=new Float32Array(total*3); let i0=0;
    const K=[[1,2,3],[0,2,3],[0,1,3],[0,1,2]],e=v=>Math.round(Math.max(-1,Math.min(1,v))*127)&255,c16=(v,o)=>Math.max(0,Math.min(65535,Math.round((v+o)/3.2*65535)));
    for(const part of parts){ const u=part.u,n=part.n,S=part.s||1,[Y,X,Z]=part.r||[0,0,0],T=part.t||[0,0,0],k=j=>j*n,pre=[0,0,0],P=[0,0,0],q=[0,0,0,0],ls=Math.log(S)/Math.log(300)*63;
      // rotation quaternion: yaw * pitch * roll
      const h=a=>[Math.sin(a/2),Math.cos(a/2)],[sy,cy]=h(Y),[sx,cx]=h(X),[sz,cz]=h(Z),mul=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]],W=mul(mul([0,sy,0,cy],[sx,0,0,cx]),[0,0,sz,cz]);
      const rot=(x,y,z)=>{const tx=2*(W[1]*z-W[2]*y),ty=2*(W[2]*x-W[0]*z),tz=2*(W[0]*y-W[1]*x);return[x+W[3]*tx+W[1]*tz-W[2]*ty,y+W[3]*ty+W[2]*tx-W[0]*tz,z+W[3]*tz+W[0]*ty-W[1]*tx]}, id=S===1&&!Y&&!X&&!Z;
      for(let i=0;i<n;i++){ const g=i0+i,j=(o+g)*4,m=(o+g)*2;
        for(let a=0;a<3;a++){const z=u[k(a)+i]|u[k(3+a)+i]<<8; pre[a]+=z&1?-(z+1>>1):z>>1; P[a]=pre[a]/4095*2.4-(a==1?.1:1.2);}
        const b=[u[k(6)+i],u[k(7)+i],u[k(8)+i]],big=(b[0]>>7)|(b[1]>>7)<<1; let s2=0; for(let a=0;a<3;a++){const v=((b[a]&127)/63.5-1)/1.41421;q[K[big][a]]=v;s2+=v*v} q[big]=Math.sqrt(Math.max(0,1-s2));
        let ox=u[k(12)+i]/31.5-1,oy=u[k(13)+i]/31.5-1,Q=q,x=P[0]*S,y=P[1]*S,z=P[2]*S; 
        if(!id){ [x,y,z]=rot(x,y,z); Q=mul(W,q); let nz=1-Math.abs(ox)-Math.abs(oy),nx=ox,ny=oy; if(nz<0){nx=(1-Math.abs(oy))*(ox>=0?1:-1);ny=(1-Math.abs(ox))*(oy>=0?1:-1)} const l=Math.hypot(nx,ny,nz),r=rot(nx/l,ny/l,nz/l),d=Math.abs(r[0])+Math.abs(r[1])+Math.abs(r[2]); ox=r[0]/d;oy=r[1]/d; if(r[2]<0){const a=ox;ox=(1-Math.abs(oy))*(a>=0?1:-1);oy=(1-Math.abs(a))*(oy>=0?1:-1)} }
        x+=T[0];y+=T[1];z+=T[2]; pos[g*3]=x;pos[g*3+1]=y;pos[g*3+2]=z; const cc=u[k(16)+i],s6=a=>Math.max(0,Math.min(255,Math.round((u[k(a)+i]+ls)*255/63)));
        w0[j]=c16(x,1.6)|c16(y,.2)<<16; w0[j+1]=c16(z,1.6)|Math.round(u[k(14)+i]*255/31)<<16|Math.round(((cc&15)/15*.6+.4)*255)<<24; w0[j+2]=e(Q[0])|e(Q[1])<<8|e(Q[2])<<16|e(Q[3])<<24; w0[j+3]=s6(9)|s6(10)<<8|s6(11)<<16|(cc>>4)*17<<24;
        w1[m]=e(ox)|e(oy)<<8|Math.round(u[k(15)+i]*255/31)<<16; let B0=part.b||0,B1=B0,W5=31,cl=part.c||0; if(part.J){const v=u[k(17)+i]|u[k(18)+i]<<8;B0=v&31;B1=v>>5&31;W5=v>>10&31;if(part.mask?part.mask[i>>3]>>(i&7)&1:v>>15)cl=part.cl??cl} bon[g*2]=B0;bon[g*2+1]=B1;bwt[g]=.5+W5/62; w1[m+1]=cl&7|(cl>>3&1)<<29|(part.m||0)<<3|B0<<6|B1<<11|W5<<16|(part.way?Math.max(1,Math.min(255,Math.round(part.way(x,y,z,B0)*100))):0)<<21; }
      i0+=n; }
    const n=total;
    const f={o,n,pos,p0:pos.slice(),bon,bwt,J:this.I,x:pose[0],z:pose[1],yaw:pose[2]||0,base:pose[2]||0,turn,grow:0,v:0,sk:null,w0,w1,rows,tx:[],tk:0,idx:new Uint32Array(n),vb:[],vk:0}; this.copy2(f); this.figs.push(f); this.N+=n; return f;
  }
  // one more copy of a figure's data on the card
  copy2(f){ const gl=this.gl,a=this.tex(gl.RGBA32UI,1024,f.rows,0,0,gl.NEAREST),b=this.tex(gl.RG32UI,1024,f.rows,0,0,gl.NEAREST); f.tx.push([a,b]); this.fill(f,f.tx.length-1,0) }
  fill(f,k,r0){ const gl=this.gl,h=f.rows-r0; gl.pixelStorei(gl.UNPACK_ALIGNMENT,4); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D,f.tx[k][0]);gl.texSubImage2D(gl.TEXTURE_2D,0,0,r0,1024,h,gl.RGBA_INTEGER,gl.UNSIGNED_INT,f.w0,r0*4096); gl.bindTexture(gl.TEXTURE_2D,f.tx[k][1]);gl.texSubImage2D(gl.TEXTURE_2D,0,0,r0,1024,h,gl.RG_INTEGER,gl.UNSIGNED_INT,f.w1,r0*2048) }
  // its data has changed from splat i0 on
  send(f,i0=0){ while(f.tx.length<RING)this.copy2(f); f.tk=(f.tk+1)%RING; this.fill(f,f.tk,i0>>10); f.sk=null }
  // a cloud of n small round splats whose places, sizes and strengths change every frame: put(i,x,y,z,size,alpha), then send()
  dust(n,c){ const u=new Uint8Array(n*17); for(let i=0;i<n;i++){u[8*n+i]=0;u[6*n+i]=u[7*n+i]=64;u[8*n+i]=64;u[12*n+i]=u[13*n+i]=31;u[14*n+i]=31;u[15*n+i]=18} const f=this.add([{u,c}],[0,0,0],0); f.grow=1; f.dust={x:0,z:0}; const J=f.J=this.I.slice(); for(let i=0;i<19;i++)J[i*12]=J[i*12+5]=J[i*12+10]=2; const w=f.w0,c16=(v,o)=>Math.max(0,Math.min(65535,Math.round((v/2+o)/3.2*65535)));
    f.put=(i,x,y,z,s,a)=>{const j=(f.o+i)*4,k=Math.max(0,Math.min(255,Math.round(Math.log(s/2/4e-4)/5.70378*255))); w[j]=c16(x,1.6)|c16(y,.2)<<16; w[j+1]=c16(z,1.6)|255<<16|255<<24; w[j+3]=k|k<<8|k<<16|Math.round(Math.max(0,Math.min(1,a))*255)<<24; f.pos[i*3]=x;f.pos[i*3+1]=y;f.pos[i*3+2]=z};
    f.send=()=>this.send(f); for(let i=0;i<n;i++)f.put(i,0,-9,0,.004,0); return f; }
  // positions for sorting and picking follow the bones; called now and then, not every frame
  settle(f){ const P=f.p0,Q=f.pos,J=f.J,B=f.bon,W=f.bwt; for(let i=0,j=0;i<f.n;i++,j+=3){const x=P[j],y=P[j+1],z=P[j+2],a=B[i*2]*12,b=B[i*2+1]*12,w=W[i],v=1-w; Q[j]=w*(J[a]*x+J[a+1]*y+J[a+2]*z+J[a+3])+v*(J[b]*x+J[b+1]*y+J[b+2]*z+J[b+3]); Q[j+1]=w*(J[a+4]*x+J[a+5]*y+J[a+6]*z+J[a+7])+v*(J[b+4]*x+J[b+5]*y+J[b+6]*z+J[b+7]); Q[j+2]=w*(J[a+8]*x+J[a+9]*y+J[a+10]*z+J[a+11])+v*(J[b+8]*x+J[b+9]*y+J[b+10]*z+J[b+11]);} f.sk=null; }
  cam(){ const e=this.eye,t=this.tgt; let f=[t[0]-e[0],t[1]-e[1],t[2]-e[2]],l=Math.hypot(...f); f=f.map(v=>v/l); let r=[-f[2],0,f[0]]; l=Math.hypot(...r); r=r.map(v=>v/l); const u=[r[1]*f[2]-r[2]*f[1],r[2]*f[0]-r[0]*f[2],r[0]*f[1]-r[1]*f[0]]; this.r=r;this.u=u;this.f=f; return new Float32Array([r[0],u[0],f[0],r[1],u[1],f[1],r[2],u[2],f[2]]); }
  sort(f){ const c=Math.cos(f.yaw),s=Math.sin(f.yaw),e=this.eye; // view direction in figure space (forward = away from eye)
    const dx=f.x-e[0],dy=1-e[1],dz=f.z-e[2],l=Math.hypot(dx,dy,dz); const vx=dx/l,vy=dy/l,vz=dz/l; const a=c*vx-s*vz,b=vy,d=s*vx+c*vz;
    if(f.sk&&Math.abs(f.sk[0]-a)+Math.abs(f.sk[1]-b)+Math.abs(f.sk[2]-d)<.012)return false; f.sk=[a,b,d];
    const n=f.n,p=f.pos,C=this.cnt; if(this.key.length<n)this.key=new Uint16Array(n); const K=this.key; C.fill(0); for(let i=0,j=0;i<n;i++,j+=3){const k=4095-Math.max(0,Math.min(4095,((p[j]*a+p[j+1]*b+p[j+2]*d)+2.9)*706|0)); K[i]=k; C[k]++;} let t=0; for(let i=0;i<4096;i++){const v=C[i];C[i]=t;t+=v;} const out=f.idx; for(let i=0;i<n;i++)out[C[K[i]]++]=i;
    const gl=this.gl,k=f.vk=(f.vk+1)%RING; if(f.vb[k]){gl.bindBuffer(gl.ARRAY_BUFFER,f.vb[k]);gl.bufferSubData(gl.ARRAY_BUFFER,0,out)}else{gl.bindBuffer(gl.ARRAY_BUFFER,f.vb[k]=gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,out,gl.DYNAMIC_DRAW)} return true; }
  // everything the shaders need to know about one figure; step: only every so many of its splats
  bind(P,f,step=1){ const gl=this.gl,t=f.tx[f.tk]; gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t[0]);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,t[1]); gl.bindBuffer(gl.ARRAY_BUFFER,f.vb[f.vk]); gl.vertexAttribIPointer(0,1,gl.UNSIGNED_INT,4*step,0); gl.uniform4f(P.u.uF,f.x,f.z,Math.cos(f.yaw),Math.sin(f.yaw)); gl.uniform4fv(P.u.uJ,f.J) }
  draws(P,quad){ const gl=this.gl; gl.bindVertexArray(this.va); gl.enableVertexAttribArray(0); gl.vertexAttribDivisor(0,quad?1:0);
    for(const f of this.order){ if(f.grow<=0||(quad?f.out:f.dust))continue; this.bind(P,f); if(P.u.uGrow)gl.uniform1f(P.u.uGrow,f.grow); if(quad){const k=f.cut!=null;if(k){gl.enable(gl.SCISSOR_TEST);gl.scissor(0,f.cut,9e3,9e3)} gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,f.n); if(k)gl.disable(gl.SCISSOR_TEST)} else gl.drawArrays(gl.POINTS,0,f.n); } }
  bindData(P){const gl=this.gl; gl.useProgram(P.p);gl.uniform1i(P.u.D0,0);gl.uniform1i(P.u.D1,1);gl.uniform1fv(P.u.uG,this.G);gl.uniform3fv(P.u.uM,this.M);if(P.u.uBl){gl.uniform1fv(P.u.uBl,this.B);gl.uniform1fv(P.u.uS,this.S);gl.uniform1f(P.u.uFl,this.flow);gl.uniform4fv(P.u.uT,this.T)}}
  light(){ // depth as the light sees it
    const gl=this.gl,O=this.opt;
    let L=this.L,l=Math.hypot(...L); L=L.map(v=>v/l); let r=[L[2],0,-L[0]];l=Math.hypot(...r);r=r.map(v=>v/l); const u=[L[1]*r[2]-L[2]*r[1],L[2]*r[0]-L[0]*r[2],L[0]*r[1]-L[1]*r[0]]; const S=O.span,c=O.center||[0,.8,0]; const dt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]; const sx=2/S,sy=2/(O.spanY||S),sz=2/S;
    const SM=new Float32Array([r[0]*sx,u[0]*sy,-L[0]*sz,0,r[1]*sx,u[1]*sy,-L[1]*sz,0,r[2]*sx,u[2]*sy,-L[2]*sz,0,-dt(r,c)*sx,-dt(u,c)*sy,dt(L,c)*sz,1]);
    const P=this.P.d; gl.bindFramebuffer(gl.FRAMEBUFFER,this.fsh); gl.viewport(0,0,this.SR,this.SR); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clearDepth(1); gl.clear(gl.DEPTH_BUFFER_BIT); this.bindData(P); gl.uniformMatrix4fv(P.u.uSM,false,SM); gl.uniform1f(P.u.uRes,this.SR); this.draws(P,false); gl.disable(gl.DEPTH_TEST);
    return {L,SM}; }
  paint(W,H,R,fx,L,SM){
    const gl=this.gl,O=this.opt,e=this.eye,off=this.off,bt=(n,t,s)=>{gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(gl.TEXTURE_2D,t);gl.bindSampler(n,s||null)},P=this.P.s; this.bindData(P); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA); bt(2,this.sh,this.hand?this.sn:this.sc); gl.uniform1i(P.u.uSh,2);
    gl.uniformMatrix3fv(P.u.uR,false,R);gl.uniform3f(P.u.uE,...e);gl.uniform4f(P.u.uP,fx,fx,off[0],off[1]);gl.uniform2f(P.u.uV,W,H);gl.uniform3f(P.u.uL,...L);gl.uniformMatrix4fv(P.u.uSM,false,SM);gl.uniform3fv(P.u.uTone,O.tone.flat());gl.uniform3fv(P.u.uInk,O.ink.flat());gl.uniform1f(P.u.uLoc,O.loc);gl.uniform1f(P.u.uKey,O.key);gl.uniform1f(P.u.uFill,O.fill);gl.uniform1f(P.u.uLift,O.lift);gl.uniform2f(P.u.uAmb,...O.amb);{const m=O.L2,k=Math.hypot(...m);gl.uniform3f(P.u.uL2,m[0]/k,m[1]/k,m[2]/k)} this.draws(P,true);
    return P; }
  render(){
    const gl=this.gl,W=this.c.width,H=this.c.height,O=this.opt,R=this.cam(),e=this.eye; const fx=.5*H/Math.tan(this.fov/2);
    // a phone sees two or three figures at a time: the others only cast their shadows
    const wide=this.G.some(g=>g<1)?2.4:1.35; for(const f of this.figs){ const X=f.x-e[0],Y=1-e[1],Z=f.z-e[2],z=X*this.f[0]+Y*this.f[1]+Z*this.f[2]; f.out=!f.dust&&Math.abs((X*this.r[0]+Y*this.r[1]+Z*this.r[2])/z*fx+this.off[0])-(f.grow<1?2.4:wide)*fx/z>W/2; if(!f.out||!f.sk)this.sort(f) } const far=f=>((f.dust?f.dust.x:f.x)-e[0])*this.f[0]+((f.dust?f.dust.z:f.z)-e[2])*this.f[2]; this.order=[...this.figs].sort((a,b)=>far(b)-far(a));
    const {L,SM}=this.light(); let P;
    const B=O.foot||[-4.5,-2.2,9,4.5]; if(!this.fpk||this.figs.some((f,i)=>Math.abs((this.fpk[i]?.[0]??9)-f.yaw)>.02||this.fpk[i][1]!==f.grow)||this.fpk.length!==this.figs.length||this.fpg!==this.G.join()){ this.fpk=this.figs.map(f=>[f.yaw,f.grow]); this.fpg=this.G.join(); P=this.P.f; gl.bindFramebuffer(gl.FRAMEBUFFER,this.ffp); gl.viewport(0,0,this.fw,this.fh); gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE,gl.ONE); this.bindData(P); gl.uniform4f(P.u.uB,...B); this.draws(P,false); }
    // ground at reduced resolution
    const gw=Math.ceil(W*O.gscale),gh=Math.ceil(H*O.gscale); if(this.gw!==gw||this.gh!==gh){ if(this.gt)gl.deleteTexture(this.gt); this.gw=gw;this.gh=gh;this.gt=this.tex(gl.RGBA8,gw,gh,0,0,gl.LINEAR);this.fgt=this.fb(this.gt,gl.COLOR_ATTACHMENT0); }
    P=this.P.g; gl.bindFramebuffer(gl.FRAMEBUFFER,this.fgt); gl.viewport(0,0,gw,gh); gl.disable(gl.BLEND); gl.useProgram(P.p); gl.bindVertexArray(this.ev);
    const bt=(n,t,s)=>{gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(gl.TEXTURE_2D,t);gl.bindSampler(n,s||null)}; bt(2,this.sh,this.sc);bt(3,this.sh,this.sn);bt(4,this.fp); gl.uniform1i(P.u.uSh,2);gl.uniform1i(P.u.uDz,3);gl.uniform1i(P.u.uFp,4);
    const g=O.gscale,off=this.off; gl.uniformMatrix3fv(P.u.uR,false,R);gl.uniform3f(P.u.uE,...e);gl.uniform4f(P.u.uP,fx*g,fx*g,off[0]*g,off[1]*g);gl.uniform2f(P.u.uV,gw,gh);gl.uniform3f(P.u.uL,...L);gl.uniformMatrix4fv(P.u.uSM,false,SM);gl.uniform4f(P.u.uB,...B);gl.uniform3f(P.u.uShade,...O.shade);gl.uniform2f(P.u.uStr,...O.str);gl.uniform1f(P.u.uSpan,O.span);gl.uniform2f(P.u.uFade,...O.fade);gl.uniform4f(P.u.uPool,...(O.pool||[0,0,0,0]));gl.uniform4f(P.u.uSpot,this.tgt[0]+.4,-.6,5.2,2.6); gl.drawArrays(gl.TRIANGLES,0,3);
    gl.bindSampler(2,null);gl.bindSampler(3,null);
    // composite
    gl.bindFramebuffer(gl.FRAMEBUFFER,null); gl.viewport(0,0,W,H); gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT); P=this.P.b; gl.useProgram(P.p); bt(4,this.gt); gl.uniform1i(P.u.uTx,4); gl.uniform2f(P.u.uV,W,H); gl.drawArrays(gl.TRIANGLES,0,3);
    P=this.paint(W,H,R,fx,L,SM);
    // a second, closer look at one figure inside a rectangle: {f, c:[x,y,z] centre, r:[x,y,w,h] in device pixels from the bottom left, k: magnification, bg}
    const Z=this.Z; if(Z&&Z.f){ const d=[Z.c[0]-e[0],Z.c[1]-e[1],Z.c[2]-e[2]],m=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],zz=m(this.f,d),fz=fx*Z.k,[x,y,a,b]=Z.r; gl.enable(gl.SCISSOR_TEST); gl.scissor(x,y,a,b); gl.clearColor(...Z.bg,1); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform4f(P.u.uP,fz,fz,x+a/2-W/2-m(this.r,d)/zz*fz,y+b/2-H/2-m(this.u,d)/zz*fz); gl.uniform1f(P.u.uLift,.5); const o=this.order,u=Z.f.out; this.order=[Z.f]; Z.f.out=false; this.draws(P,true); this.order=o; Z.f.out=u; gl.disable(gl.SCISSOR_TEST); }
    for(const n of[2,3,4])bt(n,null);
  }
}
