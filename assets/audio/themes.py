"""Render seven original 16-bar looping scores with layered synths and drums."""
import subprocess
from pathlib import Path
import numpy as np
from scipy.signal import butter,sosfilt
sr=32000
sin=np.sin
# tempo, tonic, chord roots, hook, bass accents, kick pattern, harmonic profile
themes=[
 (122,38,[0,-2,-5,-2],[12,15,19,22,19,17,15,10],[0,3,6,10,14],[0,6,8,11],[1,.54,.12,.19]),
 (154,35,[0,0,3,1],[0,12,7,3,1,7,12,15],[0,2,3,7,8,11,14],[0,3,7,10,14],[1,.26,.4,.18,.22]),
 (136,40,[0,5,8,7],[19,15,14,12,7,10,14,15],[0,6,8,12],[0,4,8,12],[1,.04,.45,.05,.11]),
 (110,36,[0,5,-2,0],[7,10,12,15,17,15,12,7],[0,5,8,13],[0,8,11],[1,.25,.07]),
 (128,41,[0,-5,-2,-7],[12,16,19,21,19,16,14,9],[0,3,6,9,11,14],[0,3,8,10,14],[1,.72,.21,.08,.05]),
 (166,37,[0,-4,3,-2],[0,7,12,10,14,15,10,7],[0,1,4,6,9,10,12,14],[0,6,10],[1,.42,.3,.28,.18,.1]),
 (100,33,[0,3,-2,5],[12,7,10,12,15,14,10,7],[0,4,7,8,12],[0,4,7,8,14],[1,.12,.51,.04,.2])]
for i,(bpm,key,roots,hook,bass,kicks,harm) in enumerate(themes,1):
 rng=np.random.default_rng(i)
 step=15/bpm
 length=round(256*sr*step)
 mix=np.zeros((length,2))
 def put(at,signal,pan=0):
  a=round(at*step*sr)%length
  n=min(len(signal),length-a)
  signal=signal[:,None]*np.sqrt([1-pan,1+pan])
  mix[a:a+n]+=signal[:n]
  if n<len(signal):mix[:len(signal)-n]+=signal[n:]
 def note(at,midi,dur,vol,kind,pan=0):
  t=np.arange(int(sr*step*dur))/sr
  f=440*2**((midi-69)/12)
  phase=2*np.pi*f*t
  env=np.minimum(1,t/(.16 if kind=='pad' else .008))*np.minimum(1,(t[-1]-t)/.042)
  if kind=='pad': y=sin(phase*.997)+sin(phase*1.004)+.3*sin(phase*2)
  elif kind=='bass': y=np.tanh(1.7*sin(phase)+.68*sin(2*phase)+.18*sin(3*phase))*np.exp(-2*t)
  else:
   phase+=.11*sin(t*34)+(.8 if i in (1,5,6) else .18)*sin(phase*2)*np.exp(-10*t)
   y=sum(v*sin(phase*n) for n,v in enumerate(harm,1))*np.exp(-t*[0,6,3,4,2,8,5,1.3][i])
   put(at+3,vol*y*env*.29,-.45)
   put(at+6,vol*y*env*.13,.5)
  put(at,vol*y*env,pan)
 for bar in range(16):
  a=bar*16
  root=key+roots[bar%4]
  for j,offset in enumerate([12,19,28 if i==5 or roots[bar%4] in (3,8,-2) else 27]):
   note(a,root+offset,17,.046,'pad',[-.7,.65,.1][j])
  for j in bass:note(a+j,root+(12 if j in (3,11) else 0),1.85,.32,'bass')
  for j in range(16):
   at=a+j
   t=np.arange(int(sr*.36))/sr
   if j in kicks:put(at,.85*sin(6.28*(49*t+3.6*(1-np.exp(-53*t))))*np.exp(-12*t))
   if j in ([8] if i in (4,7) else [4,12]) or bar%4==3 and j in [14,15]:
    noise=sosfilt(butter(2,1100,'high',fs=sr,output='sos'),rng.normal(size=len(t)))
    put(at,(noise*.2+sin(1180*t)*.26)*np.exp(-19*t))
   if j%2==0 or i in (2,5,6):
    hat=np.diff(rng.normal(size=len(t)+1))
    put(at,.046*hat*np.exp(-t*(23 if j%4==2 else 72)),.32 if j%4 else -.32)
   if i in (1,4,5,7) and j in [3,6,9,11,14]:
    put(at,.23*sin((210 if i==7 else 410)*(j%3+2)*t+4*(1-np.exp(-45*t)))*np.exp(-16*t),-.45)
  for j,k in enumerate([[0,3,6,8,10,14],[0,2,3,6,8,11,14],[0,2,4,7,10,12],[0,4,6,9,12],[0,3,5,6,9,11,14],[0,2,4,6,8,10,12,14],[0,6,8,12]][i-1]):
   pitch=hook[(j+(bar%4)*2+bar//8)%8]
   note(a+k,key+12+pitch+(12 if bar%8==7 else 0),5 if i in (4,7) else 2.45,.185,'lead',.15)
 audio=np.tanh(mix*1.28)*.88
 subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(sr),'-ac','2','-i','-','-b:a','112k',str(Path(__file__).with_name(f'theme{i}.mp3'))],input=audio.astype('<f4').tobytes(),check=True)
