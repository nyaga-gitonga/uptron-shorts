// Blocky-toon engine: original cast, props, camera and captions. Everything is a pure function of time.
import * as THREE from './three.module.js';
import {RoundedBoxGeometry} from './RoundedBoxGeometry.js';
import {RoomEnvironment} from './RoomEnvironment.js';
export {THREE};
export const W=1080,H=1920;
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const lerp=(a,b,k)=>a+(b-a)*k;
export const seg=(t,a,b)=>clamp((t-a)/(b-a));
export const ease=k=>k*k*(3-2*k);
export const outBack=k=>1+2.7*Math.pow(k-1,3)+1.7*Math.pow(k-1,2);
export const mix3=(a,b,k)=>a.map((v,i)=>lerp(v,b[i],k));
// how open a character's mouth is right now (0..1), from the recorded speech
export const lip=(who,t)=>window.speech?.lip?.[who]?.[Math.max(0,Math.round(t*30))]||0;
// Re-time a story: pairs of [finished-video time, story time]. at() maps forwards, inv() maps back.
export const retime=p=>{const f=(x,i,j)=>{for(let n=1;n<p.length;n++)if(x<=p[n][i]||n===p.length-1)return lerp(p[n-1][j],p[n][j],clamp((x-p[n-1][i])/(p[n][i]-p[n-1][i])))};return{at:x=>f(x,0,1),inv:x=>f(x,1,0)}};
export const rnd=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};

export function mat(c,o={}){return new THREE.MeshStandardMaterial({color:c,roughness:.42,metalness:0,...o})}
export function box(w,h,d,c,r=.08,o){const m=new THREE.Mesh(new RoundedBoxGeometry(w,h,d,3,Math.min(r,w/2.01,h/2.01,d/2.01)),c.isMaterial?c:mat(c,o));m.castShadow=m.receiveShadow=true;return m}
export function at(o,x,y,z){o.position.set(x,y,z);return o}
export function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
export function sign(w,h,lines,{bg='#ffd23f',fg='#1d1a2b',px=150,glow=0}={}){
  const g=new THREE.Group();g.add(box(w+.16,h+.16,.16,fg,.06));
  const tex=canvasTex(w*px,h*px,(x,cw,ch)=>{x.fillStyle=bg;x.fillRect(0,0,cw,ch);x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';
    const n=lines.length;let s=ch/n*.78;x.font=`900 ${s}px M`;const mw=Math.max(...lines.map(l=>x.measureText(l).width));if(mw>cw*.88)s*=cw*.88/mw;x.font=`900 ${s}px M`;
    lines.forEach((l,i)=>x.fillText(l,cw/2,ch/2+(i-(n-1)/2)*s*1.08))});
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:tex,roughness:.7,emissive:0xffffff,emissiveMap:tex,emissiveIntensity:glow}));
  m.position.z=.09;g.add(m);return g}

