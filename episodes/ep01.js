// EP 1 — "3 years of training" : Bop masters the impossible jump. Slab took the bridge.
import {THREE,Stage,makeBop,makeSlab,makeDuck,box,at,sign,mat,canvasTex,seg,lerp,ease,mix3,rnd,clamp,outBack,lip,retime,makeLava,makeEmbers} from '/src/engine.js';
export const duration=46.3;const STORY=28;
// [video time, story time]: stretches the action so the narrator has room to land each joke
const Q=retime([[0,0],[2.5,1.75],[3.8,3.4],[5.05,4.65],[6.5,4.7],[7.1,5.2],[8.2,5.98],[8.5,6.28],[8.7,6.5],[10.4,6.54],[10.8,7],[11.8,8.02],[12.6,8.5],[13.15,9.1],[14.8,9.2],[15.16,9.56],[15.6,10],[17.6,10.4],[18.2,11],[22.6,13],[24.3,14.5],[25.15,15.35],[26.95,16.4],[28.8,18.2],[30.5,19.6],[31.4,20.5],[33.7,22.2],[39.2,24],[41.2,25.3],[41.45,25.55],[42.85,26.95],[46.3,28]]);
const A=[[3.4,1],[5.2,212],[7.0,4812],[9.2,9998],[10.4,9999]];
// Spoken lines, in video time. `cut` stops a line short; `big` lines have their own large caption.
export const lines=[
 {t:.05,who:'narrator',text:'This boy trained three long years... for one jump.',speed:.9,big:1},
 {t:3.9,who:'narrator',text:"What he didn't know... would ruin his entire life.",speed:.95},
 {t:7.2,who:'bop',text:'I got this, I got th-',say:'I got this, I got this.',cut:8.2,speed:1.3},
 {t:8.65,who:'narrator',text:'He did not have this.',speed:.9},
 {t:11.8,who:'bop',text:'I did it!',speed:1},
 {t:13.0,who:'narrator',text:'He did not, in fact, do it.',speed:.95},
 {t:15.55,who:'narrator',text:"We don't talk about that one.",speed:1},
 {t:17.75,who:'narrator',text:'But on attempt nine thousand, nine hundred and ninety-nine... the boy flew.',speed:1,numbers:1},
 {t:22.68,who:'bop',text:"Yes! I'm a legend!",speed:1,big:1},
 {t:25.2,who:'slab',text:'Oh. Hey, man.',speed:.92,big:1},
 {t:27.05,who:'bop',text:'Wait... how did you get here?!',speed:1,big:1},
 {t:28.9,who:'slab',text:'I took the bridge.',speed:.92,big:1},
 {t:31.2,who:'narrator',text:'There was always... a bridge.',speed:.9},
 {t:34.75,who:'narrator',text:"If you feel his pain, subscribe. It's free. Unlike his therapy.",speed:.95},
 {t:39.3,who:'slab',text:'Huh. What does this do?',speed:.95,big:1},
 {t:41.5,who:'system',text:'All progress deleted.',speed:1.1,big:1},
 {t:43.0,who:'narrator',text:'Comment "bridge". Somebody has to tell him.',speed:.95}];
const storyEvents=[
 {t:0,type:'music',to:14.45,style:'hype'},{t:16.0,type:'music',to:22.15,style:'lounge'},
 {t:1.75,type:'whoosh'},
 {t:3.4,type:'pop'},{t:3.95,type:'jump'},{t:4.4,type:'splat'},{t:4.75,type:'slide',d:.35},{t:5.0,type:'sizzle'},
 {t:5.2,type:'pop'},{t:5.75,type:'jump'},{t:5.98,type:'bonk'},{t:6.25,type:'splat'},{t:6.6,type:'slide',d:.4},
 {t:7.0,type:'pop'},{t:7.5,type:'jump'},{t:8.02,type:'land'},{t:8.1,type:'ding'},{t:8.55,type:'slip'},{t:9.0,type:'sizzle'},
 {t:9.2,type:'pop'},{t:9.55,type:'splat'},
 {t:10.4,type:'pop'},{t:11.0,type:'slowmo',d:4.2},{t:12.0,type:'whoosh'},{t:13.0,type:'land'},{t:13.05,type:'win'},
 {t:14.45,type:'scratch'},{t:14.75,type:'slurp'},
 {t:19.6,type:'whoosh'},{t:20.3,type:'quack'},{t:21.3,type:'quack'},
 {t:22.25,type:'crickets',d:.9},{t:25.3,type:'click'},{t:25.55,type:'alarm'},{t:26.75,type:'poof'},{t:27.1,type:'pop'}];
