#include "common.glsl"
#ifndef HFOV
#define HFOV 70.
#endif
#ifndef HORIZ
#define HORIZ .27
#endif
#ifndef YAW
#define YAW 0.
#endif
#ifndef CAM
#define CAM vec3(0.,9.,0.)
#endif
#ifndef SUNDIR
#define SUNDIR vec3(-.62,.60,-.52)
#endif
#ifndef SUNCOL
#define SUNCOL vec3(3.3,3.0,2.5)
#endif
#ifndef COVER
#define COVER .0
#endif
#ifndef CSEED
#define CSEED vec2(3.7,1.2)
#endif
#ifndef CLOUDCOL
#define CLOUDCOL vec3(1.62,1.55,1.44)
#endif
const float FAR=6000.;
vec3 SUN;
const vec2 HC=vec2(112.,330.);

vec2 river(vec2 p){float x=p.x,k=x<40.?.0030:.0006,dx=x-40.;float c=86.+k*dx*dx+5.*sin(x*.021);float dc=2.*k*dx;return vec2((p.y-c)/sqrt(1.+dc*dc),47.+6.*sin(x*.013+1.));}
float hillL(vec2 p){vec2 q=(p-HC);q=rot(.30)*q;return length(q/vec2(1.62,1.))+5.*(vn(p*.035)-.5)*smoothstep(50.,70.,length(q/vec2(1.62,1.)));}
float terr(vec2 p){
  vec2 r=river(p);float d=abs(r.x)-r.y+7.*(vn(p*.045)-.5)+2.5*(vn(p*.17)-.5);
  float bank=smoothstep(-5.,6.,d);
  float h=mix(-4.,1.7,bank)+bank*(1.8*(vn(p*.028)-.3)+.6*vn(p*.12));
  h+=smoothstep(10.,170.,d)*5.;
  float L=hillL(p);h+=18.*smoothstep(128.,74.,L)+12.*smoothstep(55.,49.,L);
  float f=smoothstep(500.,1700.,p.y);
  h+=f*(150.*pow(fbm(p*.00105+vec2(4.1,.6),4),1.8));
  return h;
}
vec3 terrN(vec2 p,float e){return normalize(vec3(terr(p-vec2(e,0))-terr(p+vec2(e,0)),2.*e,terr(p-vec2(0,e))-terr(p+vec2(0,e))));}

// ---- La Seu Vella -------------------------------------------------------
float oct(vec2 p,float r){p=abs(p);return max(max(p.x,p.y),(p.x+p.y)*.7071)-r;}
float arch(vec2 p,float w,float h){ // pointed gothic arch, base at 0
  float d=box2(p-vec2(0,h*.5),vec2(w,h*.5));vec2 q=vec2(abs(p.x)+w*.75,p.y-h);float a=max(length(q)-w*1.75,-q.y);return min(d,a);}