// ---------- characters ----------
class Face{
  constructor(w,h){this.c=document.createElement('canvas');this.c.width=512;this.c.height=Math.round(512*h/w);this.tex=new THREE.CanvasTexture(this.c);this.tex.colorSpace=THREE.SRGBColorSpace;
    this.mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:this.tex,transparent:true,roughness:.6}));this.key=''}
  // eyes: 'open' | 'x' | 'happy';  mouth: smile, open, o, flat, sad, teeth
  set({talk=0,eyes='open',lid=0,px=0,py=0,size=1,mouth='smile',brow=0,sweat=0,tear=0,stache=0,shades=0}){
    const k=JSON.stringify([talk,eyes,lid,px,py,size,mouth,brow,sweat,tear,stache,shades].map(v=>typeof v=='number'?Math.round(v*40):v));if(k===this.key)return;this.key=k;
    const x=this.c.getContext('2d'),w=512,h=this.c.height,I='#1d1a2b';x.clearRect(0,0,w,h);x.lineCap='round';x.lineJoin='round';const ey=h*.4;
    for(const s of[-1,1]){const ex=w/2+s*108,rw=62*size,rh=80*size;x.save();
      if(eyes==='x'){x.strokeStyle=I;x.lineWidth=24;x.beginPath();x.moveTo(ex-42,ey-42);x.lineTo(ex+42,ey+42);x.moveTo(ex+42,ey-42);x.lineTo(ex-42,ey+42);x.stroke()}
      else if(eyes==='happy'){x.strokeStyle=I;x.lineWidth=26;x.beginPath();x.arc(ex,ey+26,48,Math.PI*1.1,Math.PI*1.9);x.stroke()}
      else{x.beginPath();x.roundRect(ex-rw,ey-rh,rw*2,rh*2,46*size);const eg=x.createLinearGradient(0,ey-rh,0,ey+rh);eg.addColorStop(0,'#c9cfe6');eg.addColorStop(.3,'#ffffff');x.fillStyle=eg;x.fill();x.clip();
        x.fillStyle=I;x.beginPath();x.roundRect(ex-32+px*32,ey-42+py*38,64,84,26);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(ex+11+px*32,ey-18+py*38,14,0,7);x.fill();x.globalAlpha=.55;x.beginPath();x.arc(ex-13+px*32,ey+20+py*38,7,0,7);x.fill();x.globalAlpha=1;
        if(lid>0){x.fillStyle=this.skin;x.fillRect(ex-rw-4,ey-rh-4,rw*2+8,(rh*2+8)*lid);x.fillStyle=I;x.fillRect(ex-rw,ey-rh+(rh*2)*lid-6,rw*2,12)}}
      x.restore();
      if(brow){x.strokeStyle=I;x.lineWidth=24;x.beginPath();const b=ey-rh-24;x.moveTo(ex-52*s,b+brow*30);x.lineTo(ex+48*s,b-brow*26);x.stroke()}}
    const my=h*.76,mx=w/2;x.strokeStyle=I;x.fillStyle=I;x.lineWidth=20;x.beginPath();
    if(talk>.12){const o=.25+talk*.85,mw=74+18*(1-talk);x.roundRect(mx-mw,my-52*o,mw*2,112*o,[22*o,22*o,60*o,60*o]);x.fill();x.save();x.clip();x.fillStyle='#ff5c7a';x.beginPath();x.ellipse(mx,my+66*o,56,38*o,0,0,7);x.fill();x.fillStyle='#fff';x.fillRect(mx-62,my-54*o,124,20*o);x.restore()}
    else if(mouth==='smile'){x.arc(mx,my-46,72,.25*Math.PI,.75*Math.PI);x.stroke()}
    else if(mouth==='flat'){x.moveTo(mx-48,my);x.lineTo(mx+48,my);x.stroke()}
    else if(mouth==='sad'){x.arc(mx,my+58,66,1.25*Math.PI,1.75*Math.PI);x.stroke()}
    else if(mouth==='o'){x.ellipse(mx,my,30,38,0,0,7);x.fill()}
    else if(mouth==='open'){x.roundRect(mx-86,my-48,172,108,[20,20,70,70]);x.fill();x.save();x.clip();x.fillStyle='#ff5c7a';x.beginPath();x.ellipse(mx,my+62,60,38,0,0,7);x.fill();x.fillStyle='#fff';x.fillRect(mx-70,my-50,140,22);x.restore()}
    else if(mouth==='teeth'){x.roundRect(mx-84,my-32,168,62,18);x.fillStyle='#fff';x.fill();x.stroke();x.lineWidth=8;x.beginPath();for(let i=-2;i<3;i++){x.moveTo(mx+i*30,my-28);x.lineTo(mx+i*30,my+26)}x.moveTo(mx-80,my);x.lineTo(mx+80,my);x.stroke()}
    if(!stache){x.globalAlpha=.2;x.fillStyle='#ff7a5e';for(const s of[-1,1]){x.beginPath();x.ellipse(w/2+s*182,h*.66,34,20,0,0,7);x.fill()}x.globalAlpha=1}
    if(stache){x.fillStyle='#4a2f27';x.beginPath();x.roundRect(mx-98,my-62,196,42,[30,30,8,8]);x.fill()}
    if(sweat||tear){x.fillStyle='#6fd6ff';const dx=sweat?w*.9:w/2+108,dy=sweat?h*.16+sweat*70:ey+90+tear*90;x.beginPath();x.moveTo(dx,dy-42);x.quadraticCurveTo(dx+38,dy+14,dx,dy+32);x.quadraticCurveTo(dx-38,dy+14,dx,dy-42);x.fill()}
    this.tex.needsUpdate=true}}

