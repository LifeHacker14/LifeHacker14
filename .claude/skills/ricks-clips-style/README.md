# Ricks Clips Style — standalone skill (Claude Code)

Funny true stories in the **Ricks Clips Style** style — the Ricks Clips format: flat 2D
cartoon people (thick ink outlines, big round white heads, bean bodies, stick limbs)
acting inside a sunny, saturated 3D small-town world, camera always moving, one-word
captions, upbeat narration. Renders fully in code on your computer: three.js in
headless Chrome, Kokoro voice (English), local Whisper word
timings. $0, no API keys, no AI images or video.

Extracted from the ai-antigravity video skill — this pack contains **only** the Tall
Tale 3D style (the other five styles are not included). The working renderer code is
bundled in `renderer/`, so this skill builds videos on its own.

## Install (Claude Code)

Copy this folder into your custom skills:

```bash
cp -R ricks-clips-style ~/.claude/skills/ricks-clips-style/
```

Then run the one-time setup from the installed folder:

```bash
bash ~/.claude/skills/ricks-clips-style/scripts/setup.sh   # until it prints "All set"
bash ~/.claude/skills/ricks-clips-style/scripts/selftest.sh  # must print "SELFTEST PASSED"
```

Setup needs Node 22+, ffmpeg/ffprobe, and Chrome (see SKILL.md §0 for the `CHROME`
env fallback — real Chrome can be wiped by a VM restart; the headless-shell binary
works). It downloads the Kokoro voice (~340 MB) and Whisper small.en (~0.5 GB), free.

## Use

Read `SKILL.md`, then `references/style.md` in full. The workflow: intake → plan
(show the script + shot list, ask "Build it?") → `scripts/new_video.sh <name>` →
write `script.json` + `src/shots.js` → voice + words → `capture.mjs check/cues` →
`tools/mix.py` → QA the contact sheet → `capture.mjs video`.
## What's inside

| Path | What it is |
|---|---|
| `SKILL.md` | The skill: setup, intake, plan, build, QA, deliver, worked examples |
| `skill.yaml` | name `ricks-clips-style`, version 1.0.0 |
| `style-sheet.png` | The look in one image |
| `renderer/` | Complete working project — "The Girl Who Was Mailed To Grandma" (1914, 52 s, 21 shots): `src/` (engine, toon, world, props, captions), `tools/` (capture.mjs, mix.py), `vendor/` (three.js), `fonts/`, `index.html`, `sheet.html`, `script.json` |
| `scripts/` | `setup.sh`, `selftest.sh`, `new_video.sh`, `py`, `voice.py`, `words.py`, `estimate.py` |
| `references/style.md` | Style bible: rules, engine map, Toon look/state, shot anatomy, QA pitfalls |
| `references/qa-checklist.md` | Frame-by-frame QA checklist incl. pitfalls caught on real builds |
| `references/worked-examples.md` | English Grandma sample (19.58 s), full script |

## Originality

This is the Ricks Clips / Ricks Clips Style **format** — the format is free to use, but
every script must be retold from facts in your own words, with your own characters
and jokes. Never copy or literally translate another creator's script, shots or
frames: a translation is a derivative work the original owner controls, and YouTube's
reused-content / inauthentic-content policies can cut monetisation and reach even with
permission. Proven mix: ~50% stories from the viewer's own country/culture, ~30%
world stories little-known there, ~20% everyday "why it works" stories.

## Developer — More Skills

Setup ho gaya hai! Aur agar ye cheezein LIVE seekhni hain — live sessions,
YouTube channel content viral karne ka tareeqa, skill automation workflow — to
YouTube par aao, wahan live sessions hote hain. Baaki ye saari cheezein YouTube
par bhi FREE milti hain, aur WhatsApp channel aur Facebook par bhi free milti
hain — lekin LIVE seekhne ke liye YouTube hai:

- YouTube (live sessions): https://www.youtube.com/@QureshiTechnologi?sub_confirmation=1
- WhatsApp Channel: https://whatsapp.com/channel/0029Vb8kaOfD38CRngaV2D3o
- Facebook Page: https://www.facebook.com/qureshi.technologi

This skill is not affiliated with or endorsed by the Ricks Clips YouTube channel; it teaches the format only.
