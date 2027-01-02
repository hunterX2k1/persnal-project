# Build a Warship From Scratch (current plan, from the channel owner)

One real-scale warship, built from nothing. Every episode fixes the problem the last one left, and the fix makes the next problem. The same ship is on screen in every episode and keeps what was added.

Rules: about 60 seconds each; anything longer becomes two parts. Real scale, no toys: people stand next to the machines. American narrator, about 25, mature, calm, at most 150 words a minute. Explain HOW it works, step by step. Never end on "that's next": end on the new problem, which also runs into the first line. Every fact needs a source before it is recorded.

- **Writing (owner's request):** use the installed skills `viral-short-form` and `viral-youtube-shorts` for every script. Open with the job and the problem in about three seconds, join beats with "but" or "so" (never a list of facts), raise the stakes, end on a line that runs back into the first. Full, natural sentences that one person would say out loud; no clipped fragments in a row.
- **Voice:** pauses only at full stops (`sentence_gap`). No stretching, no pulsing music under the voice.

| # | Problem | Fix | New problem |
|---|---|---|---|
| 1 | Steel sinks | a hollow hull | waves roll it over |
| 2 | It tips over | weight down low, the right width | it just drifts |
| 3 | It can't move | jet engine and propeller | it spins too fast and can't stop |
| 4 | No brakes | gears and twisting blades | it burns too much fuel going slowly |
| 5 | Thirsty | a second, diesel engine | submarines can hear it |
| 6 | Too loud | quiet propeller, bubbles, rubber mounts | no electricity |
| 7 | No power | generators, with spares | it is blind |
| 8 | Can't see far | radar up high | radar doesn't work underwater |
| 9 | Deaf below | sonar | it can find threats but not stop them |
| 10 | A missile is coming | missiles that launch straight up | one gets through |
| 11 | Last seconds | fast gun and decoys | it gets hit anyway |
| 12 | A hole in the side | sealed compartments, damage control | who does all this? |
| 13 | 300 people on board | food, water, beds | it can still be seen from far away |
| 14 | Easy to spot | sloped sides, hidden heat | finished ship: float it. Back to episode 1 |

The older plans below are kept for their checked facts and machine list.

---

# Inside a Modern Warship: 14 parts, each its own mini-series

Picture of every part: `designs/warship-parts.png` (drawn by `ship.js`). A made-up modern destroyer, based on public facts only.

Every episode: open on the full ship and dive into the part; split the part into segments, each fix causing the next problem ("But... So..."); pull back out to the full ship; the last line leads to the next part and runs into the first line, so the Short loops.

| # | Part | Question | Leads to |
|---|---|---|---|
| 1 | Engines | Why is a jet engine inside a ship? | all that power has to reach the water |
| 2 | Propeller | How do you hide the noise? | a quiet ship still has to push water aside |
| 3 | Hull | Why is it shaped like a knife? | moving is only half the electricity problem |
| 4 | Power plant | Where does a floating city get power? | the hungriest thing on board |
| 5 | Radar | How does it see past the horizon? | radar is blind underwater |
| 6 | Sonar | How does it hear a submarine? | who puts it all together? |
| 7 | Control room | Why is the brain hidden inside? | what it can order |
| 8 | Missile cells | Why do missiles launch straight up? | too expensive for small targets |
| 9 | Main gun | Why keep a gun in the missile age? | too slow for a close missile |
| 10 | Last-ditch gun | What if everything else misses? | better if it never aims at you |
| 11 | Decoys | How do you fool a missile? | spot trouble further away |
| 12 | Helicopter | How do you land on a moving deck? | and if something still hits? |
| 13 | Damage control | How does it survive a hole? | the people who do it |
| 14 | Life on board | How do 300 people live in there? | and what moves their home? (back to 1) |

## Direction (from the channel owner)

- The 14 rows above are seasons, not single videos. Each one covers the real types and machines in depth and compares them; never just one setup.
- No characters on screen. Same voice, infographic animation.
- Each season: how it works -> the types -> real machines -> who uses what -> which wins. Seasons can later be joined into wide-screen long videos.

### Season 1: Engines (checked figures, maker's maximum ratings)
1. Jet engine in a ship: gas turbine (GE LM2500; Ukrainian Zorya)
2. The giant diesel: mtu Series 8000, 20 cylinders, up to 10,000 kW, about 1,150 rpm (20V 8000 M91)
3. The fast diesel: mtu Series 4000, up to 4,300 kW, about 2,000 rpm; both on Poland's Miecznik frigates (4x 20V8000 to move, 4x 12V4000 for electricity)
4. Medium-speed diesels: MAN, Pielstick (figures still to check)
5. Generator sets: who makes the lights work
6. Kirloskar: 6 MW marine diesel for the Indian Navy, Rs 270 crore, signed 2 April 2025, due April 2028 (in development)
7. Mixing them: CODAG, CODOG, COGAG, electric drive
8. Diesel or gas turbine: which wins?

### Season 5: Radar
Rotating dish; PESA (SPY-1D); AESA (SPY-6, SAMPSON, MF-STAR); S-band and X-band, long and short waves; horizon and sea-skimming missiles; stealth against radar; comparison

## Accuracy checklist (every video, no exceptions)

`python3 accuracy.py <video>` checks these, and `make.py` refuses to render a warship video until they all pass.

1. Exact model on screen: "mtu 20V 4000 M93L", never just "a diesel". If the exact version isn't public, say only what is.
2. A real photo of that model first, then the drawing. Tick at least 6 look-alike points against the photo in `machines.json`.
3. Never shrink, stretch or recolour one machine to stand in for another.
4. True size when two machines are shown together. If not, say so on screen.
5. Every number and comparison, spoken or on screen, has a source (the maker first). Don't mix numbers from two models.
6. Teasers count too: the machine shown for the next episode is the real one.
7. Anything simplified is listed, and labelled on screen if a viewer could mistake it for the real thing.

Known mistakes to fix in the remakes: Episode 1 says one jet weighs under 7 tons and makes 36 MW (Rolls-Royce MT30) but has 16 blade rows and turns at 3,600 (GE LM2500). Two engines, so the line must be split.

## Narration rule (hard rule, every video)
It must hold attention and must not sound like AI. Before a video is rendered:
1. Said aloud, every line sounds like a person telling a friend. No fact-sheet lines, no list of three for effect, no stock phrases.
2. Each video opens on something surprising, asks at least one question the viewer also has, and ends by pulling into the next one.
3. Lines that belong together are recorded in one breath (`breaths` in narrate.py). Pauses are not equal.
4. Every take is listened back to: wrong, missing or unclear words, a flat melody or a rushed pace get it recorded again. "CHECK BY EAR" in the log means it may not be used yet.
5. One narrator: the trailer's voice.

## Narrator

One narrator for everything: the trailer's recording (`narrator.wav`), copied line by line with `narrate.py`.