vec3 seuP(vec3 p){p-=vec3(HC.x+2.,37.4,HC.y-2.);p.xz=rot(-.30)*p.xz;return p;}
float seu(vec3 p,out float win){
  win=1e3;
  // bell tower
  vec3 t=p-vec3(-50.,0,-15.);float d=max(oct(t.xz,6.4+.25*step(fract(t.y/9.4),.05)),abs(t.y-18.)-19.);
  d=max(d,-(box2(vec2(length(t.xz)-6.2,t.y-37.),vec2(.55,.7))));
  float u=max(oct(t.xz,4.3),abs(t.y-44.)-8.5);d=min(d,u);
  float ang=atan(t.z,t.x),se=floor(ang/.7854+.5)*.7854;vec2 q=rot(se)*t.xz;q=vec2(q.x,q.y); // face-local
  vec2 fq=vec2(dot(t.xz,vec2(-sin(se),cos(se))),dot(t.xz,vec2(cos(se),sin(se))));
  float w1=max(arch(vec2(fq.x,t.y-28.6),1.15,4.6),abs(fq.y-6.4)-1.6);
  float w2=max(arch(vec2(fq.x,t.y-39.2),1.0,6.2),abs(fq.y-4.3)-1.4);
  float w3=max(arch(vec2(fq.x,t.y-19.5),.55,3.4),abs(fq.y-6.4)-1.);
  float w=min(w1,min(w2,w3));win=min(win,w);d=max(d,-w);
  // pinnacles
  float a8=(floor(ang/.7854)+.5)*.7854;vec2 pc=t.xz-vec2(cos(a8),sin(a8))*6.5;d=min(d,max(box(vec3(pc.x,t.y-38.,pc.y),vec3(.55,2.4,.55)),0.)-.05);
  pc=t.xz-vec2(cos(a8),sin(a8))*4.4;d=min(d,box(vec3(pc.x,t.y-54.,pc.y),vec3(.45,2.6,.45))-.05);
  d=min(d,max(oct(t.xz,2.6),abs(t.y-54.)-1.6));
  // cloister, with the big traceried openings that look over the city
  vec3 c=p-vec3(-25.,0,0.);float cl=box(c-vec3(0,6.,0),vec3(20.,7.4,21.));
  float ux=c.x/6.4;float id=clamp(floor(ux+.5),-2.,2.);vec2 aq=vec2(c.x-id*6.4,c.y-1.4);
  float o=max(arch(aq,2.05,5.2),abs(c.z+21.)-3.);
  float tr=min(abs(abs(aq.x)-.75)-.16,1e3);o=max(o,-max(tr,aq.y-5.4));
  win=min(win,o);cl=max(cl,-o);d=min(d,cl);
  float bt=box(vec3(c.x-(floor(ux)+.5)*6.4,c.y-5.6,c.z+22.),vec3(.85,7.0,1.5));bt=max(bt,abs(c.x)-20.);d=min(d,bt);
  // church: nave, aisles, transept with gable, octagonal lantern
  vec3 n=p-vec3(16.,0,0);
  float nv=max(box(n-vec3(0,8.,0),vec3(22.,14.,8.)),dot(vec2(abs(n.z),n.y-22.),vec2(.34,.94))-1.6);
  float ai=max(box(n-vec3(0,5.,0),vec3(21.5,9.,15.5)),dot(vec2(abs(n.z)-8.,n.y-14.),vec2(.26,.96))-.8);
  vec3 tq=n-vec3(6.,0,0);float ts=max(box(tq-vec3(0,8.,0),vec3(7.4,14.,21.)),dot(vec2(abs(tq.x),tq.y-22.),vec2(.36,.93))-1.5);
  float door=max(arch(vec2(tq.x,tq.y+3.),2.,5.),abs(tq.z+21.)-1.4);float rose=max(length(vec2(tq.x,tq.y-13.4))-2.5,abs(tq.z+21.)-1.);
  float sp=abs(fract(atan(tq.y-13.4,tq.x)*8./6.2832)-.5)*length(vec2(tq.x,tq.y-13.4))-.12;
  win=min(win,min(door,max(rose,-(.25-sp))));ts=max(ts,-min(door,rose));
  float ch=min(nv,min(ai,ts));
  float lw=max(arch(vec2(mod(n.x+22.,7.)-3.5,n.y-15.5),.7,2.8),abs(n.z+8.)-1.);win=min(win,lw);ch=max(ch,-lw);
  float aw=max(arch(vec2(mod(n.x+22.,7.)-3.5,n.y-4.5),.75,4.),abs(n.z+15.5)-1.);win=min(win,aw);ch=max(ch,-aw);
  float ci=max(oct(tq.xz,7.4),abs(tq.y-26.)-6.4);ci=min(ci,max(oct(tq.xz,8.),abs(tq.y-32.6)-.5));
  float an2=atan(tq.z,tq.x),s2=floor(an2/.7854+.5)*.7854;vec2 f2=vec2(dot(tq.xz,vec2(-sin(s2),cos(s2))),dot(tq.xz,vec2(cos(s2),sin(s2))));
  float cw=max(arch(vec2(f2.x,tq.y-24.5),1.2,3.6),abs(f2.y-7.4)-1.3);win=min(win,cw);ci=max(ci,-cw);
  ci=min(ci,max(length(tq.xz-vec2(-7.6,-7.))-1.9,abs(tq.y-28.)-8.));
  ci=min(ci,max(length(tq.xz)+ (tq.y-32.6)*1.9-7.,-(tq.y-32.8)));
  ch=min(ch,ci);
  // apses
  vec3 e=n-vec3(22.,0,0);ch=min(ch,max(length(e.xz)-7.6,abs(e.y-6.5)-11.));ch=min(ch,max(length(e.xz)*.5+(e.y-17.5)-3.9,-(e.y-17.4)));
  ch=min(ch,max(length(e.xz-vec2(-1.,-13.))-4.6,abs(e.y-3.)-9.));ch=min(ch,max(length(e.xz-vec2(-1.,13.))-4.6,abs(e.y-3.)-9.));
  d=min(d,ch);
  // bastion walls, battered
  vec3 b=p-vec3(-3.,-6.6,-46.);b.z-=.16*b.y;float zig=8.*abs(fract(b.x/58.+.3)-.5)*2.;float wl=box(b-vec3(0,0,5.-zig),vec3(66.,8.6,4.4));
  vec3 b2=p-vec3(-78.,-7.,-24.);b2.xz=rot(-.75)*b2.xz;b2.z-=.14*b2.y;wl=min(wl,box(b2,vec3(24.,8.6,4.)));
  vec3 b3=p-vec3(74.,-7.,-24.);b3.xz=rot(.7)*b3.xz;b3.z-=.14*b3.y;wl=min(wl,box(b3,vec3(24.,8.8,4.)));
  vec3 tu=p-vec3(-63.,-6.,-49.);wl=min(wl,max(length(tu.xz)-(3.6-.1*tu.y),abs(tu.y-1.5)-8.));
  d=min(d,wl);
  return d;
}