export class Char{
  constructor({skin,shirt,pants,shoe,head=[1.25,1.1,1.05],torso=[.92,.78,.6],leg=.5,deco}){
    this.root=new THREE.Group();this.body=new THREE.Group();this.root.add(this.body);const S=mat(skin),T=mat(shirt),P=mat(pants),Z=mat(shoe);this.leg=leg;
    this.legs=[-1,1].map(s=>{const p=at(new THREE.Group(),s*torso[0]*.26,leg,0);p.add(at(box(.36,leg*.8,.4,P,.07),0,-leg*.38,0),at(box(.42,.2,.58,Z,.08),0,-leg+.1,.07));this.body.add(p);return p});
    this.torso=at(new THREE.Group(),0,leg,0);this.torso.add(at(box(...torso,T,.14),0,torso[1]/2,0));this.body.add(this.torso);
    this.arms=[-1,1].map(s=>{const p=at(new THREE.Group(),s*(torso[0]/2+.13),torso[1]*.88,0);p.add(at(box(.27,.46,.34,T,.09),0,-.2,0),at(box(.3,.26,.34,S,.1),0,-.52,0));this.torso.add(p);return p});
    this.head=at(new THREE.Group(),0,torso[1]+.02,0);this.head.add(at(box(...head,S,.2),0,head[1]/2,0));this.torso.add(this.head);
    this.face=new Face(head[0]*.92,head[1]*.92);this.face.skin='#'+new THREE.Color(skin).getHexString();this.face.mesh.position.set(0,head[1]/2,head[2]/2+.012);this.head.add(this.face.mesh);this.H=head;this.T=torso;deco&&deco(this)}
  // place + facing (0 = camera, PI/2 = +x), then pose
  put(x,y,z=0,ry=0){this.root.position.set(x,y,z);this.root.rotation.set(0,ry,0);this.root.scale.set(1,1,1);this.body.rotation.set(0,0,0);this.body.position.set(0,0,0);this.body.scale.set(1,1,1);this.root.visible=true;return this}
  pose({al=[0,0],ar=[0,0],ll=0,lr=0,tilt=0,lean=0,nod=0,turn=0,roll=0,bob=0}={}){
    this.arms[0].rotation.set(al[0],0,-al[1]);this.arms[1].rotation.set(ar[0],0,ar[1]);this.legs[0].rotation.x=ll;this.legs[1].rotation.x=lr;
    this.torso.rotation.set(lean,0,tilt);this.head.rotation.set(nod,turn,roll);this.body.position.y+=bob;return this}
  idle(t,o={}){const b=Math.sin(t*5)*.02;return this.pose({al:[b,.12],ar:[b,.12],nod:Math.sin(t*2.5)*.03,...o}).squash(1+b)}
  run(t){const p=t*19,s=Math.sin(p);return this.pose({al:[-s*1.2,.15],ar:[s*1.2,.15],ll:s*1.1,lr:-s*1.1,lean:.22,bob:Math.abs(Math.cos(p))*.13,nod:-.15})}
  jump(){return this.pose({al:[-2.6,.35],ar:[-2.6,.35],ll:-.9,lr:.7,lean:.12})}
  flail(t){const s=Math.sin(t*34);return this.pose({al:[-2.4+s*.7,.9],ar:[-2.4-s*.7,.9],ll:s*.8,lr:-s*.8})}
  cheer(t){const s=Math.sin(t*22);return this.pose({al:[-2.85,.3+s*.2],ar:[-2.85,.3-s*.2],bob:Math.abs(Math.sin(t*11))*.3,nod:-.15})}
  sit(o={}){return this.pose({ll:-1.45,lr:-1.45,...o})}
  squash(k){this.body.scale.set(1/Math.sqrt(k),k,1/Math.sqrt(k));return this}
}
// THE CAST (original characters — keep these designs consistent between episodes)
export const makeBop=()=>new Char({skin:0x5fe3b0,shirt:0x7a3ff2,pants:0x2b2350,shoe:0xffffff,deco(c){const y=c.H[1];
  c.head.add(at(box(1.34,.34,1.14,0xff7a2f,.14),0,y-.02,0),at(box(1.38,.16,1.18,0xffb23f,.07),0,y-.2,0),at(box(.32,.32,.32,0xffffff,.13),0,y+.28,0));
  c.torso.add(at(box(.52,.24,.07,0x5a27c9,.03),0,.2,.3),at(box(.98,.12,.66,0x5a27c9,.05),0,.05,0),at(box(1.0,.26,.34,0x8f5bff,.12),0,.72,-.26));for(const s of[-1,1])c.torso.add(at(box(.045,.24,.045,0xffffff,.02),s*.13,.6,.31));
  for(let i=0;i<7;i++)c.head.add(at(box(.07,.17,.05,0xffc870,.02),-.54+i*.18,y-.2,.595))}});
