#include "common.glsl"
#define ENVK .80
#define NE .4
#define EPS .0012
#define STEPK .8
#define TMAX 12.
#define IOR 1.45
#define GLASSTINT vec3(.97,.99,1.)
#define CLAMPL 10.
#define MAXB 8
#define DISCK 1.2
#define LA vec2(-.30,.52)
#define LB vec2(.52,.10)
vec3 q_;
#define DISCRAD(p) discrad(p)
float poly(vec2 p){ // lightning bolt
  vec2 v[7]=vec2[7](vec2(.18,.92),vec2(-.52,-.06),vec2(-.08,-.06),vec2(-.24,-.92),vec2(.54,.18),vec2(.08,.18),vec2(.42,.92));
  float d=dot(p-v[0],p-v[0]),s=1.;for(int i=0,j=6;i<7;j=i,i++){vec2 e=v[j]-v[i],w=p-v[i];vec2 b=w-e*clamp(dot(w,e)/dot(e,e),0.,1.);d=min(d,dot(b,b));bvec3 c=bvec3(p.y>=v[i].y,p.y<v[j].y,e.x*w.y>e.y*w.x);if(all(c)||all(not(c)))s=-s;}return s*sqrt(d);}
float cyl(vec3 p,float r,float h,float k){vec2 d=vec2(length(p.xy)-r+k,abs(p.z)-h+k);return min(max(d.x,d.y),0.)+length(max(d,0.))-k;}
void U(inout vec2 r,float d,float id){if(d<r.x)r=vec2(d,id);}
vec3 dt(vec3 p){p.xz=rot(-.42)*p.xz;p.yz=rot(-.16)*p.yz;return p;}
vec3 discrad(vec3 p){vec3 q=dt(p);vec3 r=normalize(vec3(q.xy,0));r.yz=r.yz*rot(-.16);r.xz=r.xz*rot(-.42);return r;}
float glass(vec3 p){
#if ICON==11
  vec3 q=p;q.yz=rot(-.35)*q.yz;q.xz=rot(-.25)*q.xz;return max(length(q-vec3(0,0,1.05))-1.36,q.z+.10);
#elif ICON==8
  vec3 q=p;q.xz=rot(-.5)*q.xz;return max(length(q-vec3(.02,-.08,-.18))-.46,q.z+.50);
#else
  return 1e3;
#endif
}
vec2 map(vec3 p){vec2 r=vec2(1e3,0);
#if ICON==1
  p.xz=rot(-.62)*p.xz;p.y+=.02;
  U(r,rbox(p-vec3(0,-.36,0),vec3(.60,.44,.54),.02),1.);
  float g=max(abs(p.x)*.74+(p.y-.52)*.67,-p.y+.0);U(r,max(g,abs(p.z)-.54),1.);
  float s=abs(abs(p.x)*.70+(p.y-.62)*.714)-.055;s=max(s,abs(p.z)-.70);s=max(s,-.14-p.y);U(r,s*.9-.02,2.);
  U(r,rbox(p-vec3(.34,.52,.12),vec3(.10,.30,.11),.015),3.);U(r,rbox(p-vec3(.34,.82,.12),vec3(.14,.045,.15),.015),1.);
  U(r,rbox(p-vec3(-.22,-.50,-.55),vec3(.16,.30,.03),.02),4.);U(r,rbox(p-vec3(.26,-.32,-.55),vec3(.17,.16,.02),.01),5.);
  U(r,rbox(p-vec3(.26,-.32,-.565),vec3(.20,.022,.022),.005),1.);U(r,rbox(p-vec3(.26,-.32,-.565),vec3(.022,.19,.022),.005),1.);
  U(r,length(p-vec3(-.12,-.50,-.60))-.026,6.);U(r,rbox(p-vec3(0,-.84,0),vec3(.86,.05,.80),.04),7.);
#elif ICON==2
  p.xz=rot(-.52)*p.xz;p.y+=.42;p.z+=.12;
  U(r,rbox(p,vec3(.92,.055,.60),.045),1.);U(r,rbox(p-vec3(0,.052,.10),vec3(.78,.012,.32),.01),2.);
  vec3 k=p-vec3(0,.066,.10);vec2 c=clamp(floor(k.xz/vec2(.13,.13)+.5),vec2(-5.,-2.),vec2(5.,2.));U(r,rbox(k-vec3(c.x*.13,0,c.y*.13),vec3(.052,.014,.052),.012),3.);
  U(r,rbox(p-vec3(0,.056,-.40),vec3(.20,.010,.12),.008),4.);
  vec3 l=p-vec3(0,.05,.58);l.yz=rot(-.24)*l.yz;l.y-=.60;U(r,rbox(l,vec3(.92,.60,.045),.04),1.);U(r,rbox(l-vec3(0,.02,-.040),vec3(.83,.51,.012),.01),5.);
#elif ICON==3
  vec3 q=dt(p);float d=cyl(q,.95,.022,.01);d=max(d,-(length(q.xy)-.13));U(r,d,2.);
#elif ICON==4
  U(r,length(p-vec3(0,.50,0))-.38,1.);
  vec3 b=p-vec3(0,-.92,0);float e=(length(b/vec3(.70,.92,.52))-1.)*.52;e=max(e,-b.y);e=smin(-(-e),1e3,.01);U(r,max(e,-b.y)-.03,1.);
#elif ICON==5
  U(r,length(p)-.90,1.);
#elif ICON==6
  p.xz=rot(-.42)*p.xz;vec2 w=vec2(poly(p.xy)+.05,abs(p.z)-.13);U(r,(min(max(w.x,w.y),0.)+length(max(w,0.))-.06)*.9,1.);
#elif ICON==7
  p.y+=.05;vec3 q=p;q.xz=rot(.62)*q.xz;q.y-=.30;U(r,rbox(q,vec3(.78,.035,.78),.02),1.);
  U(r,max(abs(length(p.xz)-.50+.10*(p.y+.1))-.03,abs(p.y-.0)-.30),1.);U(r,length(p-vec3(0,.36,0))-.055,2.);
  vec3 c=p-vec3(0,.35,0);vec2 dir=vec2(.60,-.62);float t=clamp(dot(c.xz,dir)/dot(dir,dir),0.,1.);U(r,length(vec3(c.x-dir.x*t,c.y,c.z-dir.y*t))-.022,2.);
  vec3 v=p-vec3(.60,.10,-.62);U(r,max(length(v.xz)-.022,abs(v.y)-.25),2.);vec3 z=p-vec3(.60,-.28,-.62);U(r,max(length(z.xz)-.055-.05*(.1-z.y),abs(z.y)-.16),2.);U(r,length(p-vec3(.60,-.12,-.62))-.065,2.);
#elif ICON==8
  p.xz=rot(-.5)*p.xz;U(r,rbox(p-vec3(0,-.10,.05),vec3(.92,.54,.26),.10),1.);U(r,rbox(p-vec3(-.70,-.10,-.02),vec3(.20,.50,.28),.09),2.);
  U(r,rbox(p-vec3(.05,.47,.05),vec3(.34,.13,.20),.06),1.);U(r,cyl(p-vec3(.02,-.08,-.28),.46,.20,.03),1.);
  float l=cyl(p-vec3(.02,-.08,-.42),.41,.14,.02);l=max(l,-cyl(p-vec3(.02,-.08,-.56),.33,.16,.01));U(r,l,3.);U(r,length((p-vec3(.02,-.08,-.36))/vec3(1,1,.35))*.35-.30*.35,4.);
  U(r,rbox(p-vec3(.62,.27,-.22),vec3(.16,.08,.02),.015),5.);U(r,cyl(p.xzy-vec3(-.62,.02,.47),.11,.05,.02),6.);
#elif ICON==9
  U(r,length(p)-.56,1.);vec3 q=p;q.xy=rot(-.38)*q.xy;q.yz=rot(.36)*q.yz;float a=length(q.xz);float g=max(abs(a-.90)-.20,abs(q.y)-.012);g=max(g,-(abs(a-.93)-.018));U(r,g,2.);
#elif ICON==10
  U(r,length(p)-.88,1.);
#elif ICON==11
  p.yz=rot(-.35)*p.yz;p.xz=rot(-.25)*p.xz;float o=cyl(p,.92,.15,.06);o=max(o,-cyl(p-vec3(0,0,-.16),.76,.14,.02));U(r,o,1.);U(r,cyl(p-vec3(0,0,.0),.80,.03,.005),2.);
  vec3 n=p-vec3(0,0,-.07);n.xy=rot(-.6)*n.xy;float w=abs(n.x)*.985+abs(n.y)*.20-.125;U(r,max(w,abs(n.z)-.022)*.9,n.y>0.?3.:4.);U(r,length(p-vec3(0,0,-.09))-.055,1.);
  U(r,max(abs(length((p-vec3(0,1.04,0)).xy)-.13)-.035,abs(p.z)-.035)-.01,1.);
#endif
  return r;}
