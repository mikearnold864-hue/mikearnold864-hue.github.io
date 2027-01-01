# The Bible sticker book

One book, shared by every TrixOn Bible game. Mike asked for it in all current and future Bible games (Dec 30 2026).
A child who finishes a stop earns a sticker, taps it, and it goes into its spot. Tapping a sticker later shows the word, what God did and the hand signal. Nothing is ever locked. The same file remembers where the child left off, for the Continue button.

- `engine.js` is the book. `build.py` makes `/stickers` (pictures, words and voice clips) straight from each lesson's `app.js` and `script.json`. Never edit `/stickers` by hand.
- The small TrixOn T logo in the bottom right corner of every passport page comes from `art/trixon.png` (Mike asked for it Dec 31 2026). New lessons get it by themselves.
- Stickers and places are kept in the browser under `trixon-bible-book`, only on that device.

## After changing a stop, picture or voice line
    python3 tools/stickers/build.py

## Adding a lesson (Kingdoms, Captivity...)
Start from the newest lesson folder, which already has everything below, then:
1. Add one line to `LESSONS` in `build.py`: id, tab name, color (dark enough for white letters), a new letter, folder.
2. In the lesson's `app.js`, set `LID` to that id.
3. Run `build.py`, then the older-phone build (`tools/old-devices`).

What a lesson needs: `<script src="/stickers/book.js">` before `app.js`, `<div id="bkm"></div>` under the Start button, the block marked "The sticker book" in `app.js`, `earn()` around `next` and `order`, `Book.place(LID, i)` in `begin`, `menu()` in `home`, and `importScripts('/stickers/files.js')` with `...STICKERS` in `sw.js`.

## Full screen and Submit feedback
Both live in `/lessons/buttons.js`, one file for every Follow the Steps lesson. A lesson needs `<script src="/lessons/buttons.js"></script>` right after `app.js`, `'/lessons/buttons.js'` in the `sw.js` list, `<button class="b alt" data-fb="open">Submit feedback</button>` in `grown`, and the feedback line under Privacy in `grown` and `settings`. The file adds the Full screen button to the front menu by itself. The lesson's name in the feedback email comes from the page title.

## Next chapter
Also in `/lessons/buttons.js`. The last card of a lesson (Talk about it) gets a gold button to the lesson that follows, in Bible order. Mike asked for it Dec 31 2026. For a new lesson, add one line to `PATH` there. Nothing is needed in the lesson itself, as long as its last card keeps the Home and Walk it again pair.

## Sound button and reminder
Also in `/lessons/buttons.js`. All lessons share one remembered sound setting (`follow-steps-set`). The front button used to say "Sound on", so a tap meant to turn sound on silenced every lesson (Trixi, Jan 1 2027). Now it says "Turn sound off" or "Turn sound on", and a lesson that starts with sound off shows a gold "Sound is off. Tap to turn it on" for 30 seconds. A lesson needs `data-a="sound"` with `aria-pressed` on its front button, set in `lab()`.

## Voice
`earn`, `c1` to `c5`, `full` and the Ark Away lines are recorded by `build.py tts`. It needs `kokoro-onnx`, `soundfile`, ffmpeg, and `kokoro-v1.0.onnx` and `voices-v1.0.bin` in `/root/tts` (from the kokoro-onnx releases on GitHub). `voice` is Grace, `voice2` is Thomas. To use a person's recording, replace those mp3 files and don't run `tts` again.