export const makeSlab=()=>new Char({skin:0x7f9bd1,shirt:0xff5a7a,pants:0xf4e3c1,shoe:0x8b5a3c,head:[1.02,1.62,.95],torso:[.95,.95,.62],leg:.55,deco(c){
  [[-.27,.7],[.22,.55],[-.12,.3],[.3,.2],[-.33,.12]].forEach(([x,y],i)=>c.torso.add(at(box(.17,.17,.04,i%2?0xffffff:0xffd23f,.02),x,y,.31)));
  c.head.add(at(box(.5,.12,.6,0x33406b,.05),0,c.H[1]+.03,0),at(box(1.08,.1,.5,0x33406b,.04),0,c.H[1]-.02,-.24));for(const s of[-1,1]){c.torso.add(at(box(.3,.1,.1,0xff8a9f,.04),s*.2,.9,.27));c.head.add(at(box(.12,.3,.26,0x7f9bd1,.05),s*.54,.75,0))}}});
// Eggs: a faceted shell from polar angle a (top) to b (bottom), optionally with a broken, jagged rim. Base sits at y=0.
export function eggAt(th,R=.95,H=2.1){return[R*Math.sin(th)*(1-.16*Math.cos(th)),H/2*(1+Math.cos(th))]}
export function makeShell({R=.95,H=2.1,a=0,b=Math.PI,color=0xfff0d2,spots=[],n=14,rim=0,mat:M}={}){const g=new THREE.Group(),p=[];for(let i=0;i<=12;i++){const[x,y]=eggAt(lerp(b,a,i/12),R,H);p.push(new THREE.Vector2(Math.max(.001,x),y))}
  M=M||mat(color,{roughness:.5,side:THREE.DoubleSide,flatShading:true});const m=new THREE.Mesh(new THREE.LatheGeometry(p,n),M);m.castShadow=m.receiveShadow=true;g.add(m);g.shell=M;
  if(rim){const[x,y]=eggAt(rim>0?a:b,R,H);for(let i=0;i<n;i++){const q=i/n*6.283,c=new THREE.Mesh(new THREE.ConeGeometry(x*Math.PI/n*1.05,.2+.12*rnd(i),3),M);c.scale.z=.3;c.castShadow=true;c.position.set(Math.sin(q)*x,y+rim*.09,Math.cos(q)*x);c.rotation.set(rim>0?0:Math.PI,rim>0?q:-q,0,'YXZ');g.add(c)}}
  for(const[th,ph,s,c]of spots){const[x,y]=eggAt(th,R,H),[x2,y2]=eggAt(th+.05,R,H),k=box(s*.82,s*.92,.1,mat(c,{roughness:.35}),s*.3);k.position.set(Math.sin(ph)*(x-.035),y,Math.cos(ph)*(x-.035));k.rotation.set(-Math.atan2(x2-x,y-y2)*1,ph,0,'YXZ');g.add(k)}
  return g}
