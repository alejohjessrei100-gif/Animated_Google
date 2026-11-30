# Synthetic sound effects for the samurai Short (coded here because the Mixkit library has no clean match).
import numpy as np, subprocess, os
from scipy.signal import butter, sosfilt
SR = 44100
rng = np.random.default_rng(7)
def T(d): return np.arange(int(SR * d)) / SR
def noise(d): return rng.uniform(-1, 1, int(SR * d))
def bp(x, lo, hi): return sosfilt(butter(2, [lo, hi], 'bandpass', fs=SR, output='sos'), x)
def lp(x, f): return sosfilt(butter(2, f, 'lowpass', fs=SR, output='sos'), x)
def hp(x, f): return sosfilt(butter(2, f, 'highpass', fs=SR, output='sos'), x)
def ex(t, k): return np.exp(-t * k)
def pad(x, d): out = np.zeros(int(SR * d)); out[:min(len(x), len(out))] = x[:len(out)]; return out
def mix(*xs):
    n = max(len(x) for x in xs); out = np.zeros(n)
    for x in xs: out[:len(x)] += x
    return out
def at(x, t0, d): out = np.zeros(int(SR * d)); i = int(SR * t0); out[i:i + len(x)] += x[:len(out) - i]; return out
def sine(f, d, ph=0): t = T(d); return np.sin(2 * np.pi * f * t + ph)
def sweep(f0, f1, d):
    t = T(d); f = f0 * (f1 / f0) ** (t / d); return np.sin(2 * np.pi * np.cumsum(f) / SR)
def ring(freqs, d, k):  # metallic ring: inharmonic partials
    t = T(d); return sum(a * np.sin(2 * np.pi * f * t) * ex(t, k * (1 + i * 0.4)) for i, (f, a) in enumerate(freqs))
S = {}
def sfx(name, d=None):
    def w(fn): S[name] = fn(); return fn
    return w
@sfx('snap')            # steel blade snapping: crack + ring + low thump
def _(): t = T(1.0); return 0.9 * hp(noise(1.0), 3000) * ex(t, 90) + 0.8 * ring([(2100, 1), (3150, .7), (4700, .5), (6100, .3)], 1.0, 8) + 0.7 * lp(sine(70, 1.0), 200) * ex(t, 14)
@sfx('crack')           # second, drier crack under the snap
def _(): t = T(0.5); return hp(noise(0.5), 1500) * ex(t, 60) + 0.5 * sine(900, 0.5) * ex(t, 40)
@sfx('hit')             # cinematic hit: sub drop + noise bloom
def _(): t = T(1.2); return 0.9 * sweep(120, 38, 1.2) * ex(t, 3.2) + 0.4 * lp(noise(1.2), 600) * ex(t, 5) + 0.3 * hp(noise(1.2), 4000) * ex(t, 30)
@sfx('sparks')          # crackle of tiny clicks and a bright sizzle
def _():
    t = T(0.6); x = np.zeros(len(t))
    for _i in range(26): i = rng.integers(0, len(t) - 400); x[i:i + 300] += hp(noise(300 / SR), 4000) * ex(T(300 / SR), 500) * rng.uniform(.4, 1)
    return x + 0.25 * hp(noise(0.6), 6000) * ex(t, 6)
@sfx('shing')           # blade drawn / lifted: bright rising ring
def _(): t = T(0.7); return 0.5 * sweep(1800, 5200, 0.7) * ex(t, 5) + 0.4 * ring([(3200, 1), (4800, .6), (6400, .4)], 0.7, 7) + 0.2 * hp(noise(0.7), 5000) * ex(t, 9)
@sfx('shing_small')
def _(): t = T(0.4); return 0.4 * sweep(2200, 4200, 0.4) * ex(t, 9) + 0.3 * ring([(3600, 1), (5400, .5)], 0.4, 10)
@sfx('rewind')          # tape whirr: fast pitched flutter
def _(): t = T(0.32); f = 700 + 2600 * (t / 0.32); return 0.4 * np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * (0.6 + 0.4 * np.sin(2 * np.pi * 55 * t)) * np.hanning(len(t)) + 0.25 * bp(noise(0.32), 2000, 6000) * np.hanning(len(t))
@sfx('musicbox')        # tiny plucked notes
def _():
    out = np.zeros(int(SR * 1.6))
    for i, f in enumerate([1046.5, 1318.5, 1568, 1318.5, 2093]): tt = T(1.0); out += at(0.5 * (np.sin(2 * np.pi * f * tt) + .3 * np.sin(2 * np.pi * 2 * f * tt)) * ex(tt, 5), i * 0.27, 1.6)
    return out
