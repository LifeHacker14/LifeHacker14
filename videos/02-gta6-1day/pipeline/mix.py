import json, sys, subprocess
B, OUT = sys.argv[1], sys.argv[2]
tl = json.load(open(f'{B}/timeline.json')); beats = tl['beats']
ins = ['-i', f'{B}/video_noaudio.mp4', '-i', f'{B}/music.wav', '-i', f'{B}/impact.wav']
f = []; vo = []
for i, b in enumerate(beats):
    ins += ['-i', f'{B}/vo/{i:02d}.wav']; ms = int(b['t0'] * 1000)
    f.append(f'[{i+3}:a]aresample=44100,adelay={ms}|{ms},volume=1.6[v{i}]'); vo.append(f'[v{i}]')
k = len(beats) + 3
for i, b in enumerate(beats[1:], 1):
    ins += ['-i', f'{B}/whoosh.wav']; ms = max(0, int((b['t0'] - 0.45) * 1000))
    f.append(f'[{k}:a]adelay={ms}|{ms},volume=0.5[w{i}]'); vo.append(f'[w{i}]'); k += 1
n = len(vo)
f.append(''.join(vo[:len(beats)]) + f'amix=inputs={len(beats)}:normalize=0,asplit=2[vox][sc]')
f.append(f'[1:a][sc]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=300[duck]')
f.append(f'[2:a]volume=0.8[imp]')
f.append('[vox][duck][imp]' + ''.join(vo[len(beats):]) + f'amix=inputs={3 + n - len(beats)}:normalize=0,alimiter=limit=0.9,loudnorm=I=-14:TP=-1.5:LRA=11,apad[a]')
cmd = ['ffmpeg', '-y', '-loglevel', 'error'] + ins + ['-filter_complex', ';'.join(f), '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '44100', '-t', str(tl['total']), '-movflags', '+faststart', OUT]
subprocess.run(cmd, check=True); print('ok', OUT)
