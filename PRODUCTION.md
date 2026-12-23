# Making an episode

Audience: teens and general gamers. Language: simple English, few words, also understandable with the sound off.

## The series
Dry comedy about video-game logic. **Bop** (mint-green cube head, orange beanie, purple hoodie) is over-invested and tries far too hard. **Slab** (tall blue-grey head, moustache, tropical shirt) puts in no effort and always ends up ahead. **The Duck** (white, tiny crown) wanders through the background, unexplained; include it once per episode as a hidden detail.

New characters arrive gradually: at most one new recurring character every three episodes, starting from episode 4. Each needs one clear comic trait and a silhouette unlike the others. Add it to `src/engine.js` as a `makeName` function and describe it here. Never change an existing design.

## Story rules
- 20 to 35 seconds. One idea, one reversal, then a second smaller twist.
- Frame 0 already shows a face, a problem and the caption. The premise is clear within 2 seconds.
- Something changes on screen at least every 2 seconds. Let one deadpan silence break the rhythm before the last twist.
- End on a shot that cuts cleanly back to frame 0 when that suits the story.
- **Every episode is different**: new premise, new setting, new colours and a new structure. Compare with every entry in `episodes.json`. Do not reuse the "attempt N" montage or the "progress deleted" ending of episode 1. YouTube does not monetise templated videos, and viewers get bored.
- Friendly slapstick only. No gore, weapons aimed at people, romance, politics, real people, brands, gambling, dares viewers could copy, or requests for personal details.
- Original work only: no Roblox (or other game) names, logos, avatars, maps or sounds in the picture, title, description or tags.

## Craft
- Episodes export `duration`, `events` and `build()`; the frame function depends only on `t`. Use `episodes/ep01.js` as the reference.
- Captions: at most 2 lines and about 4 words a line, centred at y 390 to 470, clear of faces and signs. Keep important action between y 300 and 1350, away from the right edge, where YouTube draws its buttons.
- Faces fill the frame for reactions. A character must not be cut off by the edge unless that is the joke.
- **Speech drives the story.** Aim for 10 to 16 short spoken lines, starting within the first 0.1 s, in natural conversational English. Put them in the episode's `lines`; `./make.sh` speaks them, moves the mouths (`lip(who,t)`) and lowers the music underneath. Leave Bop's and Slab's voices in `speech.py` as they are; give each new character a clearly different one. No narrator unless the story needs it.
- `speech.py` prints when each line ends and flags overlaps. Fix every overlap, and leave about 0.2 s between speakers. Keep `speed` between 0.85 and 1.15. Write numbers as words.
- Every spoken line also appears on screen, as a big caption (`cap`) or a subtitle (`sub`), with the same words.
- New sound effects go in `audio.py`; do not add samples or downloaded music.
- Draw test frames across the whole story, look at them, fix them, then render once.

## Publishing checklist
0. `./setup.sh` once per machine installs the speech engine.
1. `./make.sh epNN`, then `./check.sh epNN` must print OK.
2. Look at the contact sheet. Is the joke clear without sound? Is anything cut off, overlapping, misspelt or unsafe? If in doubt, fix it. If it cannot be fixed, do not publish.
3. `./publish.sh epNN`, then schedule the printed URL.
4. Add the episode to `episodes.json` and push the code to `master`.
