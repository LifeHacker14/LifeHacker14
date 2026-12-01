# Worked example — one proven build

No finished `.mp4` files are included in this pack. The example below was built
with the bundled `renderer/` and verified with `ffprobe` + a full contact-sheet read.

## 1. English — "The Girl Who Was Mailed To Grandma" (1914)

**This is the bundled `renderer/` project itself** — `renderer/script.json` is the full
52 s, 21-shot script. A 20 s sample cut from it rendered **19.58 s, 1080x1920, 9:16,
24 fps, h264 + AAC**. Suggested Short title: "They Mailed Their Daughter to Grandma!"

Full script (20 lines, `renderer/script.json`):

| # | Line |
|---|---|
| 0 | In 1914, a couple in Idaho mailed their five year old daughter |
| 1 | to her grandma's house. |
| 2 | With the stamps stuck right on her coat. |
| 3 | See, the post office had just started delivering packages, |
| 4 | and May's parents wanted her to visit grandma, |
| 5 | seventy-three miles away. |
| 6 | But a train ticket wasn't cheap. |
| 7 | So her dad walked her into the post office |
| 8 | and asked how much it costs to mail a kid. |
| 9 | The clerk checked the rules, |
| 10 | and nothing said he couldn't. |
| 11 | May weighed forty-eight and a half pounds, |
| 12 | just under the fifty pound limit. |
| 13 | So on went fifty-three cents in stamps, |
| 14 | and she rode the train in the mail car, |
| 15 | with her mom's cousin, who happened to be the mail clerk. |
| 16 | He walked her right up to grandma's front door. |
| 17 | Soon after, the post office banned mailing people. |
| 18 | Which is why today, you can still mail baby chicks, |
| 19 | but not your little sister. |

Sources (in `renderer/script.json`): History.com ("When Americans Mailed Their
Children"); Wikipedia ("Charlotte May Pierstorff"); USPS Publication 52 / DMM 526
(day-old poultry still mailable today). Voice: Kokoro `am_michael` x1.05, music
`bounce`. QA fix on this build: a porch post crossed grandma's face in one shot —
camera moved, face clear.

## 2. English — "Why Japanese Train Drivers Point at Nothing" (master-playbook build)

First build on the master-playbook spec: 64 s, 234 words, `am_eric` x1.18, 7-beat script, ~27 shots,
day → dusk lighting, a 2D brain "mechanism" shot, a ramen-bet comic thread with a callback ending.
Files: `examples/point-and-call.script.json` + `examples/point-and-call.shots.js`.
Reusable pieces inside the shots file (copy what a new video needs): `signalPost()` (green/yellow/red),
`modernTrain()`, `platform(name)`, `cab()` (driver's cab with live speedometer + clock dials),
`city(scene, {dusk})` (Tokyo blocks with lit windows and shop signs), `bubble()` thought cloud,
`shout()` comic burst, `chart()` bar chart, `receipt()`, `brainScene()` mechanism diagram.
QA lessons: a seat back hid the driver (cut-outs hide behind boxes like real objects); in a narrow
cab keep both people inside ±16° of the look direction at fov 58; never put the camera inside the
city blocks (they sit 9-18 m from the track).