// The Dragon: tiny, newly hatched, exhausted by everyone. Always wears the top of her eggshell.
export const makeDragon=()=>new Char({skin:0xff5b45,shirt:0xff5b45,pants:0xe8432f,shoe:0xffc23d,head:[1.22,.92,.95],torso:[.74,.6,.6],leg:.26,deco(c){const G=()=>mat(0xffc23d,{roughness:.3}),V=()=>mat(0x7b4df0,{roughness:.45});
  c.torso.add(at(box(.5,.5,.08,0xffe3a6,.05),0,.28,.29));for(const y of[.18,.34])c.torso.add(at(box(.46,.035,.03,0xf2b765,.01),0,y,.335));
  for(const s of[-1,1]){const h=at(new THREE.Group(),s*.6,.62,-.1);h.add(at(box(.24,.2,.24,G(),.06),s*.08,0,0),at(box(.19,.3,.19,G(),.06),s*.2,.17,0),at(box(.12,.24,.12,G(),.05),s*.22,.4,0));c.head.add(h);
    c.head.add(at(box(.1,.34,.3,V(),.05),s*.65,.3,0),at(box(.09,.05,.05,0x9c2418,.02),s*.09,.36,.485));
    const w=at(new THREE.Group(),s*.32,.42,-.32);w.add(at(box(.5,.12,.1,V(),.04),s*.3,.16,0),at(box(.17,.42,.07,V(),.03),s*.14,-.04,0),at(box(.17,.32,.07,V(),.03),s*.32,.0,0),at(box(.17,.2,.07,V(),.03),s*.5,.06,0));c.torso.add(w);(c.wings=c.wings||[]).push(w)}
  const tl=c.tail=at(new THREE.Group(),0,.1,-.3);tl.add(at(box(.34,.3,.4,0xff5b45,.1),0,0,-.15),at(box(.26,.24,.4,0xff5b45,.09),.12,.05,-.45),at(box(.2,.2,.36,0xff5b45,.08),.32,.16,-.62),at(box(.34,.34,.12,G(),.05),.5,.34,-.68));tl.children[3].rotation.z=.785;c.torso.add(tl);
  const cap=c.cap=makeShell({R:.72,H:1.5,a:0,b:1.15,rim:-1,n:12,spots:[[.75,.5,.2,0xff8a5c],[.8,-.9,.16,0xffc23d]]});cap.position.set(0,-.12,-.04);cap.rotation.z=-.1;c.head.add(cap)}});
export function makeDuck(){const g=new THREE.Group();const w=0xffffff;g.add(at(box(.55,.45,.75,w,.14),0,.42,0),at(box(.4,.45,.4,w,.12),0,.85,.28),at(box(.26,.1,.24,0xff9a1f,.04),0,.8,.56));
  for(const s of[-1,1]){g.add(at(box(.05,.1,.08,0x1d1a2b,.02),s*.2,.92,.36));g.add(at(box(.13,.2,.2,0xff9a1f,.04),s*.14,.1,0))}
  g.add(at(box(.32,.12,.32,0xffd23f,.03),0,1.12,.28));for(const[x,z]of[[-.11,.17],[.11,.17],[0,.39],[-.11,.39],[.11,.39]])g.add(at(box(.08,.14,.08,0xffd23f,.02),x,1.22,z));return g}

// ---------- stage ----------
// Molten lava: moving crust with glowing cracks.
export function makeLava(size=120){const m=new THREE.ShaderMaterial({uniforms:{t:{value:0}},vertexShader:'varying vec2 p;varying float d;void main(){p=position.xy;vec4 v=modelViewMatrix*vec4(position,1.);d=-v.z;gl_Position=projectionMatrix*v;}',
  fragmentShader:`varying vec2 p;varying float d;uniform float t;vec2 h(vec2 q){return fract(sin(vec2(dot(q,vec2(127.1,311.7)),dot(q,vec2(269.5,183.3))))*43758.5453);}
  void main(){vec2 q=p*.75+vec2(t*.12,sin(t*.4)*.15);vec2 n=floor(q),f=fract(q);float a=9.,b=9.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(float(i),float(j));vec2 o=.5+.42*sin(t*.7+6.283*h(n+g));vec2 r=abs(g+o-f);float e=max(r.x,r.y)+.25*min(r.x,r.y);if(e<a){b=a;a=e;}else if(e<b)b=e;}
  float c=1.-smoothstep(.02,.34,b-a);vec3 col=mix(vec3(.42,.045,.02),vec3(.95,.2,.03),smoothstep(.75,.1,a));col=mix(col,vec3(1.,.8,.28),c);col+=vec3(.5,.18,0.)*pow(c,3.);
  col=mix(col,vec3(1.,.55,.32),smoothstep(22.,75.,d));gl_FragColor=vec4(col,1.);
  }`});const l=new THREE.Mesh(new THREE.PlaneGeometry(size,size),m);l.rotation.x=-Math.PI/2;return l}
