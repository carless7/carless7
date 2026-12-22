//TONE
vec4 tone(vec4 c){vec3 x=clamp(c.rgb,0.,1.);x=pow(x,vec3(1./2.2));float l=dot(x,vec3(.3,.59,.11));x=mix(vec3(l),x,1.22);return vec4(clamp(x,0.,1.),1.);}
//END
