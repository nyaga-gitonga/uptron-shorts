// EP 3 — "The final boss clocks out at five": Bop packs everything for the boss fight. The boss is Slab, and his shift is over.
import {THREE,Stage,makeBop,makeSlab,makeDuck,box,at,sign,mat,canvasTex,seg,lerp,ease,mix3,rnd,clamp,outBack,lip,W} from '/src/engine.js';
export const duration=48;
export const lines=[
 {t:.05,who:'narrator',text:'Behind this door waits the final boss.',speed:1,big:1},
 {t:2.75,who:'narrator',text:"And no hero has ever fought him after five o'clock.",speed:1.03},
 {t:6.05,who:'bop',text:"It's fine. I brought everything!",speed:1},
 {t:8.1,who:'narrator',text:'Two hundred potions. Nine swords. And one toaster.',speed:1,numbers:1},
 {t:11.85,who:'bop',text:'This door is too powerful!',speed:1},
 {t:14.1,who:'narrator',text:'The door says pull.',speed:.92,big:1},
 {t:16.5,who:'narrator',text:'And there, on a throne of darkness, sat pure evil.',speed:1},
 {t:19.95,who:'slab',text:"You're late. I was about to lock up.",speed:.97},
 {t:22.15,who:'bop',text:"Slab?! You're the final boss?!",speed:1,big:1},
 {t:24.15,who:'slab',text:"Only on weekdays. It's mostly sitting.",speed:.98},
 {t:26.6,who:'bop',text:'Then fight me, right now!',speed:1},
 {t:28.55,who:'slab',text:"I can't, man. It's five o'clock.",speed:1},
 {t:30.75,who:'slab',text:"You're on the night shift.",speed:.95,big:1},
 {t:33.1,who:'narrator',text:"Subscribe. You can leave whenever you like. Bop can't.",speed:1},
 {t:36.65,who:'narrator',text:'Then, at one minute past five, a hero arrived.',speed:1.02},
 {t:39.75,who:'slab',text:'Hey. Is this the boss fight?',speed:1},
 {t:42.6,who:'narrator',text:'Defeated. By his own toaster.',speed:.96,big:1},
 {t:44.8,who:'narrator',text:'Comment "day shift" or "night shift". Bop got no choice.',speed:1.05,big:1}];
const PUSH=11.6,OPEN=15.75,IN=16.45,LIT=19.7,FIVE=28.0,HAT=31.75,OUT2=36.55,PULL2=38.35,IN2=39.6,TOAST=41.72,HIT=42.12,END=44.75;
export const events=[
 {t:0,type:'music',to:13.75,style:'sneak'},{t:20.0,type:'music',to:27.9,style:'lounge'},{t:36.55,type:'music',to:41.65,style:'hype'},{t:44.8,type:'music',to:47.85,style:'sneak'},
 {t:2.7,type:'whoosh'},{t:6.0,type:'pop'},{t:8.1,type:'pop'},{t:9.35,type:'pop'},{t:10.35,type:'pop'},{t:10.75,type:'ding'},
 {t:PUSH,type:'splat'},{t:12.3,type:'creak'},{t:13.2,type:'land'},{t:14.75,type:'pop'},{t:15.75,type:'creak'},
 {t:IN,type:'slowmo',d:3.1},{t:17.1,type:'whoosh'},{t:LIT,type:'click'},{t:LIT+.06,type:'scratch'},
 {t:22.1,type:'pop'},{t:24.9,type:'slurp'},{t:26.55,type:'whoosh'},
 {t:FIVE,type:'bonk'},{t:FIVE+.3,type:'ding'},{t:29.7,type:'slip'},{t:HAT,type:'land'},{t:32.25,type:'crickets',d:.9},
 {t:33.2,type:'pop'},{t:34.0,type:'click'},{t:34.1,type:'ding'},
 {t:37.4,type:'pop'},{t:PULL2,type:'creak'},{t:IN2,type:'pop'},{t:TOAST-.05,type:'click'},{t:TOAST,type:'ding'},{t:TOAST+.02,type:'jump'},{t:HIT,type:'bonk'},{t:HIT+.1,type:'slide',d:.4},{t:HIT+.42,type:'win'},{t:END,type:'poof'}];
