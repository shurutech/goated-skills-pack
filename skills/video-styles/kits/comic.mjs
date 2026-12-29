// Comic kit. A scene is a function that draws SVG and emits timed moves; every move can carry a sound.
// In SVG and selectors "@" stands for the scene's own id prefix.
import fs from 'node:fs'; import {execFileSync} from 'node:child_process';
export const K={ink:'#0b2221',teal:'#0e3a39',mid:'#17514f',lite:'#2a716e',mint:'#8bdfdd',cream:'#fff6de',coral:'#f48f68',must:'#ffe394',skin:'#c58a60',skin2:'#a56a45',hair:'#1c1412',grey:'#b9ad90',red:'#c8402b',white:'#ffffff'};
const DOT={[K.coral]:'#d9693f',[K.must]:'#e0b83f',[K.mint]:'#4fb5b2',[K.mid]:'#0e3a39',[K.teal]:'#17514f',[K.ink]:'#123634',[K.cream]:'#eadfbd'};
export const ln=(w=9)=>`stroke="${K.ink}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const st=ln();
export const T=(x,y,t,size,{f=K.ink,o=0,a='middle',r=0,id=''}={})=>`<text ${id?`id="@${id}"`:''} x="${x}" y="${y}" text-anchor="${a}" font-size="${size}" fill="${f}" ${o?`stroke="${K.ink}" stroke-width="${o}" paint-order="stroke" stroke-linejoin="round"`:''} ${r?`transform="rotate(${r} ${x} ${y})"`:''}>${t}</text>`;
export const fit=(t,w,max)=>Math.min(max,Math.floor(w/(.77*String(t).length)));
export const g=(id,x,y,s,inner,r=0)=>`<g transform="translate(${x} ${y}) scale(${s}) rotate(${r})"><g id="@${id}">${inner}</g></g>`;
export const box=(x,y,w,h,f,r=0,sw=9)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${ln(sw)}/>`;
export const shade=(x,y,w,h,r=0)=>`<rect x="${x+16}" y="${y+18}" width="${w}" height="${h}" rx="${r}" fill="${K.ink}"/>`;
export const bg=c=>`<rect x="-60" y="-60" width="2040" height="1200" fill="${c}"/><rect x="-60" y="-60" width="2040" height="1200" fill="url(#@d${Object.keys(DOT).indexOf(c)})" opacity=".7"/>`;
export const poly=(p,c)=>`<path d="${p}" fill="${c}"/><path d="${p}" fill="url(#@d${Object.keys(DOT).indexOf(c)})" opacity=".7"/><path d="${p}" fill="none" ${ln(12)}/>`;
export const lines=(x,y,w,n,gap=34,c=K.grey,h=14)=>Array.from({length:n},(_,i)=>`<rect x="${x}" y="${y+i*gap}" width="${w-((i*53)%5)*w*.09}" height="${h}" rx="7" fill="${c}"/>`).join('');
export const sheet=(w=230,h=300,head=K.mint)=>`${shade(-w/2,-h/2,w,h)}${box(-w/2,-h/2,w,h,K.cream)}<circle cx="${-w/2+w*.2}" cy="${-h/2+w*.2}" r="${w*.1}" fill="${head}" ${ln(7)}/>${lines(-w/2+w*.38,-h/2+w*.13,w*.5,2,w*.13,K.grey,w*.05)}${lines(-w/2+w*.12,-h/2+w*.42,w*.76,Math.floor((h-w*.5)/(w*.15)),w*.15,K.grey,w*.05)}`;
export const env=(w=260,h=170,c=K.cream)=>`${shade(-w/2,-h/2,w,h)}${box(-w/2,-h/2,w,h,c)}<path d="M${-w/2} ${-h/2}L0 ${h*.12}L${w/2} ${-h/2}" fill="none" ${st}/>`;
export const burst=(r1,r2,n,f,t='',size=60,c=K.ink)=>`<polygon ${st} fill="${f}" points="${Array.from({length:n*2},(_,i)=>{const a=i*Math.PI/n,r=(i%2?r1:r2)*(1+((i*37)%11-5)/55);return `${(Math.cos(a)*r).toFixed(0)},${(Math.sin(a)*r*.8).toFixed(0)}`}).join(' ')}"/>${T(0,size*.36,t,size,{f:c})}`;
// Name first, then what it does: every part of the system is introduced with this card.
export const tag=(name,job,{w=0,c=K.must}={})=>{const W=w||Math.max(name.length*46+70,job.length*25+70);return `${shade(-W/2,-74,W,148)}${box(-W/2,-74,W,148,c)}${T(0,-4,name,fit(name,W-50,64))}${T(0,48,job,fit(job,W-40,36),{f:K.mid})}`};
export const bubble=(ls,{w=600,h=0,tail='l',size=70,c=K.white}={})=>{const H=h||ls.length*size*1.15+90,x=-w/2,y=-H/2,t=tail=='l'?`M${x+70} ${y+H-6}L${x-10} ${y+H+110}L${x+190} ${y+H-6}Z`:tail=='r'?`M${-x-70} ${y+H-6}L${-x+10} ${y+H+110}L${-x-190} ${y+H-6}Z`:'';
 return `${t?`<path d="${t}" fill="${c}" ${st}/>`:''}${box(x,y,w,H,c,44)}${t?`<path d="M${tail=='l'?x+80:-x-180} ${y+H-5}h100" stroke="${c}" stroke-width="13"/>`:''}${ls.map((l,i)=>T(0,y+45+size*.9+i*size*1.15,l.replace(/^!/,''),size,{f:l[0]=='!'?K.red:K.ink})).join('')}`};
