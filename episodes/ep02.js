// EP 2 — "This is not a lamp": Bop hides for nine days disguised as a lamp. The game ended on Tuesday.
import {THREE,Stage,makeBop,makeSlab,makeDuck,box,at,sign,mat,canvasTex,seg,lerp,ease,mix3,rnd,clamp,outBack,lip} from '/src/engine.js';
export const duration=47.6;
export const lines=[
 {t:.05,who:'narrator',text:'This is not a lamp.',speed:.95,big:1},
 {t:1.65,who:'narrator',text:'This is the greatest hider who ever lived.',speed:1},
 {t:4.5,who:'bop',text:"They'll never find me.",speed:1},
 {t:6.05,who:'narrator',text:"And for nine days, nobody has. There's a reason for that.",speed:1},
 {t:9.85,who:'narrator',text:"He hasn't eaten. He hasn't moved. He hasn't even blinked.",speed:1},
 {t:13.6,who:'narrator',text:'He blinked.',speed:.9,big:1},
 {t:14.8,who:'narrator',text:'Then, one evening... the seeker came home.',speed:.97},
 {t:17.6,who:'bop',text:'Be the lamp. Be the lamp!',speed:1},
 {t:21.0,who:'narrator',text:'Nobody knows how he did that.',speed:1},
 {t:23.35,who:'slab',text:'Huh. Nice lamp.',speed:.95,big:1},
 {t:24.8,who:'narrator',text:'Slab read an entire book... by the light of his best friend.',speed:1},
 {t:28.7,who:'bop',text:'Okay, you win! I was hiding!',speed:1,big:1},
 {t:30.95,who:'slab',text:'Hiding from what?',speed:.95},
 {t:32.35,who:'bop',text:"We're playing hide and seek!",speed:1},
 {t:34.2,who:'slab',text:'Oh. That ended on Tuesday. The duck won.',speed:.95},
 {t:38.0,who:'narrator',text:'If you can see him, subscribe. Nobody else has.',speed:.95},
 {t:41.4,who:'slab',text:"Can you turn back on? I've got one chapter left.",speed:.97},
 {t:44.5,who:'narrator',text:'Comment "found you". It\'s all he ever wanted.',speed:.97}];
const BLINK=13.3,CLICK=20.4,RIP=28.65,DUCK=35.9,REON=44.95,OFF=47.2;
export const events=[
 {t:0,type:'music',to:13.25,style:'sneak'},{t:14.75,type:'music',to:19.1,style:'sneak'},{t:23.3,type:'music',to:28.6,style:'lounge'},{t:44.95,type:'music',to:47.55,style:'sneak'},
 {t:1.65,type:'whoosh'},...[...Array(8)].map((_,i)=>({t:6.3+i*.37,type:'tick'})),{t:8.9,type:'pop'},
 {t:9.85,type:'pop'},{t:10.95,type:'pop'},{t:12.0,type:'pop'},{t:BLINK,type:'slip'},{t:BLINK+.12,type:'click'},
 {t:14.7,type:'creak'},...[15.5,15.95,16.4,16.85].map(t=>({t,type:'land'})),
 {t:19.1,type:'slowmo',d:1.25},{t:CLICK,type:'click'},{t:CLICK+.05,type:'ding'},
 ...[...Array(7)].map((_,i)=>({t:25+i*.45,type:'tick'})),{t:RIP,type:'pop'},{t:RIP,type:'whoosh'},
 {t:DUCK,type:'win'},{t:DUCK+.45,type:'quack'},{t:DUCK+.75,type:'quack'},{t:37.0,type:'crickets',d:1},
 {t:38.5,type:'pop'},{t:39.35,type:'click'},{t:39.45,type:'ding'},{t:REON-.25,type:'whoosh'},{t:REON,type:'click'},{t:OFF,type:'click'}];
