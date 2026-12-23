"""speech.py <episode>: speaks the episode's `lines`; writes out/<ep>.voice.wav and lip-sync data out/<ep>.speech.json."""
import sys,json,re,os,numpy as np
from math import gcd
from scipy.signal import resample_poly,butter,sosfilt
from scipy.io import wavfile
from kokoro_onnx import Kokoro
ep=sys.argv[1]; assert re.fullmatch(r'[\w-]+',ep)
SR=48000; d=os.environ.get('TTS_DIR',os.path.expanduser('~/.cache/uptron-tts'))
# One fixed voice per character. pitch>1 = higher and quicker (speed compensates).
CAST={'bop':('am_puck',1.12,'en-us'),'slab':('bm_george',.93,'en-gb'),'system':('af_heart',1.0,'en-us')}
m=json.load(open(f'out/{ep}.json')); N=int(m['duration']*SR); k=Kokoro(f'{d}/kokoro-v1.0.onnx',f'{d}/voices-v1.0.bin')
mix=np.zeros(N); F=round(m['duration']*30); lip={}; report=[]
for L in sorted(m['lines'],key=lambda l:l['t']):
    v,p,lang=CAST[L['who']]; x,sr=k.create(L.get('say',L['text']),voice=v,speed=L.get('speed',1)/p,lang=lang)
    x=np.asarray(x,dtype=float).squeeze(); on=np.where(np.abs(x)>.012*np.abs(x).max()*3)[0]; x=x[max(0,on[0]-300):on[-1]+900]
    a,b=SR,int(sr*p); g=gcd(a,b); x=resample_poly(x,a//g,b//g); x=sosfilt(butter(2,75,'high',fs=SR,output='sos'),x)
    x=np.tanh(x/np.sqrt(np.mean(x[np.abs(x)>.02*np.abs(x).max()]**2))*.2*1.6)/1.1   # even, close-mic level
    if 'cut' in L: x=x[:int((L['cut']-L['t'])*SR)]; n=min(len(x),240); x[-n:]*=np.linspace(1,0,n)
    i=int(L['t']*SR); x=x[:N-i]; mix[i:i+len(x)]+=x*L.get('gain',1); report.append((L['t'],round(L['t']+len(x)/SR,2),L['who'],L['text']))
    e=lip.setdefault(L['who'],[0]*F)
    for f in range(int(L['t']*30),min(F,int(np.ceil((L['t']+len(x)/SR)*30)))):
        j=int((f/30-L['t'])*SR); w=x[max(0,j-500):max(1,j+1100)]; e[f]=max(e[f],round(float(min(1,np.sqrt(np.mean(w**2))*3.6)) if len(w) else 0,3))
for r,n in zip(report,report[1:]+[None]):
    print(*r,'  <-- OVERLAPS NEXT' if n and r[1]>n[0]+.02 else '')
wavfile.write(f'out/{ep}.voice.wav',SR,mix.astype(np.float32)); json.dump({'lip':lip},open(f'out/{ep}.speech.json','w'))
