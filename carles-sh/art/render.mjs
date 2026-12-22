// node render.mjs scene.frag out.png W H SPP [NAME=VAL defines...] [--tile=256] [--angle=gl]
// Progressive tiled GPU renderer: each sample is accumulated in a float buffer, then tone mapped by the scene's own tone().
import fs from 'node:fs';
import { chromium } from 'playwright';
import sharp from 'sharp';

const [file,out,W,H,SPP,...rest]=process.argv.slice(2); const w=+W,h=+H,spp=+SPP;
const opt=Object.fromEntries(rest.filter(a=>a.startsWith('--')).map(a=>a.slice(2).split('=')));
const defs=rest.filter(a=>!a.startsWith('--')).map(a=>{const[k,v]=a.split('=');return`#define ${k} ${v??1}`}).join('\n');
const dir=file.replace(/[^/\\]*$/,'');
const inc=s=>s.replace(/^#include "(.+)"$/gm,(_,f)=>inc(fs.readFileSync(dir+f,'utf8')));
const body=inc(fs.readFileSync(file,'utf8'));
const head='#version 300 es\nprecision highp float;precision highp int;\n'+defs+'\n';
const b=await chromium.launch({channel:'chrome',args:[`--use-angle=${opt.angle||'gl'}`,'--enable-gpu','--ignore-gpu-blocklist','--force_high_performance_gpu']});
const p=await b.newPage(); p.on('console',m=>console.log(m.text()));
const t0=Date.now();
const res=await p.evaluate(async({head,body,w,h,spp,tile})=>{
  const g=document.createElement('canvas').getContext('webgl2',{powerPreference:'high-performance'}); g.getExtension('EXT_color_buffer_float'); g.getExtension('EXT_float_blend');
  const sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw new Error(g.getShaderInfoLog(o)+'\n(header lines: '+head.split('\n').length+')');return o;};
  const prog=(f)=>{const q=g.createProgram();g.attachShader(q,sh(g.VERTEX_SHADER,'#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0,1);}'));g.attachShader(q,sh(g.FRAGMENT_SHADER,f));g.linkProgram(q);if(!g.getProgramParameter(q,g.LINK_STATUS))throw new Error(g.getProgramInfoLog(q));return q;};
  const t0=performance.now();
  const A=prog(head+'uniform vec2 uRes;uniform int uFrame;out vec4 fragOut;\n'+body+'\nvoid main(){fragOut=render(gl_FragCoord.xy);}');
  const B=prog(head+'uniform sampler2D uT;uniform float uN;out vec4 o;\n'+(body.match(/\/\/TONE([\s\S]*?)\/\/END/)||[])[1]+'\nvoid main(){vec4 c=texelFetch(uT,ivec2(gl_FragCoord.xy),0)/uN;o=tone(c);}');
  console.log('compiled',Math.round(performance.now()-t0)+'ms');
  const mk=(i,f,t)=>{const x=g.createTexture();g.bindTexture(g.TEXTURE_2D,x);g.texImage2D(g.TEXTURE_2D,0,i,w,h,0,f,t,null);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.NEAREST);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.NEAREST);const F=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,F);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,x,0);return[x,F];};
  g.bindVertexArray(g.createVertexArray());
  const [ta,fa]=mk(g.RGBA32F,g.RGBA,g.FLOAT),[tb,fb]=mk(g.RGBA8,g.RGBA,g.UNSIGNED_BYTE);
  g.bindFramebuffer(g.FRAMEBUFFER,fa);g.viewport(0,0,w,h);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);
  g.useProgram(A);g.uniform2f(g.getUniformLocation(A,'uRes'),w,h);const uf=g.getUniformLocation(A,'uFrame');
  g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE);g.enable(g.SCISSOR_TEST);const px=new Float32Array(4);
  for(let s=0;s<spp;s++){g.uniform1i(uf,s);for(let y=0;y<h;y+=tile)for(let x=0;x<w;x+=tile){g.scissor(x,y,tile,tile);g.drawArrays(g.TRIANGLES,0,3);g.flush();}
    g.readPixels(0,0,1,1,g.RGBA,g.FLOAT,px);await new Promise(r=>setTimeout(r,0));}
  g.disable(g.BLEND);g.disable(g.SCISSOR_TEST);g.bindFramebuffer(g.FRAMEBUFFER,fb);g.useProgram(B);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,ta);g.uniform1i(g.getUniformLocation(B,'uT'),0);g.uniform1f(g.getUniformLocation(B,'uN'),spp);g.drawArrays(g.TRIANGLES,0,3);
  const d=new Uint8Array(w*h*4);g.readPixels(0,0,w,h,g.RGBA,g.UNSIGNED_BYTE,d);const err=g.getError();if(err)console.log('GL error',err);
  let s='';for(let i=0;i<d.length;i+=32768)s+=String.fromCharCode.apply(null,d.subarray(i,i+32768));return btoa(s);
},{head,body,w,h,spp,tile:+(opt.tile||256)}).catch(e=>{console.log(String(e.message).slice(0,3000));return null;});
await b.close(); if(!res)process.exit(1);
await sharp(Buffer.from(res,'base64'),{raw:{width:w,height:h,channels:4}}).flip().png().toFile(out);
console.log(out,((Date.now()-t0)/1000).toFixed(1)+'s');
