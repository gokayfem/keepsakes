"""Keepsakes, arranged for the three Sonora reveals.
The ending plays decoded pins from checks.json. The arrangement and
instruments adapt Bathyal, with Twinkle, Twinkle as the final melody.
Run with NumPy from this directory to regenerate the entire score.
"""
import json
from pathlib import Path
import wave
import numpy as np

FS, SEC = 48000, 54
PI = np.pi
TAU = 2 * PI
rng = np.random.default_rng(4771)
dry = np.zeros((2, FS * SEC))
send = np.zeros_like(dry)


def clock(sec):
    return np.arange(round(FS * sec)) / FS


def ramp(x):
    x = np.clip(x, 0, 1)
    return (3 - 2*x) * x**2


def edge(t, attack, release):
    return ramp(t/attack) * ramp((t[-1]-t)/release)


def put(t, sig, amp, pan, wet=.58):
    i = round(t*FS)
    start, end = max(0, i), min(dry.shape[1], i+len(sig))
    if end <= start:
        return
    signal = amp*sig[start-i:end-i]
    for j, gain in enumerate([np.sqrt(1-pan), np.sqrt(1+pan)]):
        dry[j,start:end] += signal*gain
        send[j,start:end] += signal*gain*wet


def freq(pitch):
    return 440*2**((pitch-69)/12)


def noise(t, peak, width=1):
    """Diffuse octave-band noise centred at peak (Hz)."""
    f = np.fft.rfftfreq(len(t),1/FS)
    bins = rng.standard_normal(len(f))+1j*rng.standard_normal(len(f))
    spectrum = np.exp(-.5*(np.log2(np.maximum(.001,f)/peak)/width)**2)
    z = np.fft.irfft(bins*spectrum/np.sqrt(1+f), len(t))
    return z / z.std()


def bass(start, end, pitch, amp):
    t = clock(end-start+.62)
    ph = TAU*freq(pitch)*t
    sig = np.sin(ph) + .53*np.sin(2*ph) + .25*np.sin(3*ph) + .15*np.sin(4*ph)*np.sin(2.7*t+1)
    put(start-.12, sig*edge(t,.55,.71), amp, 0, .14)


def key(start, pitch, amp):
    """A felt attack exciting two slightly detuned stiff strings."""
    f = freq(pitch)
    t = clock(4.5)
    sig = np.zeros(len(t))
    power=[1,.53,.19,.13,.082,.033,.031,.022,.009,.018]
    for k,g in enumerate(power,1):
        phi=TAU*k*f*t*np.sqrt(1+.000084*k*k)
        fall=np.exp(-t*(.79+.33*k)*(f/400)**.22)
        pair=np.sin(phi + .13*k)*np.cos(.00083*phi)
        sig+=g*pair*fall
    # The little puff of air as the hammer lands.
    u=clock(.2)
    sig[:len(u)] += noise(u,730,1.2)*.032*np.exp(-u/.028)
    sig*=edge(t,.013, .43)
    pan=np.clip((pitch-69)/32,-.43,.46)
    put(start,sig,amp*.95,pan,.81)
    put(start+.383,sig,.095*amp,-pan-.16,.9)


def drop(start,pitch,amp,pan):
    """A short crystal-water note with a faint pair of reflected taps."""
    t = clock(1.86)
    ph=TAU*freq(pitch)*t-.26*np.exp(-t/.027)
    sig=np.sin(ph)*np.exp(-t/.33)
    for ratio,level,life in [(2.007,.26,.17),(2.77,.091,.105),(4.03,.11,.19),(6.31,.054,.06)]:
        sig+=level*np.sin(ph*ratio)*np.exp(-t/life)
    sig*=edge(t,.009,.25)
    for dt,level,loc in [(0,1,pan),(.374,.22,-pan),(.746,.10,pan)]:
        put(start+dt,sig,level*amp*1.61,loc,.78)


def shimmer(start,pitch,amp,pan):
    t=clock(4.7)
    ph=TAU*freq(pitch)*t
    sig=sum(a*np.sin(r*ph)*np.cos(.0011*r*ph)*np.exp(-t*r**.6)
            for r,a in [(1,1),(2.01,.24),(4.07,.17),(5.49,.16)])
    put(start,sig*edge(t,.048,.41),amp*1.27,pan,1.13)


