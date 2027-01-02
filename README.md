# mikearnold864-hue.github.io
Classic Card Games brought to you by TrixOn.

The page that links to all the games: https://mikearnold864-hue.github.io

## Children's programming

Everything for children (Ark Away, every Follow the Steps lesson, and any new one such as Kingdoms) goes out under TrixOn Storytelling, not TrixOn Games:

- Logo: the swoosh and open book. Copy the `<svg>` inside `<div class="foot">` in `follow-the-steps-promised-land-test/index.html`.
- Copyright: "© 2026 TrixOn Storytelling. All rights reserved. TrixOn Storytelling™ and the TrixOn Storytelling logo are trademarks of TrixOn Storytelling." Copy the full `LEGAL` text from that game's `app.js`.
- The website shows both logos side by side, and the Children's programming tab switches to the TrixOn Storytelling copyright line.
- Spanish Ark Away is `ark-away-es-test/`. It is its own copy with its own sticker book inside the page (saved under `trixon-bible-book-es`), so a change to the English game or to `/stickers` does not reach it.

## Stray Away

`stray-away-test/`: edit `index.html` directly and raise `VER` with every update. `boards.js` holds every puzzle (500 levels, 104 season, 180 daily). Saves under `strayaway1`. Levels are remembered by their place in the list, so add new ones at the end and never reorder them. Max the Dog can take every patch instead of the cats (`A.pet`, chosen under Play as, in a new game or in Settings): write new words for cats, and `W` changes them for Max. The tools that made the boards, cats, Max, logo and quilts are in `tools/stray-away/`.

## Demo apps

Apps that aren't games go on the hidden Demo apps tab (the site with `#apps` on the end) and go out under TrixOn Media: the swoosh and gold star logo, and "© 2026 TrixOn Media. All rights reserved."

- Pickle Away is in `pickle-away-test/`: `rules.js` is what a group is and who may do what, `app.js` is the screens. `pickle/` is the address in invites, so a text shows a picture to tap; it passes the code on to the app. After any change, raise the `?v=` number in `index.html` and at the top of `app.js`, so nobody gets half of an old version. `robin.js` works out the round robin games in the browser, and `rules.js` checks them. The live groups run in `online-table/src/club.js`. After changing `rules.js`, run `npm run rules` in `online-table`, then `npm run dev` and `node check-club.mjs`.
- Pickle Away's weeks run Sunday to Saturday on every screen (`WEEK` and `sunday` in `rules.js`). Saved days still count 0 for Monday to 6 for Sunday, so don't renumber them.
- Pickle Away's Locations page lists the group's courts (`places` in `rules.js`) for every member. A member's request for a new one waits in `reqs` until the leader or an admin adds or declines it.
- `pickle-team/` is the address the leader or an admin sends so a different group can start its own empty Pickle Away (Members, Start a new group). It opens the app at `#new` and carries nothing about the group it came from.
- Alerts: `pickle-away-test/sw.js` shows them and `online-table/src/push.js` sends them. The signing key makes itself the first time and lives only in the service's own storage. The manifest has no `start_url` on purpose: an iPhone's Home Screen icon then opens the address showing when it was added, which signs that person in.

## Feedback and screenshots

Every app has its own feedback form, which names only that app. `feedback-shot.js` adds the "Attach a screenshot" button to all of them (Pickle Away has its own copy inside `app.js`), and its first lines say how to use it. The pictures are kept by `online-table/src/shots.js`, and the email links to `feedback-picture/`.

## Card game music

`music.js` holds the quiet background music for Spades, Hearts, Euchre, Rummy, Cribbage, One-Eyed Jack, Golf, and Hand & Foot: three original pieces (marimba, guitar, piano) of simple low chords, played from the recorded notes in `music/`, all public domain (see `music/CREDITS.txt`), plus the Music and Music volume choices in each game's Settings. Pinochle uses it too. Each game loads `/music.js` and names the tune it starts with. Fizz has its own music.

## Add to Home Screen

`homescreen.js` is the Add to Home Screen button for every app, Spades, Hearts and Euchre included. A page loads it with `<script src="/homescreen.js" defer></script>` in the head, and takes the name and picture from its own `apple-mobile-web-app-title` and `apple-touch-icon`. It puts the button on the title screen (opposite "Play as", or in the row of small buttons in a lesson), and any button with the class `bAdd` does the same job. A new app or lesson needs that one line. Android and computers can add the icon from the button. An iPhone only allows it from the Share menu, so there the button shows the steps. Opened from its icon, the title-screen button goes away and the Settings one says the app is already on this device and how to add it to another. An app reached from a different icon (the front page's, say) is not taken for its own: the button stays, and gives a link to open in the browser and add from there. Pickle Away calls it from `addIcon` in its `app.js`, so the icon signs the person in.

## Copyright line and Legal page

`legal.js` puts the TrixOn logo, the copyright line and a "Legal and disclaimers" button together on the front page of every game, Spades, Hearts and Euchre included. A new game needs one line in the head, after `homescreen.js`: `<script src="/legal.js" data-year="2026" data-uses="digits" defer></script>`. Its first lines say what goes in `data-uses`. Mail Away already had the line, so there it only adds the button. Stray Away has its own Legal page. Children's games and lessons belong to TrixOn Storytelling and don't load it.

## Waking the sound

An iPhone lets a page make sound only when a finger lifts or on a click, never when the finger goes down. So every game wakes its sound on `pointerup`, `touchend` or `click` as well as `pointerdown`. Each one also sets `navigator.audioSession.type` to `playback`, so the iPhone's Silent switch doesn't mute the game. The volume buttons still do, and with both Sound and Music off it goes back to `auto`.

## Mail Away, newer version

`mail-away-new-test/` is the next Mail Away (0.28.1, with the daily route; the older one is 0.27.1) at an address nothing links to. It keeps its own saved games (`mailawaynew1...`) and offline copy (`mail-away-new`), so it can't disturb `mail-away-test/`. When it replaces that one, change those names back to `mailaway1...` and `mail-away`.

Both versions share one master list, `tools/mail-away/topics.txt`. Change it there, run `node tools/mail-away/build.cjs`, then rebuild `old.html`. Add new topics at the end: saved games remember a topic by its place in the list. A new route skips the topics of the player's last 8 routes and the words of the last 4. Each topic has 15 or more words (Months has 12) and never deals a set it dealt the last 15 times it came up.

## Play as: "Choose for me"
`/playas.js` adds the "Choose for me" button to every game's Play as page. Load it once in the head, after homescreen.js: `<script src="/playas.js" defer></script>`. It looks for `.avs button[data-av]` (or Pinochle's `.av button[data-i]`) and presses one at random. The plain Heart is the last entry in each game's `AV` list (picture `faces/heart.webp`, made by `tools/characters/heart.py`). Add new characters after it, never before, because saved choices are stored by number.
