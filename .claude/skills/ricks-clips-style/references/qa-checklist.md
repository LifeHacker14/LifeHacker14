# QA checklist — Ricks Clips Style

Run `node tools/capture.mjs sheet review/all.jpg 0.5 10` and read the WHOLE sheet,
then key frames full size. Never ship a frame you haven't looked at.

## Every frame

- [ ] **Makes sense?** One visual mode per shot. Props move with whatever holds them.
      Nothing appears before its cause.
- [ ] **Matches the narration?** The picture changes just before its line; reveals
      land on their word.
- [ ] **Collisions?** Moving things never cross labels, the caption zone (y 1250-1550)
      or each other by accident. Feet heights right (boardwalk 0.18, counter top 1.18
      + scale 0.08). No furniture swallowing a character.
- [ ] **Captions:** one word at a time (short words pair up), white Inter Black with
      black edge and soft shadow, centre screen (y 1340), no colour highlight, words
      keep their punctuation, spelled right, on the word being said, readable on a phone.
- [ ] **Faces react:** mood changes on the beat — `smug` (clever), `shock` (reveal),
      `laugh`/`happy` (payoff), `worried` + `sweat` (trouble). No frozen face for a
      whole shot.
- [ ] **Camera moving:** push-in, pan or crane in every shot; new shot every 1.5-3 s.
- [ ] **Sound:** voice clear over the music; effects soft (no harsh ticks or beeps).
      Check the finished MP4 is not silent (`ffmpeg volumedetect`, mean volume well
      above -50 dB).

## Ricks Clips pitfalls (caught on real builds — check these first)

- [ ] **Side-on cut-out sliver:** camera within ~60° of facing people; `.face(cam)`
      on every shot.
- [ ] **Shadow box:** shadows only fall inside the sun's shadow box — move
      `sun.key.target` near the action on a new set.
- [ ] **Street clutter blocking the camera:** parked cars / props from a set can fill
      whole frames. Rebuild the set without them (`cars: false` on street sets) or
      re-frame. (Caught on a real build: a parked red car blocked the cameras.)
- [ ] **Giant face in frame:** a bystander's head too close to the camera fills the
      frame. Move the camera and relocate the bystander. (Caught on a real build:
      a townsman's head 0.2 m from the camera.)
- [ ] **Heads intruding at frame edges:** check the bottom of vertical frames for
      stray heads. (Caught on a real build: a kid's head at the bottom of a shot.)
- [ ] **Set dressing crossing a face:** a porch post, sign or pole crossing a
      character's face. Move the camera, not the character. (Caught on the English
      sample: a porch post crossed grandma's face.)
- [ ] **Stale timing files:** if you copy a project, regenerate `data/cues.json`,
      `data/lines.json`, `data/words.json` from the new script — a stale `cues.json`
      from the example once made a 32 s video mix as 51.72 s.
- [ ] **CHECK OK:** `node tools/capture.mjs check` must say CHECK OK before `cues`.

After fixes, re-render the sheet and re-check. Tell the user what you caught and fixed.
