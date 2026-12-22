#include "common.glsl"
#define ENVK .86
#define NE 6.
#define EPS .012
#define STEPK .85
#define TMAX 320.
#define IOR 1.45
#define GLASSTINT vec3(.97,.99,1.)
#define CLAMPL 8.
#define MAXB 7
#define DISCK 1.15
#define LA vec2(-.34,.30)
#define LB vec2(.40,.34)
// V 1: full system, 100 x 30. V 2: boombox, 36 x 30. Front plane is z=0, viewer at -z.
#if V==1
const vec2 DC=vec2(-17.6,0.);const float DR=11.4;const vec2 LC=vec2(12.6,2.4),LS=vec2(16.4,9.2);const float HW=31.6;
#else
const vec2 DC=vec2(0.,6.0);const float DR=7.1;const vec2 LC=vec2(0.,-8.7),LS=vec2(15.6,4.7);const float HW=17.6;
#endif
#define DISCRAD(p) normalize(vec3((p).xy-DC,0.))
float glass(vec3 p){return 1e3;}
void U(inout vec2 r,float d,float id){if(d<r.x)r=vec2(d,id);}
float ring(vec2 p,float z,float R,float w,float h){vec2 d=vec2(abs(length(p)-R)-w,abs(z)-h);return min(max(d.x,d.y),0.)+length(max(d,0.));}
float cone(vec3 p,float R,out float id){ // loudspeaker: surround, cone, dome. p.z=0 at baffle
  float l=length(p.xy);id=5.;float c=max(abs(p.z-(.7+(R-l)*.42))*.9-.14,l-R);
  float s=length(vec2(l-R*.90,p.z-.55))-R*.105;float d=c;if(s<d){d=s;id=6.;}
  float dm=length(p-vec3(0,0,R*.62))-R*.40;if(dm<d){d=dm;id=7.;}return d;}
vec2 spk(vec3 p,float R){vec2 r=vec2(1e3,0);float id;float d=cone(p,R,id);U(r,d,id);U(r,length(vec2(length(p.xy)-R-.30,p.z+.05))-.44,4.);return r;}
vec2 map(vec3 p){vec2 r=vec2(1e3,0);
  float b=rbox(p-vec3(0,0,8.),vec3(HW,14.6,8.),1.5);
  b=max(b,-max(length(p.xy-DC)-(DR+.5),p.z-2.));
  b=max(b,-(max(box2(p.xy-LC,LS-.8)-.8,p.z-.9)));
#if V==1
  {vec2 q=p.xy-vec2(12.6,-11.0);vec2 c=clamp(floor(q/vec2(1.,1.)+.5),vec2(-16.,-1.),vec2(16.,1.));b=max(b,-max(length(q-c)-.27,p.z-1.2));}
#else
  {vec3 q=p;q.x=abs(q.x)-12.3;b=max(b,-max(length(q.xy-vec2(0,6.0))-3.9,p.z-3.6));vec2 s=spk(q-vec3(0,6.0,0),3.8);U(r,s.x,s.y);}
#endif
  U(r,b,1.);
  U(r,rbox(p-vec3(0,0,8.),vec3(HW+.55,13.4,6.4),2.2),2.);              // aqua acrylic core showing at the sides
  U(r,length(vec2(length(p.xy-DC)-DR-.72,p.z+.05))-.66,4.);                         // chrome door ring
  {vec2 q=p.xy-DC;float d=max(length(q)-DR*.955,abs(p.z-1.15)-.10);d=max(d,-(length(q)-DR*.115));U(r,d,3.);U(r,max(length(q)-DR*.10,abs(p.z-1.)-.45)-.05,4.);U(r,max(length(q)-(DR+.5),abs(p.z-2.2)-.3),8.);}
  {float f=abs(box2(p.xy-LC,LS-.8)-.95)-.30;U(r,max(f,abs(p.z)-.30)-.10,4.);U(r,max(box2(p.xy-LC,LS-.6)-.6,abs(p.z-.95)-.2),9.);}
#if V==1
  {vec3 q=p;q.x=abs(q.x)-41.6;float s=rbox(q-vec3(0,0,7.6),vec3(8.4,14.6,7.6),1.5);s=max(s,-max(length(q.xy-vec2(0,-4.2))-6.7,p.z-6.));s=max(s,-max(length(q.xy-vec2(0,8.6))-2.75,p.z-3.));U(r,s,1.);
   vec2 a=spk(q-vec3(0,-4.2,0),6.6);U(r,a.x,a.y);a=spk(q-vec3(0,8.6,0),2.65);U(r,a.x,a.y);U(r,rbox(q-vec3(0,0,8.),vec3(8.4+.45,13.4,5.8),2.),2.);
   vec2 bl=abs(q.xy)-vec2(6.9,13.1);U(r,length(vec3(bl,p.z+.02))-.32,4.);}
#endif
  return r;}