def strings(start,end,pitch,amp,glaze,attack=.97):
    """Six independent slow bows, sliding into pitch and blooming in vibrato."""
    t=clock(end-start+1.12)
    f=freq(pitch)
    envelope=edge(t,attack,1.18)
    for j in range(6):
        w = TAU*rng.uniform(4.4,5.3)
        a,b,c=rng.uniform(0,TAU,3)
        drift=.00154*np.sin(3.7*t+a)+.00083*np.sin(8.3*t+b)
        trill=.0042*np.sin(w*t+1.9*drift+b)*ramp(t/1.3)
        pickup=-.014*np.exp(-t/.15)
        tuning=np.array([-.0057,.0022,.0001,-.001,.0049,-.0033])[j]
        ph=c+TAU*np.cumsum(f*(1+drift+trill+tuning+pickup))/FS
        tone=np.sin(ph)+.49*np.sin(2*ph+a)
        # Vary the overtone amplitudes between bow strokes.
        bright=np.zeros_like(tone)
        for k in range(3,14):
            colour=rng.uniform(.82,1.18)*k**(-1.15)*np.exp(-(k*f/3800)**2)
            bright+=colour*np.sin(k*ph+k*a)
        body=tone+bright*glaze*(.84+.16*np.sin(3*t+c))
        wave=body*envelope*(1+.105*np.sin(t*3.45+a)+.05*np.sin(t*8.2+c))
        put(start,wave,amp/np.sqrt(6),-.89+j*.35,.76)


def swell(arrival,amp,brightness=1):
    t=clock(4)
    u=t-1.6
    env=np.exp(-abs(u)*np.where(u<0,2.55,1.65))*edge(t,.43,.54)
    for pan in (-.86,.86):
        wash = .51*noise(t,560)+brightness*(.29*noise(t,2210)+.13*noise(t,7500,.46))
        put(arrival-1.6, wash*env, amp,pan,.69)
    # A quiet submerged impact, falling to a little below concert A1.
    t=clock(2.4)
    sweep=TAU*(50*t+5.4*(1-np.exp(-11*t)))
    put(arrival,np.sin(sweep)*edge(t,.018,.41)*np.exp(-2.6*t),amp*4.8,0,.38)


def pin(t0,midi,amp,long=False):
    """Short pluck, beating steel resonance and a wooden resonator."""
    f=freq(midi)
    t=clock(3.65)
    ph=TAU*f*t
    body=np.zeros(len(t))
    times=[(1.,1.,.48 if not long else .74),
           (2.003,.32,.31),(3.013,.125,.19),(4.015,.217,.32),
           (5.858,.16,.18),(6.251,.19,.135),(9.81,.046,.059)]
    for r,vol,decay in times:
        body+=vol*np.sin(ph*r)*np.cos(.00119*ph*r)*np.exp(-t/decay)
    body+=.098*np.sin(TAU*286*t)*np.exp(-t*26)
    body+=.041*np.sin(TAU*617*t)*np.exp(-t*29)
    s=clock(.09)
    body[:len(s)]+=.21*noise(s,3730,.84)*np.exp(-s/.013)
    pan=(midi-76)*.068
    put(t0,body*edge(t,.003,.38),amp,pan,.62)

def grit(at,lo,hi,amp,pan,dur):
    t=clock(dur)
    s=noise(t,lo,.85)+.42*noise(t,hi,.47)
    put(at,s*edge(t,.001,min(.1,dur*.33))*np.exp(-t*7/dur),amp,pan,.36)

def beat(at,amp,pan):
    t=clock(.64)
    ph=TAU*(68*t+3.16*(1-np.exp(-t*14)))
    sig=np.sin(ph)+.38*np.sin(1.58*ph-.42)+.40*noise(t,95,.6)
    put(at,amp*sig*edge(t,.034,.21)*np.exp(-t*12),1,pan,.27)

def bow(start,end,pitches,a,glaze=.62,atk=1.):
    for p in pitches: strings(start+rng.uniform(-.09,.09),end,p,a,glaze,atk)