export const win=(w,h,title,inner,c=K.cream)=>`${shade(-w/2,-h/2,w,h,16)}${box(-w/2,-h/2,w,h,c,16)}<path d="M${-w/2} ${-h/2+74}H${w/2}" ${st}/>${[0,1,2].map(i=>`<circle cx="${-w/2+40+i*38}" cy="${-h/2+38}" r="11" fill="${[K.coral,K.must,K.mint][i]}" ${ln(5)}/>`).join('')}${T(30,-h/2+51,title,34)}${inner}`;
export const db=(w=360,h=420,c=K.mint)=>`<path d="M${-w/2+16} ${-h/2+18}V${h/2+18}A${w/2} 60 0 0 0 ${w/2+16} ${h/2+18}V${-h/2+18}Z" fill="${K.ink}"/><path d="M${-w/2} ${-h/2}V${h/2}A${w/2} 60 0 0 0 ${w/2} ${h/2}V${-h/2}Z" fill="${c}" ${st}/>${[.33,.66].map(k=>`<path d="M${-w/2} ${-h/2+h*k}A${w/2} 60 0 0 0 ${w/2} ${-h/2+h*k}" fill="none" ${st}/>`).join('')}<ellipse cy="${-h/2}" rx="${w/2}" ry="60" fill="${K.cream}" ${st}/>`;
export const clock=(id,r=150,c=K.cream)=>`<circle cx="12" cy="14" r="${r}" fill="${K.ink}"/><circle r="${r}" fill="${c}" ${ln(12)}/>${Array.from({length:12},(_,i)=>`<path d="M0 ${-r*.86}V${-r*.72}" transform="rotate(${i*30})" ${ln(7)}/>`).join('')}<g id="@${id}-hh"><path d="M0 0V${-r*.45}" ${ln(14)}/></g><g id="@${id}-mh"><path d="M0 0V${-r*.68}" ${ln(9)}/></g><circle r="12" fill="${K.coral}" ${ln(5)}/>`;
export const note=(ls,c=K.cream)=>`<path d="M-126 14H142V290l-30 24l-30 -24l-30 24l-30 -24l-30 24l-30 -24l-30 24l-30 -24Z" fill="${K.ink}" opacity=".9"/><path d="M-140 0H128V276l-33 26l-34 -26l-33 26l-34 -26l-33 26l-34 -26l-33 26l-34 -26Z" fill="${c}" ${st}/><circle cx="-6" cy="24" r="16" fill="${K.coral}" ${ln(6)}/>${ls.map((l,i)=>T(-6,100+i*60,l.replace(/^!/,''),fit(l,250,50),{f:l[0]=='!'?K.red:K.ink})).join('')}`;
export const phone=(w,h,inner,c=K.cream)=>`${shade(-w/2,-h/2,w,h,46)}${box(-w/2,-h/2,w,h,K.ink,46)}${box(-w/2+22,-h/2+50,w-44,h-100,c,14,4)}${inner}`;
export const laptop=(w,h,inner,c=K.cream)=>`${box(-w/2,-h/2,w,h,K.ink,20)}${box(-w/2+24,-h/2+24,w-48,h-48,c,8,4)}${inner}<path d="M${-w/2-70} ${h/2}H${w/2+70}l-30 46H${-w/2-40}Z" fill="${K.grey}" ${st}/>`;
export const pin=(c=K.coral)=>`<path d="M0 0C-14 -44 -52 -64 -52 -106A52 52 0 0 1 52 -106C52 -64 14 -44 0 0Z" fill="${c}" ${st}/><circle cy="-106" r="19" fill="${K.cream}" ${ln(6)}/>`;
export const house=(name,job,c,{w=560,h=470}={})=>`<path d="M${-w/2+18} ${-h/2+18}h${w}v${h}h${-w}Z" fill="${K.ink}"/>${box(-w/2,-h/2,w,h,c)}<path d="M${-w/2-34} ${-h/2}L${-w/2+30} ${-h/2-90}H${w/2-30}L${w/2+34} ${-h/2}Z" fill="${K.cream}" ${st}/>${box(-w/2+34,-h/2+30,w-68,150,K.cream)}${T(0,-h/2+98,name,fit(name,w-110,62))}${T(0,-h/2+150,job,fit(job,w-100,36),{f:K.mid})}${[0,1].map(i=>box(-w/2+54+i*(w-228),20,120,110,K.must)).join('')}${box(-58,30,116,h/2-30,K.ink)}`;
export const hand=(skin=K.skin,sl=K.must)=>`<path d="M-1700 -58H-20V58H-1700Z" fill="${sl}" ${st}/><path d="M-30 -68H62C126 -68 132 104 62 108H-30Z" fill="${skin}" ${st}/><path d="M24 -62V0M58 -62V6M92 -46V8" ${ln(7)}/>`;
export const lock=(c=K.must)=>`<path d="M-44 -20V-60A44 44 0 0 1 44 -60V-20" fill="none" ${ln(26)}/><path d="M-44 -20V-60A44 44 0 0 1 44 -60V-20" fill="none" stroke="${K.grey}" stroke-width="11"/>${box(-72,-22,144,116,c,12)}<circle cy="30" r="13" fill="${K.ink}"/>`;
export const tick=(c=K.mint)=>`<circle r="44" fill="${c}" ${st}/><path d="M-20 2L-4 18L22 -14" fill="none" ${ln(13)}/>`;
export const cross=()=>`<circle r="44" fill="${K.coral}" ${st}/><path d="M-16 -16L16 16M16 -16L-16 16" ${ln(13)}/>`;
const HAIR={
 braid:[h=>`<path fill="${h}" ${st} d="M-118 -40C-130 -190 130 -190 118 -40C124 40 104 70 96 90L-96 90C-110 60 -122 30 -118 -40Z"/>`,h=>`<path fill="${h}" ${st} d="M-104 -20C-112 -160 112 -168 104 -20C84 -74 34 -98 -8 -104C-34 -76 -82 -66 -104 -20Z"/><path fill="${h}" ${st} d="M88 40C126 90 92 128 116 172C136 214 96 250 112 300C82 296 70 262 78 220C54 180 82 130 66 90Z"/><path fill="${K.must}" d="M78 262h40v20h-40z"/><circle cx="-98" cy="24" r="10" fill="${K.must}"/>`],
 bun:[h=>`<circle cx="0" cy="-168" r="56" fill="${h}" ${st}/><path fill="${h}" ${st} d="M-112 -20C-124 -176 124 -176 112 -20L96 40H-96Z"/>`,h=>`<path fill="${h}" ${st} d="M-104 -20C-112 -160 112 -160 104 -20C96 -84 50 -104 0 -104C-50 -104 -96 -84 -104 -20Z"/><g fill="none" ${ln(8)}><circle cx="-38" cy="-12" r="35"/><circle cx="40" cy="-12" r="35"/><path d="M-4 -14H6"/></g>`],
 short:[()=>'',h=>`<path fill="${h}" ${st} d="M-102 -6C-126 -90 -96 -164 -30 -156C10 -190 122 -164 104 -6C98 -52 84 -78 60 -88C20 -76 -40 -76 -76 -92C-92 -70 -98 -40 -102 -6Z"/><path d="M-70 60C-50 118 50 118 70 60" fill="none" stroke="${h}" stroke-width="20" stroke-linecap="round" opacity=".85"/>`],
 bob:[h=>`<path fill="${h}" ${st} d="M-126 70C-150 -190 150 -190 126 70C110 100 80 96 70 80H-70C-80 96 -110 100 -126 70Z"/>`,h=>`<path fill="${h}" ${st} d="M-106 4C-116 -160 116 -160 106 4C92 -46 70 -70 40 -78L-88 -62C-98 -40 -102 -20 -106 4Z"/>`],
 curly:[()=>'',h=>`<path fill="${h}" ${st} d="M-104 -20C-138 -40 -134 -92 -106 -98C-116 -142 -66 -168 -42 -148C-24 -182 34 -180 46 -148C78 -166 118 -134 106 -98C134 -88 138 -42 104 -20C102 -52 90 -72 72 -78C52 -62 30 -66 16 -80C-4 -62 -32 -64 -44 -80C-70 -76 -98 -56 -104 -20Z"/>`],
 cap:[()=>'',()=>`<path fill="${K.cream}" ${st} d="M-108 -62C-150 -130 -100 -196 -48 -180C-20 -222 60 -214 72 -176C132 -186 146 -110 106 -62Z"/><path fill="${K.cream}" ${st} d="M-108 -70L108 -70L104 -34L-104 -34Z"/>`]};
