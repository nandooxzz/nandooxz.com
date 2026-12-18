# vibe loop

Gera `client/public/vibe/vibe-loop.{webm,mp4}` e `vibe-poster.jpg` a partir da cena do esquete
(`Videos Gen/.claude/skills/nandooxz-esquetes/assets/scene.html`): plano aberto, quadrado, nando no headbang e o Bro curtindo.

1. Numa pasta de trabalho com `media/` (copie `fl-studio-logo.png`, `logo-glow.png`, `nando.glb` e `jetbrains-mono-500.woff2` dos assets do esquete), rode `python make_page.py 1080`.
2. Sirva a pasta: `python -m http.server 8765`.
3. Grave 442 quadros a 30 fps (8 compassos a 140 BPM + 1 s pra emenda): `EXE=<chrome.exe> node capture.mjs <pasta> 30 442 1080 gpu` (precisa do pacote `playwright`).
4. Codifique com crossfade de 1 s na emenda (N=411, F=30):

```bash
FC="[0]format=gbrp,split=3[a][b][c];[a]trim=start_frame=30:end_frame=411,setpts=PTS-STARTPTS[body];[b]trim=start_frame=411:end_frame=441,setpts=PTS-STARTPTS[tail];[c]trim=start_frame=0:end_frame=30,setpts=PTS-STARTPTS[head];[tail][head]blend=all_expr='A*(1-T)+B*T'[fade];[body][fade]concat=n=2:v=1:a=0,format=yuv420p"
ffmpeg -framerate 30 -i frames/f%04d.png -filter_complex "$FC" -c:v libx264 -preset slow -crf 24 -movflags +faststart -an vibe-loop.mp4
ffmpeg -framerate 30 -i frames/f%04d.png -filter_complex "$FC" -c:v libvpx-vp9 -crf 36 -b:v 0 -row-mt 1 -an vibe-loop.webm
ffmpeg -i frames/f0030.png -q:v 4 vibe-poster.jpg
```
