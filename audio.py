"""audio.py <episode>: synthesises music, voices and effects from out/<ep>.json. No samples, so nothing to license."""
import sys,json,re,numpy as np
from scipy.signal import butter,sosfilt
from scipy.io import wavfile
ep=sys.argv[1]; assert re.fullmatch(r'[\w-]+',ep)
SR=48000; m=json.load(open(f'out/{ep}.json')); N=int(m['duration']*SR); rng=np.random.default_rng(7)
fx=np.zeros((N,2)); mu=np.zeros((N,2)); duck=np.ones(N)
T=lambda d:np.arange(int(d*SR))/SR
def bp(x,lo,hi):return sosfilt(butter(2,[lo,hi],'band',fs=SR,output='sos'),x)
def lp(x,f):return sosfilt(butter(2,f,'low',fs=SR,output='sos'),x)
def sweep(f):return np.sin(2*np.pi*np.cumsum(f)/SR)
def noise(d):return rng.standard_normal(int(d*SR))
def put(b,t,x,g=1,pan=0):
    i=int(t*SR); x=x[:max(0,N-i)]
    if len(x): b[i:i+len(x),0]+=x*g*(1-max(0,pan)); b[i:i+len(x),1]+=x*g*(1+min(0,pan))
def hz(n):return 440*2**((n-69)/12)
def bell(f,d):t=T(d);return (np.sin(2*np.pi*f*t)+.35*np.sin(2*np.pi*f*4*t)*np.exp(-t*30))*np.exp(-t*9/d*.6)*np.minimum(1,t*400)
def pluck(f,d):t=T(d);return lp(np.sign(np.sin(2*np.pi*f*t))*.5+np.sin(2*np.pi*f*t),2600)*np.exp(-t*7)*np.minimum(1,t*500)
def kick():t=T(.28);return sweep(45+130*np.exp(-t*34))*np.exp(-t*13)
def snare():t=T(.18);return (bp(noise(.18),900,7000)*.7+np.sin(2*np.pi*190*t)*.5)*np.exp(-t*24)
def hat():t=T(.05);return bp(noise(.05),7000,16000)*np.exp(-t*80)
def music(t0,t1,style):
    if style=='hype':
        b=60/138; ch=[(57,60,64),(53,57,60),(60,64,67),(55,59,62)]; mel=[76,0,79,76,81,0,79,76,74,0,76,72,74,76,72,0]
        i=0
        while t0+i*b/2<t1-.05:
            t=t0+i*b/2; c=ch[(i//8)%4]
            if i%2==0: put(mu,t,kick(),.75); put(mu,t+b/2,pluck(hz(c[0]-12),.22),.42)
            if i%4==2: put(mu,t,snare(),.42)
            put(mu,t,hat(),.16,.3); put(mu,t+b/4,hat(),.08,-.3)
            n=mel[(i+(i//16)*3)%16]
            if n: put(mu,t,pluck(hz(n),.3),.2,.2 if i%2 else -.2)
            if i%8 in(0,3,6): [put(mu,t,pluck(hz(x),.35),.13) for x in c]
            i+=1
    elif style=='sneak':  # tiptoe pizzicato in a minor key
        b=60/112; bass=[45,52,45,52,41,48,40,47]; mel=[69,0,72,71,0,69,68,0,65,0,69,68,0,64,0,0]; i=0
        while t0+i*b/2<t1-.05:
            t=t0+i*b/2; n=mel[i%16]
            if i%2==0: put(mu,t,pluck(hz(bass[(i//2)%8]),.3),.6)
            else: put(mu,t,bp(noise(.03),1500,3500)*np.exp(-T(.03)*90),.3,.2)
            if n: put(mu,t,pluck(hz(n),.16),.26,-.2); put(mu,t,bell(hz(n+12),.3),.07,.25)
            i+=1
    else:
        b=60/104; ch=[(60,64,67,71),(57,60,64,67),(62,65,69,72),(55,59,62,65)]; i=0
        while t0+i*b/2<t1-.05:
            t=t0+i*b/2; c=ch[(i//8)%4]
            if i%8 in(0,3,4,7): put(mu,t,lp(pluck(hz(c[0]-24 if i%8<4 else c[2]-24),.4),500),.9)
            if i%8 in(0,3,6): [put(mu,t,bell(hz(x),.6),.13,.2) for x in c]
            put(mu,t,hat(),.1,-.3)
            if i%8 in(2,5): put(mu,t,bp(noise(.03),1500,3500)*np.exp(-T(.03)*90),.35)
            n=[79,0,76,74,0,71,72,0][i%8]
            if n: put(mu,t,bell(hz(n),.5),.17,-.2)
            i+=1
def sfx(e):
    k=e['type']; d=e.get('d',.5)
    if k=='pop': t=T(.09); return sweep(500+900*t/.09)*np.exp(-t*30),.5
    if k=='jump': t=T(.26); return sweep(240+620*(t/.26)**.7)*np.exp(-t*7),.45
    if k=='splat': t=T(.3); return lp(noise(.3),1400)*np.exp(-t*22)*1.1+sweep(170*np.exp(-t*9)+40)*np.exp(-t*12),.8
    if k=='bonk': t=T(.4); return (np.sin(2*np.pi*620*t)+.6*np.sin(2*np.pi*927*t))*np.exp(-t*13)+sweep(60+200*np.exp(-t*25))*np.exp(-t*12),.62
    if k=='slide': t=T(d); return sweep(1100-800*t/d+30*np.sin(t*60))*np.minimum(1,(d-t)*20)*.6,.32
    if k=='sizzle': t=T(.8); return bp(noise(.8),2500,9000)*np.exp(-t*5)*np.minimum(1,t*50),.35
    if k=='land': t=T(.2); return sweep(50+110*np.exp(-t*30))*np.exp(-t*16),.9
    if k=='ding': return np.pad(bell(1318,.6),(0,4800))+np.pad(bell(1760,.6),(4800,0)),.3
    if k=='slip': t=T(.4); return sweep(500+1500*(t/.4)**2)*np.exp(-t*3)*.7,.3
    if k=='whoosh': t=T(.45); return bp(noise(.45),350,2800)*np.sin(np.pi*t/.45)**2,.6
    if k=='slowmo': t=T(d); return (sweep(70+45*np.sin(np.pi*t/d))+.25*bp(noise(d),200,900))*np.sin(np.pi*t/d)**.6,.6
    if k=='win':
        x=np.zeros(int(1.3*SR))
        for i,n in enumerate([72,76,79,84,88]): b=bell(hz(n),.8)+.4*pluck(hz(n),.8); s=int(i*.075*SR); x[s:s+len(b)]+=b
        return x,.33
    if k=='scratch': t=T(.42); return bp(noise(.42)+3*np.sign(sweep(700+600*np.sin(t*38))),500,5000)*np.exp(-t*4)*np.abs(np.sin(t*38)),.33
    if k=='slurp': t=T(.55); return bp(noise(.55),600,2600)*(.55+.45*np.sign(np.sin(2*np.pi*(18+30*t)*t)))*np.minimum(1,t*20)*np.minimum(1,(.55-t)*30),.6
    if k=='quack': t=T(.17); s=2*((np.cumsum(330-500*t)/SR)%1)-1; return bp(s,900,2400)*np.sin(np.pi*t/.17)**.5*2,.42
    if k=='crickets': t=T(d); return np.sin(2*np.pi*4300*t)*(np.sin(2*np.pi*28*t)>0)*((t%.5)<.24)*np.minimum(1,t*9),.13
    if k=='click': t=T(.07); return bp(noise(.07),900,6000)*np.exp(-t*80)+np.sin(2*np.pi*180*t)*np.exp(-t*50),.9
    if k=='alarm': t=T(1.15); return lp(np.sign(sweep(np.where((t%.3)<.15,880,620))),3000)*np.minimum(1,(1.15-t)*20),.26
    if k=='poof': t=T(.35); return lp(noise(.35),2200)*np.exp(-t*12)*np.minimum(1,t*90)+.6*sweep(900*np.exp(-t*8)+80)*np.exp(-t*9),.6
    if k=='tick': t=T(.05); return bp(noise(.05),1800,6000)*np.exp(-t*110)+np.sin(2*np.pi*1150*t)*np.exp(-t*90)*.5,.4
    if k=='creak': t=T(.75); return bp(np.sign(sweep(95+70*np.sin(np.pi*t/.75)+14*np.sin(t*47))),500,2600)*np.sin(np.pi*t/.75)**.7,.3
    raise SystemExit(f'unknown sound: {k}')
for e in m['events']:
    if e['type']=='music': music(e['t'],e['to'],e['style']); mu[int(e['to']*SR):]=0; continue
    x,g=sfx(e); put(fx,e['t'],x,g)
vr,vo=wavfile.read(f'out/{ep}.voice.wav'); assert vr==SR; vo=np.pad(vo.astype(float),(0,N))[:N]
# music and effects drop well under the voice whenever someone speaks
H=480; lvl=np.array([np.abs(vo[i:i+H]).max() for i in range(0,N,H)]); talk=np.convolve((lvl>.03).astype(float),np.ones(25),'same')>0
g=np.convolve(np.pad(talk.astype(float),8,mode='edge'),np.ones(17)/17,'valid'); g=np.interp(np.arange(N),np.arange(len(g))*H,g)[:,None]
mix=np.tanh((fx*(1-.45*g)*.8+mu*.5*(1-.68*g)+vo[:,None]*1.25)*1.05); mix*=.89/np.abs(mix).max(); wavfile.write(f'out/{ep}.wav',SR,(mix*32767).astype(np.int16))
