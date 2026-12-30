// EP 4 — "Teach the egg one word": a dragon's first word chooses its master. Bop drills the egg. Slab thinks it's a beanbag.
import {THREE,Stage,makeBop,makeSlab,makeDuck,makeDragon,makeShell,eggAt,box,at,sign,mat,canvasTex,seg,lerp,ease,mix3,rnd,clamp,outBack,lip} from '/src/engine.js';
export const duration=48;
export const lines=[
 {t:.05,who:'narrator',text:'Inside this egg is a real dragon.',speed:.97,big:1},
 {t:2.9,who:'narrator',text:'Its very first word will choose its master... for life.',speed:1.02},
 {t:6.55,who:'bop',text:'Okay, egg. Repeat after me. Bop!',speed:1},
 {t:9.15,who:'bop',text:'B is for Bop. O is for Bop. P is also for Bop!',speed:1.06},
 {t:12.5,who:'narrator',text:'An egg needs warmth. Bop gave it homework.',speed:1},
 {t:15.8,who:'slab',text:'Oh, nice. A beanbag.',speed:.95},
 {t:17.75,who:'bop',text:"No! That's my dragon!",speed:1,big:1},
 {t:19.85,who:'slab',text:"Huh. It's kicking me.",speed:.97},
 {t:22.4,who:'narrator',text:'Its first word was...',speed:.95},
 {t:24.35,who:'dragon',text:'Good morning, Slab.',speed:.95,big:1},
 {t:26.0,who:'bop',text:'No! You were supposed to say Bop!',speed:1.02},
 {t:28.2,who:'dragon',text:'I know. I heard you every single night.',speed:1},
 {t:30.75,who:'slab',text:'Do you want a marshmallow?',speed:1},
 {t:32.6,who:'dragon',text:'Finally. Someone with manners.',speed:1},
 {t:35.6,who:'narrator',text:"Subscribe. It's quicker than hatching, and nobody sits on you.",speed:1.04},
 {t:39.45,who:'bop',text:'Okay, new egg. Repeat after me.',speed:1},
 {t:41.85,who:'narrator',text:'That one is not a dragon.',speed:.95},
 {t:44.35,who:'narrator',text:'Comment a name for the dragon. Anything but Bop Junior.',speed:1.03}];
const WIDE=2.75,CARD=6.35,NIGHT=9.05,PILE=12.4,DAY=15.45,SIT=17.3,YELL=17.65,KICK=19.65,CRACK=21.45,WAKE=22.35,HI=24.3,NOPE=25.95,TIRED=28.15,OFFER=30.65,MANNERS=32.55,FIRE=34.42,SAD=35.35,EGG2=39.35,PAN=41.7,NAME=44.25;
const LET=[NIGHT,10.12,11.05];
export const events=[
 {t:0,type:'music',to:6.3,style:'sneak'},{t:CARD,type:'music',to:15.4,style:'hype'},{t:DAY,type:'music',to:17.6,style:'lounge'},
 {t:OFFER,type:'music',to:35.0,style:'lounge'},{t:EGG2,type:'music',to:42.0,style:'sneak'},{t:NAME,type:'music',to:47.95,style:'lounge'},
 {t:.9,type:'pop'},{t:WIDE,type:'whoosh'},{t:4.7,type:'ding'},{t:CARD,type:'pop'},{t:8.35,type:'jump'},
 ...LET.map(t=>({t,type:'pop'})),{t:PILE,type:'land'},{t:13.1,type:'land'},{t:13.7,type:'land'},{t:14.3,type:'splat'},
 {t:SIT,type:'splat'},{t:YELL,type:'scratch'},{t:KICK+.25,type:'bonk'},{t:KICK+1.0,type:'bonk'},{t:CRACK-.45,type:'bonk'},{t:CRACK,type:'click'},{t:CRACK+.05,type:'win'},{t:CRACK+.1,type:'whoosh'},
 {t:WAKE,type:'slowmo',d:1.9},{t:HI+.02,type:'pop'},{t:NOPE,type:'whoosh'},{t:29.9,type:'slip'},{t:31.0,type:'pop'},{t:FIRE,type:'sizzle'},{t:FIRE+.55,type:'ding'},
 {t:SAD,type:'crickets',d:.6},{t:35.65,type:'pop'},{t:36.5,type:'click'},{t:36.57,type:'ding'},{t:EGG2,type:'pop'},{t:PAN,type:'whoosh'},{t:43.45,type:'quack'},{t:NAME,type:'pop'}];
