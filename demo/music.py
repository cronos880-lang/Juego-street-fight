import numpy as np,json
from scipy import signal
from scipy.io.wavfile import write
R=44100
rng=np.random.default_rng(42)
out=np.zeros((30*R,2))
def time(n):return np.arange(int(n*R))/R
def sin(x):return np.sin(x*np.pi*2)
def ramp(t,d):return np.clip(t/d,0,1)
def noise(t,f):
 x=signal.sosfilt(signal.butter(3,f,fs=R,btype='bandpass',output='sos'),rng.normal(size=len(t)))
 return x/np.std(x)
def add(a,x,pan=0):
 i=round(a*R);n=min(len(x),len(out)-i)
 if n<=0:return
 out[i:i+n]+=x[:n,None]*np.sqrt([1-pan,1+pan])
def drum(a,g=1):
 t=time(.72);add(a,g*(.52*sin(49*t-3.1*np.exp(-42*t))+.142*sin(93*t-1.6*np.exp(-39*t))+.134*noise(t,[300,3300])*np.exp(-61*t))*np.exp(-9*t))
def pluck(a,f,g,pan):
 t=time(.77);x=np.tanh(1.7*sin(f*t+.32*sin(2.004*f*t)*np.exp(-11*t))+.36*sin(3.008*t*f)+.25*sin(2*f*t))
 x*=g*np.exp(-7*t)*ramp(t,.003)
 add(a,x,pan);add(a+.289,x*.28,-pan);add(a+.58,x*.16,pan)
def bell(a,f,g):
 t=time(2.11)
 for n,h in enumerate([1,1.51,2.18,3.8,5.67,7.77]):
  add(a,g*sin(f*h*t)*np.exp(-t*(1.9+n))*(.71**n),.25*(-1)**n)
def woosh(a,d,pan,f,g):
 t=time(d);x=noise(t,f)*np.sin(np.pi*t/d)**2
 add(a,x*g,pan)
bell(.04,386,.17);drum(.05);woosh(.73,.41,.1,[70,1530],.17);drum(1.05);bell(1.07,208,.16)
for j in range(64):
 a=1.04+j*.4;f=55*2**([0,-4,3,-2,0,-4,3,-2][j//8]/12)
 if j>=61:break
 if j%8 in (0,2,3,4,6):drum(a,.68)
 if j%8 in (2,4,6):drum(a+.298,.41)
 if j%2==1:
  t=time(.34);add(a,(noise(t,[500,9100])*.168+sin(183*t-2*np.exp(-34*t))*.182)*np.exp(-16*t))
 for i in range(4):
  t=time(.16);add(a+i*.1,noise(t,[7000,14200])*(.047 if i==2 else .025)*np.exp(-t*(32 if i==2 else 66)),(-1)**i*.49)
 t=time(.399)
 x=sin(f*t)+.42*sin(f*2.002*t)+.11*sin(4*f*t)+.1*sin(f*3*t)
 add(a,.15*np.tanh(2*x)*ramp(t,.029)*ramp(.4-t,.043)*(.76+.24*sin(t*5)))
 for h in range(2):
  if (2*j+h)%8 in [1,4,6] and j<32:continue
  p=[0,7,12,15,12,7,10,7,0,7,12,19,17,15,10,3][(j*2+h)%16]
  pluck(a+.2*h,220*2**(p/12),.065 if h else .091,.35*(-1)**j)
 if j%4==0:
  t=time(1.58)
  for n in [1,1.498,2]:
   add(a,.036*np.tanh(2*sin(f*n*2*t)+sin(4.02*f*n*t))*ramp(t,.11)*ramp(1.58-t,.2),.4 if n==1 else -.4)
music=out.copy()
out[:]=0
for a,i,k,d,*n in json.load(open('moves.json')):
 side=(-1)**i
 woosh(a-.205,.24,-side*.34,[110,2870],.143)
 if k==10:
  z=1.38 if d>15 else .66
  t=time(z)
  add(a-z,(.119*sin(133*t+273*t*t)+.082*noise(t,[720,4300]))*ramp(t,z)*ramp(z-t,.07),-side*.45)
  woosh(a-.346,.39,side*.18,[57,1470],.229)
 if not d:
  bell(a,632,.116);woosh(a-.042,.177,side*.3,[1400,8500],.163)
 else:
  g=.8+d*.034
  t=time(.47)
  punch=.4*sin(71*t-3.7*np.exp(-41*t))+.21*sin(131*t-1.1*np.exp(-64*t))+.23*noise(t,[107,1730])
  add(a,g*(punch*np.exp(-15*t)+.28*noise(t,[1600,9700])*np.exp(-62*t)),.25*side)
  if k in [6,7,19,10]:
   drum(a+.036,.81)
   woosh(a,.304,side*.31,[55,445],.19)
  if k in [19,7] or d>15:drum(a+(.225 if k==19 else .52 if k==7 else .73),.83)
for a in [25.39,26.76,26.97,28.28]:drum(a,1.29)
bell(26.89,155,.34);bell(28.34,440,.17)
for j,f in enumerate([220,329.63,440,554.36,880]):pluck(28.29+.09*j,f,.15,(-1)**j*.32)
t=time(30);out+=music*.88
for channel in range(2):
 ir=noise(time(.46),[300,4900])*np.exp(-time(.46)*12)
 ir=ir*.107/np.linalg.norm(ir)
 out[:,channel]+=signal.fftconvolve(out[:,channel],ir)[:len(out)]
out=np.tanh(out*1.41)*ramp(30-t[:,None],.51)
write('fight.wav',R,(out*30900).astype('int16'))