// ---- trees --------------------------------------------------------------
const float CELL=11.;
float treeDens(vec2 p){
  vec2 r=river(p);float d=abs(r.x)-r.y,L=hillL(p);float x=0.;
  if(r.x>0.){ x=.92*smoothstep(3.,8.,d)*smoothstep(46.,24.,d); x=max(x,.9*smoothstep(.50,.60,vn(p*.021+4.))*smoothstep(14.,30.,d));
    x=max(x,.72*smoothstep(62.,70.,L)*smoothstep(135.,112.,L)); if(L<62.)x=.0; if(L<134.&&L>=62.)x=min(x,.50);
    if(p.y>700.)x=max(x,.35);}
  else { x=.9*smoothstep(-46.,-60.,p.x)*smoothstep(2.,6.,d)*step(62.,p.y); x=max(x,.95*step(86.,p.x)*step(p.y,70.)*step(56.,p.y)*0.); }
#ifdef NEARTREES
  x*=1.;
#endif
  return x;
}
float trees(vec3 p,out vec4 info){
  float best=1e3;info=vec4(0);vec2 c=floor(p.xz/CELL);
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
    vec2 id=c+vec2(i,j);vec2 h=h22(id+7.3);vec2 q=(id+.2+.6*h)*CELL;float k=h21(id*1.7+3.1);
    if(k>treeDens(q))continue;
    float k2=h21(id+31.7);float d=abs(river(q).x)-river(q).y;bool pop=k2>.60&&d<44.&&river(q).x>0.;float bush=step(d,9.);
    float H=pop?13.+7.*h.x:mix(5.4+4.2*h.y,2.8+1.6*h.y,bush*step(.35,h.x)),R=pop?1.9+.6*h.y:H*.52;
    vec3 l=p-vec3(q.x,terr(q)-.4,q.y);
    if(length(l.xz)>R*1.9+1.&&best<length(l.xz)-R*1.6)continue;
    float e;
    if(pop){float yy=clamp(l.y/H,0.,1.);float rr=R*pow(sin(3.1416*pow(yy*.94+.05,.62)),.75);e=(length(l.xz)-rr)*.8;e=max(e,l.y-H);}
    else{vec3 m=l-vec3(0,H*.58,0);e=(length(m/vec3(R,H*.44,R))-1.)*min(R,H*.44);
      for(int s=0;s<4;s++){float fs=float(s);vec3 o=(vec3(h11(fs*3.1+k*77.),h11(fs*5.7+k*31.),h11(fs*9.2+k*13.))-.5)*vec3(R,H*.42,R)*1.35;e=smin(e,length(m-o)-R*.52,R*.35);}}
    if(e<2.5){float s=pop?1.:1.;e-=1.05*(vn(p*1.15+k*50.)-.42)+.75*(vn(p*2.9+k*20.)-.5)+.5*(vn(p*6.3)-.5);}
    float tr=max(length(l.xz)-.22,l.y-H*.5);
    if(e<best){best=e;info=vec4(clamp(l.y/H,0.,1.),k2,pop?1.:0.,k);} if(tr<best){best=tr;info=vec4(.1,k2,2.,k);}
  }
  return best;
}