export function build(){
 const S=new Stage(),sc=S.scene;S.sky('#0c1240','#4b4fb0');const nightBg=sc.background,nightFog=sc.fog;S.sky('#19b3c9','#ffe3b0');const dayBg=sc.background,dayFog=sc.fog;
 const glowM=(c,i=2)=>mat(c,{emissive:c,emissiveIntensity:i});
 // ---------- cliff-top dragon nest above the clouds ----------
 for(let i=0;i<13;i++)for(let j=0;j<8;j++){const x=-8.4+i*1.4,z=-5+j*1.4,q=rnd(i*7+j*13);if(Math.hypot(x*.8,z)>7)continue;sc.add(at(box(1.34,.5,1.34,mat([0xe9d3a8,0xdcc293,0xf3e1bd,0xcdb184][Math.floor(q*3.99)],{roughness:.75}),.07),x,-.25-(q>.7?.05:0),z));
  if(rnd(i*5+j*3)>.7&&Math.hypot(x,z)>2.3)sc.add(at(box(.9,.1,.8,mat(0x3fae6b,{roughness:.95}),.05),x+.1,.02,z));if(j<2||i<2||i>10)sc.add(at(box(1.3,3.5,1.3,mat(0xb08c62,{roughness:.8}),.1),x,-2.3,z))}
 // ruined arch behind the nest
 const stone=(w,h,d,x,y,z,q=0)=>{const m=at(box(w,h,d,mat([0xf2dfbd,0xe2c99c,0xd4b888][Math.floor(rnd(q)*2.99)],{roughness:.7}),.08),x,y,z);sc.add(m);return m};
 for(const s of[-1,1]){for(let k=0;k<6;k++)stone(.98-(k%2)*.1,.92,.98-(k%2)*.1,s*3,.5+k*.95,-3.4,k+s*3);stone(1.4,.3,1.4,s*3,.15,-3.4,2);stone(1.35,.3,1.35,s*3,6.05,-3.4,3);
  const l=at(new THREE.Group(),s*2.25,3.6,-2.95);l.add(at(box(.09,.9,.09,0x6b4127,.02),0,.55,0),at(box(.5,.12,.5,0x8b2f52,.04),0,.12,0),at(box(.38,.5,.38,glowM(0xffb84a,1.7),.08),0,-.2,0),at(box(.5,.1,.5,0x8b2f52,.04),0,-.5,0));sc.add(l)}
 for(let i=0;i<6;i++)stone(1.28,.8,1.1,-3.3+i*1.32,6.6+(i===4?.08:0),-3.4,i+8);
 const crest=at(new THREE.Group(),0,6.7,-2.8);crest.add(at(box(1.5,1.1,.22,0xff5b45,.2),0,0,0),at(box(.28,.36,.12,glowM(0xffd23f,.8),.06),-.32,.1,.14),at(box(.28,.36,.12,glowM(0xffd23f,.8),.06),.32,.1,.14),at(box(.7,.1,.12,0x7a1f18,.03),0,-.32,.14));for(const s of[-1,1]){const h=at(box(.24,.6,.2,0xffc23d,.06),s*.66,.62,0);h.rotation.z=-s*.35;crest.add(h)}sc.add(crest);
 // blossom trees
 const leaves=[];const tree=(x,z,k)=>{const g=at(new THREE.Group(),x,0,z);g.scale.setScalar(k);g.add(at(box(.5,2.6,.5,0x7a4a3a,.1),0,1.3,0));const b=at(box(.3,1.5,.3,0x7a4a3a,.07),.5,2.7,0);b.rotation.z=-.7;g.add(b);const c=new THREE.Group();
  [[0,3.6,0,2.3],[1.2,3.5,.3,1.6],[-1.2,3.3,.2,1.6],[.3,4.7,-.1,1.6],[-.5,4.3,.6,1.2],[1,4.4,.5,1]].forEach(([a,b,d,w],i)=>c.add(at(box(w,w*.72,w,mat([0xff9ec4,0xffb9d6,0xff7fb0][i%3],{roughness:.85}),.2),a,b,d)));g.add(c);leaves.push(c);sc.add(g)};tree(-5.4,-1.8,1.15);tree(5.6,-2.4,1.3);tree(-7,-5,1.5);
 // clouds, spires, sun and moon, stars
 const cm=mat(0xffffff,{emissive:0xffffff,emissiveIntensity:.3,roughness:1});const clouds=[...Array(46)].map((_,i)=>{const w=3+rnd(i)*4,m=at(box(w,1.4+rnd(i+3)*1.2,2.6,cm,.6),0,i%4?-3.4+rnd(i+7)*2.6:5+rnd(i+7)*11,i%4?-9-rnd(i+11)*26:-30-rnd(i+11)*8);m.castShadow=false;sc.add(m);return m});
 for(let i=0;i<9;i++){const x=(i%2?1:-1)*(1.2+rnd(i+2)*9),h=5+rnd(i+4)*6,z=-15-rnd(i+9)*14;for(let k=0;k<4;k++)sc.add(at(box(3.2-k*.45,h/4,2.8-k*.35,mat([0xc99c72,0xd9ae82,0xe6c096,0x54b87a][k],{roughness:.9}),.18),x,-3+h*(k+.5)/4,z));sc.add(at(box(2.4,1.2,2.2,mat(i%3?0xffa9cb:0x62c98a,{roughness:.9}),.35),x,-2.4+h,z))}
 const disc=(R,c,x,y,z,o=1)=>{const m=at(new THREE.Mesh(new THREE.CircleGeometry(R,40),new THREE.MeshBasicMaterial({color:c,fog:false,transparent:o<1,opacity:o})),x,y,z);return m};
 const sun=new THREE.Group();sun.add(disc(7,0xfff0b0,0,0,-.4,.22),disc(5,0xfff0b0,0,0,-.2,.35),disc(3.4,0xfffbe0,0,0,0));sun.position.set(4.6,11,-45);const moon=new THREE.Group();moon.add(disc(5,0xaeb8ff,0,0,-.4,.2),disc(3,0xf2f0ff,0,0,0),disc(.7,0xcdd0f2,-1,.8,.1),disc(.45,0xcdd0f2,.9,-.7,.1),disc(.55,0xcdd0f2,.5,1.3,.1));moon.position.set(-4.6,12.5,-45);sc.add(sun,moon);
 const stars=new THREE.Group();for(let i=0;i<70;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(.16,.16,.16),new THREE.MeshBasicMaterial({color:i%4?0xffffff:0xffe08a,fog:false}));m.position.set(-22+rnd(i)*44,2+rnd(i+40)*26,-46);m.scale.setScalar(.6+rnd(i+80));stars.add(m)}sc.add(stars);
 const petals=[...Array(46)].map((_,i)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(.1,.025,.08),mat(i%2?0xff9ec4:0xffd0e2));sc.add(m);return m});
 const flies=[...Array(26)].map((_,i)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(.06,.06,.06),new THREE.MeshBasicMaterial({color:0xd8ff7a,toneMapped:false}));sc.add(m);return m});
 // ---------- nest, eggs ----------
 const nest=new THREE.Group();for(let r=0;r<3;r++)for(let i=0;i<13;i++){const a=i/13*6.283+r*.25,R=1.12-r*.02+(r===1?.08:0),b=at(box(.88,.17,.2,mat([0x9a6636,0xb57d45,0x7d4f2a,0xc99558][(i+r)%4],{roughness:.9}),.06),Math.sin(a)*R,.1+r*.14,Math.cos(a)*R);b.rotation.set((rnd(i+r*9)-.5)*.3,a,(rnd(i*3+r)-.5)*.45);nest.add(b)}nest.add(at(box(1.7,.2,1.7,mat(0xffe08a,{roughness:1}),.09),0,.1,0));sc.add(nest);
 const C=0xff6a4d,Y=0xffb93a,SP=[[.75,.35,.36,C],[1.25,-.55,.5,C],[1.3,.75,.3,Y],[1.75,.15,.42,Y],[1.9,-.95,.34,C],[.7,-.9,.24,Y],[1.95,1.15,.44,C],[1.15,1.6,.4,C],[.9,2.6,.45,Y],[1.6,-1.8,.45,C],[1.5,2.9,.4,C],[.42,.2,.17,Y]];
 const egg=makeShell({spots:SP}),EY=.2;egg.position.y=EY;sc.add(egg);egg.shell.emissive=new THREE.Color(0xff7a3a);
 const low=makeShell({a:1.72,b:3.14,rim:1,spots:[[1.98,.3,.36,C],[2.05,-.8,.32,Y],[2.0,1.3,.34,C]]});low.position.y=EY;low.scale.set(1.0,.75,1.0);sc.add(low);
 const crack=new THREE.Group();[[-.45,1.62,.5],[-.18,1.5,-.6],[.08,1.66,.65],[.32,1.48,-.5],[.55,1.62,.6]].forEach(([p,th,r])=>{const[x,y]=eggAt(th),b=at(box(.34,.075,.07,mat(0x3a1a24,{emissive:0xffa030,emissiveIntensity:1.4}),.02),Math.sin(p)*x,y,Math.cos(p)*x+.02);b.rotation.set(0,p,r,'YXZ');crack.add(b)});egg.add(crack);
 const egg2=makeShell({color:0xfbfdff,R:.62,H:1.36});egg2.position.y=EY;sc.add(egg2);const cr=at(new THREE.Group(),0,1.25,0);cr.add(at(box(.46,.16,.46,mat(0xffd23f,{roughness:.3,metalness:.3}),.03),0,0,0));for(const[x,z]of[[-.17,-.17],[.17,-.17],[0,.19],[-.17,.19],[.17,.19]])cr.add(at(box(.11,.2,.11,mat(0xffd23f,{roughness:.3,metalness:.3}),.02),x,.13,z));egg2.add(cr);
 // ---------- props ----------
 const card=at(sign(1.25,.85,['BOP'],{bg:'#fff8e2',fg:'#5a27c9',px:300,glow:.12}),0,0,0);sc.add(card);
 const boards=['B','O','P'].map(l=>{const g=new THREE.Group();g.add(at(sign(1.55,1.75,[l],{bg:'#1f5a4a',fg:'#fff6d8',px:240,glow:.35}),0,1.95,0));for(const s of[-1,1]){const p=at(box(.12,2.7,.12,0x9a6636,.03),s*.6,1.25,-.14);p.rotation.z=-s*.08;g.add(p)}g.position.set(1.35,0,-.75);g.rotation.y=-.22;sc.add(g);return g});
 const papers=[...Array(26)].map((_,i)=>{const s=i%2,g=at(new THREE.Group(),s?1.3:-.15,.05+Math.floor(i/2)*(s?.085:.05),s?1.0:1.75);g.add(box(1.15,.07,.85,mat([0xffffff,0xfff3cf,0xe4f1ff][i%3],{roughness:.9}),.02));g.rotation.y=(rnd(i)-.5)*.5;sc.add(g);return g});
 const hw=sign(1.5,1.0,['HOMEWORK','1. SAY BOP'],{bg:'#ffffff',fg:'#3a2590',px:260,glow:.1});sc.add(hw);
 const pencil=new THREE.Group();pencil.add(at(box(.16,1.0,.16,0xffb52e,.03),0,0,0),at(box(.17,.16,.17,0xff7f9f,.04),0,.55,0),at(box(.1,.18,.1,0xffe3b8,.03),0,-.56,0),at(box(.05,.1,.05,0x1d1a2b,.01),0,-.67,0));sc.add(pencil);
 const mm=mat(0xffffff,{roughness:.8});const mallow=box(.36,.42,.36,mm,.12);sc.add(mallow);const stick=box(.07,1,.07,0x7a4a2a,.02);sc.add(stick);
 const flames=[...Array(26)].map((_,i)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshBasicMaterial({color:[0xffd23f,0xff8a1f,0xff5a1a,0xfff0a0][i%4]}));sc.add(m);return m});
 const tag=at(sign(1.45,.95,['MY NAME IS','_ _ _ _ ?'],{bg:'#fff8e2',fg:'#b8301f',px:260,glow:.12}),0,0,0);sc.add(tag);
 const conf=[...Array(60)].map((_,i)=>{const m=box(.24,.26,.06,mat([0xfff0d2,0xfff0d2,C,Y][i%4]),.02);sc.add(m);return m});
 const lamp=new THREE.PointLight(0xff9a3a,0,9,1.6);sc.add(lamp);
 const bop=makeBop(),slab=makeSlab(),duck=makeDuck(),drg=makeDragon();sc.add(bop.root,slab.root,duck,drg.root);
 let now=0;const bf=o=>bop.face.set({...o,talk:lip('bop',now)}),sf=o=>slab.face.set({stache:1,lid:.45,mouth:'flat',...o,talk:lip('slab',now)}),df=o=>drg.face.set({lid:.5,mouth:'flat',...o,talk:lip('dragon',now)});
 const V=new THREE.Vector3();const stickTo=(who,arm,x,y,z)=>{sc.updateMatrixWorld();V.set(0,-.6,.1);who.arms[arm].localToWorld(V);const e=new THREE.Vector3(x,y,z);stick.visible=mallow.visible=true;stick.position.copy(V).lerp(e,.5);stick.scale.y=V.distanceTo(e);stick.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),e.clone().sub(V).normalize());mallow.position.copy(e);mallow.quaternion.copy(stick.quaternion)};
 const setEgg=(wob=0,sq=1,glow=.12)=>{egg.visible=true;egg.rotation.set(0,0,wob);egg.scale.set(1/Math.sqrt(sq),sq,1/Math.sqrt(sq));egg.shell.emissiveIntensity=glow};
 const dragon=(o={},p={})=>{drg.put(o.x||0,o.y??.42,o.z||0,o.ry||0).pose({al:[-.25,.25],ar:[-.25,.25],...p});drg.wings.forEach((w,i)=>w.rotation.y=(i?-1:1)*(.25+.16*Math.sin(now*(o.flap||4))));drg.tail.rotation.y=.25*Math.sin(now*2.4)};
 const hug=(T,e2)=>{const q=Math.sin(T*3.2)*.03;bop.put(e2?-1.12:-1.42,0,.35,.5).pose({al:[-1.35,-.35],ar:[-1.25,.35],roll:-.2+q,tilt:-.1+q,nod:.04});bf({eyes:T%2.4<.9?'happy':'open',size:1.08,px:.9,py:-.05,mouth:'open',brow:-.3})};
 const HC=[[-.55,2.05,7.7],[-.45,1.85,0]];
 return T=>{now=T;const t=T;let white=0;
  const night=t>=NIGHT&&t<DAY;sc.background=night?nightBg:dayBg;sc.fog=night?nightFog:dayFog;stars.visible=moon.visible=night;sun.visible=!night;S.hemi.intensity=night?.55:.85;S.hemi.color.set(night?0x7f8fff:0xc8ecff);S.sun.intensity=night?.9:2.7;S.sun.color.set(night?0xa9b8ff:0xffe2b4);S.rim.intensity=night?2.2:1.3;sc.environmentIntensity=night?.16:.3;cm.emissive.set(night?0x4a55b8:0xffffff);cm.color.set(night?0x8d98e8:0xffffff);lamp.intensity=night?16:0;lamp.position.set(-.1,2.6,2.6);
  clouds.forEach((m,i)=>{const w=44;m.position.x=((rnd(i+21)*w+T*(.35+.3*rnd(i+5)))%w)-w/2});leaves.forEach((c,i)=>c.rotation.z=Math.sin(T*1.1+i)*.02);
  petals.forEach((m,i)=>{const k=(rnd(i)+T*(.05+.05*rnd(i+4)))%1;m.position.set(-4.5+rnd(i+20)*9+k*2+Math.sin(T*1.4+i)*.4,7-k*7,-3.2+rnd(i+40)*4);m.rotation.set(T*2+i,T+i,T*1.5)});
  flies.forEach((m,i)=>{m.visible=night;m.position.set(-3+rnd(i)*6+Math.sin(T*.9+i*2)*.5,.5+rnd(i+30)*4+Math.sin(T*1.3+i)*.3,-2+rnd(i+60)*4);m.scale.setScalar(.6+.7*Math.abs(Math.sin(T*2+i)))});
  [egg,low,egg2,card,hw,pencil,mallow,stick,tag,duck,bop.root,slab.root,drg.root,...boards,...papers].forEach(o=>o.visible=false);crack.visible=false;flames.forEach(f=>f.visible=false);conf.forEach(m=>m.visible=false);nest.visible=true;mm.color.set(0xffffff);drg.cap.visible=true;
  // the Duck, unexplained: strolls behind the lesson at night, looking for something
  if(t>=PILE&&t<DAY){duck.visible=true;const k=seg(t,PILE,DAY);duck.position.set(lerp(2.6,-2.6,k),Math.abs(Math.sin(T*8))*.08,-2.2);duck.rotation.set(0,-Math.PI/2+.5,Math.sin(T*8)*.1);duck.scale.setScalar(1)}
  const burst=(u,y=1.4)=>conf.forEach((m,i)=>{m.visible=u>=0&&u<1.6;const a=rnd(i+3)*6.283,s=2.8*(.4+rnd(i+50));m.position.set(Math.cos(a)*s*u,Math.max(.05,y+5.5*(.5+rnd(i+90)*.7)*u-6.5*u*u),Math.sin(a)*s*u*.8+.2);m.rotation.set(u*7*rnd(i),u*9*rnd(i+7),u*5)});
  if(t<WIDE){hug(T);const th=t>.9&&t<1.5?Math.sin(t*40)*.03:0;setEgg(th+Math.sin(T*3.2)*.012,1,.12+.16*Math.max(0,Math.sin(T*3.2)));S.look([HC[0][0],HC[0][1],HC[0][2]-t*.16],HC[1],42)}
  else if(t<CARD){const k=ease(seg(t,WIDE,3.5));hug(T);bf({size:1.12,px:.9,mouth:'open',brow:-.4,eyes:t>4.6?'happy':'open'});setEgg(Math.sin(T*3.2)*.015,1,.12+.2*Math.max(0,Math.sin(T*3.2)));S.look(mix3([HC[0][0],2.05,7.26],[lerp(.6,-.7,seg(t,3.2,CARD)),2.9,12.6-seg(t,3.5,CARD)*2.2],k),mix3(HC[1],[-.45,2.7,0],k),lerp(42,46,k))}
  else if(t<NIGHT){const say=t>8.3,j=say?Math.abs(Math.sin((t-8.3)*11))*.12:0;bop.put(-1.45,0,.55,.55).pose({al:[-.5,.2],ar:[-1.55,.05],bob:j,lean:.06,nod:-.02});bf({size:1.1,px:.6,mouth:say?'open':'smile',brow:.5});card.visible=true;const k=outBack(seg(t,CARD,CARD+.25));card.position.set(-.02,1.38+j,1.3);card.rotation.set(0,.1,.05*Math.sin(T*7));card.scale.setScalar(Math.max(.01,k)*.95);setEgg(0,1,.1);S.look([-.5,2.05,lerp(8.3,7.8,seg(t,CARD,NIGHT))],[-.52,1.8,0],42,.02)}
  else if(t<PILE){const i=t<LET[1]?0:t<LET[2]?1:2,u=t-LET[i],k=outBack(seg(u,0,.2));setEgg(0,1,.08);boards[i].visible=true;boards[i].scale.setScalar(Math.max(.01,k));boards[i].position.set(1.32,0,-1.0);
   bop.put(-1.35,0,.7,.45).pose({al:[-.2,.25],ar:[-2.0-.3*Math.sin(T*13),.35],bob:Math.abs(Math.sin(T*9))*.07});bf([{size:1.05,mouth:'open',brow:.6},{size:1.15,lid:.2,mouth:'teeth',brow:.6,px:.3},{size:1.25,lid:.12,mouth:'open',brow:-.8,sweat:1,px:-.2}][i]);S.look([[-.1,2.2,9.6],[.3,2.0,9.3],[-.3,2.5,9.1]][i],[-.02,1.95,0],42,[0,.05,-.06][i])}
  else if(t<DAY){const n=Math.floor(26*seg(t,PILE,14.3));papers.forEach((p,i)=>p.visible=i<n);setEgg(0,1,.08);hw.visible=true;hw.position.set(.05,1.72,1.05);hw.rotation.set(-.12,0,.05);hw.scale.setScalar(.9);pencil.visible=true;pencil.position.set(.98,2.0,.9);pencil.rotation.z=-.5+.06*Math.sin(T*3);
   const sl=ease(seg(t,14.0,14.4));bop.put(-1.6,0,.3,.35).pose({al:[-.2,.2],ar:[lerp(-1.5,-.3,sl),.1],nod:.3*sl,tilt:-.08*sl,roll:-.2*sl});bf({size:1.05,lid:lerp(.35,.97,sl),mouth:sl>.5?'o':'smile',px:.6});S.look([lerp(.4,-.1,seg(t,PILE,DAY)),2.15,lerp(9.0,8.4,seg(t,PILE,DAY))],[-.42,1.75,0],42)}
  else if(t<YELL){const k=seg(t,DAY,16.45),w=k<1?Math.sin(T*9):0,s=seg(t,16.95,SIT),land=t>=SIT?1-.24*Math.exp(-(t-SIT)*6)*Math.cos((t-SIT)*26)-.14:1;
   bop.put(-1.5,0,.0,.3).pose({nod:.3,roll:-.2});bf({lid:.97,mouth:'o'});setEgg(0,t>=SIT?land:1,.08);
   if(s<=0)slab.put(lerp(3.6,1.72,k),0,.3,k<1?-1.2:-.75).pose({ll:w*.5,lr:-w*.5,al:[-w*.35,.1],ar:[w*.35,.1],nod:.1*seg(t,16.4,16.6)});
   else{const e=ease(s);slab.put(lerp(1.72,0,e),lerp(0,1.42*(t>=SIT?land:1)+.14,e)+Math.sin(e*3.14)*.5,.35,lerp(-.75,0,e)).pose({ll:-1.45*e,lr:-1.45*e,al:[-.35*e,.25],ar:[-.35*e,.25]})}
   sf({px:s>0?0:-.7,py:s>0?0:.5});S.look([.35,2.6,10.7],[.3,2.4,0],42,0,t>SIT?.12*(1-seg(t,SIT,SIT+.25)):0,t)}
  else if(t<KICK){const u=t-YELL;setEgg(0,.86,.1);slab.put(0,1.36,.35,0).pose({ll:-1.45,lr:-1.45,al:[-.35,.25],ar:[-.35,.25]});sf({});bop.put(-1.5,0,2.1,.25).flail(T*.55);bf({size:1.25,mouth:'open',brow:-1,px:.2});S.look([-.8,2.5,lerp(9.7,9.2,seg(u,0,1.9))],[-.68,2.75,1.2],42,.03,.05,t)}
  else if(t<CRACK){const u=t-KICK;const kick=a=>u>a?Math.exp(-(u-a)*9)*Math.abs(Math.sin((u-a)*14)):0,h=kick(.25)+kick(1.0)+1.3*kick(1.35);setEgg(Math.sin(T*50)*.05*Math.min(1,h*2),.86+h*.1,.15+seg(u,.9,1.8)*.9);crack.visible=u>1.0;
   slab.put(0,1.36+h*.5,.35,0).pose({ll:-1.45-h*.5,lr:-1.45+h*.3,al:[-.35,.25+h],ar:[-.35,.25+h],roll:.05*Math.sin(T*3)});sf({py:u>.5?.9:.2,brow:u>1.2?.4:0});bop.put(-1.7,0,.5,.9).idle(T*2);bf({size:1.2,px:.6,mouth:'o',brow:-.9});S.look([0,2.7,lerp(10.4,9.6,seg(u,0,1.8))],[-.35,2.4,0],42,0,.1*h,t);if(t>CRACK-.1)white=seg(t,CRACK-.1,CRACK)}
  else if(t<WAKE){const u=t-CRACK;white=.95*(1-seg(u,0,.35));low.visible=true;dragon({y:.42},{nod:.15,bob:Math.max(0,.2-u*.5)});drg.face.set({lid:.98,mouth:'flat'});
   const a=Math.min(1,u/.6);slab.put(lerp(0,1.95,a),lerp(1.4,0,a)+Math.sin(a*3.14)*1.6,.1,-.5).pose({al:[-.4,.6*(1-a)+.12],ar:[-.4,.6*(1-a)+.12]});sf({px:-.6,py:.4});bop.put(-1.9,0,.3,.7).pose({al:[-1.6,.5],ar:[-1.6,.5]});bf({size:1.2,px:.6,mouth:'open',brow:-.4});burst(u);S.look([0,2.4,10],[0,2.1,0],44,0,.2*(1-seg(u,0,.4)),t)}
  else if(t<HI){const u=t-WAKE;low.visible=true;dragon({},{nod:.12*(1-seg(u,.3,1.2))});drg.face.set({lid:lerp(.98,.5,ease(seg(u,.5,1.3))),mouth:'flat',px:0});
   const l=ease(seg(u,.3,1.4));bop.put(lerp(-1.75,-1.5,l),0,.55,1.0).pose({al:[-1.7,-.3],ar:[-1.7,.2],lean:.2*l,bob:.04*Math.abs(Math.sin(T*8))});bf({size:1.2,px:.7,py:.1,mouth:'open',eyes:u>1.1?'happy':'open'});slab.put(2.3,0,-.7,-.4).idle(T);sf({px:-.4,py:.5});S.look([-.35,1.85,lerp(7.9,6.9,ease(seg(u,0,1.9)))],[-.5,1.75,0],42)}
  else if(t<NOPE){const u=t-HI;low.visible=true;dragon({ry:.35*ease(seg(u,0,.2))},{turn:.25*ease(seg(u,0,.2))});df({px:.7,brow:.0});slab.put(1.75,0,-.3,-.55).idle(T,{al:[u>.9?-2.5:0,.3]});sf({px:-.6,py:.5});bop.put(-1.6,0,.5,1.0).pose({al:[-1.7,-.3],ar:[-1.7,.2]});bf({size:1.2,px:.7,mouth:u>.7?'flat':'open',eyes:u>.7?'open':'happy'});S.look([.75,1.95,lerp(7.7,7.3,u/1.6)],[.72,1.95,0],44)}
  else if(t<TIRED){const u=t-NOPE;low.visible=true;dragon({ry:-.3});df({px:-.5});slab.put(2.3,0,-1,-.4).idle(T);sf({px:-.5});bop.put(-1.25,0,1.5,.45).flail(T*.5);bop.legs.forEach(l=>l.rotation.x=0);bf({size:1.28,mouth:'open',brow:-1,px:.2});card.visible=true;card.scale.setScalar(.8);card.position.set(-1.25,3.25+.06*Math.sin(T*16),1.2);card.rotation.set(0,.1,.1*Math.sin(T*16));S.look([-.45,2.15,lerp(8.4,7.9,u/2.2)],[-.6,2.05,1],42,-.03,.05,t)}
  else if(t<OFFER){const u=t-TIRED;low.visible=true;dragon({ry:-.12},{turn:-.15,roll:.04*Math.sin(T*2)});df({lid:u>1.7&&u<2.0?.95:.55,px:-.5,py:u>.55&&u<1.4?-.8:0});S.look([0,1.9,lerp(4.9,4.2,u/2.5)],[0,1.72,0],42)}
  else if(t<SAD){const u=t-OFFER,k=ease(seg(u,.2,.7));low.visible=true;const f=seg(t,FIRE,FIRE+.1)*(1-seg(t,FIRE+.65,FIRE+.8));dragon({ry:.55},{lean:-.08*seg(t,FIRE-.35,FIRE-.1)+.2*f});df({px:.6,mouth:f?'o':t>FIRE+.8?'smile':'flat',eyes:t>FIRE+.8?'happy':'open'});
   slab.put(1.95,0,-.1,-.55).pose({al:[-1.15*k,.1],ar:[0,.12]});sf({px:-.5,py:.4});stickTo(slab,0,lerp(1.5,1.12,k),lerp(.8,1.62,k),.95);if(u<.2)stick.visible=mallow.visible=false;const toast=seg(t,FIRE+.1,FIRE+.6);mm.color.set(0xffffff).lerp(new THREE.Color(0xd9893a),toast);
   sc.updateMatrixWorld();V.set(0,.26,.55);drg.head.localToWorld(V);flames.forEach((m,i)=>{m.visible=f>0;const q=(T*3.2+rnd(i))%1,s=(.08+.3*q)*(1-q*.6)*f;m.scale.setScalar(Math.max(.001,s));m.position.set(lerp(V.x,mallow.position.x+.05,q)+(rnd(i+5)-.5)*.35*q,lerp(V.y,mallow.position.y,q)+(rnd(i+9)-.5)*.35*q,lerp(V.z,mallow.position.z,q));m.rotation.set(T*9+i,T*7,0)});
   S.look([.85,1.95,lerp(7.6,7.0,seg(u,0,4))],[.85,1.85,0],44)}
  else if(t<EGG2){const u=t-SAD;low.visible=true;dragon({ry:.6});df({px:.6,eyes:'happy',mouth:'smile'});slab.put(1.95,0,-.1,-.55).pose({al:[-1.15,.1],ar:[-1.4-.5*Math.max(0,Math.sin(T*3)),-.2]});sf({px:-.5,eyes:'happy'});stickTo(slab,0,1.12,1.62,.95);mm.color.set(0xd9893a);
   const tw=u>.7&&u<1.6&&Math.sin(t*45)>.2;bop.put(-.42,0,3.1,.08).pose({al:[0,.08],ar:[0,.08]});bf({size:.95,lid:tw?.35:.12,mouth:u>2.6?'sad':'flat',tear:u>2.4?seg(u,2.4,3.8):0});S.look([.1,2.0,lerp(10,9.2,u/4.1)],[.12,1.8,2],40)}
  else if(t<NAME){const p=t>=PAN,k=ease(seg(t,PAN,PAN+.7));hug(T,1);bf({eyes:'happy',size:1.08,px:.9,mouth:'open'});if(p&&t>42.9)bf({size:1.15,px:.9,py:0,mouth:'flat'});egg2.visible=true;egg2.rotation.z=Math.sin(T*3.2)*.02;
   duck.visible=true;duck.position.set(1.72,0,.6);duck.scale.setScalar(1.25);duck.rotation.set(0,-.95+.0*k,t>43.4&&t<43.7?.12*Math.sin(T*40):0);S.look(mix3([HC[0][0],2.0,7.3],[.3,1.9,9.5-.5*seg(t,PAN+.7,NAME)],k),mix3([-.5,1.6,0],[.28,1.7,0],k),lerp(40,42,k))}
  else{const u=t-NAME;dragon({x:-.35,y:0,z:1.7,ry:.05},{al:[-1.2,-.25],ar:[-1.2,-.25],roll:.05*Math.sin(T*2)});df({lid:u>1.9?.62:.5,px:u>2.0?-.5:0,mouth:'flat',brow:.0});tag.visible=true;tag.scale.setScalar(.7);tag.position.set(-.35,.41,2.45);tag.rotation.set(-.12,.05,0);
   slab.put(1.35,0,.2,-.2).pose({al:[-.1,.12],ar:[-1.6,-.15]});sf({px:-.4,py:.4});bop.put(-1.75,0,-.2,.35).pose({al:[-.1,.1],ar:[-2.6,.3+.15*Math.sin(T*9)]});bf({size:1.05,px:.4,mouth:u>2.1?'sad':'teeth',brow:-.6});S.look([0,1.75,lerp(8.2,7.6,u/3.8)],[0,1.4,1],42)}
  S.draw();S.flash('#fff',white);
  S.cap(t,-.2,WIDE,['INSIDE THIS EGG IS','*A REAL DRAGON'],{size:118});S.cap(t,4.6,CARD,['FIRST WORD','*= MASTER'],{size:124});
  S.cap(t,YELL,KICK-.05,['NO! THAT\'S','*MY DRAGON!'],{size:112,y:360,rot:-.04,shake:10});S.cap(t,WAKE+.1,HI,['FIRST WORD...'],{size:120});S.cap(t,HI,NOPE,['GOOD MORNING,','*SLAB.'],{size:128});
  S.cap(t,NAME,duration,['NAME THE','*DRAGON'],{size:124,y:390});
  S.subs(T,t>=NAME?1262:1320);S.subscribe(T,35.65,36.5,39.2);
 }}
