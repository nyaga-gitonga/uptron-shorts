"""speech.py <episode>: speaks the episode's `lines`, proof-listens to each one, and writes
out/<ep>.voice.wav plus lip-sync and subtitle timing in out/<ep>.speech.json. Exits 1 if a line is unclear or overlaps."""
import sys,json,re,os,difflib,numpy as np
from math import gcd
from scipy.signal import resample_poly,butter,sosfilt
from scipy.io import wavfile
from kokoro_onnx import Kokoro
import sherpa_onnx
ep=sys.argv[1]; assert re.fullmatch(r'[\w-]+',ep)
SR=48000; d=os.environ.get('TTS_DIR',os.path.expanduser('~/.cache/uptron-tts')); W=f'{d}/sherpa-onnx-whisper-base.en/base.en-'
# One fixed voice per character, blended from the engine's stock voices (never an imitation of a real person).
# full=True gives very short lines the livelier delivery the engine normally keeps for longer sentences.
CAST={
 'narrator':dict(mix=[('bm_george',.5),('bm_lewis',.5)],lang='en-gb',full=False,warm=True),   # warm British documentary storyteller (chosen by Nyaga)
 'bop':dict(mix=[('am_fenrir',1)],lang='en-us',full=True),                                     # bright, over-excited
 'slab':dict(mix=[('am_onyx',.7),('am_michael',.3)],lang='en-us',full=True),                   # deep, lazy American, unbothered
 'dragon':dict(mix=[('bf_emma',.7),('bf_isabella',.3)],lang='en-gb',full=True),               # newborn, dry and very tired of everyone
 'system':dict(mix=[('af_heart',1)],lang='en-us',full=False)}                                  # the game itself
k=Kokoro(f'{d}/kokoro-v1.0.onnx',f'{d}/voices-v1.0.bin')
asr=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=W+'encoder.int8.onnx',decoder=W+'decoder.int8.onnx',tokens=W+'tokens.txt',num_threads=2)
def style(c):
    v=sum(w*k.get_voice_style(n) for n,w in c['mix'])
    if c['full']: v=v.copy(); v[:70]=v[70]
    return v
norm=lambda s:re.sub(r'[^a-z ]','',s.lower())
match=lambda a,b:difflib.SequenceMatcher(None,norm(a),norm(b)).ratio()
def heard(x,sr,say):
    # the recogniser can stutter on very short clips, so give it up to three tries with different silence around the line
    y=resample_poly(x,16000//gcd(sr,16000),sr//gcd(sr,16000)); best=''
    for a,b in((0,0),(1600,3200),(4000,8000)):
        s=asr.create_stream(); s.accept_waveform(16000,np.concatenate([np.zeros(a),y,np.zeros(b)]).astype(np.float32)); asr.decode_stream(s); h=s.result.text.strip()
        best=max(best,h,key=lambda q:match(say,q))
        if match(say,best)>.9: break
    return best
m=json.load(open(f'out/{ep}.json')); N=int(m['duration']*SR); F=round(m['duration']*30)
mix=np.zeros(N); lip={}; subs=[]; bad=0; prev=None
for L in sorted(m['lines'],key=lambda l:l['t']):
    c=CAST[L['who']]; say=L.get('say',L['text']); x,sr=k.create(say,voice=style(c),speed=L.get('speed',1),lang=c['lang']); x=np.asarray(x,dtype=float).squeeze()
    h=heard(x,sr,say); ok=L.get('numbers') or match(say,h)>.8
    on=np.where(np.abs(x)>.03*np.abs(x).max())[0]; x=x[max(0,on[0]-300):on[-1]+1200]; g=gcd(SR,sr); x=resample_poly(x,SR//g,sr//g)
    x=sosfilt(butter(2,70,'high',fs=SR,output='sos'),x)
    if c.get('warm'): x=x+.45*sosfilt(butter(1,190,'low',fs=SR,output='sos'),x)
    loud=np.sqrt(np.mean(x[np.abs(x)>.05*np.abs(x).max()]**2)); x=x/loud*.19; x=np.where(np.abs(x)>.6,np.sign(x)*(.6+.35*np.tanh((np.abs(x)-.6)/.35)),x)  # soft peaks only, keeps the dynamics
    if 'cut' in L: x=x[:int((L['cut']-L['t'])*SR)]; n=min(len(x),240); x[-n:]*=np.linspace(1,0,n)
    i=int(L['t']*SR); x=x[:N-i]; end=L['t']+len(x)/SR; mix[i:i+len(x)]+=x*L.get('gain',1)
    clash=prev is not None and L['t']<prev-.02; prev=end; bad+=(not ok)+clash
    print(f"{L['t']:6.2f} {end:6.2f} {L['who']:9}{L['text']}  [heard: {h}]{'' if ok else '  <-- UNCLEAR'}{'  <-- OVERLAPS PREVIOUS' if clash else ''}")
    e=lip.setdefault(L['who'],[0]*F)
    for f in range(int(L['t']*30),min(F,int(np.ceil(end*30)))):
        j=int((f/30-L['t'])*SR); w=x[max(0,j-500):max(1,j+1100)]; e[f]=max(e[f],round(float(min(1,np.sqrt(np.mean(w**2))*3.4)) if len(w) else 0,3))
    subs.append(dict(t=L['t'],end=round(end,3),who=L['who'],text=L['text'],big=bool(L.get('big'))))
# a touch of room so the voices sit inside the scene
ir=np.zeros(int(.16*SR)); r=np.random.default_rng(3)
for q in range(60): ir[int((.006+.15*r.random()**1.6)*SR)]+=r.choice([-1,1])*.05
from scipy.signal import fftconvolve
mix=mix+.5*sosfilt(butter(1,3500,'low',fs=SR,output='sos'),fftconvolve(mix,ir)[:N])
wavfile.write(f'out/{ep}.voice.wav',SR,mix.astype(np.float32)); json.dump({'lip':lip,'subs':subs},open(f'out/{ep}.speech.json','w')); sys.exit(1 if bad else 0)