// ---- sky ----------------------------------------------------------------
float cden(vec3 p,int n){float y=(p.y-1000.)/1250.;if(y<0.||y>1.)return 0.;
  float b=fbm(p.xz*.00058+CSEED,3);float cov=smoothstep(.53-COVER,.74-COVER,b);if(cov<=0.)return 0.;
  float prof=cov*1.02-y;if(prof<-.1)return 0.;
  float nz=fbm(p*vec3(.0027,.0031,.0027)+3.3,n);
  return clamp((prof*2.6+.62-nz*2.05)*2.3*smoothstep(0.,.05,y),0.,1.);}
#ifndef SKYTINT
#define SKYTINT c
#endif
vec3 skyBase(vec3 rd){float y=max(rd.y,0.);
  vec3 c=mix(vec3(.62,.86,1.02),vec3(.20,.56,1.0),smoothstep(0.,.13,y));c=mix(c,vec3(.030,.22,.76),smoothstep(.05,.34,y));
  float s=max(dot(rd,SUN),0.);c=SKYTINT;return c+vec3(.5,.45,.3)*pow(s,24.)*.6;}
vec3 sky(vec3 ro,vec3 rd,int N){
  vec3 c=skyBase(rd);if(rd.y<.012)return c;
  float t0=(1000.-ro.y)/rd.y,t1=min((2250.-ro.y)/rd.y,34000.);if(t0>32000.)return c;
  float dt=(t1-t0)/float(N),t=t0+dt*rnd(),T=1.;vec3 L=vec3(0);float dist=0.,wsum=0.;
  for(int i=0;i<N;i++){vec3 p=ro+rd*t;float d=cden(p,5);
    if(d>.002){float od=0.,s=70.;vec3 q=p;for(int k=0;k<5;k++){q+=SUN*s;od+=cden(q,3)*s;s*=1.55;}
      float be=exp(-od*.0085)*.72+exp(-od*.0016)*.34;float pw=1.-exp(-d*9.);
      vec3 li=CLOUDCOL*be*mix(.72,1.12,pw)+vec3(.42,.58,.82)*(.50+.40*clamp((p.y-1000.)/1250.,0.,1.));
      float a=1.-exp(-d*dt*.0135);L+=T*a*li;dist+=T*a*t;wsum+=T*a;T*=1.-a;if(T<.01)break;}
    t+=dt;}
  if(wsum>0.){float h=exp(-dist/wsum/21000.);L=mix(c*wsum*1.04,L,h);}
  return c*T+L;
}

