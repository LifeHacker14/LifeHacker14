# Competitor playbook: Ricks Clips (@ricksclips3000)

Data: all 149 public Shorts, scraped 2026-12-01 from public pages (views, likes, comments, upload
date) + every thumbnail. Raw table: `competitor/ricksclips_150.csv`. Thumbnail sheets sorted by
views: `competitor/era1.jpg`, `era2.jpg`, `era3.jpg`. Re-scrape before relying on numbers older than
a month. Full video playback and transcripts were blocked by YouTube's bot check, so the
script/hook notes below come from titles, thumbnails (which are frames of the video) and caption
words visible in those frames.

## 1. The channel had three eras — only one of them works

| Era | Dates (2026) | Videos | What it was | Median views | Hits ≥5M |
|---|---|---|---|---|---|
| 1 | Jan 27 – Feb 7 | 7 | Movie-recap clips, "#shorts #movie" titles | 0.04M | 1 (14%) |
| 2 | Apr 6 – Aug 1 | 109 | Other artists' webcomics over Minecraft parkour, emoji titles 😭🤣💀 | 0.53M | 5 (5%) |
| 3 | Oct 6 – Nov 21 | 33 | **Original animated "hidden reason" explainers** | **9.7M** | **23 (70%)** |

Era 3 made 320M views in 47 days, more than twice everything before it combined. Eras 1-2 are
reused content (copyright and YouTube "reused content" risk) — never copy them.
**Era 3 is the competitor to beat.**

Warning sign: the three newest videos (Nov 17-21) sit at 0.9-1.7M, against a 9.7M era median. That
is when dozens of "make Ricks Clips videos with Claude" tutorials came out (one has 350K views), so
the exact look is being cloned at scale. Cloning the look harder is a losing plan. Win on story
quality, topics they haven't touched, and a look that is recognisably *ours*.

## 2. What era 3 does

**Cadence:** daily for the first three weeks, then every 2-3 days. 33 uploads in 47 days.

**Title formulas (era 3 medians):**
- `The [odd specific thing] That/Who [verb]…` — 12.8M (Ancient Jar That Warned an Empire 35.9M,
  Burglar Who Only Moved Furniture 11.1M, Window That Breaks Japan's Gambling Law 16.5M)
- `Why [familiar thing] [surprising behaviour]` — 9.9M (Why Perfect Railroads Don't Work 32.5M,
  Why Sailors Carried Storm Oil 17.2M, Why Cashiers Keep Winning The Lottery 11.6M)
- `Levels of X` / `Unstoppable X vs Unbreakable Y` — 9.9M
- `How [one small thing] [beat something big]` — 6.7M
- `What If / Would You` — 5.7M (weakest; pure hypotheticals do worse than real things)

Every title: a concrete noun, the answer withheld, 4-8 words, Title Case, no emoji, no hashtags.

**Topics by theme (era 3):** history/war/old-world 10.3M median · brain/psychology 9.7M ·
gambling/lottery/cons 7.5M (most videos, 11) · science/what-if 5.4M · Japan 17.9M (only 2
videos, but "The Job Nobody Wants in Japan" got 11.7K comments, 10x their norm).

**Engagement:** like/view about 2.2% (era 2 was 1.5%). Comments spike when the topic invites
"is that true?" or "that's my country" replies (Japan).

**Visual style (from 33 thumbnails):**
- 2D characters with thick outlines and round heads, **but with hair** (brown bobs, quiffs,
  ginger), skin-tinted faces on some, beards, era costumes (samurai, knight, cowboy, pirate
  captain, police, scientist coat). Each video has its own cast. Ours are bald white heads: fix.
- **A new, richly detailed 3D world for every video**: castle at night under a moon, Japanese
  prize counter with real signage, Wild-West bank at night, roller-coaster scaffold, bank vault,
  slot machine, operating room, Tokyo crossing. Ours reuses one small-town street: fix.
- **Dramatic lighting**: night blues, moonlight, a single spotlight, neon, sunset. Not only
  midday sun.
- **Big close-ups**: a face filling half the frame with a side-eye or smirk is the most common
  thumbnail frame.
- Captions: one or two words, white, heavy black outline, lower-middle of the frame (about 70%
  down). Thumbnails are just video frames, not custom-made, so **every frame has to work as a
  thumbnail**.
- Characters often break the fourth wall: they look straight at the camera, smug.

## 3. How we beat them

1. **Story quality over look.** Theirs are "hidden reason" mini-explainers. Ours should give the
   reason AND a twist ending that flips the opening (our "mail a brick, but not a bank" shape).
   That is a reason to rewatch, and rewatches drive Shorts.
2. **Pick topics in their winning themes that they haven't made yet:** old-world/history
   oddities, brain quirks, legal loopholes and cons, Japan and other "only in X country" rules.
   Check `competitor/ricksclips_150.csv` so we never repeat a title.
3. **Japan and other countries:** their best comments-per-view. Do a run of "only in [country]"
   rules (Japan, Switzerland, Singapore, Dubai…), one story each.
4. **Look upgrades for our renderer** (priority order): hair styles on Toon; a new set per video
   (castle, vault, ship deck, casino, Japanese street, courtroom); a night/neon/spotlight lighting
   preset; more face-filling close-ups; captions lower (y ≈ 1340 → 1350-1450 band is fine) with
   heavier outline.
5. **Cadence:** match daily for 3 weeks, then every 2 days. Render time here is 20-30 min per
   short with no GPU, so queue scripts in batches.
6. **Never** re-upload others' comics or movie clips (their era 1-2); never copy their scripts,
   frames or titles. Retell facts in our own words.

## 4. Gaps to close in this analysis
- Transcripts and real cut timing: blocked here. The Nexlev MCP (`get_bulk_video_transcripts`,
  `extract_video_frames_for_editing_animation_and_camera_style`) can supply them once its weekly
  quota resets. Fetch the era-3 top 10 and record hook wording, word count, length and cut rate.
