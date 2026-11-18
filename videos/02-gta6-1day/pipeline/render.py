"""Vertical 1080x1920 synthwave countdown short. All visuals drawn here (no Rockstar assets)."""
import json, sys, math, subprocess, wave, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
W, H, FPS = 1080, 1920, 30
B, OUT = sys.argv[1], sys.argv[2]           # build dir (vo/, music), output mp4
beats = json.load(open('beats.json'))
FB = '/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf'
FS = '/usr/share/fonts/opentype/inter/Inter-SemiBold.otf'
def dur(p):
    w = wave.open(p); return w.getnframes() / w.getframerate()
# ---- timeline
t = 0.35; GAP = 0.32
for i, b in enumerate(beats):
    b['t0'] = t; b['d'] = dur(f'{B}/vo/{i:02d}.wav'); b['t1'] = t + b['d'] + GAP; t = b['t1']
TOTAL = t + 0.9; beats[-1]['t1'] = TOTAL
json.dump({'total': TOTAL, 'beats': beats}, open(f'{B}/timeline.json', 'w'), indent=1)
# ---- static background
def lerp(a, b, k): return tuple(int(a[i] + (b[i] - a[i]) * k) for i in range(3))
HOR = 1180
sky = np.zeros((H, W, 3), np.float32)
stops = [(0, (8, 4, 28)), (0.30, (48, 10, 82)), (0.50, (170, 30, 120)), (HOR / H, (255, 120, 80))]
for y in range(HOR):
    k = y / H
    for j in range(len(stops) - 1):
        if stops[j][0] <= k <= stops[j + 1][0]:
            f = (k - stops[j][0]) / (stops[j + 1][0] - stops[j][0]); sky[y] = lerp(stops[j][1], stops[j + 1][1], f); break
sky[HOR:] = (10, 2, 22)
rng = np.random.default_rng(7)
bg = Image.fromarray(sky.astype(np.uint8))
d = ImageDraw.Draw(bg)
for _ in range(160):
    x, y = rng.integers(0, W), rng.integers(0, 640); r = rng.choice([1, 1, 2]); c = int(rng.integers(140, 255))
    d.ellipse([x - r, y - r, x + r, y + r], fill=(c, c, 255))