export const CAST={mina:{hair:'braid',top:K.coral},rosa:{hair:'bun',top:K.mint,hc:'#2a1a14'},omar:{hair:'short',top:K.must,skin:K.skin2},june:{hair:'bob',top:'#b5d99c',hc:'#4a2c22'},cook:{hair:'cap',top:K.mint,skin:K.skin2},waiter:{hair:'short',top:K.ink,hc:'#3a2a20'},anon:{hair:'short',top:K.grey},ravi:{hair:'short',top:'#c9a7d8',skin:'#8f5a38'},lena:{hair:'bob',top:'#c9a7d8',hc:'#2b1712'},theo:{hair:'curly',top:K.mint,skin:K.skin2},tara:{hair:'braid',top:'#b5d99c',skin:K.skin2}};
export const person=(id,{hair='short',top=K.coral,skin=K.skin,hc=K.hair}={})=>{const [b,f]=HAIR[hair],E=(x,p)=>`<ellipse cx="${x}" cy="-14" rx="21" ry="24" fill="#fff" ${ln(6)}/>`;
 return `<g id="@${id}">${b(hc)}<path fill="${top}" ${st} d="M-215 330C-212 190 -150 146 -62 132L62 132C150 146 212 190 215 330Z"/>${hair=='cap'?`<path fill="${K.cream}" ${st} d="M-90 330L-78 176L78 176L90 330Z"/>`:top==K.ink?`<path fill="${K.cream}" ${st} d="M-50 134L0 250L50 134Z"/><path fill="${K.coral}" ${ln(6)} d="M-34 150L34 186V150L-34 186Z"/>`:`<path fill="none" stroke="${K.cream}" stroke-width="12" d="M-62 134C-30 200 30 200 62 134"/>`}<g id="@${id}-h"><path fill="${skin}" ${st} d="M-40 60L-40 140C-20 172 20 172 40 140L40 60Z"/><path fill="${skin}" ${st} d="M-96 -30C-98 -128 98 -128 96 -30C94 52 46 104 0 104C-46 104 -94 52 -96 -30Z"/>
 <g id="@${id}-e">${E(-36)}${E(38)}<g id="@${id}-p"><circle cx="-34" cy="-10" r="12" fill="${K.hair}"/><circle cx="40" cy="-10" r="12" fill="${K.hair}"/><circle cx="-30" cy="-15" r="4" fill="#fff"/><circle cx="44" cy="-15" r="4" fill="#fff"/></g></g>
 <g id="@${id}-b" fill="none" stroke="${K.hair}" stroke-width="11" stroke-linecap="round"><path d="M-60 -52Q-38 -66 -16 -54"/><path d="M18 -54Q40 -66 62 -52"/></g><path d="M4 6Q14 26 0 30" fill="none" stroke="#7d4c2e" stroke-width="7" stroke-linecap="round"/><path id="@${id}-sm" opacity="0" d="M-34 46Q2 58 38 46Q28 92 2 92Q-24 92 -34 46Z" fill="#fff" ${ln(7)}/><ellipse id="@${id}-m" class="mo" cx="2" cy="60" rx="25" ry="15" fill="#5b1d1d"/>${f(hc)}</g></g>`};
