import numpy as np
from scipy import signal
from scipy.io.wavfile import write
R=44100
rng=np.random.default_rng(70)
out=np.zeros((R*48,2))
def T(d):return np.arange(int(R*d))/R
def s(x):return np.sin(2*np.pi*x)
def env(t,atk,rate):return np.minimum(t/atk,1)*np.exp(-rate*t)
def hiss(t,lo,hi):
 x=signal.sosfilt(signal.butter(2,[lo,hi],fs=R,btype='bandpass',output='sos'),rng.normal(size=len(t)))
 return x/np.std(x)
def mix(a,v,p=0):
 i=round(a*R)%len(out);n=min(len(v),len(out)-i);q=np.sqrt([1-p,1+p]);out[i:i+n]+=v[:n,None]*q
 if n<len(v):out[:len(v)-n]+=v[n:,None]*q
def note(m):return 440*2**((m-69)/12)
def shamisen(a,m,g,p):
 t=T(.88);f=note(m);u=f*t-.031*np.exp(-56*t)
 z=np.tanh(1.43*s(u+.135*s(2.006*u)*np.exp(-12*t))+.55*s(2*u)+.25*s(4.012*u)+.14*s(5*u))+.2*hiss(t,2100,8100)*np.exp(-84*t)
 x=z*env(t,.002,6.3)*g
 mix(a,x,p);mix(a+.28125,x*.33,-p);mix(a+.5625,x*.15,.7*p)
def drum(a,g):
 t=T(.7)
 mix(a,g*(s(51*t-3.68*np.exp(-48*t))+.21*s(108*t-2*np.exp(-42*t))+.23*hiss(t,200,8100)*np.exp(-80*t))*env(t,.001,11.3))
def snare(a,g):
 t=T(.4)
 mix(a,g*(.6*s(181*t-.87*np.exp(-93*t))+.66*hiss(t,800,10400))*env(t,.001,16))
for bar in range(32):
 a=bar*1.5;stage=bar//8;j=bar%8;root=[38,38,34,36,38,41,34,33][j];b=.09375
 if bar%4==0:
  t=T(2);mix(a,.077*hiss(t,4000,12400)*env(t,.006,2.88),.35)
 if j==7:
  t=T(1.5);mix(a,hiss(t,740,4400)*.087*(t/1.5)**3,-.25)
 for k in ([0,6,9,14] if j%2==0 else [0,3,7,10]):
  if stage!=2 or j>2 or k==0:drum(a+b*k,.69 if not k else .54)
 for k in [4,12]:snare(a+b*k,.39)
 if j in [3,7]:
  for k in [11,14,15]:snare(a+b*k,.13+.04*(k-11))
 for k in range(16):
  if k%2 and stage!=3 and j%2==0:continue
  t=T(.16);mix(a+b*k,hiss(t,7100,15600)*env(t,.001,19 if k%8==6 else 65)*(.065 if not k%2 else .028),.34*(-1)**k)
 for k,d,n in [(0,5,0),(6,2,12),(8,3,0),(11,2,7),(14,2,0)]:
  if stage==2 and j<3 and k>0:continue
  t=T(d*b);f=note(root+n)
  x=.22*np.tanh(1.55*s(f*t)+.64*s(2*f*t)+.28*s(3*f*t)+.16*s(4.01*f*t))
  mix(a+b*k,x*env(t,.014,1.3)*np.clip((d*b-t)/.034,0,1))
 for side in [-1,1]:
  t=T(1.65)
  for n in [12,19,24]:
   u=note(root+n)*t*(1+.002*side)
   mix(a,.044*(s(u)+.32*s(2*u)+.15*s(3*u))*env(t,.128,.64)*np.clip((1.65-t)/.35,0,1),.7*side)
 melody=[[74,77,81,84,81,77],[76,77,74,69,72,76],[74,77,81,86,84,81],[79,76,72,76,79,81],[74,77,81,86,89,86],[84,81,77,72,76,77],[82,81,77,74,77,76],[73,76,81,79,76,73]][j]
 for u,(k,m) in enumerate(zip([0,3,6,8,11,14],melody)):
  if stage==2 and u not in [0,3]:continue
  if stage==0 and j<3 and u%2:continue
  shamisen(a+k*b,m-(12 if stage in [0,2] else 0),.128 if not k%4 else .099,.38*(-1)**u)
 if stage in [1,3]:
  for k in [0,6,12]:
   t=T(.33);u=t*note(root+12);v=np.tanh(2.6*(s(u)+.61*s(1.5*u)+.4*s(3*u)))
   mix(a+k*b,.089*v*env(t,.004,7),-.48)
write('track.wav',R,(np.tanh(out*1.27)*29400).astype('int16'))