# sun with stripes
SUN_C, SUN_R = (W // 2, HOR - 120), 330
sun = Image.new('RGBA', (W, H)); sd = ImageDraw.Draw(sun)
for y in range(SUN_C[1] - SUN_R, HOR):
    dy = y - SUN_C[1]
    if abs(dy) > SUN_R: continue
    half = int(math.sqrt(SUN_R ** 2 - dy ** 2)); k = (y - (SUN_C[1] - SUN_R)) / (2 * SUN_R)
    rel = (y - SUN_C[1]) / SUN_R
    if rel > -0.1 and int((y - SUN_C[1]) / 18) % 2 == 1 and ((y - SUN_C[1]) % 18) < 4 + 10 * max(0, rel): continue
    sd.line([(SUN_C[0] - half, y), (SUN_C[0] + half, y)], fill=lerp((255, 230, 90), (255, 40, 140), k) + (255,))
glow = sun.filter(ImageFilter.GaussianBlur(60))
bg = Image.alpha_composite(bg.convert('RGBA'), glow); bg = Image.alpha_composite(bg, glow); bg = Image.alpha_composite(bg, sun)
# skyline silhouette
sk = ImageDraw.Draw(bg); x = 0
while x < W:
    w = int(rng.integers(40, 110)); h = int(rng.integers(30, 190))
    if 300 < x < 780: h = int(h * 0.55)
    sk.rectangle([x, HOR - h, x + w, HOR], fill=(30, 6, 46, 255))
    for wy in range(HOR - h + 12, HOR - 8, 22):
        for wx in range(x + 8, x + w - 8, 18):
            if rng.random() < 0.18: sk.rectangle([wx, wy, wx + 6, wy + 9], fill=(255, 190, 120, 255))
    x += w + int(rng.integers(0, 12))
def palm(img, bx, by, h, lean, s):
    dr = ImageDraw.Draw(img); col = (12, 2, 20, 255); pts = []
    for i in range(40):
        k = i / 39; pts.append((bx + lean * k * k, by - k * h))
    for i, (px, py) in enumerate(pts):
        r = (18 - 9 * i / 39) * s; dr.ellipse([px - r, py - r, px + r, py + r], fill=col)
    tx, ty = pts[-1]
    for a in [-170, -140, -110, -70, -40, -10, 15, 200, 160]:
        ang = math.radians(a); L = 260 * s * (0.8 + 0.4 * abs(math.cos(ang)))
        poly = []
        for j in range(16):
            k = j / 15; px = tx + math.cos(ang) * L * k; py = ty + math.sin(ang) * L * k + 140 * s * k * k
            nx, ny = -math.sin(ang), math.cos(ang); wdt = 26 * s * math.sin(math.pi * k)
            poly.append((px + nx * wdt, py + ny * wdt))
        for j in range(15, -1, -1):
            k = j / 15; px = tx + math.cos(ang) * L * k; py = ty + math.sin(ang) * L * k + 140 * s * k * k
            nx, ny = -math.sin(ang), math.cos(ang); wdt = 26 * s * math.sin(math.pi * k)
            poly.append((px - nx * wdt * 0.2, py - ny * wdt * 0.2))
        dr.polygon(poly, fill=col)
palms = Image.new('RGBA', (W, H))
palm(palms, 70, HOR + 40, 720, 120, 1.15); palm(palms, 1000, HOR + 60, 640, -110, 1.0); palm(palms, 190, HOR + 80, 430, 60, 0.7)
BG = bg
# ---- fonts
fcache = {}
def font(p, s):
    if (p, s) not in fcache: fcache[(p, s)] = ImageFont.truetype(p, s)
    return fcache[(p, s)]
def fit(text, path, maxw, start):
    s = start
    while font(path, s).getlength(text) > maxw and s > 40: s -= 4
    return font(path, s)
def ease(x): x = max(0, min(1, x)); return 1 - (1 - x) ** 3
def back(x):
    x = max(0, min(1, x)); c = 1.9; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2
def grid(img, tt):
    dr = ImageDraw.Draw(img); col = (255, 60, 200, 255)
    off = (tt * 1.4) % 1
    for i in range(14):
        z = i + 1 - off; y = HOR + 1400 / (z + 0.6) - 1400 / (14.6)
        if HOR < y < H: dr.line([(0, y), (W, y)], fill=col, width=max(1, int(6 / (z + 0.3) + 1)))
    for i in range(-14, 15):
        dr.line([(W / 2 + i * 26, HOR), (W / 2 + i * 260, H)], fill=col, width=3)
def text_layer(tt):
    L = Image.new('RGBA', (W, H)); dr = ImageDraw.Draw(L)
    cur = next((b for b in beats if b['t0'] - 0.15 <= tt < b['t1']), beats[0] if tt < beats[0]['t0'] else beats[-1])
    p = (tt - cur['t0'] + 0.15) / 0.45; out = (cur['t1'] - tt) / 0.18
    a = min(1, out)
    sc = back(p) * (1 + 0.012 * (tt - cur['t0']))
    big = cur['big']; fb = fit(big, FB, 900, 220); s = max(10, int(fb.size * sc))
    fbs = font(FB, s); wbig = fbs.getlength(big); y = 560
    for dx, dy, c in [(8, 8, (255, 40, 160)), (-6, -4, (40, 230, 255))]:
        dr.text((W / 2 - wbig / 2 + dx, y + dy), big, font=fbs, fill=c + (int(170 * a),), anchor='lm')
    dr.text((W / 2 - wbig / 2, y), big, font=fbs, fill=(255, 255, 255, int(255 * a)), anchor='lm')
    ps = ease((tt - cur['t0'] - 0.12) / 0.4)
    fsm = fit(cur['small'], FB, 900, 70)
    dr.text((W / 2, y - 175 + 30 * (1 - ps)), cur['small'], font=fsm, fill=(255, 220, 120, int(255 * ps * a)), anchor='mm')
    if 'list' in cur:
        for k, item in enumerate(cur['list']):
            pk = ease((tt - cur['t0'] - 0.5 - k * 1.1) / 0.35)
            if pk <= 0: continue
            yy = 770 + k * 105; x0 = 150 - 80 * (1 - pk)
            dr.rounded_rectangle([x0, yy - 42, x0 + 780, yy + 42], 20, fill=(20, 0, 40, int(200 * pk * a)), outline=(255, 60, 200, int(255 * pk * a)), width=4)
            dr.text((x0 + 40, yy), '✓' if False else str(k + 1), font=font(FB, 52), fill=(40, 230, 255, int(255 * pk * a)), anchor='lm')
            dr.text((x0 + 100, yy), item, font=font(FB, 50), fill=(255, 255, 255, int(255 * pk * a)), anchor='lm')
    return L
def captions(L, tt):
    cur = next((b for b in beats if b['t0'] <= tt < b['t0'] + b['d'] + 0.25), None)
    if not cur: return
    dr = ImageDraw.Draw(L); words = cur['text'].split(); f = font(FB, 58)
    w_ = [len(w) + 2 for w in words]; tot = sum(w_); acc = 0; idx = 0
    prog = (tt - cur['t0']) / cur['d']
    for i, w in enumerate(w_):
        if acc / tot <= prog: idx = i
        acc += w
    lines, line = [], []
    for i, w in enumerate(words):
        if line and f.getlength(' '.join(words[j] for j in line + [i])) > 880: lines.append(line); line = []
        line.append(i)
    lines.append(line)
    y0 = 1500 - (len(lines) - 1) * 40
    dr.rounded_rectangle([70, y0 - 70, W - 70, y0 + (len(lines) - 1) * 80 + 70], 36, fill=(10, 0, 25, 170))
    for li, ln in enumerate(lines):
        txt = ' '.join(words[j] for j in ln); x = W / 2 - f.getlength(txt) / 2; y = y0 + li * 80
        for j in ln:
            wd = words[j]; wl = f.getlength(wd)
            if j == idx:
                dr.rounded_rectangle([x - 10, y - 40, x + wl + 10, y + 38], 12, fill=(255, 40, 160, 235))
            dr.text((x + 3, y + 4), wd, font=f, fill=(0, 0, 0, 200), anchor='lm')
            dr.text((x, y), wd, font=f, fill=(255, 255, 255, 255) if j <= idx else (255, 255, 255, 170), anchor='lm')
            x += wl + f.getlength(' ')
def overlay(tt):
    L = Image.new('RGBA', (W, H)); dr = ImageDraw.Draw(L)
    captions(L, tt)
    # badge
    dr.rounded_rectangle([60, 120, 470, 200], 40, fill=(0, 0, 0, 120), outline=(255, 255, 255, 90), width=2)
    dr.ellipse([90, 148, 114, 172], fill=(255, 40, 80, 255 if int(tt * 2) % 2 == 0 else 120))
    dr.text((135, 160), 'GTA 6 · 1 DAY LEFT', font=font(FB, 38), fill=(255, 255, 255, 255), anchor='lm')
    # progress
    dr.rectangle([0, H - 8, W * tt / TOTAL, H], fill=(255, 60, 200, 255))
    dr.text((W / 2, H - 120), 'Fan page · Not affiliated with Rockstar Games', font=font(FS, 30), fill=(255, 255, 255, 150), anchor='mm')
    return L
def frame(tt):
    im = BG.copy()
    g = Image.new('RGBA', (W, H)); grid(g, tt)
    gb = g.filter(ImageFilter.GaussianBlur(6))
    im = Image.alpha_composite(im, gb); im = Image.alpha_composite(im, g)
    sway = int(6 * math.sin(tt * 1.3))
    im.alpha_composite(palms, (sway, 0))
    # darken top for text
    tl = text_layer(tt)
    glow = tl.filter(ImageFilter.GaussianBlur(18))
    im = Image.alpha_composite(im, glow); im = Image.alpha_composite(im, tl)
    im = Image.alpha_composite(im, overlay(tt))
    # punch zoom on beat starts
    pz = max((1 - (tt - b['t0']) / 0.25) for b in beats if b['t0'] <= tt) if tt >= beats[0]['t0'] else 0
    pz = max(0, pz)
    if pz > 0:
        z = 1 + 0.025 * pz; cw, ch = int(W / z), int(H / z)
        im = im.crop(((W - cw) // 2, (H - ch) // 2, (W - cw) // 2 + cw, (H - ch) // 2 + ch)).resize((W, H))
    a = min(1, tt / 0.35, (TOTAL - tt) / 0.5)
    rgb = im.convert('RGB')
    if a < 1: rgb = Image.blend(Image.new('RGB', (W, H)), rgb, max(0, a))
    return rgb
if __name__ == '__main__':
    only = sys.argv[3] if len(sys.argv) > 3 else None
    if only:
        for s in only.split(','): frame(float(s)).save(f'{B}/preview_{s}.png')
        sys.exit()
    n = int(TOTAL * FPS)
    p = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                          '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', f'{B}/video_noaudio.mp4'], stdin=subprocess.PIPE)
    for i in range(n):
        p.stdin.write(frame(i / FPS).tobytes())
        if i % 150 == 0: print(i, '/', n, flush=True)
    p.stdin.close(); p.wait(); print('total', TOTAL)