// Drifting glowing embers.
export function makeEmbers(n=46){const g=new THREE.Group();for(let i=0;i<n;i++)g.add(new THREE.Mesh(new THREE.BoxGeometry(.07,.07,.07),new THREE.MeshBasicMaterial({color:i%3?0xffb347:0xff6a2a,toneMapped:false})));
  g.tick=t=>g.children.forEach((m,i)=>{const k=(rnd(i)+t*(.08+.1*rnd(i+9)))%1;m.position.set(-1.7+rnd(i+30)*3.4+Math.sin(t*1.3+i)*.2,-4.4+k*11,-1.6+rnd(i+60)*3);m.scale.setScalar((1-k)*(.6+rnd(i+5)));m.rotation.set(t+i,t*1.4,0)});return g}
export class Stage{
  constructor(){
    this.r=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});this.r.setSize(W,H,false);this.r.shadowMap.enabled=true;this.r.shadowMap.type=THREE.PCFSoftShadowMap;this.r.toneMapping=THREE.ACESFilmicToneMapping;this.r.toneMappingExposure=.72;
    this.scene=new THREE.Scene();this.cam=new THREE.PerspectiveCamera(42,W/H,.1,200);
    const pm=new THREE.PMREMGenerator(this.r);this.scene.environment=pm.fromScene(new RoomEnvironment(),.04).texture;this.scene.environmentIntensity=.34;
    this.hemi=new THREE.HemisphereLight(0xc4d2ff,0xff9a6a,.95);this.scene.add(this.hemi);this.rim=new THREE.DirectionalLight(0xffa0d0,1.5);this.rim.position.set(-9,7,-9);this.scene.add(this.rim);const s=this.sun=new THREE.DirectionalLight(0xffe6c4,3.0);s.position.set(7,16,12);s.castShadow=true;s.shadow.mapSize.set(2048,2048);s.shadow.bias=-.0006;s.shadow.normalBias=.03;const k=s.shadow.camera;k.left=-14;k.right=14;k.top=14;k.bottom=-14;k.far=50;this.scene.add(s);
    this.out=document.getElementById('c');this.out.width=W;this.out.height=H;this.x=this.out.getContext('2d');
    const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')};this.b1=mk(270,480);this.b2=mk(270,480);
    this.vig=canvasTex(270,480,(x,w,h)=>{let g=x.createRadialGradient(w/2,h*.48,h*.3,w/2,h*.48,h*.68);g.addColorStop(0,'rgba(20,5,45,0)');g.addColorStop(1,'rgba(20,5,45,.5)');x.fillStyle=g;x.fillRect(0,0,w,h)}).image}
  sky(top,bot){this.scene.background=canvasTex(8,512,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,top);g.addColorStop(1,bot);x.fillStyle=g;x.fillRect(0,0,w,h)});this.scene.fog=new THREE.Fog(bot,28,75)}
  look(p,q,fov=42,roll=0,shake=0,t=0){const c=this.cam;c.fov=fov;c.updateProjectionMatrix();const n=Math.round(t*30);c.position.set(p[0]+(rnd(n)-.5)*shake,p[1]+(rnd(n+99)-.5)*shake,p[2]);c.up.set(Math.sin(roll),Math.cos(roll),0);c.lookAt(...q)}
  draw(){this.r.render(this.scene,this.cam);this.x.globalAlpha=1;this.x.filter='saturate(1.28) contrast(1.07)';this.x.drawImage(this.r.domElement,0,0);this.x.filter='none';
    // film finish: glow around bright areas, warm light spill from the sun side, vignette
    const a=this.b1,b=this.b2,x=this.x;a.filter='none';a.drawImage(this.r.domElement,0,0,270,480);b.clearRect(0,0,270,480);b.filter='brightness(.56) contrast(4) blur(9px)';b.drawImage(a.canvas,0,0);
    x.imageSmoothingQuality='high';x.globalCompositeOperation='screen';x.globalAlpha=.42;x.drawImage(b.canvas,0,0,W,H);
    const g=x.createRadialGradient(W*1.05,-80,60,W*1.05,-80,1500);g.addColorStop(0,'rgba(255,190,110,.34)');g.addColorStop(1,'rgba(255,150,90,0)');x.globalAlpha=1;x.fillStyle=g;x.fillRect(0,0,W,H);
    x.globalCompositeOperation='source-over';x.drawImage(this.vig,0,0,W,H)}
  flash(c,a){if(a>0){this.x.globalAlpha=a;this.x.fillStyle=c;this.x.fillRect(0,0,W,H);this.x.globalAlpha=1}}
  // Automatic subtitles: every spoken line, a few words at a time, except lines marked `big` (those have their own caption).
  subs(t,y=1320){for(const l of window.speech?.subs||[]){if(l.big||t<l.t||t>=l.end+.12)continue;
    const g=[];for(const w of l.text.split(' ')){const c=g[g.length-1];if(!c||c.length>=4||/[.,?!]$/.test(c[c.length-1])&&c.length>1||(c.join(' ')+w).length>19)g.push([w]);else c.push(w)}
    if(g.length>1){const z=g[g.length-1].join(' '),q=g[g.length-2].join(' ');if(z.length<9&&(q+z).length<26&&!/[.?!]$/.test(q)){g[g.length-2].push(...g.pop())}}
    const n=g.map(c=>c.join('').length+2),sum=n.reduce((p,q)=>p+q,0);let u=l.t;g.forEach((c,i)=>{const e=u+(l.end-l.t)*n[i]/sum;this.cap(t,u,i===g.length-1?l.end+.12:e,[c.join(' ')],{y,size:92,color:l.who==='narrator'?'#ffe9b8':'#fff'});u=e})}}
  // Our own subscribe button: pops in at a, gets pressed at p, leaves at b.
  subscribe(t,a,p,b,y=330){if(t<a||t>=b)return;const x=this.x,on=t>=p,k=outBack(seg(t,a,a+.2))*(1-.12*Math.sin(Math.PI*seg(t,p-.08,p+.12)));x.save();x.translate(W/2,y);x.scale(k,k);
    x.beginPath();x.roundRect(-330,-78,660,156,78);x.fillStyle=on?'#e9e7f2':'#ff2a3c';x.fill();x.lineWidth=16;x.strokeStyle='#1d1a2b';x.stroke();x.textAlign='center';x.textBaseline='middle';x.font='900 78px M';x.fillStyle=on?'#1d1a2b':'#fff';x.fillText(on?'SUBSCRIBED':'SUBSCRIBE',0,6);x.restore()}
  // Caption: lines of text, popping in. y stays inside 300..1350 so the Shorts interface never covers it.
  cap(t,a,b,lines,{y=430,size=112,color='#fff',hi='#ffd23f',rot=0,shake=0}={}){if(t<a||t>=b)return;const x=this.x,k=outBack(seg(t,a,a+.16)),n=Math.round(t*30);
    x.save();x.translate(W/2+(rnd(n)-.5)*shake,y+(rnd(n+7)-.5)*shake);x.rotate(rot);x.scale(k,k);x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';
    lines.forEach((l,i)=>{const h=l.startsWith('*');l=h?l.slice(1):l;let s=size;x.font=`900 ${s}px M`;const w=x.measureText(l).width;if(w>930){s*=930/w;x.font=`900 ${s}px M`}const yy=(i-(lines.length-1)/2)*size*1.1;
      x.strokeStyle='#1d1a2b';x.lineWidth=s*.27;x.strokeText(l,0,yy+s*.06);x.strokeText(l,0,yy);x.fillStyle=h?hi:color;x.fillText(l,0,yy)});x.restore()}
}