@sfx('click')           # wooden hook click
def _(): t = T(0.2); return 0.8 * bp(noise(0.2), 1500, 4000) * ex(t, 120) + 0.5 * sine(420, 0.2) * ex(t, 60)
@sfx('pop')
def _(): t = T(0.25); return 0.7 * sweep(500, 1300, 0.25) * ex(t, 22) * (1 - ex(t, 400))
@sfx('bloop')           # label pill popping in
def _(): t = T(0.3); return 0.7 * sweep(380, 900, 0.3) * ex(t, 14) + 0.2 * sweep(760, 1800, 0.3) * ex(t, 22)
@sfx('thud')            # soft thump for speech bubbles
def _(): t = T(0.35); return 0.9 * lp(sine(110, 0.35), 300) * ex(t, 16) + 0.3 * lp(noise(0.35), 500) * ex(t, 40)
@sfx('tap')             # wooden tip tapping a floor
def _(): t = T(0.3); return 0.9 * sine(230, 0.3) * ex(t, 34) + 0.6 * bp(noise(0.3), 800, 3000) * ex(t, 90) + 0.4 * sine(115, 0.3) * ex(t, 25)
@sfx('stamp')           # heavy ink stamp: thud + paper
def _(): t = T(0.6); return 1.0 * lp(sine(62, 0.6), 160) * ex(t, 9) + 0.5 * lp(noise(0.6), 900) * ex(t, 30) + 0.2 * hp(noise(0.6), 3000) * ex(t, 50)
@sfx('gatecrash')       # gate kicked open: wood crack + boom
def _(): t = T(1.2); return 0.9 * bp(noise(1.2), 200, 2500) * ex(t, 12) + 0.8 * lp(sine(52, 1.2), 140) * ex(t, 5) + 0.4 * hp(noise(1.2), 2500) * ex(t, 40)
@sfx('gateslam')        # big wooden gate slamming: deep boom, rattle, dust
def _():
    t = T(1.8); boom = 1.0 * lp(sine(48, 1.8), 120) * ex(t, 3.2) + 0.6 * lp(sine(90, 1.8), 220) * ex(t, 6)
    rattle = at(bp(noise(0.9), 150, 900) * ex(T(0.9), 4) * (0.6 + 0.4 * np.sin(2 * np.pi * 38 * T(0.9))), 0.05, 1.8)
    return boom + 0.7 * rattle + 0.5 * hp(noise(1.8), 1200) * ex(t, 35)
@sfx('fall')            # a body falling: thump + cloth
def _(): t = T(0.9); return 0.9 * lp(sine(75, 0.9), 200) * ex(t, 9) + 0.5 * bp(noise(0.9), 300, 1500) * np.hanning(len(t)) * ex(t, 4)
@sfx('clink')           # metal pieces picked up
def _(): t = T(0.5); return 0.6 * ring([(2600, 1), (3900, .6)], 0.5, 18) + 0.2 * hp(noise(0.5), 4000) * ex(t, 80)
@sfx('pagechime')       # calendar page flutter + chime
def _():
    t = T(1.4); fl = at(bp(noise(0.6), 1500, 6000) * (np.sin(2 * np.pi * 14 * T(0.6)) > -0.2) * np.hanning(int(SR * 0.6)), 0, 1.4)
    return 0.5 * fl + 0.45 * at(ring([(1318, 1), (1976, .5)], 1.2, 3), 0.15, 1.4)
