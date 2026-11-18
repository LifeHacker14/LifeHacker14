import json, sys, os, soundfile as sf
from kokoro_onnx import Kokoro
K, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True)
k = Kokoro(f'{K}/kokoro-v1.0.onnx', f'{K}/voices-v1.0.bin')
for i, b in enumerate(json.load(open('beats.json'))):
    a, sr = k.create(b['text'], voice='am_michael', speed=1.08, lang='en-us')
    sf.write(f'{OUT}/{i:02d}.wav', a, sr); print(i, round(len(a)/sr, 2), sr, flush=True)
