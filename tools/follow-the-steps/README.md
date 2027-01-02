# Follow the Steps: read this before building the next lesson

Everything Mike has asked for so far, as of Dec 31 2026. A new lesson should have all of it before he sees it.

**All five New Testament lessons are built.** The Letters and Revelation is the last: First Journey, Lydia, Songs in Prison, Shipwreck, Letters, Armor of God, John's Vision, All Things New.

Start any new lesson from `follow-the-steps-the-letters-and-revelation-test`. It is the newest and has every fix below. Mike has not reviewed The Church Begins or The Letters and Revelation yet, so look for his notes first.

## In every lesson

- Eight stops. Each has a story, one thing to tap, a verse, a hand signal, then the signals so far from the beginning.
- Pause and 3 sec in every scene. Continue where the child left off. Full screen. Older-phone copy. Works offline.
- Sticker book page, with the small T logo. Add the lesson to `tools/stickers/build.py` and the places in `tools/stickers/engine.js`.
- "Let's walk on" lights up when the signals are done.
- **Tell it back:** the order game, then the child teaches each place. **Skip ahead** plays it back by itself with the signals; Pause, 3 sec and My turn show while it runs.
- Verses to remember, then Talk about it. Jesus Ministers alone has the Lord's Prayer there ("trespasses", traditional wording).
- Grown-ups behind a multiplication question: voice script, where each scene comes from, Submit feedback.
- How to play, Lead your child, Hand signals, Settings with Grace and Thomas.
- TrixOn Storytelling logo and copyright, "Demo version", "All rights reserved".
- Exit menu in every lesson links to every other lesson. Add the new one to all of them.
- Card on the New Testament tab (`main id="nt"` in the site's `index.html`).
- Cards scroll up and down only. Check phone, small phone and sideways.

## What Mike caught, so check it first

Look at close-up pictures of every scene at several moments, not only the wide view.

- **Nobody floats.** Feet on the ground, the boat or the floor. All four children, in every signal. The engine's `plant()` keeps the lowest foot on the stone; don't raise a signalling child with `hop`. Swaying moves the hips, never the feet.
- **Anyone lying down rests on something.** Head on a pillow or the ground, back on the bed, both hands relaxed and folded. A blanket over the legs hides the robe's hem (`coverM`). Someone who has died is completely still, eyes closed.
- **Nothing hangs in the air.** Nets need ropes, bags need hands, things people hold must disappear if the person is hidden behind the card (`a.hid`).
- **Nothing shows through.** People through a boat, feet through a hull, a blanket through a robe, a head behind a sail.
- **Buildings sit fully on their ground,** stairs included.
- **Hands stay in view** for the whole signal, held in front and away from the robe.
- **People who touch** (a hug, a hand on a shoulder) don't sink into each other or cover a face.
- **Big moments look big.** The full net tips the boat. The twelve baskets are large and heaped, and disciples carry them up the hill to the crowd. Show people doing the work, not only standing.
- **Walks look like walking.** Watch them as a film strip (`kit/film.cjs`), not one picture. Nobody marches on the spot while a voice speaks, and slow walks take small steps. `kit/place.cjs <lesson>` lists anyone whose legs move while they stay put, or who slides.
- **Getting on, sitting down and standing up** are checked every fifth of a second. Hips rise steadily, knees bend together, and nothing passes through the animal or the chair.
- **The picture never races.** When a stop changes place, the camera cuts under the fade. Between shots it starts and stops softly.
- **Flames flicker, rooms don't.** The light a flame throws stays steady. Rooms set `roomK` so one warm light from above gives soft shadows.
- **Bread is really broken:** two halves with a pale inside, held up where everyone can see.
- **Signals that swap things** (bread, then a cup) put the first down low and bring the next up in one movement.
- **Forearms stay in front of the robe,** joined to their sleeves, and arms aren't thin. `reach()` in people.js looks after this now. Praying hands are palm to palm.
- **Voices:** listen for odd words. "Beautiful" lost its t; `phon()` in `tools/voices/build.py` fixes it. `kit/bt.py` checks a recording with a speech recognizer.
- **Last letters of a line:** the computer voice can add a breath after a final d ("my God" came out as "my Gods"), and "joy" came out as "jolly". `clean_d()` and `phon()` in `tools/voices/build.py` fix these. Run `kit/hear.py` over every line and listen to the words it misses.
- **Feet are clear of steps, chairs and rocks.** Look at everyone's feet close up, soldiers above all. A resting hand hangs outside the robe, never in it.
- **Clothes of everyone who moves.** `kit/clothes.cjs <lesson> <name> "0,1,2"` follows everyone who walks, turns, kneels or sits, with close-up pictures, and lists sleeves and arms that jump. Someone in a short tunic keeps bare legs and feet when kneeling, and a hand glides to its next place (both in people.js now).
- **Hands in the background matter too.** Followers standing by fold their hands, pray or comfort each other, turned so the hands can be seen.
- **Raised hands have palms up.** Whenever people praise, thank God or celebrate with arms lifted, the palms turn up, never limp and facing down. `palmsUp()` in people.js does it for anyone with both open hands lifted and leaves frightened people and one-handed waves alone; `a.palms0 = 1` turns it off for someone. Signals use `put()`, so give a praise signal `[.5, .3, .62]` and `[-.3, .9, -.1]`.
- **Kneeling and sitting people have legs.** The robe lies over the thighs and shins and the feet show behind or in front. `legs.py` puts this into a lesson's people.js; every New Testament lesson has it. For someone on the ground with the legs stretched out use `onGround()`, for a man who can't walk also `a.thin`.
- **Hands really hold and really touch.** Bread, bags, baskets and shoulders. `reach()` keeps hands out of the chest, so a held thing must follow the hands: use `carry()`, `give()`, `holdBag()` or `onShoulder()` from `engfix2.py`, never a fixed place. Then run `kit/hands.cjs <lesson folder>`: it lists every hand that misses its target by some centimetres. Short misses while an arm is on its way are fine, long ones are not. When Peter heals someone he takes his hands and helps him up.
- **Nobody spins.** `place()` turns people slowly and only for real walking. `kit/spin.cjs <lesson folder>` lists fast turns and people who walk the wrong way.
- **Nothing vanishes halfway through a line.** One half of Paul's bread was hidden after he broke it. `hands.cjs` could not see that, because it only measures hands that have a target. `kit/vanish.cjs <lesson folder>` lists every thing or person that goes out of sight while a line is still going on (splashes, dust, and people the camera has turned away from are fine).
- **Hair and head cloths rest on the back.** Wind from behind, or a girl looking up, pushed long hair into her robe. `hairfix.py` put the `BACK` part into every lesson's people.js. `kit/hair.cjs <lesson folder> <name>` shows every girl's head, front and back. Give `wind` as a function so rooms are nearly still.
- **Hair, veils and head cloths lie down the back, in any wind** (Trixi, Jan 1 2027). Strong wind in the Sea scene made them stick out stiffly, and a walking woman's veil sank into her robe in patches. `backfit.py` gives every lesson's people.js `backFit()`: each point of the cloth follows the robe behind it and stays just outside it. Run it on a new lesson, then look at `kit/backs.cjs <lesson folder> <name>`, which shows everyone from behind and the side.
- **Pharaoh's open mouth is dark inside**, with no teeth, and his blue beard hangs from the chin and moves with it (Trixi, Jan 1 2027). It used to poke up into the mouth, so one white tooth showed beside it.
- **Everyone who sits has a seat you can see,** wider than the robe. `kit/seat.cjs <lesson folder> <name>` shows each of them from both sides and the front. `sitLow()` without a seat looks like sitting on nothing.
- **Pens are held between the thumb and two fingers.** Set `a.penH`, then run the pen from the page through `gripAt()` (Lesson 5's `deskM`). The page faces the writer, and the view comes in close.
- **Sails fill, ripple and have ropes** (`rigM`), **rivers run and ripple** (`riverM`), and a crowd that is meant to be big looks big.
- **Everyone in the background has a face.** `yield* standers(place, spots)` sets down copies of eight real people that breathe and look about in a few draws, `crowdM()` a crowd sitting on the grass, `hostM()` (Lesson 5) a host in white. No round heads without a face, however far away.
- **Animals look like animals underneath too.** Hair on the belly runs along the body and the belly is a smooth curve. `donkeyLoad()` gives a donkey a striped blanket and two tied bags, not loose lumps.
- **Baptism is alive.** Knees give, the back rounds, the head comes up first, hands wipe the face and the arms rise in joy (`dipper()`).
- **Cloth moves like cloth.** The sheet in Cornelius's signal is a real net of points held in both fists (`sheetStep()` in `lesson4-src/pose.js`). It must never hang across a child's face like a mask.
- **Move a person once per frame.** Calling `on()` twice in one frame with different places makes them march on the spot for good.
- **The empty tomb** has plenty of linen, and the face cloth rolled up by itself (John 20:6-7).
- **Heavy things look heavy.** The cross Jesus carries is as big as the ones on the hill, nearly twice his height. It rests on the shoulder away from the camera so his face shows, both hands hold it, he bends under it and its foot drags.
- **Nobody vanishes beside a card.** `clearView()` leaves out only someone whose face is really behind the signal card, and only while it is. It used to hide everyone near the card and bring them back when the card changed size. A lesson built from an older `base_world.js` needs the new `clearView()` from any lesson's `world.js`.
- **Lying people's hands.** The directions in `clasp()` are the person's own (out to the left, up, forward), not the scene's. On the back that means fingers across the body: `[-.83, -.1, .5]` for the left hand and `[.83, -.1, .5]` for the right, palms `[0, -.98, 0]`. `folded()` in Kingdoms does both.
- **Signal hands don't spin.** `kit/signalspin.cjs <lesson folder> ...` counts how far each signal hand turns about its own fingers. Anything over one turn is wrong.
- **What someone holds stays with them** through the whole stop. Don't show a basket for one line only.
- **A loaf given away** follows the real hand, then rests in the lap of the one who got it. Kneel down to reach someone sitting on the ground.
- **Clothes don't flicker.** Slower devices redraw shadows only every second or third picture, and a walking person stepped into their own old shadow. `onTheMove()` in world.js redraws them every time while anyone moves. A fast computer never shows this fault, so check with `World.R.shadowMap.autoUpdate = false`.
- **Talking hands.** Both open hands held at about .2 to .45 up set off `palmsUp()`, which is meant for praise, and the wrists look broken. For a speaker use `offer(a)`: hands held out at the waist, palms up. `kit/palms.cjs <lesson>` lists and photographs hands like that.
- **A sleeper under a blanket up to the shoulders** keeps both arms at the sides under it (`clasp()` with the last value `true`). One hand on the chest pushed the sleeve through.
- **Bible names:** BARN-a-bas, SY-lus (Silas), geth-SEM-uh-nee, PIE-lut (Pilate), SIS-er-uh, NAF-tuh-lie (Naphtali) and PHIL-i-pie (Mike chose the "pie" ending). `phon()` in `tools/voices/build.py` says them right.
- **Head cloths and veils close at the ear** (Trixi, Jan 1 2027). Points that had sunk into the head left a gap down the side that looked like a tear. `sidefit.py` gives every lesson's people.js `sideFit()`. Run it on a new lesson after `backfit.py`.
- **Someone who has finished walking stands still.** A walk left over from the last frame kept Noah's family marching on the spot at the end of Flood and again when the stop began. Set `a.walk = 0` at the top of the frame, then let `place()` add to it. Check a whole stop from its first line to its last and back to the start, not one line at a time.
- **Show the number the Bible gives.** All eleven brothers, not four. If it says "every kind", show many kinds. If someone wasn't there (Benjamin at the sale), leave them out and say so in CHECK.
- **Huge things are far away and tower over people:** the ark and the Tower of Babel. Give such a shot a second one for upright phones (`tall` in Beginnings' world.js).
- **No head or cloth through a roof.** Measure the tent at the place where the person stands, not at its pole.
- **The "oy" sound:** "a baby boy" came out as "a baby by". `phon()` now says it right, but only in lines recorded after Jan 1 2027. Speech recognizers guess the right word from the sentence, so compare the sounds themselves (pocketsphinx, the same line lined up with "boy" and with "by").
- **Nobody walks in place, in any stop** (Mike, Jan 1 2027). Calling `place()` twice in one frame set the legs walking for good. `step0()` and `step1()` beside `go2()` in every lesson's world.js now take the first call's walk back. `kit/march.cjs <lesson folder> ...` plays every stop (before the story, each line, the signal, the wide view, and a restart) and lists anyone who walks on the spot. It should say "fine" for every lesson.
- **`go2()` really walks.** `calm()` cleared the walk every frame, so people slid along with still legs. `go2()` now keeps its own walk from frame to frame.
- **Paused means still** (Mike, Jan 1 2027). People kept turning after Pause. Anything that eases a little each frame must do nothing while `World.paused`. `place()`, `go2()`, `steer()` and the child look after this. `kit/pause.cjs <lesson folder> ...` pauses twelve times in each line and lists anyone who turns or moves.
- **Something carried stays as long as its carriers do.** The pole in Spying was hidden during the hand signal while the men stood there. Nothing that is set down may float either: at the camp the pole rests on two forked posts.
- **People with something to bring wait nearby with it,** then bring it. Don't start them at the table and send them out and in again (Tabernacle).
- **"Pillar of fire"** and every "fire": `phon()` says the long i right now, in lines recorded after Jan 1 2027.
- When something is wrong in one lesson, check and fix it in all of them.

- Food or things on the ground are picked up from the ground: kneel, reach down, lift, then basket or mouth. Nothing appears in a standing person's hand, and baskets don't drift. `gather()`, `taste()` and `setBasket()` in Wanderings' `world.js` do this.
- Nobody walks through a rock, tent or tree. When people spread out past something big, give them a lane in front of it (see Wanderings stop 2).
- The last story picture must still be true behind the hand signal (Joshua stays on the rock, Moses doesn't come back).
- When one stop shows two places, give it `set: () => ...` in `S[i]` so the picture fades between them. Without it people turn and slide at the change.
- A signal's wrists and cuffs stay outside the robe for all four children. `walker.elf = [left, right]` brings an elbow forward.
- A voice file that fails to load is tried again and never remembered as silent. `app.js` sends a `voice` event, and `lessons/buttons.js` shows the message.

## Story

- **The lessons run in sequence and never overlap** (Mike, Jan 1 2027). Each one starts where the last one ended. Old Testament: 1 Beginnings, 2 Deliverance (the Moses lesson, folder `follow-the-steps-test`), 3 Wanderings, 4 Promised Land, 5 Kingdoms, 6 Captivity. The New Testament lessons have their own numbers, 1 to 5. Deliverance ends with the singing by the sea, and Wanderings starts there with Manna and Rock. It used to tell the basket, the bush and the Passover again.
- Accurate enough for a longtime Bible teacher. Every scene has its passage in CHECK, with anything simplified or our own said plainly there.
- Gentle for young children. For the Trial and the Cross: no blood or wounds up close, tell it simply, and move on to hope.
- How Jesus Dies and Lives did it: the cross is only seen from far away with robed figures, the beating and mocking are left out and CHECK says so, and Lead your child has a part called The sad part. Peter, his friends and the women show the sadness.
- How The Church Begins did Stephen: the stoning is not shown. The men lead him out of the city, he kneels and prays, then his friends remember him. CHECK and The sad part say so.
- How The Letters and Revelation did its hard parts: Paul and Silas are "hurt" and nothing is shown, the jailer is only afraid, everyone in the shipwreck gets to land, and Revelation's beasts, battles and plagues are left out. God is shown as light, never as a person. Jesus in the vision keeps his usual face, in shining white. CHECK says all of this, and Lead your child calls it The hard parts.
- References are shown, not spoken. Verses are the World English Bible, word for word.
- Jesus' voice is `jesus` in `tools/voices/build.py`. Keep it the same in every lesson. God's own words use `god`.
- Jesus' face, hair and red and white robe stay the same (`jes()` in `kit/src/props.js`). So do the disciples (`DISC`).

## The kit

`kit/` holds what built The Letters and Revelation (The Church Begins is in the history just before it; Jesus Dies and Lives, commit 54bb33d; Jesus Ministers, commit dc914c9). Copy it to a work folder outside the site (paths inside expect `/home/claude/l5`) and point it at the new lesson. `integ.py` does the sticker book, the links in every lesson and the card on the New Testament tab, and can run again after a rebase.

The newest scenes of The Church Begins are in `lesson4-src/` (they use `kit/src/props4.js`). The newest scenes of Jesus Dies and Lives are in `lesson3-src/`. Change those, not the older copies in the history.

- `src/s1.js` to `s8.js` are the scenes, `props.js` and `props4.js` the people and things (`props4.js` is new: a pool with a full baptism, a carriage, chains, an iron gate, the great sheet, the heavens open), `props5.js` (new: ship, map, prison, stocks, writing desk that really writes, armor, golden city, angels, tree of life helpers), `pose.js` the signals, `tall.js` the phone cameras. `mk.py` puts them together into `world.js`. It expects `base_world.js`, the Jesus Comes `world.js` from before Dec 31 2026 (`git show 7bfa313:follow-the-steps-jesus-comes-test/world.js`), and adds `ground.py`.
- `script.py` and `rec.py` write and record the lines. `app.py` makes `app.js`, `index.html`, `sw.js` and the manifest out of the lesson before, with the new pictures, sounds, music and words; run it again after a change and don't edit those files by hand. `hear.py` listens to every line with a speech recognizer.
- `go.sh` takes pictures (`one.sh` without rebuilding), `z.sh` several close-ups at once, `first.cjs` and `icons.py` the front pictures, `play.cjs w h out from to` plays stops like a child (several runs side by side are quicker), `ahead_run.cjs` tests Skip ahead, `perf.cjs` shows how heavy each scene is (stay near 900 draws and 1.5 million triangles), `draws.cjs` the same for one stop, line by line. Walls of many blocks need `bake()`; back-row people `lite: 1`.
- For a big sky moment, the last number in a shot goes below zero (about -1.1) so the camera sits low and looks up.

- `g.sh name "stop:line:seconds,..." columns width height` takes a whole sheet of pictures with three browsers at once, `z3.sh` does several close-ups, and `nn.sh 0,1,2,3` shows every signal close up for all four children. In shots, stops count from 0.
- Things that cost time: the first stop can only use people from `people.json`. A sheep has no `critter()`, use `sheep()`. An animal's `look` is a point, not a number (a number makes its head vanish). Before a stop's story starts `since()` is -1, so a walk needs `T0 > 0` or people march on the spot.

## Before pushing

1. `play.cjs` all the way through with no errors, then the menus and Skip ahead.
2. `python3 tools/stickers/build.py`, then `tools/old-devices` for every lesson that changed.
3. `git fetch` and rebase. Other chats push here too. Push to `main` and check the Pages deployment.
