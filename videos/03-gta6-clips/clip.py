"""Turn a landscape gameplay clip into a premium vertical Short.
Usage: python3 clip.py IN.mp4 OUT.mp4 --start 12 --end 34 --hook "THIS TANK DID WHAT?" --credit "@GameV"
Layout: blurred zoomed background fill, sharp gameplay centered (slightly zoomed), hook on top,
credit line under the video, progress bar. Keeps the original game audio, loudness-normalised."""
import argparse, subprocess, json, os, tempfile
from PIL import Image, ImageDraw, ImageFont
W, H = 1080, 1920
FB = '/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf'; FS = '/usr/share/fonts/opentype/inter/Inter-SemiBold.otf'
a = argparse.ArgumentParser()
a.add_argument('inp'); a.add_argument('out')
a.add_argument('--start', type=float, default=0); a.add_argument('--end', type=float, default=None)
a.add_argument('--hook', required=True); a.add_argument('--credit', required=True)
a.add_argument('--zoom', type=float, default=1.25, help='crop-in on gameplay (1.0 = full frame)')
o = a.parse_args()
if o.end is None:
    o.end = float(json.loads(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'json', o.inp]))['format']['duration'])
dur = o.end - o.start
# --- overlay PNG (hook + credit + disclaimer)
ov = Image.new('RGBA', (W, H)); d = ImageDraw.Draw(ov)
def wrap(text, f, maxw):
    words, lines, cur = text.split(), [], ''
    for w in words:
        t = (cur + ' ' + w).strip()
        if f.getlength(t) > maxw and cur: lines.append(cur); cur = w
        else: cur = t
    return lines + [cur]
size = 104
while True:
    f = ImageFont.truetype(FB, size); lines = wrap(o.hook.upper(), f, 960)
    if len(lines) <= 3 or size < 60: break
    size -= 6
VID_H = int(W / 16 * 9 * o.zoom) if o.zoom > 1 else 608
vid_top = (H - VID_H) // 2
y = vid_top - 70 - (len(lines) - 1) * (size + 14)
for ln in lines:
    for dx, dy in [(5, 6)]: d.text((W / 2 + dx, y + dy), ln, font=f, fill=(0, 0, 0, 200), anchor='ms')
    d.text((W / 2, y), ln, font=f, fill=(255, 255, 255, 255), anchor='ms', stroke_width=4, stroke_fill=(0, 0, 0, 255))
    y += size + 14
fc = ImageFont.truetype(FB, 46)
ct = '🎥 ' if False else ''
cred = f'Clip: {o.credit}'
cw = fc.getlength(cred); cy = vid_top + VID_H + 70
d.rounded_rectangle([W / 2 - cw / 2 - 30, cy - 40, W / 2 + cw / 2 + 30, cy + 40], 40, fill=(255, 40, 160, 235))
d.text((W / 2, cy), cred, font=fc, fill=(255, 255, 255, 255), anchor='mm')
d.text((W / 2, H - 150), 'Fan page · Not affiliated with Rockstar Games', font=ImageFont.truetype(FS, 30), fill=(255, 255, 255, 160), anchor='mm')
tmp = tempfile.mkdtemp(); ovp = os.path.join(tmp, 'ov.png'); ov.save(ovp)
# --- ffmpeg graph
cw_ = f'iw/{o.zoom}'; ch_ = f'ih/{o.zoom}'
fg = (f"[0:v]trim={o.start}:{o.end},setpts=PTS-STARTPTS,fps=30,split[a][b];"
      f"[a]scale=-2:{H},crop={W}:{H},boxblur=30:3,eq=brightness=-0.18:saturation=1.3[bg];"
      f"[b]crop={cw_}:{ch_},scale={W}:{VID_H}:flags=lanczos,eq=contrast=1.06:saturation=1.12[fg];"
      f"[bg][fg]overlay=0:{vid_top}[v1];[v1][1:v]overlay=0:0[v2];"
      f"color=c=0xff3cc8:s={W}x10:r=30[bar];[v2][bar]overlay=x='-w+w*t/{dur}':y={H-10}:shortest=1[v];"
      f"[0:a]atrim={o.start}:{o.end},asetpts=PTS-STARTPTS,afade=t=out:st={max(0, dur-0.4)}:d=0.4,loudnorm=I=-14:TP=-1.5[a]")
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', o.inp, '-loop', '1', '-i', ovp, '-filter_complex', fg, '-map', '[v]', '-map', '[a]',
                '-t', str(dur), '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k',
                '-movflags', '+faststart', o.out], check=True)
print('done', o.out, round(dur, 1), 's')