def chords(rows):
    for start,end,root,pitches,a,glaze in rows:
        bass(start,end,root,a*1.67)
        bow(start-.35,end-.06,pitches,a,glaze)

def piano(rows):
    for r in rows:key(*r)

# The river stone. Ripples, dry grains and the three-note question from Bathyal.
chords([
  (0,4,35,[47,54,61],.161,.35), (4,6.0,31,[43,50,59,66],.119,.51),
  (6,8,40,[52,59,66],.148,.59),(8,10.7,33,[45,52,59,64],.162,.87),
  (10.7,13.5,38,[50,57,62,66],.201,1.),(13.5,16,38,[50,57,64,67],.126,.51)])
piano([
(.36,66,.59),(1.12,76,.47),(1.63,73,.46),(2.63,71,.51),(3.44,54,.34),
(4,62,.56),(4.52,69,.34),(5.33,66,.42),(6.,59,.49),(6.38,74,.40),
(7.,78,.30),(7.56,81,.31),(8.02,57,.49),(8.69,64,.44),(9.32,71,.36),
(10.7,50,.42),(10.731,66,.69),(11.41,76,.51),(11.92,73,.49),(12.78,71,.44),
(13.5,67,.50),(13.62,74,.31),(14.38,66,.43),(15.28,62,.31)])
bow(10.13,12.06,[69],.171,1)
bow(11.83,13.49,[73],.187,.84)
bow(13.15,15.36,[74],.154,.92)
for d in [(3.99,83,.19,-.57),(4.41,74,.122,.61),(4.96,86,.124,-.32),(5.35,81,.1,.46),(6.03,83,.174,.22)]:
    drop(*d)
for j,n in enumerate([64,69,74,76,71,78,81,83,86,90,93]):
    x=j/11
    drop(8.42+2.14*x*(1.43-.43*x),n,.108-.038*x,.75*np.sin(.74*j))
shimmer(10.709,86,.18,.52)
for d in [(4,.10,.74),(6.,.079,.69),(10.7,.19,1.)]:swell(*d)
for j in range(57):
    x=rng.uniform(0,1)
    grit(.384+3.3*x,360*x+280,2170,rng.uniform(.006,.066),-.69+1.27*x,.10+.27*x)

# The locket. A paired low pulse, felt piano, and a rising string countermelody.
chords([
 (16,20,40,[47,54,59,67],.108,.36),
 (20,22,36,[48,55,62,64],.112,.4),
 (22,24,33,[45,52,59,60],.121,.54),
 (24,26.7,38,[45,54,59,64],.147,.81),
 (26.7,29.36,31,[55,59,62,69],.194,.79),
 (29.36,32,35,[47,54,62,67],.127,.47)])
piano([(16.04,52,.32),(16.11,59,.44),(16.177,67,.38),(16.3,71,.69),
 (17.368,81,.541),(18.01,78,.55),(19.02,76,.59),
 (20.011,60,.48),(20.19,67,.394),(20.389,71,.32),(21.03,79,.48),
 (22.025,69,.58),(22.36,71,.52),(22.80,72,.51),(23.307,76,.44),
 (24.109,74,.58),(24.72,62,.41),(25.45,66,.43),(25.758,69,.4),(26.12,74,.37),
 (26.705,55,.48),(26.772,62,.51),(26.835,71,.71),(27.68,81,.49),
 (28.09,78,.38),(28.70,79,.61),(29.76,74,.37),(30.73,67,.41)])
bow(21.61,23.95,[64],.211,.7,1.03)
bow(23.66,26.46,[66],.216,.98,1.02)
bow(26.21,28.17,[67],.256,1.14,.92)
bow(27.66,29.34,[74],.186,.93)
bow(29.09,31.39,[71],.151,.56)
for j in range(8):
    at=16.+j*.977+.034*np.sin(j)
    amp=.27*(1-j*.094)
    beat(at,amp,-.16);beat(at+.27,amp*.82,.18)
grit(20,1640,6830,.147,.51,.14)
shimmer(20.01,88,.115,.49)
shimmer(22.,76,.135,-.37)
for k,n in enumerate([79,83,86]):shimmer(26.705+k*.116,n,.09,.54-.52*k)
for d in [(20,.069,.6),(22,.057,.74),(26.7,.132,.81)]:swell(*d)