const n2=x=>+x.toFixed(3);
export function parse(file){const S=[];for(const l of fs.readFileSync(file,'utf8').split('\n')){let m;if(m=l.match(/^### (\w+)/))S.push({key:m[1],items:[]});else if(S.length&&(m=l.match(/^([A-Z]+): (.+)/)))S.at(-1).items.push({who:m[1],text:m[2]})}return S}
export const dur=f=>+execFileSync('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',f]).toString();
export class Scene{
 constructor(key,len,L){this.key=key;this.len=len;this.lines=L;this.L=L.map(l=>l.t);this.E=L.map(l=>l.t+l.d);this.svg='';this.js='';this.fxs=[];this.shotn=0;this.busy={};this.last=null;this.seed=[...key].reduce((a,c)=>a*31+c.charCodeAt(0)|0,7)}
 rnd(a=1,b=0){this.seed=Math.abs(this.seed*16807%2147483647)||7;return b+(a-b)*this.seed/2147483647}
 w(i,word){const l=this.lines[i],k=l.text.toLowerCase().indexOf(word.toLowerCase());if(k<0)throw Error(`${this.key} line ${i}: no "${word}" in: ${l.text}`);return l.t+l.d*k/l.text.length} // when a word is said, by its place in the line
 add(s){this.svg+=s;return this}
 fx(f,t,gain=.45,rate=1,cut=1.6){this.fxs.push([n2(t),f,gain,rate,cut]);return this}
 e(s){this.js+=s+'\n';return this}
 q(id){return id.split(',').map(x=>'#@'+x).join(',')}
 pop(id,t,{o='50% 50%',f='pop',v=.4,r=1,d=.26,s=1}={}){if(f)this.fx(f,t,v,r);return this.e(`tl.fromTo("${this.q(id)}",{scale:0,transformOrigin:"${o}"},{scale:${s},duration:${d},ease:"back.out(1.7)"},${n2(t)});`)}
 slam(id,t,{v=.55,r=1.2,rot=0,f='impact-bass-2'}={}){if(f)this.fx(f,t+.1,v,r);return this.e(`tl.fromTo("${this.q(id)}",{scale:2.6,opacity:0,rotation:${rot-10},transformOrigin:"50% 50%"},{scale:1,opacity:1,rotation:${rot},duration:.2,ease:"power4.in"},${n2(t-.08)});`)}
 from(id,t,{x=0,y=0,r=0,d=.34,f='whoosh-short',v=.32,rate=1,ease='power4.out'}={}){if(f)this.fx(f,t,v,rate);if(t>.02)this.e(`gsap.set("${this.q(id)}",{opacity:0});tl.set("${this.q(id)}",{opacity:1},${n2(t)});`);return this.e(`tl.fromTo("${this.q(id)}",{x:${x},y:${y},rotation:${r},transformOrigin:"50% 50%"},{x:0,y:0,rotation:0,duration:${d},ease:"${ease}"},${n2(t)});`)}
 to(id,t,vars,d=.3,ease='power2.inOut'){return this.e(`tl.to("${this.q(id)}",${JSON.stringify({duration:d,ease,...vars})},${n2(t)});`)}
 set(id,vars){return this.e(`gsap.set("${this.q(id)}",${JSON.stringify(vars)});`)}
 show(id,t){return this.e(`tl.fromTo("${this.q(id)}",{opacity:0},{opacity:1,duration:.08},${n2(t)});`)}
 out(id,t){return this.to(id,t,{opacity:0},.15)}
 shake(id,t,a=10,n=7){return this.e(`tl.to("${this.q(id)}",{x:"+=${a}",duration:.04,yoyo:true,repeat:${n}},${n2(t)});`)}
 // A shot fills the frame. dir: where it comes from; "" cuts.
 shot(t,c,inner,dir='r'){const id='s'+this.shotn++;const M={r:'x:1980',l:'x:-1980',b:'y:1140',t:'y:-1140'};this.add(`<g id="@${id}" ${t>.02?'opacity="0"':''}>${bg(c)}<g id="@cam${this.shotn-1}">${inner}</g></g>`);(this.cams??=[]).push(t);
  if(t>.02){this.e(`tl.set("${this.q(id)}",{opacity:1},${n2(t)});`);if(dir){this.fx('whoosh-short',t,.3,.95);this.e(`tl.fromTo("${this.q(id)}",{${M[dir]}},{x:0,y:0,duration:.24,ease:"power4.out"},${n2(t)});`)}if(this.last)this.e(`tl.set("${this.q(this.last)}",{opacity:0},${n2(t+.3)});`)}this.last=id;return this}
 who(name,id,x,y,s,from=0,to=this.len){ // a cast member who breathes, looks around and blinks
  this.e(`tl.fromTo("#@${id}-h",{y:0},{y:5,duration:.8,ease:"sine.inOut",yoyo:true,repeat:${Math.max(1,Math.floor(this.len/.8)-1)}},0);`);
  for(let t=from+this.rnd(1.4,.5);t<to-.3;t+=this.rnd(3.6,1.7))this.e(`tl.to("#@${id}-e",{scaleY:.08,duration:.06,transformOrigin:"50% 50%",yoyo:true,repeat:1},${n2(t)});`);
  return `<g transform="translate(${x} ${y}) scale(${s})">${person(id,CAST[name])}</g>`}
 talk(id,i){const l=this.lines[i];(this.busy[id]??=[]).push([l.t,l.t+l.d]);const n=Math.floor(l.d/.16);this.e(`for(let i=0;i<${n};i++)tl.to("#@${id}-m",{scaleY:[1.1,.4,.85,.25,1.2,.55][i%6],duration:.08},${n2(l.t)}+i*.16);tl.to("#@${id}-m",{scaleY:.2,duration:.08},${n2(l.t+l.d)});`);return this}
 mood(id,t,m){const M={up:{b:{y:-13}},sad:{b:{y:4},m:{scaleX:.75,scaleY:.3}},happy:{b:{y:-9}},flat:{b:{y:0},m:{scaleX:1,scaleY:.2}},angry:{b:{y:9}}}[m];if(m=='happy'){const b=(this.busy[id]||[]).find(([a,z])=>t>=a-.3&&t<z),u=b?b[1]+.02:t;this.e(`tl.set("#@${id}-m",{opacity:0},${n2(u)});tl.set("#@${id}-sm",{opacity:1},${n2(u)});`)}for(const k in M)this.to(`${id}-${k}`,t,{...M[k],transformOrigin:'50% 50%'},.14);return this}
 look(id,t,x,y=0){return this.to(id+'-p',t,{x,y},.14)}
 spin(id,t,d,turns){this.e(`tl.fromTo("#@${id}-mh",{rotation:0,svgOrigin:"0 0"},{rotation:${360*turns},duration:${n2(d)},ease:"none"},${n2(t)});tl.fromTo("#@${id}-hh",{rotation:60,svgOrigin:"0 0"},{rotation:${60+30*turns},duration:${n2(d)},ease:"none"},${n2(t)});`);return this}
 html(){(this.cams||[]).forEach((t,i)=>{const z=(this.cams[i+1]??this.len)+.3,o=i%2;this.e(`tl.fromTo("#@cam${i}",{scale:${o?1.02:1}},{scale:${o?1:1.02},duration:${n2(z-t)},ease:"none",svgOrigin:"960 540"},${n2(Math.max(0,t))});`)});const s0=this.key,ids=[...this.svg.matchAll(/id="@([^"]+)"/g)].map(m=>m[1]),dup=ids.filter((x,i)=>ids.indexOf(x)!=i);if(dup.length)throw Error(this.key+' repeats ids: '+dup);for(const [,x] of this.js.matchAll(/#@([\w-]+)(?![\w-]*")?/g))if(!ids.includes(x)&&!/\$|-$/.test(x)&&!ids.some(y=>y.startsWith(x)))throw Error(this.key+' moves missing id '+x);const P=this.key+'-',r=x=>x.replaceAll('@',P),cols=Object.keys(DOT);
  return `<template>
<style>#root{position:absolute;inset:0;overflow:hidden;background:${K.ink}}#root svg{position:absolute;inset:0}#root text{font-family:"Archivo Black",sans-serif;font-weight:900}</style>
<div id="root" data-composition-id="${this.key}" data-width="1920" data-height="1080" data-layout-allow-overlap data-layout-allow-overflow data-layout-allow-occlusion>
<svg viewBox="0 0 1920 1080" width="1920" height="1080"><defs>${cols.map((c,i)=>`<pattern id="${P}d${i}" width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><circle cx="13" cy="13" r="7" fill="${DOT[c]}"/></pattern>`).join('')}</defs>
${r(this.svg)}</svg></div>
<script>{const tl=gsap.timeline({paused:true});gsap.set('[data-composition-id="${s0}"] .mo',{scaleY:.2,transformOrigin:"50% 50%"});
${r(this.js)}window.__timelines=window.__timelines||{};window.__timelines["${this.key}"]=tl;}</script>
</template>
`}}
// Lays the lines on a clock, runs each scene function, writes the project, cues, effects, captions and chapters.
export function build(dir,scenes,chapters,{lead=.4,gap=.32,tail=.55,only}={}){
 const S=parse(`${dir}/script.md`);let t0=0;const cues=[],fx=[],hosts=[],vtt=[],marks=[];fs.mkdirSync(`${dir}/compositions`,{recursive:true});
 const stamp=x=>new Date(x*1000).toISOString().slice(11,23);
 for(const {key,items} of S){let t=lead,n=0;const L=[];items.forEach((it,i)=>{if(it.who=='PAUSE'){t+=+it.text;return}const f=`${key}_${i}.wav`,d=dur(`${dir}/assets/vo/${f}`);L.push({t,d,text:it.text,who:it.who,f});t+=d+gap});
  const len=Math.ceil((t-gap+tail)*30)/30;if(!scenes[key])throw Error('no scene '+key);
  const s=new Scene(key,len,L);scenes[key](s);fs.writeFileSync(`${dir}/compositions/${key}.html`,s.html());
  if(chapters[key])marks.push({t:n2(t0),title:chapters[key]});
  for(const l of L){cues.push({file:l.f,start:n2(t0+l.t),end:n2(t0+l.t+l.d),key,who:l.who,text:l.text});vtt.push([t0+l.t,t0+l.t+l.d,l])}
  for(const f of s.fxs)fx.push([n2(t0+f[0]),...f.slice(1)]);
  hosts.push({key,t:Math.floor(t0*1000)/1000,len});t0+=len}
 hosts.forEach((h,i)=>h.len=n2((hosts[i+1]?.t??n2(t0))-h.t)); // no gap between scenes, or a frame falls through it
 const FILM=n2(t0);
 fs.writeFileSync(`${dir}/index.html`,`<!doctype html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=1920, height=1080"><script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script><style>*{margin:0;box-sizing:border-box}html,body{width:1920px;height:1080px;overflow:hidden;background:${K.ink}}#main{position:absolute;inset:0;overflow:hidden}.clip{position:absolute;inset:0}</style></head><body>
<div id="main" data-composition-id="main" data-start="0" data-duration="${FILM}" data-width="1920" data-height="1080">
${hosts.map(h=>`<div id="h-${h.key}" class="clip" data-composition-id="${h.key}" data-composition-src="compositions/${h.key}.html" data-start="${h.t}" data-duration="${h.len}" data-track-index="1" data-track-kind="graphics"></div>`).join('\n')}
<audio id="mix" src="assets/narration/film.wav" data-start="0" data-duration="${FILM}" data-volume="1" data-track-index="10"></audio></div>
<script>window.__timelines=window.__timelines||{};window.__timelines["main"]=gsap.timeline({paused:true});</script></body></html>`);
 const sfx=process.env.SFX||`${process.env.HOME}/.agents/skills/media-use/audio/assets/sfx`;fs.mkdirSync(`${dir}/assets/sfx`,{recursive:true});for(const n of new Set(fx.map(f=>f[1])))fs.copyFileSync(`${sfx}/${n}.mp3`,`${dir}/assets/sfx/${n}.mp3`);
 fs.writeFileSync(`${dir}/narration_cues.json`,JSON.stringify({film:FILM,cues,fx,hosts,marks},null,0));
 const fixt=x=>x.replaceAll('A P I','API').replaceAll('P D F','PDF').replaceAll('H R','HR').replaceAll('A I','AI'); // spelled out for the voice, normal in the captions
 const NAME={NARR:'',MINA:'Mina: ',ROSA:'Rosa: ',OMAR:'Omar: ',LENA:'Lena: ',THEO:'Theo: '};let out='WEBVTT\n\n';
 for(const [a,b,l] of vtt){const parts=fixt(l.text).split(/(?<=[.?!])\s+/).map(x=>x.trim()).flatMap(x=>{const w=x.split(' ');if(x.length<=84)return[x];const h=Math.ceil(w.length/2);return[w.slice(0,h).join(' '),w.slice(h).join(' ')]});const tot=parts.join('').length;let c=a;parts.forEach((p,i)=>{const e=c+(b-a)*p.length/tot;out+=`${stamp(c)} --> ${stamp(e)}\n${i?'':NAME[l.who]}${p}\n\n`;c=e})}
 fs.writeFileSync(`${dir}/captions.vtt`,out);fs.writeFileSync(`${dir}/hyperframes.json`,'{}');fs.writeFileSync(`${dir}/meta.json`,JSON.stringify({id:dir,name:dir}));
 console.log(`${dir}: ${hosts.length} scenes, ${(FILM/60).toFixed(2)} min, ${fx.length} effects`);return {FILM,hosts}}