@sfx('drone')           # low suspense drone
def _(): t = T(3.0); w = np.hanning(len(t)) ** 0.7; return w * (0.5 * sine(55, 3.0) + 0.35 * sine(55.6, 3.0) + 0.25 * sine(82.4, 3.0) + 0.12 * lp(noise(3.0), 400))
@sfx('furnace')         # furnace lighting: breathy whoosh + crackle
def _(): t = T(1.4); sw = lp(noise(1.4), 700) * np.hanning(len(t)) ** 0.5; return 0.8 * sw + 0.3 * pad(S['sparks'], 1.4)
@sfx('hiss')            # steam hiss from burning hands
def _(): t = T(1.2); return 0.6 * hp(noise(1.2), 3500) * ex(t, 2.2) * (1 - ex(t, 30)) + 0.2 * bp(noise(1.2), 800, 3000) * ex(t, 3)
@sfx('clench')          # leather creak + tight knock
def _(): t = T(0.5); return 0.4 * bp(noise(0.5), 300, 900) * np.hanning(len(t)) * (0.7 + 0.3 * np.sin(2 * np.pi * 30 * t)) + 0.5 * lp(sine(130, 0.5), 250) * ex(t, 20)
@sfx('steps')           # a group walking up: soft stomps
def _():
    out = np.zeros(int(SR * 1.2))
    for i in range(5): tt = T(0.25); out += at((0.8 * lp(sine(95 + 8 * (i % 2), 0.25), 220) + 0.3 * lp(noise(0.25), 700)) * ex(tt, 22), i * 0.2 + rng.uniform(0, .03), 1.2)
    return out
@sfx('slash')           # sword swing: noise sweep + shing
def _(): t = T(0.5); sw = bp(noise(0.5), 600, 7000) * np.sin(np.pi * t / 0.5) ** 2; return 0.8 * sw + 0.3 * pad(S['shing_small'], 0.5)
@sfx('boing')           # cartoon boing
def _(): t = T(0.7); f = 220 + 380 * np.sin(np.pi * t / 0.7) ** 0.7; return 0.7 * np.sin(2 * np.pi * np.cumsum(f * (1 + 0.04 * np.sin(2 * np.pi * 14 * t))) / SR) * ex(t, 4)
@sfx('bell')            # small handbell
def _(): return 0.6 * ring([(1568, 1), (3136, .5), (4180, .3), (2350, .4)], 1.8, 2.4)
@sfx('sealpop')         # wax seal pressed
def _(): t = T(0.3); return 0.8 * sweep(300, 700, 0.3) * ex(t, 30) + 0.5 * bp(noise(0.3), 500, 2500) * ex(t, 70)
@sfx('bowdraw')         # bow creak + string stretch + twang
def _(): t = T(0.8); return 0.35 * bp(noise(0.8), 200, 700) * np.hanning(len(t)) * (0.7 + 0.3 * np.sin(2 * np.pi * 21 * t)) + at(0.5 * sine(310, 0.35) * ex(T(0.35), 12) * (1 + 0.2 * np.sin(2 * np.pi * 30 * T(0.35))), 0.5, 0.8)
@sfx('landing')         # a lord landing from a wall: thud + dust
def _(): t = T(0.9); return 1.0 * lp(sine(60, 0.9), 150) * ex(t, 7) + 0.5 * lp(noise(0.9), 1200) * ex(t, 10) + 0.25 * hp(noise(0.9), 2500) * ex(t, 18)
@sfx('memory')          # memory flash: shimmer
def _(): t = T(1.2); return 0.4 * sweep(900, 3600, 1.2) * np.hanning(len(t)) + 0.3 * ring([(2640, 1), (3960, .6), (5280, .4)], 1.2, 4)
@sfx('resolve')         # soft resolve chord
def _(): t = T(1.6); return np.hanning(len(t)) ** 0.5 * 0.4 * (sine(262, 1.6) + .7 * sine(330, 1.6) + .6 * sine(392, 1.6)) * ex(t, 1.2)
@sfx('heartbeat')
def _(): t = T(0.9); return 0.95 * lp(sine(58, 0.9), 140) * ex(t, 20) * (t < 0.3) + at(0.65 * lp(sine(48, 0.66), 140) * ex(T(0.66), 24), 0.24, 0.9)
@sfx('hammer')
def _(): t = T(0.7); return 0.7 * np.sin(2 * np.pi * 1850 * t) * ex(t, 14) + 0.5 * np.sin(2 * np.pi * 2740 * t) * ex(t, 20) + 0.35 * np.sin(2 * np.pi * 4210 * t) * ex(t, 30) + 0.9 * hp(noise(0.7), 800) * ex(t, 160)
os.makedirs('out', exist_ok=True)
for n, x in S.items():
    x = np.asarray(x, dtype=float); x = np.tanh(1.2 * x / (np.max(np.abs(x)) + 1e-9)) * 0.85
    pcm = (x * 32767).astype('<i2').tobytes()
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '160k', f'out/{n}.mp3'], input=pcm, check=True)
print(len(S), 'sounds:', ' '.join(S))