void mat(int id,vec3 p,vec3 n,out M m){m.e=vec3(0);m.r=.03;m.type=0.;m.a=vec3(.8);
  if(id==1){ // satin aluminium, very slightly convex so it picks up the softbox
    if(n.z<-.9){float cx=p.x;
#if V==1
      if(abs(p.x)>33.)cx=(abs(p.x)-41.6)*3.;
#endif
      float br=(vn(vec2(p.x*.05,p.y*26.))-.5)*.05+(vn(vec2(p.x*.2,p.y*70.))-.5)*.05;
      n=normalize(n+vec3(cx*.008,p.y*.020+br,0.));}
    m.type=1.;m.a=vec3(.93,.96,1.0);m.r=.16;if(rnd()<.36){m.type=4.;m.a=vec3(.80,.85,.90);}
    // the tracer reflects around the geometric normal, so bake the bend into roughness-free emission of the softbox gradient
    float g=smoothstep(-15.,15.,p.y);m.e=vec3(.20,.22,.24)*pow(g,1.6)+vec3(.22)*exp(-pow((p.y-9.)/2.6,2.))+vec3(.05)*smoothstep(.9,1.,vn(vec2(p.x*.08,p.y*34.)));float b2=vn(vec2(p.x*.05,p.y*26.))*.6+vn(vec2(p.x*.12,p.y*64.))*.4;m.a*=.86+.22*b2;m.a*=mix(.78,1.05,g);}
  if(id==2){float g=smoothstep(-13.,13.,p.y);m.a=mix(vec3(.0,.30,.42),vec3(.05,.62,.70),g);m.e=mix(vec3(.0,.22,.34),vec3(.03,.42,.48),g)*.55;m.r=.02;}
  if(id==3){float r=length(p.xy-DC)/DR;m.type=2.;m.a=vec3(1);m.r=.01;if(r<.26){m.type=0.;m.a=vec3(.52,.80,.86);}else if(r<.35){m.type=1.;m.a=vec3(.78,.86,.92);m.r=.05;}if(r>.93){m.type=0.;m.a=vec3(.6,.82,.88);}}
  if(id==4){m.type=1.;m.a=vec3(.93,.96,.99);m.r=.015;}
  if(id==5){m.a=vec3(.20,.24,.28)*(1.+.12*sin(length(fract(p.xy*0.)+p.xy)*0.));m.r=.22;m.type=rnd()<.45?1.:0.;}
  if(id==6){m.a=vec3(.018,.02,.024);m.r=.22;}
  if(id==7){m.type=1.;m.a=vec3(.50,.80,.98);m.r=.05;}
  if(id==8){m.a=vec3(.02,.05,.07);m.r=.1;}
  if(id==9){vec2 u=(p.xy-LC)/LS;m.type=4.;m.a=vec3(.004);float v=smoothstep(1.2,-.2,length(u*vec2(.75,.9)));m.e=mix(vec3(.0,.010,.020),vec3(.0,.052,.090),v);m.e+=vec3(.006,.020,.028)*step(.5,fract(p.y*3.2))*v;}
}
void cam(vec2 u,out vec3 ro,out vec3 rd){vec2 s=(u-.5)*vec2(VW,VW*uRes.y/uRes.x);ro=vec3(0.,5.,-170.);rd=normalize(vec3(s,0.)-ro);}
#include "pt.glsl"
#include "tone_alpha.glsl"