export function build(){
 const S=new Stage(),sc=S.scene;S.sky('#4a1038','#ff7a52');sc.fog=null;
 const O=new THREE.Group(),I=new THREE.Group();sc.add(O,I);
 const gold=o=>mat(0xffb52e,{roughness:.25,metalness:.35,...o}),flames=[];
 const horn=(k,c)=>{const g=new THREE.Group();[[0,0,.34,.3,-.35],[.17,.22,.27,.3,-.1],[.2,.47,.2,.28,.25],[.12,.68,.12,.22,.55]].forEach(([x,y,w,h,r])=>{const b=at(box(w,h,w,c,.06),x,y,0);b.rotation.z=r;g.add(b)});g.scale.set(k,k,k);return g};
 const brazier=(p,x,y,z,k=1)=>{const g=at(new THREE.Group(),x,y,z);g.scale.setScalar(k);g.add(at(box(.24,1.3,.24,gold(),.05),0,.65,0),at(box(.75,.14,.75,gold(),.05),0,.07,0),at(box(.9,.34,.9,0x2a2333,.08),0,1.42,0),at(box(1,.1,1,gold(),.04),0,1.58,0));
  const f=[...Array(9)].map((_,i)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshBasicMaterial({color:[0x23c9e8,0x6ff0ff,0x1497d8][i%3]}));g.add(m);return m});flames.push(T=>f.forEach((m,i)=>{const q=(T*(.9+.5*rnd(i))+rnd(i+8))%1,s=.34*(1-q)+.05;m.scale.set(s,s*1.3,s);m.position.set((rnd(i+3)-.5)*.5*(1-q)+Math.sin(T*5+i)*.05,1.62+q*1.05,(rnd(i+5)-.5)*.5*(1-q));m.rotation.y=T*2+i}));p.add(g);return g};
 const banner=(p,x,y,z,h=3)=>{const g=at(new THREE.Group(),x,y,z);g.add(at(box(1.3,.12,.16,gold(),.04),0,0,0));for(let i=0;i<3;i++)g.add(at(box(.36,h-(i===1?0:.35),.08,mat(i===1?0xe0294a:0xb81a3c,{roughness:.9}),.03),(i-1)*.37,-(h-(i===1?0:.35))/2,.02));g.add(at(box(.34,.34,.05,gold(),.05),0,-h*.42,.09));flames.push(T=>{g.rotation.x=Math.sin(T*1.6+x)*.025});p.add(g)};
 // ---------- outside: a snowy fortress gate at sunset ----------
 for(let i=0;i<11;i++)for(let j=0;j<7;j++){const x=-7.5+i*1.5,y=.7+j*1.4,q=rnd(i*7+j*13);if(Math.abs(x)<2.4&&y<7)continue;if(j===6&&i%2)continue;O.add(at(box(1.44,1.34,1,mat([0x4a4668,0x565177,0x3f3b5a,0x625c86][Math.floor(q*3.99)],{roughness:.6}),.08),x,y,-1.7+(q>.65?.1:0)));if(j===6||(q>.8&&Math.abs(x)>3))O.add(at(box(1.46,.16,1.08,0xf1f6ff,.07),x,y+.7,-1.66+(q>.65?.1:0)))}
 for(let i=0;i<9;i++)for(let j=0;j<7;j++)O.add(at(box(1.9,.4,1.9,mat(j>1&&Math.abs(i-4)<1?0xc9d3f2:0xe6edff,{roughness:.8}),.12),-7.8+i*1.95,-.22-(rnd(i+j*9)>.5?.03:0),-2+j*1.95));
 for(const s of[-1,1]){O.add(at(box(.62,7,.8,gold({color:0xd98d22}),.08),s*2.55,3.4,-1.25));for(let k=0;k<4;k++)O.add(at(box(.78,.26,.95,gold(),.06),s*2.55,.4+k*2.05,-1.25))}
 O.add(at(box(6.1,.9,.95,0x37304f,.1),0,7.2,-1.25),at(box(6.4,.2,1.1,0xf1f6ff,.08),0,7.72,-1.25));
 const em=at(new THREE.Group(),0,7.2,-.7);em.add(at(box(1.5,.95,.3,0x201a30,.14),0,0,0));for(const s of[-1,1]){const h=horn(1.15,gold());h.scale.x*=s;h.position.set(s*.75,.35,.02);em.add(h);const e=at(box(.4,.17,.1,mat(0xff3040,{emissive:0xff1830,emissiveIntensity:3}),.03),s*.33,.02,.17);e.rotation.z=s*.3;em.add(e)}O.add(em);
 const leaf=s=>{const g=at(new THREE.Group(),s*2.24,0,-1.15),c=-s*1.1;for(let i=0;i<4;i++)g.add(at(box(.54,6.6,.26,mat(i%2?0x9c2440:0x83203a,{roughness:.55}),.05),-s*(.29+i*.545),3.32,0));for(const y of[.7,3.3,5.9])g.add(at(box(2.2,.3,.36,mat(0x2b2438,{roughness:.35}),.05),c,y,0));for(const y of[.7,3.3,5.9])for(let i=0;i<4;i++)g.add(at(box(.13,.13,.1,gold(),.04),-s*(.29+i*.545),y,.2));g.add(at(box(.16,.95,.2,gold(),.06),-s*1.9,2.25,.24));O.add(g);return g};
 const dl=leaf(-1),dr=leaf(1);const ps=at(sign(1.12,.62,['PULL'],{bg:'#fff3d0',px:260,glow:.25}),-1.02,4.15,.24);dr.add(ps);
 const voidP=at(new THREE.Mesh(new THREE.PlaneGeometry(4.6,6.8),new THREE.MeshBasicMaterial({map:canvasTex(64,96,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#05030c');g.addColorStop(.7,'#0b1430');g.addColorStop(1,'#1c6f8c');x.fillStyle=g;x.fillRect(0,0,w,h)})})),0,3.35,-1.5);O.add(voidP);
 const peep=[-1,1].map(s=>{const e=at(new THREE.Mesh(new THREE.BoxGeometry(.42,.17,.05),new THREE.MeshBasicMaterial({color:0xff3344})),s*.42,3.7,-1.42);e.rotation.z=s*.3;O.add(e);return e});
 brazier(O,-3.0,0,.1);brazier(O,3.0,0,.1);banner(O,-3.7,6.3,-1.05);banner(O,3.7,6.3,-1.05);
 const hrs=at(sign(1.25,.8,['HOURS','9 TO 5'],{bg:'#fff3d0',px:240,glow:.2}),1.72,1.45,.55);hrs.rotation.y=-.18;hrs.add(at(box(.12,1.1,.12,0x6b4127,.03),0,-.95,-.05));O.add(hrs);
 for(let i=0;i<8;i++){const x=(i%2?1:-1)*(5+rnd(i)*9),h=6+rnd(i+4)*9;for(let k=0;k<4;k++)O.add(at(box(4.4-k*1.1,h/4,3,mat(k>2?0xffe3d8:0x6a2b58,{roughness:.9}),.1),x,h*(k+.5)/4,-14-rnd(i+9)*6))}
 const snow=[...Array(70)].map((_,i)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(.07,.07,.07),new THREE.MeshBasicMaterial({color:0xffffff}));O.add(m);return m});
 // ---------- everything Bop brought ----------
 const mkToaster=()=>{const g=new THREE.Group();g.add(at(box(.86,.56,.5,mat(0xdfe6f2,{roughness:.16,metalness:.55}),.12),0,.33,0),at(box(.9,.12,.54,0x2b2438,.04),0,.06,0),at(box(.62,.04,.1,0x1d1a2b,.02),0,.61,.1),at(box(.62,.04,.1,0x1d1a2b,.02),0,.61,-.1),at(box(.1,.1,.16,0xff3d5e,.03),.46,.4,0));for(const s of[-1,1])g.add(at(box(.09,.16,.03,0x1d1a2b,.02),s*.14,.4,.25));return g};
 const mkToast=()=>{const g=new THREE.Group();g.add(at(box(.52,.5,.11,0xb8692a,.08),0,0,0),at(box(.42,.4,.13,0xffd48a,.06),0,0,0));return g};
 const P=new THREE.Group();sc.add(P);P.add(at(box(1.9,1.45,.85,0x8a5230,.16),0,.74,0),at(box(1.94,.5,.9,0xa8683c,.12),0,1.25,0),at(box(.3,.34,.1,gold(),.05),0,1.05,.46),at(box(.75,.6,.18,0x744226,.08),-.55,.5,.44),at(box(.75,.6,.18,0x744226,.08),.55,.5,.44));
 const pc=[0xff3d5e,0x36a8ff,0x2fe07a,0xc05bff,0xffb52e];for(let r=0;r<4;r++){P.add(at(box(2.1-r*.1,.08,.7,0x6b4127,.02),0,1.56+r*.46,0));for(let i=0;i<7;i++){const c=pc[(i+r*2)%5],x=-.84+r*.03+i*(.28-r*.01);P.add(at(box(.21,.24,.21,mat(c,{emissive:c,emissiveIntensity:.35,roughness:.15}),.06),x,1.73+r*.46,.17),at(box(.09,.09,.09,0xfff0dc,.02),x,1.89+r*.46,.17))}}
 const swords=new THREE.Group();P.add(swords);for(let i=0;i<9;i++){const g=at(new THREE.Group(),(i-4)*.12,1.4,-.38);const c=[0xe9f0ff,0xbfe6ff,0xffe6b0][i%3];g.add(at(box(.2,1.5,.07,mat(c,{roughness:.2,metalness:.3}),.03),0,2.0,0),at(box(.55,.12,.14,gold(),.04),0,2.8,0),at(box(.13,.4,.13,pc[i%5],.04),0,3.06,0),at(box(.2,.16,.18,gold(),.05),0,3.3,0));g.rotation.z=-(i-4)*.13;swords.add(g)}
 const toaster=mkToaster(),toastA=mkToast(),toastB=mkToast();toaster.add(toastA,toastB);sc.add(toaster);const flyT=mkToast();sc.add(flyT);
 // ---------- inside: the throne hall ----------
 for(let i=0;i<13;i++)for(let j=0;j<9;j++){const q=rnd(i*3+j*17);I.add(at(box(1.16,.3,1.16,mat([0x2c2942,0x35314f,0x262338,0x3c3759][Math.floor(q*3.99)],{roughness:.25}),.04),-7.2+i*1.2,-.17,-4+j*1.2))}
 I.add(at(box(2.7,.05,11,mat(0xc41f3f,{roughness:.95}),.02),1.2,.01,3));for(const s of[-1,1])I.add(at(box(.14,.06,11,gold(),.02),1.2+s*1.22,.015,3));
 for(let i=0;i<12;i++)for(let j=0;j<7;j++){const q=rnd(i*11+j*5);I.add(at(box(1.44,1.34,.6,mat([0x3d2f52,0x46365f,0x342846,0x51406d][Math.floor(q*3.99)],{roughness:.6}),.07),-8+i*1.5,.7+j*1.4,-4.6+(q>.7?.12:0)))}
 for(const x of[-5.2,-2.9,3.55,5.8]){I.add(at(box(.95,8.4,.95,mat(0x5a4a78,{roughness:.4}),.12),x,4.3,-3.5),at(box(1.3,.5,1.3,gold({color:0xd98d22}),.08),x,.25,-3.5),at(box(1.2,.24,1.2,gold(),.06),x,6.6,-3.5))}
 banner(I,-4.05,7.6,-4.0,4.2);banner(I,4.68,7.6,-4.0,4.2);brazier(I,-3.4,0,-1.7,1.15);brazier(I,3.35,0,-1.7,1.15);
 const ck=at(new THREE.Group(),-1.15,5.35,-4.05);ck.add(at(box(2.3,2.3,.3,gold({color:0xd98d22}),.3),0,0,0),at(box(1.95,1.95,.12,mat(0xfff3d8,{emissive:0xfff0d0,emissiveIntensity:.25}),.25),0,0,.14));for(let i=0;i<12;i++){const a=i*Math.PI/6,b=at(box(i%3?.08:.12,i%3?.14:.24,.04,i===5?0xe0294a:0x1d1a2b,.01),Math.sin(a)*.78,Math.cos(a)*.78,.22);b.rotation.z=-a;ck.add(b)}
 const hand=(w,l,c,z)=>{const g=at(new THREE.Group(),0,0,z);g.add(at(box(w,l,.04,c,.02),0,l/2-.06,0));ck.add(g);return g};const hh=hand(.13,.5,0x1d1a2b,.24),mh=hand(.09,.76,0xe0294a,.28);I.add(ck);
 const TX=1.2,TZ=-1.4;for(const[w,h,d,y]of[[4.0,.24,3.2,.12],[3.2,.24,2.6,.34]])I.add(at(box(w,h,d,mat(0x5a4a78,{roughness:.35}),.05),TX,y,TZ+.2),at(box(w+.04,.06,.05,mat(0x35e0ff,{emissive:0x20c8ff,emissiveIntensity:1.6}),.02),TX,y+.06,TZ+.2+d/2));
 const th=at(new THREE.Group(),TX,.46,TZ);const dk=mat(0x2a2138,{roughness:.3});th.add(at(box(2.1,.7,1.5,dk,.1),0,.35,0),at(box(1.5,.16,1.25,mat(0xe0294a,{roughness:.9}),.07),0,.76,.1),at(box(2.1,3.6,.4,dk,.12),0,2.2,-.72),at(box(1.5,2.7,.12,mat(0xb81a3c,{roughness:.9}),.08),0,2.2,-.48));for(const s of[-1,1]){th.add(at(box(.36,.55,1.4,dk,.08),s*.95,1.0,0),at(box(.42,.16,1.5,gold(),.05),s*.95,1.3,0),at(box(.42,.42,.42,gold(),.1),s*.95,4.1,-.72));const h=horn(1.05,gold());h.scale.x*=s;h.position.set(s*.98,4.4,-.72);th.add(h)}I.add(th);
 const duck=makeDuck();I.add(duck);const dh=horn(.45,gold()),dh2=horn(.45,gold());
 const motes=[...Array(30)].map((_,i)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(.05,.05,.05),new THREE.MeshBasicMaterial({color:i%3?0x59e6ff:0xff7a8f}));I.add(m);return m});
 const lamp=new THREE.PointLight(0x35d8ff,0,14,1.6);sc.add(lamp);
 // the job: helmet, badge, mug
 const helm=new THREE.Group();helm.add(at(box(1.5,.62,1.3,mat(0x2a2138,{roughness:.25}),.18),0,.3,0),at(box(1.58,.16,1.38,gold(),.05),0,.06,0),at(box(.2,.7,1.36,gold(),.06),0,.33,0));const he=[];for(const s of[-1,1]){const h=horn(1.25,gold());h.scale.x*=s;h.position.set(s*.72,.4,0);helm.add(h);const e=at(box(.42,.13,.08,mat(0xff3040,{emissive:0xff1830,emissiveIntensity:2.4}),.03),s*.38,.33,.67);e.rotation.z=s*.32;helm.add(e);he.push(e)}sc.add(helm);
 const badge=at(sign(.56,.34,['BOSS'],{bg:'#fff',fg:'#1d1a2b',px:500,glow:.15}),.0,.42,.37);badge.scale.set(1,1,.35);
 const mug=new THREE.Group();mug.add(at(box(.3,.36,.3,0xfff3d8,.06),0,0,0),at(box(.32,.1,.32,0xe0294a,.03),0,-.05,0),at(box(.1,.2,.1,0xfff3d8,.03),.2,0,0));
 const bop=makeBop(),slab=makeSlab();sc.add(bop.root,slab.root);slab.torso.add(badge);slab.arms[0].add(mug);mug.position.set(0,-.72,.14);mug.rotation.x=1.3;
 const conf=[...Array(70)].map((_,i)=>{const m=box(.13,.13,.04,[0xffd23f,0xff5a7a,0x36c9ff,0x2fe07a,0xffffff][i%5],.02);m.castShadow=false;sc.add(m);return m});
 let now=0;const bf=o=>bop.face.set({...o,talk:lip('bop',now)}),sf=o=>slab.face.set({stache:1,lid:.45,mouth:'flat',...o,talk:lip('slab',now)});
 const wearPile=(b,sway=0)=>{P.visible=true;P.position.set(b.root.position.x,.5+sway*.5,b.root.position.z-.9);P.rotation.set(0,0,sway);toaster.visible=true;toaster.position.set(P.position.x-sway*3.5,P.position.y+3.38,P.position.z);toaster.rotation.set(0,0,sway)};
 const downPile=()=>{P.visible=true;P.position.set(-1.75,0,.9);P.rotation.set(0,.25,0)};
 const helmOn=(c,extra=0,rz=0)=>{helm.visible=true;c.head.add(helm);helm.position.set(0,c.H[1]-(c===bop?.12:.16)+extra,0);helm.rotation.set(0,0,rz);helm.scale.set(c===bop?1.02:.88,1,c===bop?1.02:.88)};
 const hold=(who,on,tx=0)=>{toaster.visible=on;if(on){const r=who.root.position,a=who.root.rotation.y;toaster.position.set(r.x+Math.sin(a)*.85+tx,r.y+who.leg+.08,r.z+Math.cos(a)*.85);toaster.rotation.set(0,a,0)}};
 const slabThrone=(o={})=>{slab.put(TX,.98,TZ+.2,o.ry||0).sit({al:[-1.2,-.05],ar:[-.55,.18],...o})};
 const bopThrone=(o={})=>{bop.put(TX,1.12,TZ+.32,o.ry||0).sit({al:[-.5,.2],ar:[-.5,.2],...o})};
 const frame0=(T)=>{bop.put(-.1,0,2.4,.12).idle(T*2,{al:[Math.sin(T*46)*.04,.14],ar:[Math.sin(T*46+1)*.04,.14]});wearPile(bop,Math.sin(T*2.6)*.035);bf({size:1.12,px:T%1.2<.6?.6:-.6,py:-.35,mouth:'teeth',brow:-.8,sweat:1})};
 const camHook=(z)=>S.look([.15,2.35,z],[-.05,2.65,1.4],42);
 // boss health bar, drawn like a game interface of our own
 const bar=(T,a,b,name,hp,ghost=hp)=>{if(T<a||T>=b)return;const x=S.x,k=ease(seg(T,a,a+.35)),y=350;x.save();x.globalAlpha=k;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.font='900 58px M';x.lineWidth=16;x.strokeStyle='#1d1a2b';x.strokeText(name,W/2,y-72);x.fillStyle='#fff';x.fillText(name,W/2,y-72);
  x.fillStyle='#1d1a2b';x.beginPath();x.roundRect(W/2-420,y-32,840,64,20);x.fill();x.save();x.beginPath();x.roundRect(W/2-406,y-18,812,36,10);x.clip();x.fillStyle='#4a2038';x.fillRect(0,y-20,W,40);x.fillStyle='#ffe08a';x.fillRect(W/2-406,y-18,812*ghost*k,36);x.fillStyle='#ff2f4e';x.fillRect(W/2-406,y-18,812*hp*k,36);x.fillStyle='rgba(255,255,255,.35)';x.fillRect(W/2-406,y-18,812*hp*k,12);x.restore();x.restore()};
 return T=>{now=T;const t=T;let white=0;
  const out=t<IN||(t>=OUT2&&t<IN2)||t>=END;O.visible=out;I.visible=!out;flames.forEach(f=>f(T));
  snow.forEach((m,i)=>{const k=(rnd(i)+T*(.07+.05*rnd(i+4)))%1;m.position.set(-4.5+rnd(i+20)*9+Math.sin(T+i)*.4,9-k*9,-.6+rnd(i+40)*6);m.rotation.set(T+i,T,0)});
  motes.forEach((m,i)=>{const k=(rnd(i)+T*.06*(1+rnd(i+3)))%1;m.position.set(-3.6+rnd(i+20)*7.6+Math.sin(T+i)*.25,k*7,-2.8+rnd(i+40)*4)});
  // lights
  const dark=t>=IN&&t<LIT;slab.face.mesh.visible=!dark;S.hemi.intensity=dark?.05:out?.95:1.0;S.sun.intensity=dark?.06:out?2.5:2.3;S.rim.intensity=dark?5+9*Math.exp(-Math.max(0,t-18.45)*5)*(t>18.45?1:0):1.5;sc.environmentIntensity=dark?.025:.34;lamp.intensity=out?0:dark?16:9;lamp.position.set(-1.6,1.6,.4);he.forEach(e=>e.material.emissiveIntensity=dark?1.6:1.2);
  P.visible=false;toaster.visible=false;flyT.visible=false;helm.visible=false;bop.root.visible=slab.root.visible=false;mug.visible=false;badge.visible=true;conf.forEach(m=>m.visible=false);toastA.position.set(0,.5,.1);toastB.position.set(0,.5,-.1);toastA.visible=toastB.visible=true;hrs.visible=t<PUSH||t>=END;
  const o1=t<OPEN?0:t<IN?ease(seg(t,OPEN,IN)):t>=PULL2&&t<IN2?ease(seg(t,PULL2,PULL2+.8)):0;dl.rotation.y=-1.25*o1;dr.rotation.y=1.25*o1;const pu=t>=PUSH&&t<13.7?Math.sin(T*38)*.006:0;dl.position.x=-2.24+pu;dr.position.x=2.24+pu;voidP.visible=true;peep.forEach(e=>e.visible=t<IN);
  // clock: creeps towards five, then snaps there
  const mins=t<FIVE?lerp(55,59.4,seg(t,IN,FIVE-.4)):t<OUT2?60:61;const mm=t>=FIVE&&t<FIVE+.5?60+.6*Math.sin((t-FIVE)*45)*Math.exp(-(t-FIVE)*9):mins;mh.rotation.z=-mm/60*Math.PI*2;hh.rotation.z=-(4+mm/60)/12*Math.PI*2;
  // the Duck, unexplained, crosses behind the hall
  duck.visible=!out;const dk1=seg(t,24.1,26.6);duck.position.set(lerp(-1.5,.25,dk1),Math.abs(Math.sin(T*8))*.08,-2.9);duck.rotation.set(0,Math.PI/2-.4,Math.sin(T*8)*.1);duck.scale.setScalar(.9);if(t<24.1||t>=26.55)duck.visible=false;
  if(t<2.35){frame0(T);camHook(8.3-T*.12)}
  else if(t<6){const k=ease(seg(t,2.35,3.05));frame0(T);bf({size:1.05,px:.2,py:-.6,mouth:t>4.6?'o':'teeth',brow:-.8,sweat:1});S.look(mix3([.15,2.35,8],[.1,2.9,15.4-seg(t,3.6,6)*.9],k),mix3([-.05,2.65,1.4],[0,2.75,0],k),lerp(42,44,k))}
  else if(t<8.05){const k=outBack(seg(t,6,6.3));bop.put(-.1,0,2.4,.05).pose({al:[-2.6,.45*k],ar:[-2.6,.45*k],bob:Math.abs(Math.sin(T*10))*.1});wearPile(bop,Math.sin(T*10)*.03);bf({size:1.05,mouth:'open',brow:.9,eyes:t>7.2?'happy':'open'});S.look([.3,2.0,7.6-seg(t,6,8)*.5],[-.1,2.15,1.5],42,-.03)}
  else if(t<9.33){downPile();P.position.set(0,0,1);P.rotation.y=.12;S.look([lerp(-.5,.35,seg(t,8.05,9.33)),2.5,5.2],[0,2.42,1],42)}
  else if(t<10.32){downPile();P.position.set(0,0,1);P.rotation.y=.12;swords.scale.y=1;S.look([.3,3.6,lerp(7.6,7.1,seg(t,9.33,10.32))],[0,3.75,.8],42,.05)}
  else if(t<PUSH){const u=t-10.32;downPile();bop.put(0,0,2.2,0).pose({al:[-1.45,-.2],ar:[-1.45,-.2],bob:.1*Math.abs(Math.sin(u*9))*(1-seg(u,.5,1))});P.position.x=-1.4;hold(bop,true);toaster.position.y+=.12+.1*Math.abs(Math.sin(u*9))*(1-seg(u,.5,1));bf({size:1.05,eyes:'happy',mouth:'smile'});S.look([.1,1.95,lerp(6.9,6.5,seg(u,0,1.2))],[0,1.85,2],42)}
  else if(t<OPEN){downPile();toaster.visible=true;toaster.position.set(-1.05,0,2.0);toaster.rotation.y=.3;const st=t>=13.7,go=!st;const s=Math.sin(T*22);
    if(t<14.9)bop.put(.25,0,-.42,0).pose({al:[.75,.5],ar:[.75,.5],ll:go?s*.6-.3:-.25,lr:go?-s*.6-.3:-.05,lean:-.1,bob:go?Math.abs(s)*.04:0,nod:go?-.1+s*.03:0});else bop.put(.25,0,-.2,lerp(0,2.4,ease(seg(t,14.95,15.3)))).pose({nod:-.3});bop.body.rotation.x=t<14.9?-.12:0;
    bf(go?{size:1.1,mouth:'teeth',brow:-1,sweat:1,eyes:'open',py:-.2,lid:.15}:{size:1.05,mouth:'flat',px:t>14.6?.55:0,py:t>14.6?-.95:0});
    if(t<13.7)S.look([.35,1.9,lerp(6.6,6.0,seg(t,PUSH,13.7))],[.3,2.1,-.6],44,.02,.05,t);else S.look([.5,2.6,lerp(6.6,6.2,seg(t,13.7,OPEN))],[.45,2.75,-.8],44)}
  else if(t<IN){downPile();toaster.visible=true;toaster.position.set(-1.05,0,2.0);toaster.rotation.y=.3;bop.put(0,0,2.7,Math.PI-.3).pose({al:[-1.1+1.0*o1,.2],ar:[-1.1+1.0*o1,.2],lean:-.12*o1});S.look([.2,2.6,lerp(11,8.6,o1)],[0,3.1,-1],44);white=0}
  else if(t<LIT){const k=seg(t,IN,LIT);slabThrone();sf({lid:.1});helmOn(slab);lamp.position.set(-1.9,3.4,-3.2);badge.visible=false;S.look([lerp(.4,1.0,k),1.5,lerp(10.6,6.6,ease(k))],[TX-.05,lerp(3.3,3.15,k),TZ],44)}
  else if(t<22.1){slabThrone({al:[t>21.5?-1.9:-1.2,-.1]});mug.visible=true;helmOn(slab);sf({px:-.4,lid:.48});S.look([TX-.25,2.5,lerp(6.3,5.8,seg(t,LIT,22.1))],[TX,3.05,TZ],44);white=.55*(1-seg(t,LIT,LIT+.2))}
  else if(t<24.1){const u=t-22.1;bop.put(-1.35,0,.9,.35).pose({al:[-1.5-Math.sin(T*14)*.3,.5],ar:[-1.5+Math.sin(T*17)*.3,.5],nod:Math.sin(T*20)*.05,bob:.2*Math.max(0,Math.sin(u*9))*(u<.35?1:0)});bf({size:1.25,px:.45,mouth:'o',brow:-1});S.look([-.95,2.0,lerp(6.4,5.9,seg(u,0,2))],[-1.2,2.15,.9],42,.04,.03,t)}
  else if(t<26.55){const sip=t>25.75;slabThrone({al:[sip?-2.05:-1.2,sip?-.3:-.05],turn:-.25});mug.visible=true;helmOn(slab);sf({px:-.6,lid:.48,mouth:sip?'o':'flat'});bop.put(-1.45,0,.4,.9).idle(T);bf({size:1.15,px:.7,py:-.2,mouth:'o',brow:-.6});S.look([.1,2.7,lerp(11,10.4,seg(t,24.1,26.55))],[-.05,2.45,-1],44)}
  else if(t<FIVE-.02){const j=Math.abs(Math.sin(T*11))*.16;bop.put(-1.35,0,.9,.35).pose({al:[-1.5+Math.sin(T*22)*.4,.1],ar:[-1.5-Math.sin(T*22)*.4,.1],bob:j,lean:.1});bf({size:1.1,px:.5,mouth:'teeth',brow:1});S.look([-.9,1.7,lerp(6.2,5.6,seg(t,26.55,28))],[-1.2,1.75,.9],42,-.06,.02,t)}
  else if(t<FIVE+.75){const u=t-FIVE;S.look([-1.05,4.6,lerp(3.6,3.1,seg(u,0,.7))],[-1.15,4.9,-4],42,0,.12*(1-seg(u,0,.35)),t);white=.2*(1-seg(u,0,.12))}
  else if(t<30.65){const r=ease(seg(t,29.45,29.8));slabThrone({al:[-1.2-1.6*r,-.05+.0*r],ar:[-.55-2.2*r,.1]});mug.visible=r<.05;helmOn(slab,1.0*r);sf({px:-.3,lid:.48,py:.1});S.look([TX-.2,2.7,lerp(6.7,6.4,seg(t,28.7,30.65))],[TX,3.2+.25*r,TZ],44)}
  else if(t<32.2){const p=seg(t,31.35,HAT),q=t>=HAT;bop.put(-.75,0,.9,.25).pose({al:[0,.1],ar:[0,.1]});if(q)bop.squash(lerp(.72,1,outBack(seg(t,HAT,HAT+.3))));bf({size:1.15,px:q?0:.8,py:q?-.5:-.6,mouth:q?'flat':'o',brow:-.7});
    slab.put(.95,0,.75,-.55).pose({al:[-2.3+.75*ease(p)-(q?-.6*seg(t,HAT+.1,HAT+.4):0),-.5],ar:[-2.1+.7*ease(p)+(q?1.3*seg(t,HAT+.1,HAT+.4):0),.0],turn:.0});sf({px:-.6,lid:.48,py:q?0:.1});badge.visible=!q;if(q)helmOn(bop);else{sc.add(helm);helm.visible=true;helm.scale.setScalar(1.0);helm.position.set(-.7,lerp(3.45,2.4,p*p),.95);helm.rotation.set(0,.2,0)}
    S.look([-.08,2.4,lerp(8.8,8.5,seg(t,30.65,32.2))],[-.06,2.75,.6],42)}
  else if(t<OUT2){const u=t-32.2;bopThrone({turn:0});helmOn(bop);const tw=(u>.7&&u<.82)||(t>35.6&&t<35.72);bf({size:1,lid:tw?1:.14,py:t>33.2&&t<34.3?-.8:0,mouth:t>35?'sad':'flat',tear:t>35.4?seg(t,35.4,36.5)+.01:0});S.look([TX,2.5,lerp(7.2,5.2,seg(t,32.2,36.5))],[TX,2.65,TZ],42)}
  else if(t<IN2){const u=t-OUT2,k=seg(u,0,.85);downPile();P.position.set(-1.9,0,.2);const wk=k<1,s=Math.sin(T*9);const px=lerp(-.2,.15,k),pz=lerp(5.2,2.75,k);
    // Slab picks up the toaster, reads the sign, pulls. It opens at once.
    slab.put(.0,0,2.4,t<PULL2-.15?.12:lerp(.12,.9,ease(seg(t,PULL2-.15,PULL2+.1)))).pose({al:[-1.45,-.12],ar:[t>PULL2-.2?-1.5+.9*o1:-1.45,t>PULL2-.2?.5*o1:-.12],bob:.0,turn:t<37.4?0:t<PULL2-.15?.55*ease(seg(t,37.4,37.7)):-.3});badge.visible=false;sf({lid:.45,px:t<37.4?0:.7,py:t<37.4?.75:-.4});hold(slab,true);toaster.position.y-=.05;S.look([.25,2.6,lerp(9.2,10.6,ease(seg(t,37.6,38.6)))],[.1,2.75,0],44)}
  else if(t<END){const u=t-HIT,hit=t>=HIT;badge.visible=false;
    slab.put(-1.4,0,.55,.55).pose({al:[-1.45,-.12],ar:[-1.45,-.12],turn:.1});sf({px:.6,lid:hit&&t<43?.25:.45});hold(slab,true);const pop=seg(t,TOAST-.12,TOAST);if(t>=TOAST){toastA.visible=false}toaster.position.y+=t>=TOAST?.12*Math.exp(-(t-TOAST)*9)*Math.cos((t-TOAST)*30):0;
    const f=seg(hit?ease(seg(u,.1,.5)):0,0,1);bopThrone({ry:-.25,al:hit?[-2.4,.7]:[-.9+Math.sin(T*16)*.25,.4],ar:hit?[-2.4,.7]:[-.9-Math.sin(T*16)*.25,.4],tilt:.42*f,nod:-.15*f,bob:hit?0:Math.abs(Math.sin(T*10))*.06});helmOn(bop,.0,hit?.18*f:0);
    if(hit)bf({eyes:'x',mouth:'o'});else bf({size:1.1,px:-.6,mouth:t>TOAST?'o':'open',brow:t>TOAST?-.8:1});
    const a=[toaster.position.x,toaster.position.y+.6,toaster.position.z],b=[TX-.12,3.7,TZ+1.12];if(t>=TOAST){flyT.visible=true;if(!hit){const k=seg(t,TOAST,HIT);const m=mix3(a,b,k);flyT.position.set(m[0],m[1]+1.5*4*k*(1-k)*.6,m[2]);flyT.rotation.set(k*9,0,k*4)}else{const h=Math.min(1,u/.55);flyT.position.set(b[0]-.55*h,Math.max(.62,b[1]+1.5*h-4.4*h*h),b[2]+.75*h);flyT.rotation.set(-1.35*h,0,h*6)}}
    if(t<HIT+.35)S.look([.0,2.7,10.4],[-.18,2.85,-.6],44,0,hit?.22*(1-seg(u,0,.35)):0,t);
    else if(t<43.75){S.look([.0,2.7,lerp(10.4,10,ease(seg(t,HIT+.35,43.7)))],[-.18,2.85,-.6],44);conf.forEach((m,i)=>{const w=t-HIT-.42;m.visible=w>=0;m.position.set(-2.6+rnd(i)*5.4,7.2+rnd(i+30)*1.5-w*(2.4+rnd(i+9)*2),-.5+rnd(i+70)*2.4);m.rotation.set(w*6+i,w*8*rnd(i),i)})}
    else S.look([TX-.1,2.5,lerp(6.2,5.7,seg(t,43.75,END))],[TX-.45,2.75,TZ],42,-.04);
    white=hit?.55*(1-seg(u,0,.14)):0}
  else{const u=t-END,k=ease(seg(t,45.7,47.8));frame0(T-duration);if(u<.3){const q=outBack(seg(u,0,.28));bop.squash(lerp(.4,1,q));P.scale.y=lerp(.4,1,q);toaster.position.y=P.position.y+3.38*P.scale.y}bf({size:1.12,px:t<47?(t<45.9?0:.1):.6,py:t<46.8?0:-.35,mouth:t<46.8?'sad':'teeth',brow:-.8,sweat:t>46.8?1:0});
    S.look(mix3([.1,2.9,13.2],[.15,2.35,8.3],k),mix3([0,3.5,0],[-.05,2.65,1.4],k),lerp(44,42,k));white=.5*(1-seg(u,0,.15))}
  if(t<END||t>END+.3)P.scale.y=1;
  S.draw();S.flash('#fff3e0',white);
  bar(T,17.2,LIT,'THE FINAL BOSS',1);{const hp=1-ease(seg(T,HIT+.02,HIT+.3));bar(T,IN2+.1,HIT+.62,'BOP, NIGHT SHIFT BOSS',hp,1-ease(seg(T,HIT+.2,HIT+.55)))}
  S.cap(t,-.2,2.7,['BEHIND THIS DOOR:','*THE FINAL BOSS'],{y:400,size:122});
  S.cap(t,14.1,OPEN,['THE DOOR SAYS:'],{y:350,size:112});
  S.cap(t,22.15,24.1,["SLAB?! YOU'RE",'*THE FINAL BOSS?!'],{y:410,size:122,shake:8});
  S.cap(t,30.75,32.2,["YOU'RE ON THE",'*NIGHT SHIFT'],{y:400,size:130});
  S.cap(t,HIT+.62,END,['DEFEATED BY','*HIS OWN TOASTER'],{y:400,size:122});
  S.cap(t,END+.05,47.95,['COMMENT:','*DAY OR NIGHT SHIFT?'],{y:400,size:122});
  S.subs(T);S.subscribe(T,33.2,34.0,36.3);
 }}