export const events=[...storyEvents.map(e=>({...e,t:Q.inv(e.t),...(e.to?{to:Q.inv(e.to)}:{})})),{t:34.7,type:'music',to:41.2,style:'lounge'},{t:35.3,type:'pop'},{t:36.35,type:'click'},{t:36.45,type:'ding'},{t:43.05,type:'music',to:46.25,style:'lounge'}];
export function build(){
 const S=new Stage(),sc=S.scene;S.sky('#2f4fd8','#ffb07a');
 // lava
 const lava=makeLava();lava.position.y=-4.6;sc.add(lava);const embers=makeEmbers();sc.add(embers);const glow=new THREE.PointLight(0xff5a1a,70,12,1.8);glow.position.set(0,-3.2,1.2);sc.add(glow);
 // platforms
 const plat=(x0,x1,z0,z1,c,c2)=>{const g=new THREE.Group(),w=x1-x0,d=z1-z0;g.add(at(box(w,.5,d,c,.1),(x0+x1)/2,-.25,(z0+z1)/2),at(box(w-.3,5,d-.3,c2,.1),(x0+x1)/2,-2.9,(z0+z1)/2));g.add(at(box(w-.2,.1,.06,mat(c,{emissive:c,emissiveIntensity:.5}),.02),(x0+x1)/2,-.33,z1+.01));for(let i=0;i<w/1.3;i++)g.add(at(box(.9,4.2,.1,mat(c2,{roughness:.35}),.05),x0+.75+i*1.3,-3,z1-.13));for(let i=0;i<w/1.45;i++)for(let j=0;j<d/1.45;j++)g.add(at(box(1.36,.08,1.36,mat(c,{roughness:.3}),.03),x0+.78+i*1.45,.0,z0+.78+j*1.45));sc.add(g)};
 plat(-7,-2,-7.4,1.6,0x36c9ff,0x2670c9);plat(2,11,-7.4,1.6,0xffd23f,0xd98a1f);
 // wall hiding the bridge, spanning the gap
 const wall=new THREE.Group();const wc=[0x6a45e0,0x7a55f0,0x5d3bd0,0x8460f5];for(let i=0;i<9;i++)for(let j=0;j<6;j++){const q=rnd(i*7+j*13),dz=q>.6?.12:q<.2?-.1:0;wall.add(at(box(1.42,1.42,.5,mat(wc[Math.floor(q*3.99)],{roughness:.4+q*.3}),.1),-6+i*1.5,-3.6+j*1.5,-2.2+dz));if(q>.72)wall.add(at(box(.7,.7,.12,mat(0x9d80ff,{roughness:.3}),.06),-6+i*1.5,-3.6+j*1.5,-1.86))}for(const x of[-3.75,3.75]){wall.add(at(box(.3,.8,.25,0x2b2350,.06),x,2.6,-1.85),at(box(.2,.56,.2,mat(0xffe2a0,{emissive:0xffb040,emissiveIntensity:3}),.06),x,2.6,-1.76));}wall.add(at(box(13.6,.3,.8,0x3a2590,.08),0,4.75,-2.2));wall.add(at(box(13.4,8.9,.2,0x4a2fb8,.02),0,.12,-2.42));sc.add(wall);
 const s1=at(sign(3.4,1.35,['LEVEL 999','IMPOSSIBLE'],{bg:'#ff3d5e',fg:'#fff',glow:.35}),0,3.75,-1.85);sc.add(s1);
 // hammer
 const hammer=at(new THREE.Group(),0,8.4,0);hammer.add(at(box(.24,5.6,.24,0xe8e8f5,.06),0,-2.8,0),at(box(2.2,1.3,1.3,0xff3d5e,.18),0,-6,0),at(box(.3,1.4,1.4,0xffffff,.08),-.6,-6,0),at(box(.3,1.4,1.4,0xffffff,.08),.6,-6,0));sc.add(hammer);
 // bridge behind wall
 const br=new THREE.Group();br.add(at(box(6,.35,2.6,0xff8ec7,.08),0,.02,-5.2));for(let i=0;i<9;i++)br.add(at(box(.5,.05,2.2,0xffffff,.02),-2.6+i*.65,.21,-5.2));
 for(const z of[-6.45,-3.95]){br.add(at(box(6.4,.16,.16,0xffd23f,.05),0,1.05,z));for(let i=0;i<6;i++)br.add(at(box(.16,1,.16,0xffffff,.04),-3+i*1.2,.6,z))}
 const bs=at(sign(4.2,1.5,['BRIDGE','(FREE)'],{bg:'#2fe07a',fg:'#10331f',glow:.45}),0,2.7,-6.6);bs.rotation.x=-.35;br.add(bs);for(const s of[-1,1])br.add(at(box(.18,2.6,.18,0xffffff,.05),s*1.7,1.2,-6.75));
 for(const s of[-1,1])for(const z of[-4.4,-6]){const p=at(new THREE.Group(),s*3.6,0,z);p.add(at(box(.6,.5,.6,0xb5653a,.08),0,.25,0),at(box(.75,.75,.75,0x3fd06a,.16),0,.85,0));br.add(p)}sc.add(br);
 // floating islands
 for(let i=0;i<9;i++){const x=(i%2?1:-1)*(9+rnd(i)*14),y=-1+rnd(i+20)*13,z=-16-rnd(i+40)*18;sc.add(at(box(3,.8,3,[0x6fe06a,0xff8ec7,0x36c9ff][i%3],.15),x,y,z),at(box(2,1.4,2,0x9a6b4a,.2),x,y-1,z))}
 for(let i=0;i<7;i++)for(let j=0;j<3;j++)sc.add(at(box(2.6-j*.5,1,1.4,mat(0xffffff,{emissive:0xffffff,emissiveIntensity:.35}),.3),-20+i*7+j*1.4,9+rnd(i+60)*7+(j%2)*.5,-32));
 // Slab's corner
 const chair=at(new THREE.Group(),5.6,0,-.5);chair.add(at(box(1.35,.2,1.2,0x2fd0c0,.07),0,.5,0),at(box(1.35,1.5,.2,0x2fd0c0,.07),0,1.1,-.6));for(const x of[-.55,.55])for(const z of[-.45,.45])chair.add(at(box(.12,.5,.12,0xffffff,.03),x,.25,z));sc.add(chair);
 const um=at(new THREE.Group(),6.75,0,-1);um.add(at(box(.12,4,.12,0xffffff,.04),0,2,0));for(let i=0;i<5;i++)um.add(at(box(.62,.2,3-Math.abs(i-2)*.5,i%2?0xffffff:0xff5a7a,.06),(i-2)*.6,4-Math.abs(i-2)*.13,0));sc.add(um);
 const ped=at(new THREE.Group(),4.35,0,.35);ped.add(at(box(.7,.85,.7,0x4a4568,.08),0,.42,0));const btn=at(box(.46,.22,.46,mat(0xff2a3c,{emissive:0xff0022,emissiveIntensity:.35}),.08),0,.94,0);ped.add(btn);const ds=at(sign(1.15,.5,['DO NOT','PRESS'],{px:220}),0,.45,.38);ped.add(ds);sc.add(ped);
 const cup=new THREE.Group();cup.add(at(box(.24,.36,.24,0xff9a1f,.05),0,0,0),at(box(.05,.4,.05,0xffffff,.01),.04,.3,0));
 const bop=makeBop(),slab=makeSlab(),duck=makeDuck();sc.add(bop.root,slab.root,duck);slab.arms[0].add(cup);cup.position.set(0,-.72,.12);cup.rotation.x=1.3;
 // particles
 const parts=[...Array(70)].map((_,i)=>{const m=box(.16,.16,.05,[0xffd23f,0xff5a7a,0x36c9ff,0x2fe07a,0xffffff][i%5],.02);m.castShadow=false;sc.add(m);return m});
 const drops=[...Array(26)].map((_,i)=>{const m=box(.28,.28,.28,mat(i%2?0xffc23a:0xff6a1f,{emissive:0xff5a00,emissiveIntensity:.6}),.05);sc.add(m);return m});
 const burst=(arr,t,x,y,z,v,up,g)=>arr.forEach((m,i)=>{m.visible=t>=0&&t<2.2;if(!m.visible)return;const a=rnd(i+3)*6.283,s=v*(.4+rnd(i+50));m.position.set(x+Math.cos(a)*s*t,y+up*(.6+rnd(i+90)*.7)*t-g*t*t,z+Math.sin(a)*s*t*.6);m.rotation.set(t*7*rnd(i),t*9*rnd(i+7),t*5);});
 const arc=(k,x0,x1,h,y0=0,y1=0)=>[lerp(x0,x1,k),lerp(y0,y1,k)+4*h*k*(1-k)];
 const slabSit=(t,f={},o={})=>{slab.put(5.6,.05,-.35,0);slab.sit({al:[-1.35,.05],ar:[-.5,.1],...o});slab.face.set({lid:.45,mouth:'flat',stache:1,...f,talk:lip('slab',now)})};
 const start=(t)=>{bop.put(-2.75,0,0,.25).idle(t*2.2,{al:[Math.sin(t*50)*.05,.15],ar:[Math.sin(t*50+1)*.05,.15]});bop.face.set({size:1.05,px:.35,py:.3,mouth:'teeth',brow:-.6,sweat:1})};
 const hookCam=(t)=>S.look([-1.2,2.1,6.3-t*.35],[-2.35,1.75,0],42);
 const setB=bop.face.set.bind(bop.face);let now=0;bop.face.set=o=>setB({...o,talk:lip('bop',now)});
 return T=>{const t=Q.at(T);now=T;
  lava.material.uniforms.t.value=T;embers.tick(T);hammer.rotation.z=Math.sin((t-.55)*2.6)*.85;duck.visible=false;parts.forEach(p=>p.visible=false);drops.forEach(p=>p.visible=false);btn.position.y=.94;slabSit(t);
  let red=0,white=0;if(t>14.5&&t<26.95)hammer.rotation.z=-1.15;if(t>=26.95)hammer.rotation.z=Math.sin((t-STORY-.55)*2.6)*.85;
  const wide=(z=13.6,sh=0)=>S.look([1.2,3.4,z],[.1,1.75,0],50,0,sh,t);
  if(t<1.75){start(t);hookCam(t)}
  else if(t<3.4){const k=ease(seg(t,1.75,2.15));start(t);bop.face.set({size:1.1,px:.5,mouth:'o',brow:-.6,sweat:1});const z=lerp(5.7,13.6,k);S.look([lerp(-1.2,1.2,k),lerp(2.1,3.4,k),z],mix3([-2.35,1.75,0],[.1,1.75,0],k),lerp(42,50,k))}
  else if(t<5.2){const u=t-3.4;hammer.rotation.z=.8;wide(12.6);
   if(u<.55){bop.put(lerp(-5.2,-2.2,u/.55),0,0,1.35).run(t);bop.face.set({mouth:'open',brow:.8})}
   else if(u<1){const p=arc((u-.55)/.45,-2.2,1.35,1.5,0,-1.2);bop.put(p[0],p[1],0,1.1).jump();bop.face.set({mouth:'open',brow:.8})}
   else{const d=Math.max(0,u-1.3);bop.put(1.62,-1.2-d*d*16,0,.6).pose({al:[-1.6,1.4],ar:[-1.6,1.4],ll:-.4,lr:.4});bop.root.scale.set(.45,1.2,1.25);bop.face.set({eyes:'x',mouth:'flat'});S.look([1.2,3.4,12.6],[.1,1.75,0],50,0,.25*(1-seg(u,1,1.25)),t)}
   burst(drops,u-1.62,1.6,-4.4,0,2,8,9)}
  else if(t<7){const u=t-5.2;wide(12.6);hammer.rotation.z=u<.78?lerp(-1.3,0,Math.pow(u/.78,2)):lerp(0,.9,ease(seg(u,.78,1.3)));
   if(u<.55){bop.put(lerp(-5.2,-2.2,u/.55),0,0,1.35).run(t);bop.face.set({mouth:'open',brow:.8})}
   else if(u<.78){const p=arc((u-.55)/.5,-2.2,2.4,1.5);bop.put(p[0],p[1],0,1.1).jump();bop.face.set({mouth:'open',brow:.8})}
   else{const k=seg(u,.78,1.05),c=[1.2,3.4,12.6],sl=Math.max(0,u-1.35);const tgt=[.94,1.0-sl*sl*7-sl*.6,9.5];const p=mix3([-.1,1.5,0],tgt,k);bop.put(p[0],p[1],p[2],.1);bop.pose({al:[-1.9,1.5],ar:[-1.9,1.5],ll:-.3,lr:.3});if(k<1)bop.body.rotation.z=k*12.566;else bop.root.scale.set(1.15,1.05,.3);bop.face.set({eyes:'x',mouth:k<1?'o':'teeth'});
     S.look(c,[.1,1.75,0],50,0,k>=1?.12*(1-seg(u,1.05,1.3)):.2,t);white=k<1?0:.5*(1-seg(u,1.05,1.15))}}
  else if(t<9.2){const u=t-7;hammer.rotation.z=.85*Math.cos(u*3);const p0=()=>wide(12.6);p0();
   if(u<.5){bop.put(lerp(-5.2,-2.2,u/.5),0,0,1.35).run(t);bop.face.set({mouth:'open',brow:.8})}
   else if(u<1.02){const p=arc((u-.5)/.52,-2.2,2.6,1.6);bop.put(p[0],p[1],0,1.1).jump();bop.face.set({mouth:'open',brow:.8})}
   else if(u<1.5){bop.put(lerp(2.6,2.15,seg(u,1.1,1.5)),0,0,.1).cheer(t);bop.face.set({eyes:'happy',mouth:'open'})}
   else{const d=u-1.5;bop.put(2.15-d*1.6,-d*d*13,.2,.1).flail(t);bop.body.rotation.z=d*2.2;bop.face.set({size:1.2,py:.5,mouth:'o',brow:-.8})}
   burst(drops,u-2.02,1.4,-4.4,0,2,8,9)}
  else if(t<10.4){const u=t-9.2;S.look([-2.2,2.3,8.5],[-3.3,.95,0],42,0,.15*(u>.35?1-seg(u,.35,.6):0),t);
   if(u<.2){bop.put(lerp(-5,-4,u/.2),0,0,1.2).run(t);bop.face.set({mouth:'open',brow:.8})}
   else{const k=seg(u,.2,.36);bop.put(lerp(-4,-3.6,k),lerp(0,.32,k),0,.95);bop.body.rotation.x=k*1.5;bop.pose({al:[-2.8,.3],ar:[-2.8,.3],ll:.1,lr:.25,nod:-1.15*seg(u,.45,.6)});bop.face.set({lid:.45,mouth:'flat'})}}
  else if(t<14.5){const u=t-10.4;
   if(u<.6){hammer.rotation.z=-.9;S.look([-1.4,1.5,7.5],[-3,1.3,0],42);bop.put(lerp(-5.4,-2.2,u/.6),0,0,1.25).run(t);bop.face.set({mouth:'teeth',brow:1})}
   else if(u<2.6){const k=seg(u,.6,2.6),p=arc(k,-2.2,2.7,.95);hammer.rotation.z=lerp(.8,-.8,k);bop.put(p[0],p[1]-.1,0,1.05).pose({al:[-2.95,.1],ar:[-2.95,.1],ll:.5,lr:.2,nod:-.75});bop.body.rotation.x=.95*Math.sin(Math.PI*Math.min(1,k*1.05));bop.face.set({mouth:'teeth',brow:1,size:1.1});S.look([p[0]*.7+1.2,1.3,8],[p[0]+.45,p[1]+1.45,0],46,Math.sin(k*3.1)*.09)}
   else{const w=u-2.6;hammer.rotation.z=lerp(-.8,-1.1,seg(w,0,.5));bop.put(2.75,0,0,.05).cheer(t);if(w<.12)bop.squash(.7);bop.face.set({eyes:'happy',mouth:'open'});S.look([2.4,2,lerp(8.2,6.6,ease(seg(w,0,1.4)))],[2.75,1.75,0],42,Math.sin(w*4)*.04,.2*(1-seg(w,0,.3)),t);burst(parts,w,2.75,1,0,2.6,6.5,3.6);white=.6*(1-seg(w,0,.12))}}
  else if(t<16.4){const k=outBack(seg(t,14.5,14.8));bop.put(2.75,0,0,.6).idle(t,{al:[-2.85,.3],ar:[-2.85,.3],turn:.45});bop.face.set({size:1.1,px:.9,mouth:'o'});
   const sip=t<15.35;slabSit(t,{lid:.45,px:sip?0:-.8,mouth:sip?'o':'flat'},{al:sip?[-2.2,-.35]:[-1.35,.05],turn:sip?0:-.35*seg(t,15.35,15.5)});S.look([lerp(2.4,5.1,k),2,lerp(6.6,6.4,k)],[lerp(2.75,5.35,k),2.15,0],44)}
  else if(t<18.2){bop.put(3,0,0,.7).pose({al:[-1.5-Math.sin(t*14)*.35,.5],ar:[-1.5+Math.sin(t*17)*.3,.5],nod:Math.sin(t*20)*.06,lean:.1});bop.face.set({size:1.2,px:.6,mouth:'teeth',brow:-1});S.look([3.6,1.9,lerp(6,5,seg(t,16.4,18.2))],[3.1,2.0,0],44,.05,.05,t)}
  else if(t<19.6){bop.put(3,0,0,1.2).idle(t);slabSit(t,{lid:.45,px:-.8,mouth:'flat'},{turn:-.35,ar:[-.5-1.9*outBack(seg(t,18.9,19.15)),.35]});S.look([5.2,2,lerp(6.2,5.6,seg(t,18.2,19.6))],[5.5,2.2,0],44)}
  else if(t<22.2){const k=ease(seg(t,19.6,20.5));bop.put(2.9,0,.4,2.6).idle(t);bop.face.set({mouth:'o'});duck.visible=true;const d=t-19.6;duck.position.set(lerp(-3.4,2.8,d/2.6),.2+Math.abs(Math.sin(d*9))*.12,-5);duck.rotation.set(0,Math.PI/2-.45,Math.sin(d*9)*.12);S.look(mix3([3,3.2,13],[.5,11,.3],k),mix3([1.5,2,0],[0,.9,-5.5],k),lerp(44,60,k))}
  else if(t<24){const u=t-22.2;const tw=u>1&&Math.sin(t*45)>.2;bop.put(3,0,0,.1).pose({al:[0,.08],ar:[0,.08]});bop.face.set({size:u>1?.9:1,lid:tw?.35:.12,mouth:now>38?'sad':'flat',px:now>35.4&&now<36.9?0:0,py:now>35.4&&now<36.9?-.9:0,tear:now>37.9?seg(now,37.9,39.1):0});S.look([3,1.95,lerp(5.2,3.5,u/1.8)],[3,1.75,0],38)}
  else if(t<25.55){const k=ease(seg(t,24.75,25.25)),pr=t>25.3;bop.put(2.4,0,-.5,1).idle(t);bop.face.set({px:.8,size:1.15,mouth:'o',brow:-.9});slabSit(t,{lid:.4,px:-.7,py:.6,mouth:'flat'},{al:[-1.2-.15*k,-.05],turn:-.45,tilt:.32*k,al:[lerp(-1.35,-1.05,k),lerp(.05,1.0,k)]});cup.visible=false;btn.position.y=pr?.84:.94;S.look([4.3,2.1,lerp(6.6,5.7,seg(t,24,25.5))],[4.75,1.9,0],46)}
  else if(t<26.95){const u=t-25.55,g=seg(u,1.05,1.3);btn.position.y=.84;bop.put(3,0,0,.15).flail(t*.8);bop.face.set({size:1.25,mouth:'open',brow:-1});if(u>.95)bop.body.scale.set(1-ease(g),1+g*2.5,1-ease(g));S.look([3.2,2,5.6],[3,1.75,0],42,0,.16,t);red=.28+.2*Math.sin(u*22);if(u>1.15)burst(parts,u-1.2,3,1.2,0,3,3,2)}
  else{start(t-STORY);const k=seg(t,26.95,27.2);bop.squash(lerp(.4,1,outBack(k)));bop.face.set({size:1.05,px:.35,py:.3,mouth:'teeth',brow:-.6,sweat:1});hookCam(0);white=.7*(1-seg(t,26.95,27.12))}
  cup.visible=!(t>=24&&t<25.55);
  S.draw();S.flash('#ff0020',red);S.flash('#fff',white);
  S.cap(t,-.2,1.75,['THIS BOY TRAINED','*3 LONG YEARS'],{size:140});S.cap(t,1.75,3.4,['FOR','*ONE JUMP'],{size:140});
  A.forEach(([a,n],i)=>{const e=i<4?A[i+1][0]:13;S.cap(t,a,e,['ATTEMPT','*'+n.toLocaleString('en-US')],{y:390,size:118})});
  S.subs(T);S.subscribe(T,35.3,36.35,38.9);
  S.cap(t,13.05,14.5,['YES!',"*I'M A LEGEND!"],{size:140,rot:-.05,shake:10});S.cap(t,15.45,16.4,['Oh. Hey, man.'],{size:130});
  S.cap(t,16.45,18.2,['WAIT... HOW DID','*YOU GET HERE?!'],{size:128,shake:10});S.cap(t,18.3,19.6,['I took the bridge.'],{size:130});
  S.cap(t,24.05,25.3,["Huh.","What does this do?"],{size:112});S.cap(t,25.6,26.95,['ALL PROGRESS','*DELETED'],{size:130,hi:'#ff4a5e',shake:14});S.cap(T,43,46.3,['COMMENT','*"BRIDGE"'],{size:140});
 }}
