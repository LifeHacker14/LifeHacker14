"""Original synthwave bed + whooshes, numpy only (copyright-free)."""
import numpy as np, wave, sys, json
SR = 44100
def save(p, x):
    x = np.clip(x, -1, 1); x = (x * 32767).astype(np.int16)
    if x.ndim == 1: x = np.stack([x, x], 1)
    w = wave.open(p, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(x.tobytes()); w.close()
def note(m): return 440 * 2 ** ((m - 69) / 12)
def lp(x, a):
    y = np.empty_like(x); s = 0.0
    for i in range(len(x)): s += a * (x[i] - s); y[i] = s
    return y
def saw(f, n, det=0.0):
    t = np.arange(n) / SR; return 2 * ((t * f * (1 + det)) % 1) - 1
def music(total, bpm=100):
    beat = 60 / bpm; N = int((total + 1) * SR); L = np.zeros(N); R = np.zeros(N)
    def put(x, t, g=1.0, pan=0.0):
        i = int(t * SR); m = min(len(x), N - i)
        if m <= 0: return
        L[i:i+m] += g * x[:m] * (1 - pan); R[i:i+m] += g * x[:m] * (1 + pan)
    chords = [(57, 60, 64), (53, 57, 60), (48, 52, 55), (55, 59, 62)]  # Am F C G
    bar = 0; t = 0.0
    while t < total:
        ch = chords[bar % 4]; n = int(4 * beat * SR); tt = np.arange(n) / SR
        pad = sum(saw(note(m), n, d) for m in ch for d in (-0.004, 0.004)) / 6
        pad = lp(pad, 0.04) * np.minimum(1, tt / 0.4) * np.minimum(1, (4 * beat - tt) / 0.3)
        put(pad, t, 0.16, -0.2); put(pad, t, 0.16, 0.2)
        root = ch[0] - 24
        for k in range(8):  # driving 8th bass
            m = int(beat / 2 * SR); b = saw(note(root), m); b = lp(b, 0.08) * np.exp(-np.arange(m) / SR / 0.18)
            put(b, t + k * beat / 2, 0.45)
        for k in range(16):  # arp
            m = int(beat / 4 * SR); f = note(ch[k % 3] + 12 + (12 if k % 4 == 3 else 0))
            a = np.sign(np.sin(2 * np.pi * f * np.arange(m) / SR)) * np.exp(-np.arange(m) / SR / 0.07)
            put(lp(a, 0.15), t + k * beat / 4, 0.07, 0.4 if k % 2 else -0.4)
        for k in range(4):  # kick
            m = int(0.35 * SR); tk = np.arange(m) / SR
            kick = np.sin(2 * np.pi * (50 + 110 * np.exp(-tk / 0.03)) * tk) * np.exp(-tk / 0.18)
            put(kick, t + k * beat, 0.8)
            if k % 2 == 1:  # snare/clap with gated noise
                m2 = int(0.3 * SR); nz = np.random.uniform(-1, 1, m2) * np.exp(-np.arange(m2) / SR / 0.09)
                put(lp(nz, 0.5), t + k * beat, 0.3)
            for h in (0.5,):
                m3 = int(0.05 * SR); hh = np.diff(np.concatenate([[0], np.random.uniform(-1, 1, m3)])) * np.exp(-np.arange(m3) / SR / 0.012)
                put(hh, t + (k + h) * beat, 0.12)
        t += 4 * beat; bar += 1
    out = np.stack([L, R], 1)[: int(total * SR)]
    fade = np.minimum(1, (total - np.arange(len(out)) / SR) / 1.5)[:, None]
    return out * fade
def whoosh(d=0.6):
    n = int(d * SR); nz = np.random.uniform(-1, 1, n); t = np.arange(n) / SR
    env = np.sin(np.pi * t / d) ** 2; y = np.zeros(n); s = 0.0
    for i in range(n):
        a = 0.02 + 0.25 * (t[i] / d); s += a * (nz[i] - s); y[i] = s
    return y * env
def impact(d=1.2):
    n = int(d * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * (35 + 80 * np.exp(-t / 0.05)) * t) * np.exp(-t / 0.5) + lp(np.random.uniform(-1, 1, n), 0.3) * np.exp(-t / 0.08) * 0.4)
if __name__ == '__main__':
    total, out = float(sys.argv[1]), sys.argv[2]
    save(out + '/music.wav', music(total) * 0.9)
    save(out + '/whoosh.wav', whoosh() * 0.5); save(out + '/impact.wav', impact() * 0.8)