# The music box. Gears wind, then the pulse slows to the rate of the drum.
chords([
 (32,36,33,[52,57,60],.14,.43),
 (36,38,41,[53,60,67],.124,.44),
 (38,40,38,[57,62,65],.14,.52),
 (40,42.6,31,[43,50,62,69],.114,.54)])
piano([(32.156,64,.51),(32.802,74,.4),(33.3,71,.46),(34.12,69,.45),
 (36.01,60,.418),(36.448,64,.343),(36.88,69,.316),(37.32,72,.317),
 (38.02,74,.43),(39.63,65,.397),(40.23,67,.45)])
for start,n in [(32.12,10),(33.33,12),(34.61,11)]:
    for j in range(n):
        x=j/n
        grit(start+x*.73+.041*np.sin(TAU*x),750,3290,rng.uniform(.045,.10),.52-.99*x,.093)
for j in range(14):
    grit(43.25-(14-j)*.52,627,3889,.065+j*.002,.31*(-1)**j,.14)
for d in [(36,.069,.59),(38,.051,.73),(42.7,.065,.55)]:swell(*d)
shimmer(36.,84,.082,-.52)
shimmer(38.,81,.102,.52)
shimmer(40.22,79,.074,-.43)

# Tines. The machine reads back the reconstructed rows, including rests.
rows=json.loads(Path(__file__).with_name("checks.json").read_text())
notes=next(r["decoded"] for r in rows if r["c"]==2 and r["h"]==0)
assert len(notes)==16 and sum(a is not None for a in notes)==14
assert notes==[0,0,4,4,5,5,4,None,3,3,2,2,1,1,0,None]
scale=[72,74,76,77,79,81]
for k,a in enumerate(notes):
    if a is None: continue
    vel=[1,.92,1,.94,1.,.89,1.09,0,1.07,.91,1.,.91,.97,.89,1.13,0][k]
    pin(43.25+.52*k,scale[a],1.08*vel,notes[k+1] is None)
bass(43.25,47.34,36,.124)
bow(43.04,45.24,[48,55],.069,.22)
bow(45.01,46.26,[48,53],.068,.24,.51)
bow(46.16,47.37,[48,55],.066,.22,.55)
bass(47.41,49.47,41,.119)
bow(47.11,49.31,[48,57],.064,.22)
bass(49.49,50.49,31,.114)
bow(49.28,50.49,[50,55],.072,.31,.62)
bass(50.53,52.25,36,.157)
bow(50.36,52.42,[48,55,64],.092,.31,.87)

def room():
    """Decorrelated, frequency-damped stereo reverb with early reflections."""
    t=clock(5)
    size=1 << (len(t)+send.shape[1]).bit_length()
    for channel in range(2):
        ir=noise(t,850,1.63)*np.exp(-1.32*t) + noise(t,4800,.75)*np.exp(-3.2*t)*1.23
        ir*=ramp((t-.042)/.08)
        ir*=.29/np.linalg.norm(ir)
        for delay,level in [(0.034,.16),(.071,.12),(.109,.09),(.188,.07)]:
            ir[round((delay+rng.uniform(-.008,.008))*FS)]+=level
        bus=.61*send[channel]+.39*send[1-channel]
        printout=np.fft.irfft(np.fft.rfft(bus,size)*np.fft.rfft(ir,size),size)
        dry[channel]+=printout[:dry.shape[1]]


room()
# Gentle saturation and extra headroom for audio encoding.
mix=np.tanh(dry/3.55)
mix*=edge(clock(SEC),.32,1.55)
mix*=.794/np.abs(mix).max()
samples=np.rint(mix.T*32767).astype('<i2')
with wave.open(str(Path(__file__).with_suffix('.wav')),'wb') as stream:
    stream.setparams((2,2,FS,len(samples),'NONE','not compressed'))
    stream.writeframes(samples.tobytes())
print('Seconds',len(samples)/FS,'Peak',abs(mix).max(),'RMS',np.sqrt(np.mean(mix*mix,axis=1)))
