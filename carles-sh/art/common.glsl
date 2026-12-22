float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
const mat2 R2=mat2(.8,.6,-.6,.8);
float fbm(vec2 p,int n){float a=.5,s=0.;for(int i=0;i<n;i++){s+=a*vn(p);p=R2*p*2.03+17.1;a*=.5;}return s;}
float fbm(vec3 p,int n){float a=.5,s=0.;for(int i=0;i<n;i++){s+=a*vn(p);p=p*2.02+vec3(11.3,5.7,3.1);p.xz=R2*p.xz;a*=.5;}return s;}
uint rngS;
void seed(vec2 p,int f){rngS=uint(p.x)*1973u+uint(p.y)*9277u+uint(f)*26699u+1u;}
float rnd(){rngS^=rngS<<13;rngS^=rngS>>17;rngS^=rngS<<5;rngS=rngS*1664525u+1013904223u;uint x=rngS;x=((x>>16)^x)*0x45d9f3bu;x=(x>>16)^x;return float(x>>8)/16777216.;}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float box(vec3 p,vec3 b){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.);}
float box2(vec2 p,vec2 b){vec2 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,q.y),0.);}
float rbox(vec3 p,vec3 b,float r){return box(p,b-r)-r;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
struct M{vec3 a;float type;float r;vec3 e;}; // type 0 clear-coated paint, 1 metal, 2 disc, 3 brushed metal (x), 4 matte
