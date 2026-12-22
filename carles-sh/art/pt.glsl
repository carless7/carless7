// Small SDF path tracer. A scene provides: vec2 map(p) -> (distance, id); float glass(p); void mat(...); void cam(uv,out ro,out rd)
#ifndef MAXB
#define MAXB 9
#endif
#ifndef ENV
vec3 env(vec3 d){
  vec3 c=mix(vec3(.46,.62,.66),vec3(.62,.84,1.08),smoothstep(-.25,.35,d.y));
  c=mix(c,vec3(.34,.56,.40),smoothstep(-.1,-.7,d.y));
  float s=smoothstep(.0,.12,.42-abs(d.x+.30))*smoothstep(.0,.10,.30-abs(d.y-.74));if(d.z<.75)c+=vec3(5.2,5.1,4.9)*s;
  c+=vec3(2.6,2.8,3.0)*smoothstep(.0,.06,.09-abs(d.x-.86))*smoothstep(.75,.2,abs(d.y-.1));
  c+=vec3(1.5,1.9,2.3)*smoothstep(.0,.08,.10-abs(d.x+.90))*smoothstep(.8,.2,abs(d.y-.05));
  c*=1.-.72*smoothstep(.0,.12,.16-abs(d.x-.52))*smoothstep(.9,.4,abs(d.y));
  return c*ENVK;
}
#endif
#ifndef LA
#define LA vec2(-.42,.46)
#define LB vec2(.50,.40)
#endif
#ifndef DISCK
#define DISCK 1.
#endif
#ifndef WHITEK
#define WHITEK 1.
#endif
// what the disc sees: a dark studio with a few hard lights, so the grating splits them into spectra
vec3 envD(vec3 d){vec3 c=mix(vec3(.20,.25,.30),vec3(.34,.44,.56),smoothstep(-.4,.6,d.y));
  c+=vec3(15.)*smoothstep(.11,.03,length(d.xy-LA));c+=vec3(13.)*smoothstep(.10,.03,length(d.xy-LB));
  c+=vec3(3.2)*smoothstep(.06,.0,abs(d.x*.8-d.y*.6+.30));
  return c*DISCK;}
vec3 nrm(vec3 p,bool g){vec2 e=vec2(.0016,-.0016)*NE;
  if(g)return normalize(e.xyy*glass(p+e.xyy)+e.yyx*glass(p+e.yyx)+e.yxy*glass(p+e.yxy)+e.xxx*glass(p+e.xxx));
  return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);}
vec3 cosH(vec3 n){float a=6.28318*rnd(),z=2.*rnd()-1.,r=sqrt(max(0.,1.-z*z));return normalize(n+vec3(r*cos(a),r*sin(a),z)*.999);}
vec3 ball(){float a=6.28318*rnd(),z=2.*rnd()-1.,r=sqrt(max(0.,1.-z*z));return vec3(r*cos(a),r*sin(a),z)*pow(rnd(),.3333);}
float fres(float c,float f0){return f0+(1.-f0)*pow(1.-c,5.);}
vec3 wl(float l){ // rough CMF for a wavelength in nm, normalised over 400..700
  vec3 x=(vec3(l)-vec3(605.,540.,452.))/vec3(46.,40.,28.);vec3 c=exp(-.5*x*x);c.r+=.22*exp(-.5*pow((l-430.)/18.,2.));return c*vec3(2.55,2.95,4.1);}