// ---- tracing ------------------------------------------------------------
float shadow(vec3 p,bool tr){
  float r=1.,t=.6+rnd();vec4 f;float w;
  for(int i=0;i<26;i++){vec3 q=p+SUN*t;if(tr){float d=trees(q,f);r=min(r,.5+.5*d/(t*.06+.15));t+=clamp(d*.8,.5,5.);}else t+=3.;if(t>46.||r<.02)break;}
  // building
  vec3 q=seuP(p),l=seuP(p+SUN)-seuP(p);if(length(p.xz-HC)<130.){t=.5;for(int i=0;i<36;i++){float d=seu(q+l*t,w);r=min(r,.5+.5*d/(t*.03+.12));t+=clamp(d,.4,9.);if(t>90.||r<.01)break;}}
  return clamp(r,0.,1.);
}
vec3 fog(vec3 c,float t){float f=1.-exp(-pow(t/2300.,1.25));return mix(c,vec3(.50,.76,.98),f*.92);}
vec3 shade(vec3 ro,vec3 rd,int skyN,bool hi,out float tHit){
  // terrain
  float t=1.,tT=-1.,tMax=FAR;float pt=t;
  int N=hi?190:90;
  for(int i=0;i<N;i++){vec3 p=ro+rd*t;float d=p.y-terr(p.xz);if(d<.0008*t){float a=pt,b=t;for(int k=0;k<6;k++){float m=.5*(a+b);vec3 q=ro+rd*m;if(q.y-terr(q.xz)<0.)b=m;else a=m;}tT=b;break;}
    pt=t;t+=max(d*(hi?.45:.7),.003*t+.05);if(t>tMax||(p.y>190.&&rd.y>0.))break;}
  float te=tT>0.?tT:min(tMax,1100.);te=min(te,1100.);
  if(rd.y>0.)te=min(te,(66.-ro.y)/rd.y);
  // trees
  float tr=-1.;vec4 inf,bi=vec4(0);t=max(1.,hi?30.:1.);N=hi?210:80;
  for(int i=0;i<N;i++){if(t>te)break;vec3 p=ro+rd*t;float g=p.y-terr(p.xz);if(g>26.){t+=(g-24.)*.6;continue;}float d=trees(p,inf);if(d<.0012*t+.02){tr=t;bi=inf;break;}t+=clamp(d*.62,.0035*t,7.5);}
  // building
  float tb=-1.;float w=0.;{vec3 q=seuP(ro),l=seuP(ro+rd)-q;vec3 c=q-vec3(0,18.,0);float b=dot(c,l),cc=dot(c,c)-108.*108.,ds=b*b-cc;if(ds>0.){t=max(0.,-b-sqrt(ds));float e=-b+sqrt(ds);for(int i=0;i<(hi?170:70);i++){float d=seu(q+l*t,w);if(d<.00035*t){tb=t;break;}t+=d*.82;if(t>e)break;}}}
  float th=1e9;int m=0;if(tT>0.){th=tT;m=1;}if(tr>0.&&tr<th){th=tr;m=2;}if(tb>0.&&tb<th){th=tb;m=3;}
  tHit=th;
  if(m==0){tHit=1e9;return sky(ro,rd,skyN);}
  vec3 p=ro+rd*th,col;vec3 amb=vec3(.42,.62,.92);
  if(m==1){
    vec3 n=terrN(p.xz,.25+.002*th);float sh=hi&&th<1300.?shadow(p+n*.3,true):.8;
    float a=fbm(p.xz*.035,4),b=vn(p.xz*vec2(1.1,.45));float st=vn(p.xz*vec2(3.2,.7)+a*4.);
    vec3 g=mix(vec3(.055,.17,.012),vec3(.165,.32,.026),smoothstep(.25,.7,a));g=mix(g,vec3(.27,.40,.05),.5*smoothstep(.45,.85,b)*exp(-th/420.));g*=mix(1.,.62+.8*st,exp(-th/160.));
    if(th>420.){float fld=vn(floor(p.xz*mat2(.9,.3,-.3,.9)*.0075));g=mix(g,mix(vec3(.13,.30,.05),vec3(.46,.50,.17),fld),.45*smoothstep(420.,900.,th));float tc=smoothstep(.55,.62,fbm(p.xz*.018,4));g=mix(g,vec3(.045,.14,.03),tc*.75*smoothstep(600.,1000.,th));}
    float dr=abs(river(p.xz).x)-river(p.xz).y;float shore=smoothstep(1.7,.2,p.y+1.2*(vn(p.xz*.6)-.5));vec3 peb=mix(vec3(.42,.40,.33),vec3(.66,.60,.48),vn(p.xz*2.6));g=mix(g,peb*(.7+.6*vn(p.xz*6.)),shore*.85);
    float L=hillL(p.xz);g=mix(g,vec3(.30,.27,.12)*(.7+.6*b),.35*smoothstep(130.,100.,L)*smoothstep(.45,.65,vn(p.xz*.09)));
    float nd=max(dot(n,SUN),0.);col=g*(SUNCOL*nd*sh+amb*(.45+.25*n.y));
    col+=g*vec3(.5,.7,.1)*sh*.35*pow(max(dot(-rd,SUN)*-1.,0.),2.);
  }else if(m==2){
    vec4 f;vec2 e=vec2(.12+.0006*th,-(.12+.0006*th));vec3 n=normalize(e.xyy*trees(p+e.xyy,f)+e.yyx*trees(p+e.yyx,f)+e.yxy*trees(p+e.yxy,f)+e.xxx*trees(p+e.xxx,f));
    float occ=.0;{float o=0.;for(int k=1;k<=4;k++){float s=float(k)*.85;o+=max(0.,s-trees(p+normalize(SUN+n*.6)*s,f))/s;}occ=exp(-o*.62);}
    vec3 g=mix(vec3(.055,.17,.014),vec3(.17,.37,.030),vn(p*.6+bi.w*9.));g=mix(g,vec3(.29,.45,.05),.65*step(.72,bi.y));g=mix(g,vec3(.12,.34,.07),.5*step(bi.y,.22));g*=.55+.95*vn(p*5.3);if(bi.z==1.)g=mix(g,vec3(.16,.33,.045),.5);if(bi.z==2.)g=vec3(.16,.12,.08);
    float nd=clamp(dot(n,SUN)*.75+.25,0.,1.);float up=.3+.7*bi.x;
    col=g*(SUNCOL*1.15*nd*occ*mix(.55,1.,bi.x)+amb*.52*up*(.6+.4*n.y));col+=g*vec3(1.1,1.2,.2)*.35*occ*pow(max(dot(rd,SUN),0.),3.);
  }else{
    vec3 q=seuP(p);float e=.05+.00008*th;vec2 k=vec2(e,-e);float a;vec3 nl=normalize(k.xyy*seu(q+k.xyy,a)+k.yyx*seu(q+k.yyx,a)+k.yxy*seu(q+k.yxy,a)+k.xxx*seu(q+k.xxx,a));
    vec3 n=nl;n.xz=n.xz*rot(-.30);float wn;seu(q,wn);
    float ao=1.;for(int i=1;i<=4;i++){float s=float(i)*.9;ao-=max(0.,s-seu(q+nl*s,a))*.16;}ao=clamp(ao,.15,1.);
    float br=.86+.16*step(.12,fract(q.y*1.15))*1.+.16*(vn(vec3(q.x*1.2,q.y*2.6,q.z*1.2))-.5);float dirt=fbm(q*.16,4);
    vec3 s=mix(vec3(.60,.43,.25),vec3(.86,.70,.47),smoothstep(.25,.7,dirt))*br;s=mix(s,s*vec3(.72,.66,.60),smoothstep(.55,.8,vn(vec3(q.x*.9,q.y*.12,q.z*.9)))*.55);
    if(nl.y>.6)s=mix(vec3(.62,.40,.26),vec3(.72,.52,.36),vn(q*2.))*.9;
    float nd=max(dot(n,SUN),0.);float sh=hi?shadow(p+n*.35,false):.8;
    col=s*(SUNCOL*1.02*nd*sh+amb*.62*ao*(.65+.35*n.y)+vec3(.30,.26,.12)*ao*max(0.,.4-n.y*.4));
    if(wn<.25)col*=.16+.35*clamp(wn*2.+.5,0.,1.);
  }
  return fog(col,th);
}
float ripple(vec2 p,float t){float s=0.;s+=fbm(p*vec2(.35,.9),3)*.6;s+=vn(p*vec2(1.3,3.2)+5.)*.22*exp(-t/260.);s+=vn(p*vec2(3.7,8.)+9.)*.08*exp(-t/110.);return s;}
vec4 render(vec2 fc){
  seed(fc,uFrame);SUN=normalize(SUNDIR);
  vec2 j=vec2(rnd(),rnd());vec2 uv=(fc+j-.5)/uRes;float hw=tan(radians(HFOV)*.5),as=uRes.y/uRes.x;
  vec3 rd=normalize(vec3((uv.x*2.-1.)*hw,(uv.y-HORIZ)*2.*hw*as,1.));rd.xz=rot(radians(-(YAW)))*rd.xz;vec3 ro=CAM;
  float th;vec3 c=shade(ro,rd,46,true,th);
  if(rd.y<0.){float tw=ro.y/-rd.y;if(tw<th){vec3 p=ro+rd*tw;float e=.06+.0016*tw;
    float r0=ripple(p.xz,tw);vec2 g=vec2(ripple(p.xz+vec2(e,0),tw)-r0,ripple(p.xz+vec2(0,e),tw)-r0)/e;g*=.105/(1.+tw*.004);
    vec3 n=normalize(vec3(-g.x,1.,-g.y));vec3 rr=reflect(rd,n);rr.y=abs(rr.y)+.004;rr=normalize(rr);float t2;vec3 rf=shade(p+vec3(0,.05,0),rr,18,false,t2);
    float F=.02+.98*pow(1.-max(dot(-rd,n),0.),5.);F=clamp(F*.92,.0,.74);
    float dep=clamp(-terr(p.xz)/4.,0.,1.);vec3 body=mix(vec3(.26,.60,.50),vec3(.010,.33,.50),smoothstep(0.,.75,dep));body*=1.05+.5*(r0-.45);
    float foam=smoothstep(.12,.0,dep)*smoothstep(.45,.7,vn(p.xz*1.7));
    c=mix(body,rf,F);c+=vec3(1.,.98,.9)*pow(max(dot(rr,normalize(SUN*vec3(-1.,1.,-1.)+vec3(0.,0,.0))),0.),90.)*1.2;
    float gl=pow(vn(p.xz*vec2(2.1,5.5)+21.),14.)*smoothstep(.55,.85,vn(p.xz*vec2(.03,.12)));c+=vec3(1.7)*gl*.8;
    c=mix(c,vec3(.95),foam*.35);c=fog(c,tw*.7);}}
  c=min(c,vec3(6.));
  return vec4(c,1.);
}
//TONE
vec4 tone(vec4 c){vec3 x=max(c.rgb,0.)*.92;x=x*(1.+x*.10)/(1.+x*.42);x=pow(x,vec3(1./2.2));float l=dot(x,vec3(.3,.59,.11));x=mix(vec3(l),x,1.24);x=mix(x,x*x*(3.-2.*x),.35);return vec4(clamp(x,0.,1.),1.);}
//END