float grid(vec3 n){float la=asin(clamp(n.y,-1.,1.)),lo=atan(n.x,-n.z);float a=abs(fract(la/.5236+.5)-.5)*.5236,b=abs(fract(lo/.6283+.5)-.5)*.6283*cos(la);return min(a,b);}
void mat(int id,vec3 p,vec3 n,out M m){m.e=vec3(0);m.r=.03;m.type=0.;m.a=vec3(.8);
#if ICON==1
  if(id==1)m.a=vec3(.92,.84,.66);if(id==2){m.a=vec3(.80,.045,.02);vec3 q=p;q.xz=rot(-.62)*q.xz;m.a*=.72+.28*smoothstep(.1,.25,abs(fract(q.y*6.5)-.5));m.a*=.86+.14*smoothstep(.08,.16,abs(fract(q.z*4.6+floor(q.y*6.5)*.5)-.5));}
  if(id==3)m.a=vec3(.62,.20,.10);if(id==4)m.a=vec3(.02,.17,.62);if(id==5){m.a=vec3(.10,.50,.95);m.e=vec3(.05,.25,.45);}if(id==6){m.type=1.;m.a=vec3(.95,.75,.25);}if(id==7)m.a=vec3(.13,.55,.05);
#elif ICON==2
  if(id==1){m.a=vec3(.74,.79,.86);m.r=.10;m.type=rnd()<.45?1.:0.;}if(id==2)m.a=vec3(.14,.18,.24);if(id==3)m.a=vec3(.05,.07,.10);if(id==4)m.a=vec3(.5,.56,.64);
  if(id==5){vec3 q=p;q.xz=rot(-.52)*q.xz;q.y+=.42;q.z+=.12;vec3 l=q-vec3(0,.05,.58);l.yz=rot(-.24)*l.yz;l.y-=.60;vec2 u=l.xy;m.a=vec3(.02);vec3 c=mix(vec3(.02,.16,.62),vec3(.10,.62,1.05),smoothstep(-.5,.5,u.y));c=mix(c,vec3(.25,.80,.18),smoothstep(.02,-.0,u.y+.22-.12*sin(u.x*2.6+.6)));c+=vec3(.5)*smoothstep(.10,.0,length((u-vec2(.32,.24))*vec2(1.,1.4))-.12);c+=.35*smoothstep(.02,-.02,u.x*.5+.32-u.y*-1.-.55)*0.;m.e=c*.95;}
#elif ICON==3
  vec3 q=dt(p);float r=length(q.xy);m.type=2.;m.a=vec3(1);m.r=.01;if(r<.26){m.type=0.;m.a=vec3(.60,.86,.94);}else if(r<.35){m.type=1.;m.a=vec3(.80,.88,.93);}if(r>.93){m.type=0.;m.a=vec3(.55,.8,.9);}
#elif ICON==4
  m.a=vec3(.98,.46,.015);m.r=.05;m.e=vec3(.10,.035,.0);
#elif ICON==5
  vec3 q=normalize(p);q.xy=rot(.30)*q.xy;q.xz=rot(.5)*q.xz;q.yz=rot(.2)*q.yz;float g=grid(q);m.a=mix(vec3(.75,.95,1.),vec3(.008,.20,.72),smoothstep(.022,.040,g));m.a=mix(m.a,vec3(.05,.55,.95),.45*smoothstep(-.2,-.9,p.y));m.e=m.a*.12;m.r=.02;
#elif ICON==6
  m.a=vec3(1.,.70,.02);m.e=vec3(.12,.07,0.);m.r=.04;
#elif ICON==7
  m.a=id==1?vec3(.012,.035,.16):vec3(.98,.66,.08);
#elif ICON==8
  if(id==1){m.a=vec3(.80,.84,.90);m.type=rnd()<.4?1.:0.;m.r=.12;}if(id==2){m.a=vec3(.035,.045,.06);m.r=.18;}if(id==3)m.a=vec3(.02,.025,.03);if(id==4){m.a=vec3(.10,.05,.32);m.r=.01;m.e=vec3(.02,.02,.10);}if(id==5){m.a=vec3(.95);m.e=vec3(.3);}if(id==6)m.a=vec3(.80,.06,.03);
#elif ICON==9
  if(id==1){vec3 q=p;q.xy=rot(-.38)*q.xy;q.yz=rot(.36)*q.yz;float b=vn(vec2(q.y*9.+.3*vn(q*4.),2.));m.a=mix(vec3(.92,.50,.16),vec3(1.,.82,.50),b);m.a=mix(m.a,vec3(.72,.28,.08),.5*smoothstep(.6,.8,vn(vec2(q.y*21.,7.))));}
  if(id==2){vec3 q=p;q.xy=rot(-.38)*q.xy;q.yz=rot(.36)*q.yz;float a=length(q.xz);m.a=mix(vec3(.95,.80,.55),vec3(.62,.46,.34),vn(vec2(a*34.,1.)));m.r=.1;}
#elif ICON==10
  vec3 q=normalize(p);q.xz=rot(.42)*q.xz;q.yz=rot(-.36)*q.yz;const float F=1.618034;float b1=-1.,b2=-1.;for(int i=0;i<12;i++){float s1=(i&1)==0?1.:-1.,s2=(i&2)==0?1.:-1.;vec3 v=i<4?vec3(0,s1,F*s2):i<8?vec3(s1,F*s2,0):vec3(F*s2,0,s1);float d=dot(q,normalize(v));if(d>b1){b2=b1;b1=d;}else if(d>b2)b2=d;}
  float pent=b1-.9395;float seam=min(abs(b1-.9395),1.);bool pe=pent>0.;float k=step(0.,q.x*.0+sin(atan(q.x,-q.z)*3.));m.a=pe?vec3(.010,.045,.36):mix(vec3(.52,.008,.05),vec3(.010,.10,.50),k);if(!pe&&b1-b2<.012)m.a=vec3(.92,.72,.12);if(seam<.006)m.a=vec3(.92,.72,.12);m.r=.05;
#elif ICON==11
  if(id==1){m.type=1.;m.a=vec3(.93,.68,.28);m.r=.05;}if(id==2){vec3 q=p;q.yz=rot(-.35)*q.yz;q.xz=rot(-.25)*q.xz;m.a=vec3(.93,.95,.93);float a=atan(q.y,q.x),r=length(q.xy);float t=abs(fract(a/.3927+.5)-.5)*.3927*r;if(r>.58&&r<.70&&t<.012)m.a=vec3(.05,.12,.25);if(r>.52&&r<.70&&abs(fract(a/1.5708+.5)-.5)*1.5708*r<.024)m.a=vec3(.05,.12,.25);if(abs(r-.72)<.008)m.a=vec3(.05,.12,.25);}
  if(id==3)m.a=vec3(.85,.04,.02);if(id==4)m.a=vec3(.02,.20,.70);
#endif
}
#ifndef CY
#define CY 0.
#endif
#ifndef FOVD
#define FOVD 17.5
#endif
void cam(vec2 u,out vec3 ro,out vec3 rd){ro=vec3(0.,1.9,-7.4);vec3 ta=vec3(0.,CY,0.);vec3 f=normalize(ta-ro),r=normalize(cross(vec3(0,1,0),f)),v=cross(f,r);vec2 s=(u*2.-1.)*tan(radians(FOVD)*.5);rd=normalize(f+r*s.x+v*s.y);}
#include "pt.glsl"
#include "tone_alpha.glsl"