export function build(){
 const S=new Stage(),sc=S.scene;S.sky('#0d2f3a','#134a4c');sc.fog=null;
 const put=(...a)=>sc.add(...a),gold=o=>mat(0xffc23a,{roughness:.25,metalness:.35,...o});
 // floor, rug
 for(let i=0;i<16;i++)for(let j=0;j<4;j++){const q=rnd(i*5+j*11);put(at(box(.96,.3,3.9,mat([0xb8622e,0xc97236,0xa9552a,0xd07f42][Math.floor(q*3.99)],{roughness:.35}),.04),-7.5+i,-.17-(q>.6?.012:0),-2+j*4+(i%2)*1.6))}
 [[4.4,3.4,0x1f6f78],[4.0,3.0,0xffc857],[3.7,2.7,0xe4495f]].forEach(([w,d,c],i)=>put(at(box(w,.05,d,mat(c,{roughness:.95}),.02),.9,.0+i*.012,.5)));
 for(let i=0;i<9;i++)put(at(box(.24,.03,.24,mat(i%2?0xffc857:0xfff0d0,{roughness:.95}),.01),-.7+i*.4,.045,1.6));
 // back wall: striped wallpaper with small motifs, panelling, rails
 const wz=-3.2;for(let i=0;i<18;i++){put(at(box(.98,9,.3,mat(i%2?0x17806f:0x1b9280,{roughness:.8}),.02),-8.5+i,5.6,wz-(i%2)*.03));
  for(let j=0;j<6;j++)if((i+j)%2)put(at(box(.16,.16,.05,mat(0x5fd0a6,{roughness:.6}),.03),-8.5+i,2.6+j*1.15,wz+.16));
  put(at(box(.86,1.15,.14,mat(0x0f5a55,{roughness:.5}),.05),-8.5+i,.72,wz+.2),at(box(.6,.85,.08,mat(0x15716a,{roughness:.4}),.04),-8.5+i,.72,wz+.28))}
 put(at(box(18,.16,.3,gold(),.04),0,1.42,wz+.25),at(box(18,.24,.3,0x0b3f40,.04),0,.12,wz+.27),at(box(18,.3,.5,gold(),.06),0,9.2,wz+.25));
 // window: sun and moon travel past, sky colour follows
 const win=at(new THREE.Group(),-1.75,3.55,wz+.18);put(win);
 const skyT=(a,b,stars)=>canvasTex(128,192,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,a);g.addColorStop(1,b);x.fillStyle=g;x.fillRect(0,0,w,h);if(stars){x.fillStyle='#fff';for(let i=0;i<40;i++)x.fillRect(rnd(i)*w,rnd(i+50)*h*.8,1.6,1.6)}});
 const pane=(tex,z)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(1.9,2.7),new THREE.MeshBasicMaterial({map:tex,transparent:true}));m.position.z=z;win.add(m);return m};
 pane(skyT('#14205e','#6a4bb5',1),.01);const day=pane(skyT('#4fc3ff','#ffe3b0'),.02);
 const orb=(c,s)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(s,s,.02),new THREE.MeshBasicMaterial({color:c}));win.add(m);return m};const sunO=orb(0xfff0a0,.5),moon=orb(0xf4f2ff,.42);
 for(let i=0;i<6;i++){const h=.5+rnd(i+4)*.75;win.add(at(box(.34,h,.03,mat(0x22305e),.01),-.8+i*.32,-1.35+h/2,.06));if(i%2)win.add(at(box(.08,.1,.02,mat(0xffd27a,{emissive:0xffb040,emissiveIntensity:2}),.01),-.8+i*.32,-1.5+h,.085))}
 for(const[w,h,x,y]of[[2.3,.22,0,1.42],[2.5,.24,0,-1.45],[.2,3,-1.04,0],[.2,3,1.04,0],[.1,2.8,0,0],[2,.1,0,.2]])win.add(at(box(w,h,.24,0xfff0dc,.04),x,y,.12));
 for(const s of[-1,1])for(let i=0;i<3;i++)win.add(at(box(.24,3.2,.16,mat(i%2?0xd63a55:0xf0566e,{roughness:.9}),.07),s*(1.1+i*.2),-.05,.28));win.add(at(box(3.4,.14,.14,gold(),.05),0,1.66,.32));
 // door on the left, warm hallway behind
 const DX=-4.75;put(at(box(2.1,4.2,.06,mat(0xffc777,{emissive:0xff9a3a,emissiveIntensity:1.1}),.02),DX,2.1,wz+.36));for(const s of[-1,1])put(at(box(.24,4.4,.36,0xfff0dc,.05),DX+s*1.12,2.1,wz+.45));put(at(box(2.5,.26,.36,0xfff0dc,.05),DX,4.3,wz+.45));
 const door=at(new THREE.Group(),DX-1,0,wz+.55);door.add(at(box(2,4.15,.14,mat(0x7a3b22),.04),1,2.1,0));for(const y of[1.1,3])door.add(at(box(1.4,1.4,.08,mat(0x95502f),.05),1,y,.08));door.add(at(box(.18,.18,.2,gold(),.06),1.8,2.05,.14));put(door);
 // grandfather clock between door and window
 const ck=at(new THREE.Group(),2.35+2.05,0,wz+.75);ck.add(at(box(1.1,3.6,.6,0x6b3420,.08),0,1.8,0),at(box(1.4,1.35,.7,0x7d3f27,.1),0,4.1,0),at(box(1.6,.2,.8,gold(),.06),0,4.85,0),at(box(1.05,1.05,.06,mat(0xfff6df),.12),0,4.1,.36),at(box(.7,2.3,.06,0x35160f,.04),0,1.95,.3));
 for(let i=0;i<12;i++){const a=i*Math.PI/6;ck.add(at(box(.07,.07,.03,0x1d1a2b,.01),Math.sin(a)*.42,4.1+Math.cos(a)*.42,.4))}
 const hand=(w,l)=>{const g=at(new THREE.Group(),0,4.1,.42);g.add(at(box(w,l,.03,0x1d1a2b,.01),0,l/2,0));ck.add(g);return g};const hh=hand(.08,.27),mh=hand(.05,.4);
 const pend=at(new THREE.Group(),0,3,.37);pend.add(at(box(.05,1.5,.04,gold(),.01),0,-.75,0),at(box(.34,.34,.08,gold(),.08),0,-1.5,0));ck.add(pend);put(ck);
 // shelf with books, trophy and one very suspicious little lamp
 const SX=1.5,SY=2.55;for(const y of[0,1.75])put(at(box(2.5,.14,.8,0x8a4527,.04),SX,SY+y,wz+.55));for(const s of[-1,1])put(at(box(.12,1.9,.8,0x733820,.04),SX+s*1.24,SY+.88,wz+.55));
 for(let i=0;i<9;i++){const h=.62+rnd(i+2)*.4;put(at(box(.2,h,.5,[0xff7a59,0x3aa7ff,0xffd23f,0x9b6bff,0xf4f0e6][i%5],.03),SX-1+i*.235,SY+1.82+h/2,wz+.55))}
 for(let i=0;i<2;i++){const h=.8+i*.15;put(at(box(.2,h,.5,[0x3aa7ff,0xff7a59][i],.03),SX-1.05+i*.23,SY+.07+h/2,wz+.55))}
 const cupT=at(new THREE.Group(),SX+.85,SY+.07,wz+.65);cupT.add(at(box(.4,.14,.4,0x35160f,.03),0,.07,0),at(box(.12,.25,.12,gold(),.03),0,.24,0),at(box(.42,.4,.42,gold(),.08),0,.55,0));for(const s of[-1,1])cupT.add(at(box(.1,.26,.1,gold(),.04),s*.27,.58,0));put(cupT);
 const shadeGeo=(r0,r1,h)=>{const g=new THREE.CylinderGeometry(r0,r1,h,4,1,true).toNonIndexed();g.rotateY(Math.PI/4);g.computeVertexNormals();return g};
 const mkShade=(k,m,trim)=>{const g=new THREE.Group(),b=new THREE.Mesh(shadeGeo(.75*k,1.3*k,1.05*k),m);b.castShadow=true;g.add(b);
  for(const[r,y]of[[1.3,-.525],[.75,.525]]){const w=r*k*1.42;for(const s of[-1,1])g.add(at(box(w+.08*k,.1*k,.08*k,trim,.02),0,y*k,s*w/2),at(box(.08*k,.1*k,w+.08*k,trim,.02),s*w/2,y*k,0))}
  if(k===1)for(let i=0;i<11;i++)for(const s of[-1,1])g.add(at(box(.07,.14,.05,trim,.02),-.85+i*.17,-.62,s*.92));return g};
 const duck=makeDuck(),dm=mat(0xffa9c0,{side:THREE.DoubleSide,emissive:0xff7a90,emissiveIntensity:.25}),dShade=mkShade(.5,dm,gold());duck.add(dShade);duck.scale.setScalar(.95);put(duck);
 // framed pictures
 const pic=(x,y,w,h,f)=>{const g=at(new THREE.Group(),x,y,wz+.2);g.add(at(box(w+.22,h+.22,.12,gold(),.04),0,0,0));const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:canvasTex(256,256*h/w,f),roughness:.6}));m.position.z=.08;g.add(m);put(g)};
 pic(1.5,5.95,1.7,1.3,(x,w,h)=>{x.fillStyle='#ffb27a';x.fillRect(0,0,w,h);x.fillStyle='#ff6b6b';x.fillRect(150,40,56,56);x.fillStyle='#3c6e9e';x.fillRect(0,h*.62,w,h);x.fillStyle='#2b4d74';for(let i=0;i<5;i++)x.fillRect(i*56-8,h*.45+(i%2)*18,46,90)});
 pic(-1.9,6.5,1.1,1.1,(x,w,h)=>{x.fillStyle='#f6e7c8';x.fillRect(0,0,w,h);x.fillStyle='#fff';x.fillRect(80,90,96,96);x.fillStyle='#1d1a2b';x.fillRect(98,120,14,18);x.fillRect(144,120,14,18);x.fillStyle='#ff9a1f';x.fillRect(112,146,34,20);x.fillStyle='#ffd23f';x.fillRect(92,66,72,24)});
 // armchair, side table, plant
 const chair=at(new THREE.Group(),2.15,0,.2),v=mat(0xd6345a,{roughness:.85}),v2=mat(0xf04f73,{roughness:.85});chair.add(at(box(1.9,.55,1.5,v,.14),0,.42,0),at(box(1.35,.24,1.25,v2,.1),0,.66,.12),at(box(1.9,2.3,.45,v,.18),0,1.4,-.72));for(const s of[-1,1]){chair.add(at(box(.36,.95,1.5,v,.14),s*.92,.72,.02));for(const z of[-.6,.6])chair.add(at(box(.16,.2,.16,gold(),.03),s*.8,.08,z))}for(let i=0;i<6;i++)chair.add(at(box(.1,.1,.06,gold(),.03),-.5+(i%3)*.5,1.6+Math.floor(i/3)*.45,-.48));put(chair);
 const pl=at(new THREE.Group(),-1.75,.05,-.9);pl.add(at(box(.75,.6,.75,0xff8f3f,.1),0,.3,0),at(box(.86,.16,.86,0xffab5e,.05),0,.6,0));const lv=new THREE.Group();for(let i=0;i<9;i++){const g=new THREE.Group();g.add(at(box(.3,.85,.1,mat(i%2?0x46c95a:0x2fa84c),.05),0,.42,0));g.rotation.set(.25+rnd(i)*.4,i*2.4,0,'YXZ');g.position.y=.1+i*.11;lv.add(g)}lv.position.y=.62;pl.add(lv);put(pl);
 // the lamp costume
 const sm=mat(0xffd27a,{side:THREE.DoubleSide,roughness:.8,emissive:0xffa63a,emissiveIntensity:0}),trim=gold();
 const bop=makeBop(),slab=makeSlab();put(bop.root,slab.root);const onHead=mkShade(1,sm,trim),held=mkShade(1,sm,trim);bop.head.add(onHead);onHead.position.set(0,1.42,0);bop.torso.add(held);held.position.set(0,.12,.95);held.rotation.x=.25;held.scale.setScalar(.7);
 const cord=at(new THREE.Group(),-.74,-.5,.62);cord.add(at(box(.035,.8,.035,0xfff0dc,.01),0,-.4,0),at(box(.15,.15,.15,mat(0xff3d5e),.05),0,-.86,0));onHead.add(cord);
 const web=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({transparent:true,side:THREE.DoubleSide,map:canvasTex(256,256,(x,w)=>{x.strokeStyle='rgba(255,255,255,.95)';x.lineWidth=4;for(let i=0;i<5;i++){const a=i*Math.PI/8;x.beginPath();x.moveTo(0,0);x.lineTo(Math.cos(a)*250,Math.sin(a)*250);x.stroke()}for(let r=60;r<250;r+=48){x.beginPath();for(let i=0;i<5;i++){const a=i*Math.PI/8,q=r*(i%2?.86:1);i?x.lineTo(Math.cos(a)*q,Math.sin(a)*q):x.moveTo(q,0)}x.stroke()}})}));web.position.set(.98,-.98,.72);web.rotation.z=0;onHead.add(web);
 put(at(box(1.5,.12,1.2,trim,.05),0,.11,0),at(box(1.2,.1,.95,trim,.04),0,.2,0));const BY=.25;
 const bulb=new THREE.PointLight(0xffb860,0,11,1.6);bulb.position.set(0,3.0,1.7);put(bulb);
 // book, with a helpful title
 const book=new THREE.Group();book.add(at(box(1.3,1.0,.1,0x2458d6,.03),0,0,0),at(box(1.22,.92,.1,0xfff6df,.02),0,0,-.07));const cov=new THREE.Mesh(new THREE.PlaneGeometry(1.24,.94),new THREE.MeshStandardMaterial({roughness:.6,map:canvasTex(620,470,(x,w,h)=>{x.fillStyle='#2458d6';x.fillRect(0,0,w,h);x.strokeStyle='#ffd23f';x.lineWidth=12;x.strokeRect(20,20,w-40,h-40);x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';x.font='900 92px M';x.fillText('HOW TO',w/2,112);x.fillStyle='#ffd23f';x.font='900 118px M';x.fillText('NOTICE',w/2,232);x.fillStyle='#fff';x.font='900 92px M';x.fillText('THINGS',w/2,352)})}));cov.position.z=.056;book.add(cov);put(book);
 // dust motes and confetti
 const dust=[...Array(34)].map((_,i)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(.03,.03,.03),new THREE.MeshBasicMaterial({color:0xffe9b8,transparent:true,opacity:.6}));put(m);return m});
 const conf=[...Array(60)].map((_,i)=>{const m=box(.1,.1,.03,[0xffd23f,0xff5a7a,0x36c9ff,0x2fe07a,0xffffff][i%5],.01);m.castShadow=false;put(m);return m});
 const daysAt=T=>T<6.05?0:T<9.6?9*seg(T,6.2,9.3):T<24.8?9:T<28.6?9+2*ease(seg(T,24.9,28.5)):11;
 let now=0;const bf=o=>bop.face.set({...o,talk:lip('bop',now)}),sf=o=>slab.face.set({stache:1,lid:.45,mouth:'flat',...o,talk:lip('slab',now)});
 const lampPose=(T,o={})=>{bop.put(0,BY,0,0).pose({al:[0,.04],ar:[0,.04],roll:Math.sin(T*40)*(o.shiver||0),...o})};
 const sit=(T,o={})=>{slab.put(2.15,.24,.25,o.ry||0).sit({al:[-1.15,-.28],ar:[-1.15,-.28],...o});book.visible=true;const b=o.drop||0;book.position.set(2.15,1.42-b*.4,1.12);book.rotation.set(-.12-b*.5,0,Math.sin(T*1.5)*.015)};
 const hero=(z,y=2.52)=>S.look([.1,2.15,z],[.05,y,0],42);
 return T=>{now=T;const t=T;
  // room state
  const D=daysAt(T),ph=D%1,dayK=clamp(Math.sin(ph*Math.PI*2-.0)*1.6);day.material.opacity=dayK;const cyc=(p)=>[lerp(-1.1,1.1,p),-.5+Math.sin(p*Math.PI)*1.25];
  const sp=cyc(clamp(ph*2)),mp=cyc(ph<.5?-1:(ph-.5)*2);sunO.position.set(sp[0],sp[1],.035);sunO.visible=ph>.001&&ph<.5&&Math.abs(sp[0])<.85;moon.position.set(mp[0],mp[1],.03);moon.visible=ph>=.5&&Math.abs(mp[0])<.85;if(ph<.001){moon.visible=true;moon.position.set(.45,.75,.03)}
  hh.rotation.z=-(D*12.566+5+T*.01);mh.rotation.z=-(D*12.566*6+T*.5+.6);pend.rotation.z=Math.sin(T*3.4)*.13;
  lv.scale.setScalar(T<6.05?.3:lerp(.3,1.25,ease(seg(T,6.2,9.3))));web.visible=T>7.6&&T<RIP||T>=44.4&&T<44.4;web.scale.setScalar(T<9.4?Math.max(.01,seg(T,7.6,9.2)):1);
  const lit=(T>=CLICK&&T<RIP)||(T>=REON&&T<OFF),fl=lit?(T<CLICK+.18&&Math.sin(T*90)>.3?.35:1):0;
  sm.emissiveIntensity=fl*.95;bulb.intensity=fl*20;S.hemi.intensity=lerp(1.0,.85,fl)+dayK*.25;S.sun.intensity=lerp(2.1,1.5,fl)+dayK*.9;S.rim.intensity=1.2;
  dust.forEach((m,i)=>{const k=(rnd(i)+T*.03*(1+rnd(i+3)))%1;m.position.set(-3+rnd(i+20)*6.5+Math.sin(T*.6+i)*.3,.4+k*5.5,-1.5+rnd(i+40)*3.4)});conf.forEach(m=>m.visible=false);
  door.rotation.y=T<14.7?0:-1.75*ease(seg(T,14.7,15.35));
  const sh=T<RIP||T>=REON-.08;onHead.visible=sh;held.visible=!sh;onHead.rotation.z=0;cord.position.y=-.5;cord.rotation.z=Math.sin(T*2.2)*.05;book.visible=false;
  duck.position.set(SX+.02,SY+.07,wz+.75);duck.rotation.set(0,-.15,0);duck.scale.setScalar(.95);dShade.position.set(0,1.42,.28);dShade.rotation.set(0,0,0);dShade.visible=true;
  const won=T>=DUCK;if(won){dShade.position.set(-.78,.22,.25);dShade.rotation.z=.5;dShade.visible=T<37}
  slab.root.visible=false;let white=0;
  if(t<1.65){lampPose(T);bf({size:1.12,px:Math.sin(T*7)>0?.75:-.75,mouth:'teeth',brow:-.5,sweat:1});hero(7.2-t*.35)}
  else if(t<4.5){const k=ease(seg(t,1.65,2.5));lampPose(T);bf({size:1,px:-.3+Math.sin(T*3)*.3,mouth:'smile',brow:.6});S.look(mix3([.1,2.15,5.4],[.9,2.7,11.2-t*.18],k),mix3([.05,2.3,0],[.15,2.75,0],k),lerp(42,48,k))}
  else if(t<6.05){const k=seg(t,4.5,6.05);lampPose(T,{roll:.05,turn:.12});bf({size:1,lid:.28,px:-.5,mouth:'smile',brow:.8});S.look([.35,2.0,lerp(4.7,4.2,k)],[.05,2.25,0],42,-.05)}
  else if(t<9.85){const k=seg(t,6.05,9.85);lampPose(T,{shiver:.012});bf({size:1.05,px:t<9.2?0:.5,mouth:k<.4?'smile':k<.8?'flat':'teeth',brow:k>.8?-.7:0});S.look([lerp(-.9,-.2,k),2.4,lerp(8.6,7.6,k)],[-.3,2.55,0],44)}
  else if(t<14.75){const step=t<10.95?0:t<12?1:2,z=[5.4,4.2,3.1][step]-seg(t,[9.85,10.95,12][step],[10.95,12,14.7][step])*.3;const bl=t>BLINK&&t<BLINK+.16||t>14.15&&t<14.27;
    lampPose(T,{shiver:.006+step*.006});bf({size:step===2?1.2+.03*Math.sin(T*50):1.05,lid:bl?1:0,px:step===1?.5:0,mouth:t>BLINK+.1?'o':step===2?'teeth':'flat',brow:t>BLINK+.1?-.9:-.2,sweat:step===2&&t<BLINK?seg(t,12,13.3)*1.2+.01:0,tear:0});S.look([.05,2.05,z],[0,[2.2,2.2,2.12][step],0],42,step*.02)}
  else if(t<17.6){const u=t-14.75,k=seg(t,15.3,17.5);slab.put(lerp(DX,-2.0,k),0,lerp(-2.7,.3,k),.75);const s=Math.sin(t*7);slab.pose({al:[s*.5,.1],ar:[-s*.5,.1],ll:-s*.6,lr:s*.6,bob:Math.abs(Math.cos(t*7))*.05});sf({px:.2});lampPose(T,{shiver:.015});bf({size:1.15,px:-.95,mouth:'teeth',brow:-.8,sweat:1});
    S.look([lerp(-1.7,-.9,k),2.4,lerp(11.8,9.4,k)],[lerp(-2.05,-.8,k),2.2,0],lerp(48,46,k))}
  else if(t<19.15){lampPose(T,{shiver:.03});bf({size:1.2,px:-.2,mouth:'teeth',brow:-1,sweat:1});S.look([.15,1.95,lerp(4.4,3.7,seg(t,17.6,19.15))],[0,2.15,0],42,.05,.03,t)}
  else if(t<21.0){const k=ease(seg(t,19.15,19.9)),pull=seg(t,20.15,CLICK);slab.put(-1.62,0,.35,.62).pose({al:[0,.08],ar:[lerp(0,-1.85,ease(seg(t,19.95,20.2)))+pull*.3,.12],lean:.12*k,turn:.2});sf({px:.7,lid:.4});cord.position.y=-.5-.16*pull*(t<20.6?1:0);
    lampPose(T,{shiver:t<CLICK?.02:0});bf({size:1.2,px:t<CLICK?-.6:0,py:t<CLICK?0:-.9,mouth:t<CLICK?'teeth':'o',brow:-.9,sweat:t<CLICK?1:0});S.look([-.85,2.3,lerp(8.3,7.3,seg(t,19.15,21))],[-.82,2.3,0],42);white=t>=CLICK?.35*(1-seg(t,CLICK,CLICK+.2)):0}
  else if(t<23.3){lampPose(T);bf({size:1.2,px:t<22.2?0:Math.sin(T*9)*.6,py:t<22.2?-.95:0,mouth:'o',brow:-.7});S.look([.1,2.1,lerp(5.4,4.6,seg(t,21,23.3))],[0,2.45,0],42)}
  else if(t<24.8){slab.put(-1.62,0,.35,.35).pose({al:[0,.08],ar:[0,.08],nod:Math.sin(seg(t,24.2,24.6)*Math.PI)*.15});sf({px:.6,lid:.4});lampPose(T);bf({size:1.15,px:-.8,mouth:'teeth',brow:-.8,sweat:1});S.look([-.9,2.4,lerp(8,7.4,seg(t,23.3,24.8))],[-.82,2.6,0],42)}
  else if(t<RIP){const cl=t>26.3&&t<27.5;sit(T);sf({py:.7,lid:.35+(Math.sin(T*1.7)>.95?.5:0)});const k=seg(t,24.8,RIP);lampPose(T,{shiver:t>27.5?.04:0});bf({size:t>27.5?1.2:1,px:t>27.5?.9:.6*seg(t,25.4,25.6),mouth:t>27.5?'teeth':'flat',brow:t>27.5?1:.3,lid:t<26.3?.2:0});
    if(cl)S.look([1.95,1.95,lerp(6.6,6.1,seg(t,26.3,27.5))],[2.12,1.6,.6],42);else if(t<=26.3)S.look([1.0,2.5,lerp(10.2,9.6,k)],[.95,2.0,0],46);else S.look([.7,2.2,lerp(6.2,5.7,seg(t,27.5,RIP))],[.4,2.2,0],42,-.04)}
  else if(t<30.9){const u=t-RIP;sit(T);sf({py:.5});bop.put(0,BY,.1,.35).pose({al:[-1.25,-.1],ar:[-1.25,-.1],lean:.1,bob:Math.abs(Math.sin(u*13))*.14*(1-seg(u,.2,2.3)),nod:Math.sin(u*20)*.05});bf({size:1.15,px:.5,mouth:'open',brow:1});S.look([.75,2.0,lerp(6.3,5.6,seg(u,0,2.2))],[.35,1.95,0],44,.04,.05*(1-seg(u,0,.8)),t);white=.3*(1-seg(u,0,.15))}
  else if(t<32.3){sit(T,{drop:ease(seg(t,30.9,31.2)),turn:-.35});sf({px:-.7,lid:.4});S.look([1.8,2.35,lerp(5.8,5.4,seg(t,30.9,32.3))],[2.1,2.3,0],42)}
  else if(t<34.15){const s=Math.sin(T*15);sit(T,{drop:1,turn:-.35});sf({px:-.7});bop.put(0,BY,.1,.45).pose({al:[-1.3+s*.25,-.05],ar:[-1.3+s*.25,-.05],nod:s*.06,lean:.12});bf({size:1.2,px:.6,mouth:'open',brow:-.8});S.look([1.05,2.35,lerp(8.9,8.3,seg(t,32.3,34.15))],[1.0,1.62,0],45)}
  else if(t<DUCK){sit(T,{drop:1,turn:-.3});sf({px:t<34.7?.2:-.7,py:t<34.7?-.7:0,lid:.4});S.look([1.8,2.35,lerp(5.4,5.0,seg(t,34.15,DUCK))],[2.1,2.35,0],42)}
  else if(t<37){const u=t-DUCK;const h=Math.abs(Math.sin(u*9))*.12;duck.position.y+=h;duck.rotation.set(0,Math.sin(u*9)*.2,0);slab.root.visible=false;chair.visible=false;S.look([1.75,3.35,lerp(1.7,1.25,ease(seg(u,0,.9)))],[1.85,3.42,wz+.6],42);conf.forEach((m,i)=>{m.visible=true;m.position.set(.8+rnd(i)*2.2,5.2-u*(1.6+rnd(i+9)*1.6)-rnd(i+30)*1.4,wz+1.2+rnd(i+70)*.8);m.rotation.set(u*6+i,u*8*rnd(i),i)});white=.4*(1-seg(u,0,.15))}
  else if(t<41.3){const u=t-37;bop.put(0,BY,0,0).pose({al:[-1.05,-.15],ar:[-1.05,-.15],nod:.06*seg(u,0,1),roll:.05*seg(t,39.5,40.5)});const tw=(u>.8&&u<.92)||(t>40.6&&t<40.72);bf({size:1,lid:tw?1:.12,px:u<.5?.7:0,py:t>38.6&&t<39.6?-.8:0,mouth:'sad',tear:t>39.8?seg(t,39.8,41.2)+.01:0});S.look([.1,2.05,lerp(5.9,4.5,seg(u,0,4.3))],[0,2.2,0],42)}
  else if(t<44.4){sit(T,{drop:1,turn:-.35,ar:[lerp(-1.15,-1.75,ease(seg(t,43,43.3))),-.2]});sf({px:-.75,lid:.42});bop.put(0,BY,0,.3).pose({al:[-1.05,-.15],ar:[-1.05,-.15]});bf({size:1,lid:.1,px:.7,mouth:'sad'});t<42.75?S.look([1.75,2.35,lerp(5.7,5.3,seg(t,41.3,42.75))],[2.05,2.35,0],42):S.look([1.05,2.35,lerp(8.7,8.4,seg(t,42.75,44.4))],[1.0,1.62,0],45)}
  else{const on=t>=REON-.08,k=ease(seg(t,45.1,46.8));lampPose(T,on?{}:{al:[lerp(-1.05,-2.7,seg(t,44.55,44.87)),0],ar:[lerp(-1.05,-2.7,seg(t,44.55,44.87)),0]});held.position.y=lerp(.12,2.3,seg(t,44.55,44.87));held.position.z=lerp(.95,.1,seg(t,44.55,44.87));if(on){const q=seg(t,REON-.08,REON+.12);onHead.position.y=lerp(1.75,1.42,outBack(q))}
    bf({size:lerp(1,1.12,k),lid:t<45.4?.5:.0,px:t<46.7?0:.75,mouth:t>46.7?'teeth':t<45.6?'flat':'sad',brow:t>46.7?-.5:-.3,sweat:t>47?1:0});hero(lerp(6.6,7.2,k))}
  if(t<44.4||t>=REON+.12){onHead.position.y=1.42;held.position.set(0,.12,.95)}
  if(!(t>=DUCK&&t<37))chair.visible=true;
  S.draw();S.flash('#fff3d0',white);
  S.cap(t,-.2,1.65,['THIS IS NOT','*A LAMP'],{y:400,size:140});
  if(t>=6.2&&t<9.75){const d=Math.max(1,Math.min(9,Math.ceil(D+.001)));S.cap(t,6.2,9.75,['*DAY '+d],{y:380,size:150})}
  S.cap(t,BLINK+.25,14.7,['He blinked.'],{y:400,size:130});S.cap(t,23.4,24.8,['Huh.','*Nice lamp.'],{y:400,size:120});
  S.cap(t,28.7,30.9,['OKAY, YOU WIN!','*I WAS HIDING!'],{y:400,size:122,shake:8});
  S.cap(t,DUCK+.1,37,['*WINNER'],{y:380,size:150});
  S.subs(T);S.subscribe(T,38.5,39.35,41.2);S.cap(t,44.5,47.6,['COMMENT','*"FOUND YOU"'],{y:400,size:128});
 }}
