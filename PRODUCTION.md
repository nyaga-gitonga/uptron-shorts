# Making an episode

Audience: teens and general gamers. Language: simple English, few words, also understandable with the sound off.

## The series
Dry comedy about video-game logic. **Bop** (mint-green cube head, orange beanie, purple hoodie) is over-invested and tries far too hard. **Slab** (tall blue-grey head, moustache, tropical shirt) puts in no effort and always ends up ahead. **The Duck** (white, tiny crown) wanders through the background, unexplained; include it once per episode as a hidden detail.

New characters arrive gradually: at most one new recurring character every three episodes, starting from episode 4. Each needs one clear comic trait and a silhouette unlike the others. Add it to `src/engine.js` as a `makeName` function and describe it here. Never change an existing design.

**The Dragon** (from episode 4; `makeDragon`, voice `dragon`): newly hatched, coral red, gold horns, stubby violet wings, always wearing the jagged top of her eggshell. Her one trait: she is minutes old and already exhausted by everyone. Dry, polite, half-closed eyes. She likes Slab and marshmallows. She has no name yet: episode 4 asks viewers for one, and Nyaga picks it. The next new character may arrive in episode 7 at the earliest.

**The Narrator** (never seen) is a wise, warm, unhurried British storyteller, as if this were a grand nature documentary. He builds intrigue, then calmly contradicts what we just saw ("He did not have this."). He pities Bop and quietly respects Slab.

## Calls to action
Every episode has two, spoken by the narrator, woven into the joke and different every time. Each takes under 5 seconds and never stops the story.
- **Subscribe**, during the deadpan silence, with `S.subscribe(...)`. Episode 1: "If you feel his pain, subscribe. It's free. Unlike his therapy."
- **Comment**, as the last line: one easy word or a side to pick that continues the joke. Episode 1: "Comment 'bridge'. Somebody has to tell him."
No begging, guilt, fake giveaways, false claims or "like if you agree". Log both lines in `episodes.json` and never reuse them.

## Story rules
- 25 to 48 seconds. The first narrator line sets up a mystery the ending pays off. One idea, one reversal, then a second smaller twist.
- Frame 0 already shows a face, a problem and the caption. The premise is clear within 2 seconds.
- Something changes on screen at least every 2 seconds. Let one deadpan silence break the rhythm before the last twist.
- End on a shot that cuts cleanly back to frame 0 when that suits the story.
- **Every episode is different**: new premise, new setting, new colours and a new structure. Compare with every entry in `episodes.json`. Do not reuse the "attempt N" montage or the "progress deleted" ending of episode 1. YouTube does not monetise templated videos, and viewers get bored.
- Friendly slapstick only. No gore, weapons aimed at people, romance, politics, real people, brands, gambling, dares viewers could copy, or requests for personal details.
- Original work only: no Roblox (or other game) names, logos, avatars, maps or sounds in the picture, title, description or tags.

## Craft
- **Look: cinematic, not flat.** The engine already grades every frame (film tone mapping, glow, warm sun spill, vignette, rim light). Each episode adds its own richly dressed set: layered depth, varied panels and materials, glowing accents, something moving in the background, and a sky and light colour that suit the mood. Keep colours saturated; if faces look washed out, lower the lights. Avoid extra point lights (at most one): they slow rendering badly.
- Episodes export `duration`, `events` and `build()`; the frame function depends only on `t`. Use `episodes/ep01.js` as the reference.
- Captions: at most 2 lines and about 4 words a line, centred at y 390 to 470, clear of faces and signs. Keep important action between y 300 and 1350, away from the right edge, where YouTube draws its buttons.
- Faces fill the frame for reactions. A character must not be cut off by the edge unless that is the joke.
- **Speech drives the story.** Aim for 12 to 18 spoken lines, starting within the first 0.1 s, in natural conversational English with contractions. **The narrator leads**; characters interrupt him. Put them in the episode's `lines`; `./make.sh` speaks them, moves the mouths (`lip(who,t)`) and lowers the music underneath. Leave the existing voices in `speech.py` as they are; give each new character a clearly different one. Never imitate a real person's voice and never pitch-shift a voice.
- `speech.py` prints when each line ends and what a speech recogniser heard. It fails on unclear or overlapping lines: reword or move them. Leave about 0.2 s between speakers, and hold the picture still for a beat so a punchline lands (`retime` in the engine helps). Keep `speed` between 0.85 and 1.1; one-word lines sound robotic, so prefer full phrases. Write numbers as words and mark such lines `numbers:1`.
- Subtitles are automatic (`S.subs(T)`). Mark a line `big:1` only when it has its own large caption with the same words.
- New sound effects go in `audio.py`; do not add samples or downloaded music.
- Draw test frames across the whole story, look at them, fix them, then render once.

## Publishing checklist
0. `./setup.sh` once per machine installs the speech engine.
   Rendering takes about 25 s per second of video on 2 cores (roughly 15 to 20 minutes an episode), so run `make.sh` in the background with a log and wait for it to finish.
1. `./make.sh epNN`, then `./check.sh epNN` must print OK.
2. Look at the contact sheet. Is the joke clear without sound? Is anything cut off, overlapping, misspelt or unsafe? If in doubt, fix it. If it cannot be fixed, do not publish.
3. Add the episode to `episodes.json` and commit the code to `master`.
4. Write `out/epNN.youtube.json` (title, description, tags, publishAt), then run `./upload.sh epNN` **once**. It posts straight to YouTube, private until `publishAt`. Do not use Metricool for YouTube: its Free plan allows only 4 YouTube videos a month.
5. Wait for the "Upload review to YouTube" run on that commit to succeed; its notice has the video link. If it fails, never re-run it: check YouTube Studio first, because a repeat could post the video twice.
6. Only after YouTube succeeds, schedule the same video **once** on TikTok (@uptronstudio) through Metricool, for the same time. Use the `media` branch file at the manifest's `mediaCommit`. Leave `#shorts` and YouTube out of the caption. If it fails, check the Metricool planner and do not send it again.