vec4 render(vec2 fc){
  seed(fc,uFrame);for(int i=0;i<3;i++)rnd();
  vec2 uv=(fc-.5+vec2(rnd(),rnd()));vec3 ro,rd;cam(uv/uRes,ro,rd);
  vec3 T=vec3(1),L=vec3(0);float alpha=1.;bool in_=false,viaFloor=false,dk=false;
  for(int b=0;b<MAXB;b++){
    float t=0.;int id=-1;bool g=false;vec3 p=ro;
    for(int i=0;i<160;i++){p=ro+rd*t;vec2 s=map(p);float q=glass(p);if(in_)q=-q;float d=min(s.x,q);if(d<EPS){g=q<s.x;id=int(s.y+.5);break;}t+=d*STEPK;if(t>TMAX)break;}
    if(t>TMAX)id=-1;
#ifdef FLOOR
    float tf=rd.y<0.?(FLOOR-ro.y)/rd.y:-1.;
    if(tf>1e-3&&(id<0||tf<t)&&!in_){p=ro+rd*tf;float k=.20+.5*pow(1.+rd.y,5.);
      if(rnd()<k){rd=normalize(reflect(rd,vec3(0,1,0))+ball()*.035);T*=vec3(1.);}else{rd=cosH(vec3(0,1,0));T*=vec3(.985,.99,.995);}
      ro=p+vec3(0,.004,0);if(b==0||viaFloor)viaFloor=true;continue;}
#endif
    if(id<0){
      if(b==0){alpha=0.;
#ifdef FLOOR
        alpha=1.;L+=vec3(WHITEK);
#endif
      }else{
#ifdef FLOOR
        L+=T*((viaFloor)?vec3(WHITEK):dk?envD(rd):env(rd));
#else
        L+=T*(dk?envD(rd):env(rd));
#endif
      }break;}
    vec3 n=nrm(p,g);
    if(g){vec3 nn=in_?-n:n;float eta=in_?IOR:1./IOR;float c=clamp(-dot(rd,nn),0.,1.);vec3 rf=refract(rd,nn,eta);float F=.04+.96*pow(1.-(in_?sqrt(max(0.,1.-eta*eta*(1.-c*c))):c),5.);
      if(dot(rf,rf)<.01||rnd()<F){rd=reflect(rd,nn);ro=p+nn*EPS*3.;}else{rd=rf;ro=p-nn*EPS*3.;if(!in_)T*=GLASSTINT;in_=!in_;}
      continue;}
    if(dot(n,rd)>0.)n=-n;
    M m;m.e=vec3(0);mat(id,p,n,m);L+=T*m.e;dk=m.type>1.5&&m.type<2.5;float c=clamp(-dot(rd,n),0.,1.);viaFloor=false;
    if(m.type<.5||m.type>3.5){float F=m.type>3.5?0.:fres(c,.045);if(rnd()<F)rd=normalize(reflect(rd,n)+ball()*m.r);else{T*=m.a;rd=cosH(n);}}
    else if(m.type<1.5){T*=mix(m.a,vec3(1),pow(1.-c,5.));rd=normalize(reflect(rd,n)+ball()*m.r);}
    else if(m.type<2.5){ // compact disc: polycarbonate + aluminium + 1.6um grating
      vec3 rad=DISCRAD(p);if(rnd()<.05)rd=reflect(rd,n);
      else if(rnd()<.30){T*=vec3(.80,.83,.86)*m.a;rd=normalize(reflect(rd,n)+ball()*m.r);}
      else{float lam=mix(400.,700.,rnd());float o=rnd()<.62?1.:2.;if(rnd()<.5)o=-o;vec3 tg=normalize(cross(n,rad));vec3 v=reflect(rd,n);float a=dot(v,rad)+o*lam/1600.,bq=dot(v,tg);float z=1.-a*a-bq*bq;
        if(z<=0.){T*=0.;break;}rd=normalize(rad*a+tg*bq+n*sqrt(z)+ball()*.012);T*=wl(lam)*1.25*m.a;}}
    else{vec3 q=normalize(n+vec3(0,1,0)*(rnd()-.5)*.55*m.r*4.+ball()*.03);T*=m.a;rd=reflect(rd,q);if(dot(rd,n)<0.)rd=reflect(rd,n);}
    ro=p+n*EPS*3.;
    if(b>3){float q=max(T.r,max(T.g,T.b));if(rnd()>q)break;T/=max(q,1e-3);}
  }
  L=min(L,vec3(CLAMPL));return vec4(L*alpha,alpha);
}
