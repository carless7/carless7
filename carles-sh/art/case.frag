#include "common.glsl"
#define ENVK .56
#define NE 1.
#define EPS .003
#define STEPK .95
#define TMAX 140.
#define FLOOR 0.
#define IOR 1.49
#define GLASSTINT vec3(.93,.985,.99)
#define CLAMPL 9.
#define MAXB 14
#define DISCK 1.05
#define DISCRAD(p) normalize(tray(p)-vec3(.55,6.2,tray(p).z)).x*AX+normalize(tray(p)-vec3(.55,6.2,tray(p).z)).y*vec3(0,1,0)
const float A1=-.30,A2=.98; // tray / lid yaw
#define HX (-6.2)
vec3 tray(vec3 p){p.x-=HX;p.xz=rot(A1)*p.xz;p.x-=7.1;return p;}   // tray centre at x=0, front = -z
vec3 lid(vec3 p){p.x-=HX;p.xz=rot(A2)*p.xz;p.x+=7.1;return p;}     // lid opens to the left
#define AX vec3(cos(A1),0.,-sin(A1))
float cyl(vec3 p,float r,float h){vec2 d=vec2(length(p.xy)-r,abs(p.z)-h);return min(max(d.x,d.y),0.)+length(max(d,0.));}
float glass(vec3 p){
  vec3 q=tray(p)-vec3(0,6.2,0);float d=rbox(q,vec3(7.1,6.2,.52),.10);d=max(d,-box(q-vec3(0,0,-.30),vec3(6.92,6.02,.62)));
  vec3 l=lid(p)-vec3(0,6.2,0);float e=rbox(l,vec3(7.1,6.2,.42),.10);e=max(e,-box(l-vec3(0,0,-.22),vec3(6.9,6.0,.5)));
  return min(d,e);}
vec2 map(vec3 p){
  vec3 q=tray(p)-vec3(0,6.2,0);vec2 r=vec2(1e3,0);
  float t=rbox(q-vec3(0,0,.12),vec3(6.86,5.96,.14),.05);t=max(t,-cyl(q-vec3(.55,0,-.05),6.12,.12));t=min(t,cyl(q-vec3(.55,0,-.08),.70,.24)-.03);
  float rib=.05*smoothstep(-.4,.4,sin(q.y*9.));t=min(t,rbox(q-vec3(-6.35,0,-.05),vec3(.42,5.9,.17+rib),.05));
  if(t<r.x)r=vec2(t,1);
  float d=cyl(q-vec3(.55,0,-.14),6.,.055);d=max(d,-(length(q.xy-vec2(.55,0))-.76));if(d<r.x)r=vec2(d,2);
  vec3 l=lid(p)-vec3(0,6.2,0);float b=box(l-vec3(.05,0,.17),vec3(6.75,5.9,.045));if(b<r.x)r=vec2(b,3);
  return r;}
void mat(int id,vec3 p,vec3 n,out M m){m.e=vec3(0);m.r=.02;m.type=0.;m.a=vec3(.8);
  vec3 q=tray(p)-vec3(0,6.2,0);
  if(id==1){m.a=vec3(.03,.42,.56);m.r=.04;m.e=vec3(.0,.03,.045);}
  if(id==2){float r=length(q.xy-vec2(.55,0));m.type=2.;m.a=vec3(1);m.r=.01;if(r<1.62){m.type=0.;m.a=vec3(.52,.80,.84);if(abs(r-1.55)<.03)m.a*=.6;}else if(r<2.25){m.type=1.;m.a=vec3(.78,.86,.90);m.r=.05;}if(r>5.86){m.type=0.;m.a=vec3(.6,.85,.88);}}
  if(id==3){vec3 l=lid(p)-vec3(0,6.2,0);vec2 u=l.xy;float g=clamp(u.y/12.+.5,0.,1.);m.a=mix(vec3(.004,.10,.30),vec3(.02,.50,.62),g*g);m.a=mix(m.a,vec3(.25,.80,.75),.55*exp(-dot(u-vec2(2.,3.),u-vec2(2.,3.))*.045));
    float c=floor(u.x/.36+.5),x=u.x-c*.36;float env_=exp(-pow(c*.36/3.0,2.))*(.35+.65*abs(sin(c*1.7)*sin(c*.63+.8)))*3.6+.10;float bar=smoothstep(.02,-.02,box2(vec2(x,u.y),vec2(.085,env_-.085))-.05);
    if(abs(c)*.36>5.4)bar=0.;m.a=mix(m.a,vec3(.93,1.,1.),bar);m.e+=vec3(.10,.16,.17)*bar;m.r=.03;
    float sw=smoothstep(.03,-.03,abs(length(u-vec2(-9.,-13.))-14.5)-.10)*.35;m.a=mix(m.a,vec3(.6,.95,1.),sw);}
}
void cam(vec2 u,out vec3 ro,out vec3 rd){ro=vec3(-.6,14.8,-52.);vec3 ta=vec3(-3.75,5.3,0.);vec3 f=normalize(ta-ro),r=normalize(cross(vec3(0,1,0),f)),v=cross(f,r);vec2 s=(u*2.-1.)*vec2(1.,uRes.y/uRes.x)*tan(radians(32.5)*.5);rd=normalize(f+r*s.x+v*s.y);}
#include "pt.glsl"
#include "tone_white.glsl"
