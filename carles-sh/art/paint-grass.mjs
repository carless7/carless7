// node paint-grass.mjs: paints blades, daisies and dew over out/meadow.png -> out/backdrop.png, and the corner tuft -> out/tuft.png
import fs from 'node:fs';
import { chromium } from 'playwright';
const meadow='data:image/png;base64,'+fs.readFileSync('out/meadow.png').toString('base64');
const b=await chromium.launch({channel:'chrome'});const p=await b.newPage();p.on('console',m=>console.log(m.text()));p.on('pageerror',e=>console.log(String(e)));
const out=await p.evaluate(async(meadow)=>{
  let sd=7;const R=()=>{sd|=0;sd=sd+0x6D2B79F5|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
  const mix=(a,b,t)=>a+(b-a)*t, col=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t)), css=(c,a=1)=>`rgba(${c.map(v=>Math.round(Math.max(0,Math.min(255,v)))).join(',')},${a})`;
  const wob=(x,y)=>.5+.25*Math.sin(x*.011+y*.02+1.3)+.25*Math.sin(x*.0047-y*.031+4.);
  // one blade: tapered, bent, two-tone along the midrib
  const blade=(g,x,y,h,w,lean,bend,dark,light,shine)=>{const tx=x+lean*h,ty=y-h*(1-.22*Math.abs(bend)),mx=x+lean*h*.25+bend*h*.0,my=y-h*.62;
    const cx=x+(lean-bend)*h*.45,cy=y-h*.70;const nx=w/2;
    const gr=g.createLinearGradient(x,y,tx,ty);gr.addColorStop(0,css(col(dark,[10,50,6],.45)));gr.addColorStop(.45,css(dark));gr.addColorStop(1,css(light));
    g.fillStyle=gr;g.beginPath();g.moveTo(x-nx,y);g.quadraticCurveTo(cx-nx*.9,cy,tx,ty);g.quadraticCurveTo(cx+nx*.9,cy,x+nx,y);g.fill();
    if(w>3.2){const g2=g.createLinearGradient(x,y,tx,ty);g2.addColorStop(0,css(light,0));g2.addColorStop(.35,css(col(light,[255,255,190],.25),.55*shine));g2.addColorStop(1,css([250,255,200],.75*shine));g.fillStyle=g2;g.beginPath();g.moveTo(x-nx*.75,y);g.quadraticCurveTo(cx-nx*.72,cy,tx,ty);g.quadraticCurveTo(cx-nx*.02,cy,x,y);g.fill();}
    if(w>9){g.strokeStyle=css([225,255,150],.35*shine);g.lineWidth=w*.045;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(cx,cy,tx,ty);g.stroke();}
    return t=>{const a=1-t;return[a*a*x+2*a*t*cx+t*t*tx,a*a*y+2*a*t*cy+t*t*ty];};};
  const daisy=(g,x,y,r,tilt)=>{g.save();g.translate(x,y);g.rotate((R()-.5)*.5);g.scale(1,tilt);const n=15+Math.floor(R()*4);
    for(let k=0;k<2;k++)for(let i=0;i<n;i++){g.save();g.rotate((i+k*.5)/n*6.283+R()*.08);const l=r*(k?.94:1)*(.92+R()*.12);const q=g.createLinearGradient(0,0,l,0);q.addColorStop(0,k?'#dfe9f3':'#c3d3e6');q.addColorStop(.5,'#fff');q.addColorStop(1,k?'#fff':'#eaf1f8');g.fillStyle=q;g.beginPath();g.ellipse(l*.58,0,l*.44,l*.125,0,0,7);g.fill();g.restore();}
    const c=g.createRadialGradient(-r*.08,-r*.1,0,0,0,r*.29);c.addColorStop(0,'#fff3a0');c.addColorStop(.45,'#ffcf1c');c.addColorStop(1,'#d98500');g.fillStyle=c;g.beginPath();g.arc(0,0,r*.28,0,7);g.fill();g.restore();};
  const drop=(g,x,y,r,sq=1)=>{g.save();g.translate(x,y);g.scale(1,sq);
    g.beginPath();g.arc(0,0,r,0,7);g.save();g.clip();
    const v=g.createLinearGradient(0,-r,0,r);v.addColorStop(0,'rgba(40,120,20,.75)');v.addColorStop(.42,'rgba(120,205,70,.45)');v.addColorStop(.62,'rgba(190,240,255,.65)');v.addColorStop(1,'rgba(235,255,255,.95)');g.fillStyle=v;g.fillRect(-r,-r,2*r,2*r);
    const e=g.createRadialGradient(0,0,r*.62,0,0,r);e.addColorStop(0,'rgba(0,60,40,0)');e.addColorStop(.8,'rgba(0,70,60,.28)');e.addColorStop(1,'rgba(0,50,50,.72)');g.fillStyle=e;g.fillRect(-r,-r,2*r,2*r);
    const c=g.createRadialGradient(r*.25,r*.52,0,r*.25,r*.52,r*.62);c.addColorStop(0,'rgba(255,255,255,.95)');c.addColorStop(.45,'rgba(230,255,240,.45)');c.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=c;g.fillRect(-r,-r,2*r,2*r);g.restore();
    g.save();g.translate(-r*.36,-r*.42);g.rotate(-.7);const s=g.createRadialGradient(0,0,0,0,0,r*.36);s.addColorStop(0,'rgba(255,255,255,1)');s.addColorStop(.6,'rgba(255,255,255,.92)');s.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=s;g.scale(1,.58);g.beginPath();g.arc(0,0,r*.36,0,7);g.fill();g.restore();
    g.fillStyle='rgba(255,255,255,.9)';g.beginPath();g.arc(-r*.02,-r*.66,r*.07,0,7);g.fill();g.restore();};
  const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')];};
  const res={};
  { // backdrop
    const im=new Image();im.src=meadow;await im.decode();const W=1920,H=1200,[c,g]=cv(W,H);g.drawImage(im,0,0);const y0=790;let y=y0;
    const fl=[];
    while(y<H+110){const s=(y-y0)/(H-y0),h=5+88*Math.pow(s,1.25),w=1.1+7.2*Math.pow(s,1.2),step=w*mix(1.5,.95,Math.min(1,s));
      for(let x=-20;x<W+20;x+=step*(.6+R()*.8)){const v=Math.max(0,Math.min(1,wob(x,y)+(R()-.5)*.55));const d=col([44,118,10],[92,170,22],v),l=col([120,200,30],[196,240,70],v);const a=Math.min(1,.25+s*4);g.globalAlpha=a;blade(g,x,y+R()*h*.2,h*(.65+R()*.7),w*(.7+R()*.6),(R()-.42)*.55,(R()-.5)*.9,d,l,.55+R()*.4);}
      g.globalAlpha=1;
      if(s>.05){const n=R()<.55?1:0;for(let i=0;i<n;i++){const side=R()<.5;const x=side?R()*430:W-R()*430;fl.push([y,()=>{const r=3+19*Math.pow(s,1.1)*(.8+R()*.4),hh=h*(1.05+R()*.35);blade(g,x,y,hh,w*.6,.05,.1,[60,130,20],[120,190,50],.4);daisy(g,x+.05*hh,y-hh,r,.55+R()*.4);}]);}}
      while(fl.length&&fl[0][0]<=y)fl.shift()[1]();
      y+=1.6+10*Math.pow(s,1.1);}
    const f=g.createLinearGradient(0,y0,0,y0+130);res.meadow=c.toDataURL('image/png');}
  { // corner tuft for the header, transparent, 2x
    const W=860,H=560,[c,g]=cv(W,H);const cr=[];
    for(let i=0;i<620;i++){const u=Math.pow(R(),1.7),x=u*W*.96-20,k=1-u;const h=mix(60,330,Math.pow(k,1.5))*(.55+R()*.6),w=mix(5,15,k)*(.6+R()*.7),v=R();cr.push([h,()=>blade(g,x,H+6,h,w,(R()-.30)*.62,(R()-.35)*1.0,col([34,104,8],[84,164,18],v),col([112,196,26],[202,244,84],v),.6+R()*.4)]);}
    cr.sort((a,b)=>b[0]-a[0]);cr.forEach(q=>q[1]());
    // hero blades with dew
    const H1=blade(g,70,H+10,560,36,.78,.95,[58,142,12],[178,234,62],1),H2=blade(g,24,H+10,500,30,.30,.45,[44,126,10],[160,226,52],1),H3=blade(g,190,H+10,330,26,.95,1.0,[66,150,16],[190,240,80],1);
    for(let i=0;i<150;i++){const u=Math.pow(R(),1.5),x=u*W*.9-10,k=1-u;blade(g,x,H+6,mix(40,170,k)*(.6+R()*.6),mix(5,13,k)*(.6+R()*.7),(R()-.35)*.8,(R()-.4)*1.1,col([40,116,8],[90,172,20],R()),col([130,206,30],[210,246,90],R()),1);}
    const at=(f,t,r,dy=0,sq=.94)=>{const[a,b]=f(t);drop(g,a,b-r*.55+dy,r,sq);};
    at(H1,.80,31);at(H1,.63,16);at(H1,.93,12);at(H2,.70,19);at(H2,.88,10);at(H3,.78,17);at(H3,.58,9);
    for(const[x,y,r]of[[470,468,23],[600,508,17],[330,430,15]]){blade(g,x,H+4,H-y,3.4,.02,.05,[60,130,20],[120,190,50],.5);daisy(g,x+4,y,r*1.35,.78);}
    res.tuft=c.toDataURL('image/png');}
  return res;},meadow);
for(const k in out)fs.writeFileSync(`out/${k==='meadow'?'backdrop':k}.png`,Buffer.from(out[k].split(',')[1],'base64'));
await b.close();console.log('painted');
