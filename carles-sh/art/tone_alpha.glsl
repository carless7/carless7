//TONE
vec4 tone(vec4 c){float a=clamp(c.a,0.,1.);if(a<.002)return vec4(0);vec3 x=max(c.rgb/a,0.);x=x*(1.+x*.12)/(1.+x*.28);x=pow(x,vec3(1./2.2));float l=dot(x,vec3(.3,.59,.11));x=mix(vec3(l),x,1.25);return vec4(clamp(x,0.,1.),a);}
//END
